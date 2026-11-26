import React from 'react';
import type { DailySummary } from '../types/ledger';
import { IndianRupee, Wallet, QrCode, UserCheck, ArrowDownCircle } from 'lucide-react';

interface DailyStatsBarProps {
  summary: DailySummary;
}

export const DailyStatsBar: React.FC<DailyStatsBarProps> = ({ summary }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 p-3 bg-slate-800/80 backdrop-blur rounded-2xl border border-slate-700/60 shadow-lg">
      {/* Total Sales */}
      <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl">
        <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-medium uppercase tracking-wider">
          <IndianRupee className="w-3.5 h-3.5" />
          <span>Total Sale</span>
        </div>
        <div className="mt-1 text-2xl font-bold text-emerald-300">
          ₹{summary.totalSales.toLocaleString('en-IN')}
        </div>
        <div className="text-[11px] text-emerald-500/80 mt-0.5">
          {summary.transactionCount} transactions
        </div>
      </div>

      {/* Cash in Hand */}
      <div className="p-3 bg-blue-950/40 border border-blue-500/30 rounded-xl">
        <div className="flex items-center gap-1.5 text-blue-400 text-xs font-medium uppercase tracking-wider">
          <Wallet className="w-3.5 h-3.5" />
          <span>Cash in Hand</span>
        </div>
        <div className="mt-1 text-2xl font-bold text-blue-300">
          ₹{summary.totalCash.toLocaleString('en-IN')}
        </div>
        <div className="text-[11px] text-blue-500/80 mt-0.5">
          Galla cash balance
        </div>
      </div>

      {/* UPI Total */}
      <div className="p-3 bg-purple-950/40 border border-purple-500/30 rounded-xl">
        <div className="flex items-center gap-1.5 text-purple-400 text-xs font-medium uppercase tracking-wider">
          <QrCode className="w-3.5 h-3.5" />
          <span>UPI Online</span>
        </div>
        <div className="mt-1 text-2xl font-bold text-purple-300">
          ₹{summary.totalUpi.toLocaleString('en-IN')}
        </div>
        <div className="text-[11px] text-purple-500/80 mt-0.5">
          Bank account credit
        </div>
      </div>

      {/* Udhaar Given */}
      <div className="p-3 bg-amber-950/40 border border-amber-500/30 rounded-xl">
        <div className="flex items-center gap-1.5 text-amber-400 text-xs font-medium uppercase tracking-wider">
          <UserCheck className="w-3.5 h-3.5" />
          <span>Udhaar (Lena)</span>
        </div>
        <div className="mt-1 text-2xl font-bold text-amber-300">
          ₹{summary.totalUdhaarGiven.toLocaleString('en-IN')}
        </div>
        <div className="text-[11px] text-amber-500/80 mt-0.5">
          Customer credit today
        </div>
      </div>

      {/* Expenses */}
      <div className="col-span-2 md:col-span-1 p-3 bg-rose-950/40 border border-rose-500/30 rounded-xl">
        <div className="flex items-center gap-1.5 text-rose-400 text-xs font-medium uppercase tracking-wider">
          <ArrowDownCircle className="w-3.5 h-3.5" />
          <span>Kharcha</span>
        </div>
        <div className="mt-1 text-2xl font-bold text-rose-300">
          ₹{summary.totalExpenses.toLocaleString('en-IN')}
        </div>
        <div className="text-[11px] text-rose-500/80 mt-0.5">
          Shop daily expense
        </div>
      </div>
    </div>
  );
};
