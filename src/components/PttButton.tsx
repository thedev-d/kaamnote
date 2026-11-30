import React, { useState } from 'react';
import { Mic, Loader2, Globe } from 'lucide-react';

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
  // Allow switching between Push-To-Talk (Hold) and Tap-To-Talk (Click to start/stop)
  const [clickMode, setClickMode] = useState<'hold' | 'tap'>('tap');

  const handleTap = () => {
    if (clickMode === 'tap') {
      if (isListening) {
        onStop();
      } else {
        onStart();
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-2">
      {/* Live transcript or status bubble */}
      <div className="h-7 flex items-center justify-center w-full px-2">
        {isProcessing ? (
          <div className="px-3 py-1 bg-amber-500/20 border border-amber-500/50 rounded-full text-amber-300 text-xs font-semibold flex items-center gap-1.5 shadow-md">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
            <span>Hisaab samajh rahe hain...</span>
          </div>
        ) : isListening ? (
          <div className="px-3 py-1 bg-rose-500/20 border border-rose-500/60 rounded-full text-rose-300 text-xs font-semibold animate-pulse flex items-center gap-1.5 max-w-sm truncate shadow-lg">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0" />
            <span className="truncate">{transcript || 'Sun rahe hain... hisaab bolein'}</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
            <span className="text-slate-500">Bolein:</span>
            <span className="text-slate-300 font-semibold bg-slate-800/90 px-2 py-0.5 rounded border border-slate-700/80">
              "Sale 300 cash"
            </span>
            <span className="text-slate-300 font-semibold bg-slate-800/90 px-2 py-0.5 rounded border border-slate-700/80">
              "Ramesh 500 udhaar"
            </span>
          </div>
        )}
      </div>

      {/* Main Microphone Button */}
      <div className="relative flex items-center justify-center">
        {/* Pulsing ring animation when listening */}
        {isListening && (
          <>
            <div
              className="absolute rounded-full bg-rose-500/25 transition-all duration-75"
              style={{
                width: `${90 + audioLevel * 50}px`,
                height: `${90 + audioLevel * 50}px`,
              }}
            />
            <div className="absolute w-20 h-20 rounded-full bg-rose-500/20 animate-ping" />
          </>
        )}

        <button
          type="button"
          onClick={handleTap}
          onPointerDown={(e) => {
            if (clickMode === 'hold') {
              e.preventDefault();
              onStart();
            }
          }}
          onPointerUp={(e) => {
            if (clickMode === 'hold') {
              e.preventDefault();
              onStop();
            }
          }}
          onContextMenu={(e) => e.preventDefault()}
          className={`relative z-10 w-16 h-16 rounded-full flex flex-col items-center justify-center shadow-xl transition-all active:scale-95 touch-none select-none cursor-pointer ${
            isListening
              ? 'bg-gradient-to-tr from-rose-600 to-red-500 text-white shadow-rose-500/50 scale-105 ring-4 ring-rose-400/50 animate-pulse'
              : isProcessing
              ? 'bg-amber-600 text-white animate-pulse'
              : 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-emerald-500/30 hover:brightness-110 ring-2 ring-emerald-400/30'
          }`}
        >
          {isProcessing ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : isListening ? (
            <Mic className="w-6 h-6 scale-110 animate-bounce" />
          ) : (
            <Mic className="w-6 h-6" />
          )}

          <span className="text-[9px] font-black uppercase tracking-wider mt-0.5">
            {isProcessing ? 'Wait' : isListening ? (clickMode === 'hold' ? 'Release' : 'Stop') : clickMode === 'hold' ? 'Hold' : 'Tap'}
          </span>
        </button>
      </div>

      {/* Mode & Language Controls */}
      <div className="flex items-center gap-2.5">
        {/* Toggle Mode: Tap vs Hold */}
        <button
          type="button"
          onClick={() => setClickMode((m) => (m === 'tap' ? 'hold' : 'tap'))}
          className="text-[10px] px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
        >
          <span>Mode:</span>
          <span className="font-bold text-amber-400 uppercase">{clickMode === 'tap' ? 'Tap' : 'Hold'}</span>
        </button>

        {/* Language selector toggle */}
        <button
          type="button"
          onClick={onToggleLang}
          className="text-[10px] px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
        >
          <Globe className="w-3 h-3 text-emerald-400" />
          <span>Bhasha:</span>
          <span className="font-bold text-emerald-300">{lang === 'hi-IN' ? 'Hindi' : 'English'}</span>
        </button>
      </div>
    </div>
  );
};
