import React, { useState, useEffect } from 'react';
import { db } from '../db';
import type { Customer } from '../types/ledger';
import { Users, X, Search, IndianRupee } from 'lucide-react';
import { format } from 'date-fns';

interface CustomerKhataModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CustomerKhataModal: React.FC<CustomerKhataModalProps> = ({ isOpen, onClose }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (isOpen) {
      db.customers.toArray().then((list) => {
        setCustomers(list.sort((a, b) => b.balance - a.balance));
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalOutstanding = customers.reduce((sum, c) => sum + (c.balance > 0 ? c.balance : 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-md max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-800/40">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-slate-100">Grahak Khata (Customer Udhaar)</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Total Outstanding Banner */}
        <div className="p-3 bg-amber-950/30 border-b border-amber-500/20 flex items-center justify-between px-4">
          <span className="text-xs text-amber-300/80 font-medium">Kul Udhaar Baki (Total Market Due)</span>
          <span className="text-base font-bold text-amber-300">
            ₹{totalOutstanding.toLocaleString('en-IN')}
          </span>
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
              className="w-full bg-slate-800/70 border border-slate-700 text-sm text-slate-100 rounded-xl pl-9 pr-3 py-2 outline-none focus:border-amber-500 transition-colors"
            />
          </div>
        </div>

        {/* Customer List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              {search ? 'Koi grahak nahi mila' : 'Abhi tak koi udhaar khata nahi bana hai.'}
            </div>
          ) : (
            filtered.map((cust) => (
              <div
                key={cust.id}
                className="flex items-center justify-between p-3 bg-slate-800/60 border border-slate-700/50 rounded-xl"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-200">{cust.name}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Aakhiri hisaab: {format(cust.lastTransactionAt, 'dd MMM, hh:mm a')}
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`text-sm font-bold flex items-center justify-end ${
                      cust.balance > 0
                        ? 'text-amber-400'
                        : cust.balance < 0
                        ? 'text-emerald-400'
                        : 'text-slate-400'
                    }`}
                  >
                    <IndianRupee className="w-3.5 h-3.5 inline" />
                    <span>{Math.abs(cust.balance).toLocaleString('en-IN')}</span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {cust.balance > 0 ? 'Baki (Lena)' : cust.balance < 0 ? 'Advance (Dena)' : 'Barabar'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-800/30 text-center">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-colors"
          >
            Band Karein (Close)
          </button>
        </div>
      </div>
    </div>
  );
};
