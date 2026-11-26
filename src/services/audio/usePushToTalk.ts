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
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [lang, setLang] = useState<string>(options.language || 'hi-IN');

  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const transcriptRef = useRef<string>('');
  const isStoppingRef = useRef<boolean>(false);
  const dispatchTimeoutRef = useRef<any>(null);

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
      cleanupAudio();
      if (dispatchTimeoutRef.current) {
        clearTimeout(dispatchTimeoutRef.current);
      }
    };
  }, []);

  const dispatchResult = useCallback((text: string) => {
    if (dispatchTimeoutRef.current) {
      clearTimeout(dispatchTimeoutRef.current);
      dispatchTimeoutRef.current = null;
    }
    const clean = text.trim();
    if (clean) {
      options.onResult?.(clean);
    }
    setIsProcessing(false);
    setTranscript('');
    transcriptRef.current = '';
    isStoppingRef.current = false;
  }, [options]);

  const startListening = useCallback(() => {
    setError(null);
    setTranscript('');
    transcriptRef.current = '';
    startTimeRef.current = Date.now();
    isStoppingRef.current = false;
    setIsProcessing(false);

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError('Web Speech API is not supported in this browser. Please use Chrome/Edge or the input box below.');
      return;
    }

    // 1. Initialize and start SpeechRecognition synchronously to preserve user gesture context
    try {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
        recognitionRef.current = null;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.lang = lang; // 'hi-IN' or 'en-IN'

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let fullTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          fullTranscript += event.results[i][0].transcript;
        }

        const trimmed = fullTranscript.trim();
        transcriptRef.current = trimmed;
        setTranscript(trimmed);
      };

      recognition.onerror = (event: any) => {
        console.warn('SpeechRecognition error:', event.error);
        if (event.error === 'no-speech') {
          // Normal when user holds and doesn't speak
          return;
        }
        if (event.error === 'not-allowed') {
          setError('Microphone permission denied. Please allow microphone in browser address bar.');
        } else if (event.error === 'network') {
          setError('Speech recognition network error. Try switching language to English (India) or use simulated chips.');
        } else {
          setError(`Speech error: ${event.error}`);
        }
        options.onError?.(event.error);
        setIsListening(false);
        setIsProcessing(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        // If we stopped intentionally, deliver the accumulated transcript
        if (isStoppingRef.current) {
          const result = transcriptRef.current;
          dispatchResult(result);
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch (err: any) {
      console.error('Failed to start speech recognition synchronously:', err);
      setError(err.message || 'Speech recognition initialization failed');
      return;
    }

    // 2. Start audio visualizer asynchronously (non-blocking, will not break recognition)
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
        streamRef.current = stream;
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
      }).catch(() => {
        // Audio stream failed (e.g. mic in use by recognition), fallback gracefully
      });
    }
  }, [lang, options, dispatchResult]);

  const stopListening = useCallback(() => {
    isStoppingRef.current = true;
    cleanupAudio();

    if (!recognitionRef.current) {
      setIsListening(false);
      return;
    }

    setIsListening(false);
    setIsProcessing(true);

    try {
      recognitionRef.current.stop();
    } catch {}

    // Safety timeout: if recognition.onend doesn't fire within 800ms, force dispatch
    dispatchTimeoutRef.current = setTimeout(() => {
      if (isStoppingRef.current) {
        dispatchResult(transcriptRef.current);
      }
    }, 800);
  }, [dispatchResult]);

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
