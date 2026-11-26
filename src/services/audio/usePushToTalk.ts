import { useState, useRef, useCallback, useEffect } from 'react';

// Declarations for browser SpeechRecognition APIs
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export interface UsePushToTalkOptions {
  onResult?: (transcript: string) => void;
  onError?: (error: string) => void;
}

export function usePushToTalk(options: UsePushToTalkOptions = {}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const transcriptAccumulatorRef = useRef<string>('');

  // Clean up resources on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const startListening = useCallback(async () => {
    setError(null);
    setTranscript('');
    transcriptAccumulatorRef.current = '';
    startTimeRef.current = Date.now();

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    // Start Audio Visualizer if mediaDevices is supported
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;

        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateLevel = () => {
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          setAudioLevel(Math.min(1, avg / 80));
          animationFrameRef.current = requestAnimationFrame(updateLevel);
        };
        updateLevel();
      }
    } catch (err: any) {
      console.warn('Microphone audio visualizer error (will fallback to simulated pulsing):', err);
    }

    if (!SpeechRecognition) {
      setIsListening(true);
      setError('Web Speech API is not supported in this browser. Use simulated voice chips below.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'hi-IN'; // Optimized for Hindi / Indian English colloquial speech

      recognition.onresult = (event: any) => {
        let currentText = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentText += event.results[i][0].transcript;
        }
        transcriptAccumulatorRef.current = currentText;
        setTranscript(currentText);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error !== 'no-speech') {
          setError(`Speech recognition error: ${event.error}`);
          options.onError?.(event.error);
        }
      };

      recognition.onend = () => {
        // Recognition completed
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsListening(true);
    } catch (err: any) {
      console.error('Failed to start speech recognition:', err);
      setError(err.message || 'Could not access microphone');
      options.onError?.(err.message);
    }
  }, [options]);

  const stopListening = useCallback(() => {
    const duration = Date.now() - startTimeRef.current;
    setIsListening(false);
    setAudioLevel(0);

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }

    // Ignore accidental clicks under 300ms
    if (duration < 300) {
      setTranscript('');
      return;
    }

    const finalText = transcriptAccumulatorRef.current.trim();
    if (finalText) {
      options.onResult?.(finalText);
    }
  }, [options]);

  return {
    isListening,
    transcript,
    audioLevel,
    error,
    startListening,
    stopListening,
  };
}
