import React from 'react';
import type { Transaction } from '../types/ledger';
import { format } from 'date-fns';
import { ArrowUpRight, ArrowDownLeft, Receipt, QrCode, Banknote, UserX, Trash2 } from 'lucide-react';

interface TransactionFeedProps {
  transactions: Transaction[];
  onDeleteTransaction?: (id: number) => void;
}

export const TransactionFeed: React.FC<TransactionFeedProps> = ({
  transactions,
  onDeleteTransaction,
}) => {
  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-800/40 border border-dashed border-slate-700/60 rounded-2xl text-center">
        <Receipt className="w-10 h-10 text-slate-500 mb-2" />
        <p className="text-sm font-semibold text-slate-300">Aaj ka koi hisaab nahi hai</p>
        <p className="text-xs text-slate-500 mt-1 max-w-xs">
          Niche diye gaye Mic button ko dabakar rakhein aur bolein: "Sale 300 cash" ya upar diye gaye demo chips dabayein!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Aaj Ki Entries ({transactions.length})
        </h3>
        <span className="text-[11px] text-slate-500">Real-time ledger</span>
      </div>

      <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
        {transactions.map((tx) => {
          const isSale = tx.type === 'SALE';
          const isExpense = tx.type === 'EXPENSE';
          const isUdhaar = tx.type === 'UDHAAR_GIVEN';
          const isJama = tx.type === 'UDHAAR_COLLECTED';

          return (
            <div
              key={tx.id}
              className="flex items-center justify-between p-3 bg-slate-800/90 border border-slate-700/60 rounded-xl hover:border-slate-600 transition-colors shadow-sm"
            >
              <div className="flex items-center gap-3">
                {/* Type Icon badge */}
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    isSale
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : isExpense
                      ? 'bg-rose-500/20 text-rose-400'
                      : isUdhaar
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-blue-500/20 text-blue-400'
                  }`}
                >
                  {isSale ? (
                    <ArrowDownLeft className="w-5 h-5" />
                  ) : isExpense ? (
                    <ArrowUpRight className="w-5 h-5" />
                  ) : isUdhaar ? (
                    <UserX className="w-5 h-5" />
                  ) : (
                    <ArrowDownLeft className="w-5 h-5" />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-100">
                      {isSale
                        ? 'Sale'
                        : isExpense
                        ? tx.partyName || 'Kharcha'
                        : isUdhaar
                        ? `Udhaar (${tx.partyName || 'Grahak'})`
                        : `Jama (${tx.partyName || 'Grahak'})`}
                    </span>
                    {/* Payment Mode Tag */}
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-medium flex items-center gap-1 ${
                        tx.paymentMethod === 'UPI'
                          ? 'bg-purple-900/40 text-purple-300 border border-purple-500/30'
                          : tx.paymentMethod === 'CASH'
                          ? 'bg-blue-900/40 text-blue-300 border border-blue-500/30'
                          : 'bg-amber-900/40 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {tx.paymentMethod === 'UPI' ? (
                        <>
                          <QrCode className="w-2.5 h-2.5" /> UPI
                        </>
                      ) : tx.paymentMethod === 'CASH' ? (
                        <>
                          <Banknote className="w-2.5 h-2.5" /> Cash
                        </>
                      ) : (
                        'Udhaar'
                      )}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2">
                    <span>{format(tx.timestamp, 'hh:mm a')}</span>
                    {tx.rawSpeech && (
                      <span className="text-slate-500 italic truncate max-w-[150px]">
                        "{tx.rawSpeech}"
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Amount and delete */}
              <div className="flex items-center gap-3">
                <div
                  className={`text-base font-bold text-right ${
                    isSale || isJama
                      ? 'text-emerald-400'
                      : isExpense
                      ? 'text-rose-400'
                      : 'text-amber-400'
                  }`}
                >
                  {isExpense ? '-' : '+'}₹{tx.amount.toLocaleString('en-IN')}
                </div>

                {onDeleteTransaction && tx.id && (
                  <button
                    type="button"
                    onClick={() => onDeleteTransaction(tx.id!)}
                    title="Delete / Undo"
                    className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-700/50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
