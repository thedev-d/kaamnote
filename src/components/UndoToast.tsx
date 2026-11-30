import React, { useEffect, useState } from 'react';
import type { Transaction } from '../types/ledger';
import { RotateCcw, CheckCircle2 } from 'lucide-react';

interface UndoToastProps {
  lastTransaction: Transaction | null;
  onUndo: (transactionId: number) => void;
  onDismiss: () => void;
  durationMs?: number;
}

export const UndoToast: React.FC<UndoToastProps> = ({
  lastTransaction,
  onUndo,
  onDismiss,
  durationMs = 8000,
}) => {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!lastTransaction) return;

    setProgress(100);
    const interval = 50;
    const step = 100 / (durationMs / interval);

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev - step;
        if (next <= 0) {
          clearInterval(timer);
          setTimeout(() => onDismiss(), 0);
          return 0;
        }
        return next;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [lastTransaction, durationMs, onDismiss]);

  if (!lastTransaction) return null;

  return (
    <div className="fixed bottom-40 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md z-50 animate-in slide-in-from-bottom duration-200">
      <div className="bg-slate-900 border-2 border-amber-500/80 rounded-2xl shadow-2xl p-3.5 overflow-hidden relative">
        {/* Progress Bar */}
        <div
          className="absolute bottom-0 left-0 h-1 bg-amber-400 transition-all duration-75"
          style={{ width: `${progress}%` }}
        />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <p className="text-xs font-bold text-slate-100">
                {lastTransaction.type === 'SALE'
                  ? `₹${lastTransaction.amount} Sale (${lastTransaction.paymentMethod})`
                  : lastTransaction.type === 'EXPENSE'
                  ? `₹${lastTransaction.amount} Kharcha`
                  : `₹${lastTransaction.amount} Udhaar (${lastTransaction.partyName || 'Grahak'})`}
              </p>
              <p className="text-[11px] text-slate-400">Entry darj ho gayi hai</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (lastTransaction.id) onUndo(lastTransaction.id);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-transform active:scale-95 shadow-md shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo (वापस लें)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
