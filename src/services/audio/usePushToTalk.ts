import { useState, useRef, useCallback, useEffect } from 'react';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export interface UsePushToTalkOptions {
  language?: string;
  onResult?: (transcript: string) => void;
  onError?: (error: string) => void;
}

export function usePushToTalk(options: UsePushToTalkOptions = {}) {
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [lang, setLang] = useState<string>(options.language || 'hi-IN');

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const webSpeechTranscriptRef = useRef<string>('');
  const hadWebSpeechNetworkErrorRef = useRef<boolean>(false);

  const cleanupAudio = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setAudioLevel(0);
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try { mediaRecorderRef.current.stop(); } catch {}
      }
      cleanupAudio();
    };
  }, []);

  /**
   * Fallback: sends raw recorded microphone audio to the local Whisper STT endpoint
   */
  const transcribeAudioViaLocalWhisper = async (audioBlob: Blob): Promise<string> => {
    try {
      const response = await fetch(`/api/transcribe?lang=${encodeURIComponent(lang)}`, {
        method: 'POST',
        headers: {
          'Content-Type': audioBlob.type || 'audio/webm',
          'x-lang': lang,
        },
        body: audioBlob,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      return (data.transcript || '').trim();
    } catch (err: any) {
      console.warn('Local Whisper transcription request error:', err);
      return '';
    }
  };

  const startListening = useCallback(async () => {
    setError(null);
    setTranscript('');
    webSpeechTranscriptRef.current = '';
    hadWebSpeechNetworkErrorRef.current = false;
    audioChunksRef.current = [];
    startTimeRef.current = Date.now();

    // 1. Get user media stream for MediaRecorder + Visualizer
    let stream: MediaStream | null = null;
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;

        // Visualizer
        try {
          const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
          audioContextRef.current = audioCtx;
          const source = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const update = () => {
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
            const avg = sum / dataArray.length;
            setAudioLevel(Math.min(1, avg / 70));
            animationFrameRef.current = requestAnimationFrame(update);
          };
          update();
        } catch {}

        // Setup MediaRecorder
        try {
          const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
            ? 'audio/webm;codecs=opus'
            : MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : 'audio/mp4';

          const recorder = new MediaRecorder(stream, { mimeType });
          audioChunksRef.current = [];

          recorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) {
              audioChunksRef.current.push(e.data);
            }
          };

          recorder.start(100);
          mediaRecorderRef.current = recorder;
        } catch (recErr) {
          console.warn('MediaRecorder init error:', recErr);
        }
      }
    } catch (permErr: any) {
      console.error('Microphone access denied:', permErr);
      setError('Microphone access denied. Please click the address bar lock icon to allow microphone.');
      return;
    }

    // 2. Start Web Speech API speculatively if available
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        if (recognitionRef.current) {
          try { recognitionRef.current.abort(); } catch {}
          recognitionRef.current = null;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        recognition.lang = lang;

        recognition.onresult = (event: any) => {
          let full = '';
          for (let i = 0; i < event.results.length; i++) {
            full += event.results[i][0].transcript;
          }
          const text = full.trim();
          webSpeechTranscriptRef.current = text;
          setTranscript(text);
        };

        recognition.onerror = (event: any) => {
          if (event.error === 'network') {
            console.info('WebSpeech returned network error (IDE webview detected). Seamlessly switching to local Whisper STT.');
            hadWebSpeechNetworkErrorRef.current = true;
          } else if (event.error !== 'no-speech') {
            console.warn('WebSpeech error:', event.error);
          }
        };

        recognition.start();
        recognitionRef.current = recognition;
      } catch (e) {
        console.warn('SpeechRecognition start failed (will use local audio recorder):', e);
      }
    }

    setIsListening(true);
  }, [lang]);

  const stopListening = useCallback(async () => {
    setIsListening(false);
    setIsProcessing(true);

    // Stop speculative speech recognition
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
    }

    // Stop MediaRecorder
    let audioBlob: Blob | null = null;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      await new Promise<void>((resolve) => {
        if (!mediaRecorderRef.current) return resolve();
        mediaRecorderRef.current.onstop = () => resolve();
        try { mediaRecorderRef.current.stop(); } catch { resolve(); }
      });
      if (audioChunksRef.current.length > 0) {
        audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      }
    }

    cleanupAudio();

    const optionsCurrent = optionsRef.current;

    // Decision logic:
    // If WebSpeech gave a solid transcript and didn't fail with network error:
    const webSpeechText = webSpeechTranscriptRef.current.trim();
    if (webSpeechText && !hadWebSpeechNetworkErrorRef.current) {
      setTranscript(webSpeechText);
      setIsProcessing(false);
      optionsCurrent.onResult?.(webSpeechText);
      return;
    }

    // Otherwise, use local Whisper STT via backend!
    if (audioBlob && audioBlob.size > 1000) {
      setTranscript('Hisaab samajh rahe hain (Local Whisper)...');
      const whisperText = await transcribeAudioViaLocalWhisper(audioBlob);

      if (whisperText && whisperText.trim().length > 0) {
        setTranscript(whisperText);
        setIsProcessing(false);
        optionsCurrent.onResult?.(whisperText);
        return;
      } else {
        setIsProcessing(false);
        setTranscript('Aawaz saaf nahi aayi, kripya dobara bolein');
        setTimeout(() => setTranscript(''), 3500);
        return;
      }
    } else {
      setIsProcessing(false);
      setTranscript('Mic button daba kar hisaab bolein, fir chhod dein');
      setTimeout(() => setTranscript(''), 3500);
    }
  }, []);

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'hi-IN' ? 'en-IN' : 'hi-IN'));
  };

  return {
    isListening,
    isProcessing,
    transcript,
    audioLevel,
    error,
    lang,
    setLang,
    toggleLanguage,
    startListening,
    stopListening,
  };
}
