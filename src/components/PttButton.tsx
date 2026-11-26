import React from 'react';
import { Mic } from 'lucide-react';

interface PttButtonProps {
  isListening: boolean;
  audioLevel: number;
  transcript?: string;
  onStart: () => void;
  onStop: () => void;
}

export const PttButton: React.FC<PttButtonProps> = ({
  isListening,
  audioLevel,
  transcript,
  onStart,
  onStop,
}) => {
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      {/* Live transcript bubble while holding */}
      <div className="h-10 flex items-center justify-center">
        {isListening ? (
          <div className="px-4 py-1.5 bg-rose-500/20 border border-rose-500/50 rounded-full text-rose-300 text-sm font-medium animate-pulse flex items-center gap-2 max-w-xs truncate shadow-lg">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            <span>{transcript || 'Suno... hisaab bolein'}</span>
          </div>
        ) : (
          <div className="text-xs text-slate-400 font-medium tracking-wide">
            Dabakar bolein: "Sale 300 cash", "Ramesh udhaar 500"
          </div>
        )}
      </div>

      {/* Main Push-To-Talk Button */}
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
          onPointerDown={(e) => {
            e.preventDefault();
            onStart();
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            onStop();
          }}
          onPointerLeave={(e) => {
            e.preventDefault();
            if (isListening) onStop();
          }}
          onContextMenu={(e) => e.preventDefault()}
          className={`relative z-10 w-24 h-24 rounded-full flex flex-col items-center justify-center shadow-2xl transition-transform active:scale-95 touch-none select-none cursor-pointer ${
            isListening
              ? 'bg-gradient-to-tr from-rose-600 to-red-500 text-white shadow-rose-500/50 scale-105 ring-4 ring-rose-400/50'
              : 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-emerald-500/30 hover:brightness-110'
          }`}
        >
          <Mic className={`w-9 h-9 transition-transform ${isListening ? 'scale-110 animate-bounce' : ''}`} />
          <span className="text-[10px] font-bold uppercase tracking-wider mt-1">
            {isListening ? 'Release' : 'Hold'}
          </span>
        </button>
      </div>

      <div className="text-center">
        <span className="text-xs text-slate-400 font-semibold block">
          {isListening ? 'Chhodte hi entry darj hogi' : 'Press & Hold to Record (दबाए रखें)'}
        </span>
      </div>
    </div>
  );
};
