import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { ledgerService } from '../services/ledgerService';
import type { Customer } from '../types/ledger';
import { Users, X, Search, IndianRupee, Trash2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';

interface CustomerKhataModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CustomerKhataModal: React.FC<CustomerKhataModalProps> = ({ isOpen, onClose }) => {
  const [search, setSearch] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Live reactive Dexie query for all customers, sorted by balance descending
  const customers: Customer[] = useLiveQuery(
    async () => {
      const list = await db.customers.toArray();
      return list.sort((a, b) => b.balance - a.balance);
    },
    [isOpen]
  ) || [];

  if (!isOpen) return null;

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalOutstanding = customers.reduce(
    (sum, c) => sum + (c.balance > 0 ? c.balance : 0),
    0
  );

  const settledCustomers = customers.filter((c) => c.balance === 0);

  const handleDeleteCustomer = async (id: number, name: string, balance: number) => {
    if (balance !== 0) {
      const confirmed = window.confirm(
        `Dhyan dein: "${name}" par abhi ₹${Math.abs(balance)} ka hisaab baki hai.\n\nKya aap sach me ye khata hatana chahte hain?`
      );
      if (!confirmed) return;
    }

    const success = await ledgerService.deleteCustomer(id);
    if (success) {
      setFeedbackMsg(`"${name}" ka khata hata diya gaya.`);
      setTimeout(() => setFeedbackMsg(null), 3000);
    }
  };

  const handleDeleteAllSettled = async () => {
    if (settledCustomers.length === 0) return;
    const count = await ledgerService.deleteSettledCustomers();
    if (count > 0) {
      setFeedbackMsg(`${count} chukta (₹0) khate safalta-purvak hata diye gaye.`);
      setTimeout(() => setFeedbackMsg(null), 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-md max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-800/40">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-slate-100">Grahak Khata (Udhaar Ledger)</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback message banner */}
        {feedbackMsg && (
          <div className="bg-emerald-950/80 border-b border-emerald-500/40 px-4 py-2 text-xs font-semibold text-emerald-300 flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {/* Total Outstanding & Bulk Clear Settled Banner */}
        <div className="p-3 bg-amber-950/30 border-b border-amber-500/20 flex items-center justify-between px-4">
          <div>
            <span className="text-[11px] text-amber-300/80 font-medium block">
              Kul Market Udhaar Baki
            </span>
            <span className="text-base font-bold text-amber-300">
              ₹{totalOutstanding.toLocaleString('en-IN')}
            </span>
          </div>

          {/* Quick action to delete all zero-balance accounts */}
          {settledCustomers.length > 0 && (
            <button
              type="button"
              onClick={handleDeleteAllSettled}
              className="text-[11px] px-2.5 py-1.5 bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-500/50 text-emerald-300 font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95 shadow-sm"
              title="Sabhi ₹0 chukta khate ek click me hatayein"
            >
              <Trash2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>₹0 Wale Sabhi Hatayein ({settledCustomers.length})</span>
            </button>
          )}
        </div>

        {/* Search Input */}
        <div className="p-3 border-b border-slate-800">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Grahak ka naam dhoondhein..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-800/70 border border-slate-700 text-sm text-slate-100 rounded-xl pl-9 pr-3 py-2 outline-none focus:border-amber-500 transition-colors placeholder-slate-500"
            />
          </div>
        </div>

        {/* Customer List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              {search ? 'Koi grahak nahi mila' : 'Abhi tak koi udhaar grahak nahi hai.'}
            </div>
          ) : (
            filtered.map((cust) => {
              const isSettled = cust.balance === 0;

              return (
                <div
                  key={cust.id}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${
                    isSettled
                      ? 'bg-slate-800/40 border-slate-700/30'
                      : 'bg-slate-800/80 border-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <div className="flex-1 min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-100 truncate">
                        {cust.name}
                      </span>
                      {isSettled ? (
                        <span className="text-[10px] px-1.5 py-0.5 bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 rounded font-medium shrink-0">
                          Chukta (₹0)
                        </span>
                      ) : cust.balance > 0 ? (
                        <span className="text-[10px] px-1.5 py-0.5 bg-amber-950/60 text-amber-300 border border-amber-500/30 rounded font-medium shrink-0">
                          Baki
                        </span>
                      ) : (
                        <span className="text-[10px] px-1.5 py-0.5 bg-blue-950/60 text-blue-300 border border-blue-500/30 rounded font-medium shrink-0">
                          Advance
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Aakhiri hisaab: {format(cust.lastTransactionAt, 'dd MMM, hh:mm a')}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div
                        className={`text-sm font-bold flex items-center justify-end ${
                          isSettled
                            ? 'text-slate-400'
                            : cust.balance > 0
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        <IndianRupee className="w-3.5 h-3.5 inline" />
                        <span>{Math.abs(cust.balance).toLocaleString('en-IN')}</span>
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {isSettled ? 'Hisaab Barabar' : cust.balance > 0 ? 'Lene Hain' : 'Dene Hain'}
                      </span>
                    </div>

                    {/* Delete button: Special highlighted button for ₹0 settled customers */}
                    {isSettled ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomer(cust.id!, cust.name, cust.balance)}
                        title="Hisaab Barabar - Naam Hatayein (Delete)"
                        className="flex items-center gap-1 px-2 py-1.5 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-500/40 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-95 shadow-sm"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                        <span className="text-[11px]">Hatayein</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomer(cust.id!, cust.name, cust.balance)}
                        title="Khata Hatayein (Delete)"
                        className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-700/50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-800/30 text-center">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Band Karein (Close)
          </button>
        </div>
      </div>
    </div>
  );
};
