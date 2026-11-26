import React, { useState, useRef } from 'react';
import { Mic, Globe, Loader2 } from 'lucide-react';

interface PttButtonProps {
  isListening: boolean;
  isProcessing: boolean;
  audioLevel: number;
  transcript?: string;
  lang: string;
  onToggleLang: () => void;
  onStart: () => void;
  onStop: () => void;
}

export const PttButton: React.FC<PttButtonProps> = ({
  isListening,
  isProcessing,
  audioLevel,
  transcript,
  lang,
  onToggleLang,
  onStart,
  onStop,
}) => {
  // Push-To-Talk (Hold) by default as requested for noisy shop environments
  const [clickMode, setClickMode] = useState<'hold' | 'tap'>('hold');
  const isHoldingRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (clickMode === 'hold') {
      e.preventDefault();
      isHoldingRef.current = true;
      if (!isListening) onStart();
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (clickMode === 'hold' && isHoldingRef.current) {
      e.preventDefault();
      isHoldingRef.current = false;
      if (isListening) onStop();
    }
  };

  const handlePointerLeave = (e: React.PointerEvent) => {
    if (clickMode === 'hold' && isHoldingRef.current) {
      isHoldingRef.current = false;
      if (isListening) onStop();
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if (clickMode === 'tap') {
      e.preventDefault();
      if (isListening) {
        onStop();
      } else {
        onStart();
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-2.5">
      {/* Live transcript or status bubble */}
      <div className="h-9 flex items-center justify-center">
        {isProcessing ? (
          <div className="px-4 py-1 bg-amber-500/20 border border-amber-500/50 rounded-full text-amber-300 text-xs font-semibold flex items-center gap-2 shadow-md animate-pulse">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
            <span>Hisaab samajh rahe hain...</span>
          </div>
        ) : isListening ? (
          <div className="px-4 py-1.5 bg-rose-500/20 border border-rose-500/60 rounded-full text-rose-300 text-xs font-semibold animate-pulse flex items-center gap-2 max-w-sm truncate shadow-lg">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0" />
            <span className="truncate">{transcript || (clickMode === 'hold' ? 'Daba kar rakhein aur bolein...' : 'Sun rahe hain... hisaab bolein')}</span>
          </div>
        ) : transcript ? (
          <div className="px-3.5 py-1 bg-slate-800/90 border border-slate-700 rounded-full text-emerald-300 text-xs font-semibold flex items-center gap-2 max-w-sm truncate shadow-md animate-in fade-in">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            <span className="truncate">{transcript}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
            <span>Example:</span>
            <span className="text-slate-300 font-semibold bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
              "Sale 300 cash"
            </span>
            <span className="text-slate-300 font-semibold bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
              "Ramesh 500 udhaar"
            </span>
          </div>
        )}
      </div>

      {/* Main Microphone Button */}
      <div className="relative flex items-center justify-center">
        {/* Pulsing ring animation */}
        {isListening && (
          <>
            <div
              className="absolute rounded-full bg-rose-500/30 transition-all duration-75"
              style={{
                width: `${120 + audioLevel * 70}px`,
                height: `${120 + audioLevel * 70}px`,
              }}
            />
            <div className="absolute w-28 h-28 rounded-full bg-rose-500/20 animate-ping" />
          </>
        )}

        <button
          type="button"
          onClick={handleClick}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          onPointerCancel={handlePointerLeave}
          onContextMenu={(e) => e.preventDefault()}
          className={`relative z-10 w-20 h-20 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all active:scale-95 touch-none select-none cursor-pointer ${
            isListening
              ? 'bg-gradient-to-tr from-rose-600 to-red-500 text-white shadow-rose-500/50 scale-105 ring-4 ring-rose-400/50 animate-pulse'
              : isProcessing
              ? 'bg-amber-600 text-white animate-pulse'
              : 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-emerald-500/30 hover:brightness-110 ring-2 ring-emerald-400/30'
          }`}
        >
          {isProcessing ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : isListening ? (
            <Mic className="w-8 h-8 scale-110 animate-bounce" />
          ) : (
            <Mic className="w-8 h-8" />
          )}

          <span className="text-[10px] font-bold uppercase tracking-wider mt-0.5">
            {isProcessing ? 'Wait' : isListening ? (clickMode === 'hold' ? 'Release' : 'Stop') : clickMode === 'hold' ? 'Hold' : 'Tap'}
          </span>
        </button>
      </div>

      {/* Mode & Language Controls */}
      <div className="flex items-center gap-3 mt-0.5">
        {/* Toggle Mode: Tap vs Hold */}
        <button
          type="button"
          onClick={() => setClickMode((m) => (m === 'tap' ? 'hold' : 'tap'))}
          className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <span>Mode:</span>
          <span className="font-bold text-amber-400 uppercase">{clickMode === 'tap' ? 'Tap to Speak' : 'Hold to Speak'}</span>
        </button>

        {/* Language selector toggle */}
        <button
          type="button"
          onClick={onToggleLang}
          className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <Globe className="w-3 h-3 text-emerald-400" />
          <span>Bhasha:</span>
          <span className="font-bold text-emerald-300">{lang === 'hi-IN' ? 'Hindi (हिन्दी)' : 'English/Hinglish'}</span>
        </button>
      </div>
    </div>
  );
};
