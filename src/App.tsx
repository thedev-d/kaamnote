import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { ledgerService } from './services/ledgerService';
import { parseSpeech } from './services/parser/speechParser';
import { usePushToTalk } from './services/audio/usePushToTalk';
import { ttsPlayer } from './services/speech/ttsPlayer';
import { DailyStatsBar } from './components/DailyStatsBar';
import { PttButton } from './components/PttButton';
import { TransactionFeed } from './components/TransactionFeed';
import { UndoToast } from './components/UndoToast';
import { CustomerKhataModal } from './components/CustomerKhataModal';
import type { Transaction, DailySummary } from './types/ledger';
import { Volume2, VolumeX, Users, Sparkles, RefreshCw, AlertCircle, MessageSquare, Send, Mic } from 'lucide-react';

export function App() {
  const [isMuted, setIsMuted] = useState(ttsPlayer.getMuted());
  const [lastTx, setLastTx] = useState<Transaction | null>(null);
  const [isKhataOpen, setIsKhataOpen] = useState(false);
  const [queryAnswer, setQueryAnswer] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');

  const todayStr = ledgerService.getTodayDateStr();

  // Reactive Dexie queries
  const dailySummary: DailySummary = useLiveQuery(
    async () => await ledgerService.getDailySummary(todayStr),
    [todayStr]
  ) || {
    dateStr: todayStr,
    totalSales: 0,
    totalCash: 0,
    totalUpi: 0,
    totalUdhaarGiven: 0,
    totalUdhaarCollected: 0,
    totalExpenses: 0,
    transactionCount: 0,
  };

  const transactions: Transaction[] = useLiveQuery(
    async () => await ledgerService.getRecentTransactions(30),
    []
  ) || [];

  // Speech processing handler
  const handleSpeechResult = async (transcript: string) => {
    if (!transcript.trim()) return;

    const parsed = parseSpeech(transcript);

    // If intent is QUERY (e.g. "Aaj ki total sale kitni hui?", "Ramesh ka hisaab dikhao")
    if (parsed.intent === 'QUERY') {
      const summary = await ledgerService.getDailySummary(todayStr);
      let answer = '';

      if (parsed.queryTarget === 'cash_in_hand') {
        answer = `Aaj cash in hand ₹${summary.totalCash} hai.`;
        ttsPlayer.speak(`Aaj cash in hand ${summary.totalCash} rupaye hai.`);
      } else if (parsed.queryTarget === 'total_upi') {
        answer = `Aaj UPI se kul ₹${summary.totalUpi} aaye hain.`;
        ttsPlayer.speak(`Aaj UPI se kul ${summary.totalUpi} rupaye aaye hain.`);
      } else if (parsed.queryTarget === 'total_expenses') {
        answer = `Aaj kul kharcha ₹${summary.totalExpenses} hua hai.`;
        ttsPlayer.speak(`Aaj kul kharcha ${summary.totalExpenses} rupaye hua hai.`);
      } else if (parsed.queryTarget === 'customer_balance' && parsed.partyName) {
        const cust = await ledgerService.getCustomerByName(parsed.partyName);
        if (cust) {
          if (cust.balance > 0) {
            answer = `${cust.name} se ₹${cust.balance} lene baki hain (Udhaar).`;
            ttsPlayer.speak(`${cust.name} se ${cust.balance} rupaye lene baki hain.`);
          } else if (cust.balance < 0) {
            answer = `${cust.name} ko ₹${Math.abs(cust.balance)} dene hain (Advance).`;
            ttsPlayer.speak(`${cust.name} ko ${Math.abs(cust.balance)} rupaye dene hain.`);
          } else {
            answer = `${cust.name} ka hisaab barabar (₹0) hai.`;
            ttsPlayer.speak(`${cust.name} ka hisaab barabar hai, koi baki nahi.`);
          }
        } else {
          answer = `${parsed.partyName} ka koi baki khata nahi mila (₹0).`;
          ttsPlayer.speak(`${parsed.partyName} ka koi baki record nahi mila.`);
        }
      } else if (parsed.queryTarget === 'customer_balance') {
        answer = `Aaj kul udhaar ₹${summary.totalUdhaarGiven} diya gaya hai.`;
        ttsPlayer.speak(`Aaj kul udhaar ${summary.totalUdhaarGiven} rupaye diya gaya hai.`);
      } else {
        answer = `Aaj ki total sale ₹${summary.totalSales} hui hai (Cash: ₹${summary.totalCash}, UPI: ₹${summary.totalUpi}).`;
        ttsPlayer.speakQueryAnswer(summary, parsed.queryTarget);
      }

      setQueryAnswer(answer);
      return;
    }

    // If intent is RECORD (e.g. "Sale 300 cash")
    if (parsed.amount && parsed.type && parsed.paymentMethod) {
      setQueryAnswer(null);

      const created = await ledgerService.addTransaction({
        type: parsed.type,
        amount: parsed.amount,
        paymentMethod: parsed.paymentMethod,
        partyName: parsed.partyName,
        rawSpeech: transcript,
      });

      setLastTx(created);
      ttsPlayer.speakConfirmation(created);
    } else {
      // Ambiguous speech notice
      const msg = `Samajh nahi aaya: "${transcript}". Kripya amount aur cash/upi bolein.`;
      setQueryAnswer(msg);
      ttsPlayer.speak(msg);
    }
  };

  const {
    isListening,
    isProcessing,
    transcript,
    audioLevel,
    error,
    lang,
    toggleLanguage,
    startListening,
    stopListening,
  } = usePushToTalk({
    onResult: handleSpeechResult,
  });

  const handleUndo = async (id: number) => {
    const success = await ledgerService.undoTransaction(id);
    if (success) {
      setLastTx(null);
      ttsPlayer.speakUndo();
    }
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    ttsPlayer.setMuted(next);
  };

  const handleTextInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    handleSpeechResult(textInput);
    setTextInput('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between max-w-lg mx-auto border-x border-slate-800 shadow-2xl relative pb-32">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center font-black text-slate-950 text-base shadow-md">
            K
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight text-slate-100 flex items-center gap-1.5">
              <span>KaamNote</span>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase">
                Prototype
              </span>
            </h1>
            <p className="text-[11px] text-slate-400">Aapki Dukan Ka Digital Hisaab</p>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsKhataOpen(true)}
            title="Customer Khata"
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Khata</span>
          </button>

          <button
            type="button"
            onClick={toggleMute}
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            className={`p-2 rounded-xl border transition-colors ${
              isMuted
                ? 'bg-rose-950/40 border-rose-500/40 text-rose-400'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Body */}
      <main className="p-4 space-y-4 flex-1 overflow-y-auto">
        {/* Error notification */}
        {error && (
          <div className="p-3 bg-amber-950/50 border border-amber-500/50 rounded-xl text-amber-200 text-xs flex items-start gap-2 shadow-md">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold block">{error}</span>
              <span className="text-[11px] text-amber-300/80 mt-0.5 block">
                Agar mic access me dikkat ho, toh niche diye gaye testing chips ya text input ka upayog karein.
              </span>
            </div>
          </div>
        )}

        {/* Conversational Query Answer Card */}
        {queryAnswer && (
          <div className="p-3.5 bg-gradient-to-r from-emerald-950/70 to-slate-900 border border-emerald-500/50 rounded-2xl shadow-lg flex items-start gap-2.5 animate-in fade-in duration-200">
            <MessageSquare className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                KaamNote Hisaab Answer
              </span>
              <p className="text-sm font-semibold text-slate-100 mt-0.5">{queryAnswer}</p>
            </div>
            <button
              type="button"
              onClick={() => setQueryAnswer(null)}
              className="text-slate-400 hover:text-slate-200 text-xs font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Daily Stats Overview */}
        <DailyStatsBar summary={dailySummary} />

        {/* Manual Speech/Text Input Box */}
        <form onSubmit={handleTextInputSubmit} className="flex gap-2">
          <input
            type="text"
            placeholder='Bolein ya likhein: "Sale 300 cash", "Dhai sau upi"...'
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            className="flex-1 bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors shadow-inner"
          />
          <button
            type="submit"
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1 transition-transform active:scale-95 shadow-md shrink-0 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </form>

        {/* Quick Voice Simulation Chips for Instant Testing */}
        <div className="bg-slate-900/60 border border-slate-800 p-3 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold px-0.5">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Quick Voice Testing Chips:</span>
            </span>
            <button
              type="button"
              onClick={() => ledgerService.seedDemoData()}
              className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-2.5 h-2.5" /> Reset Demo
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => handleSpeechResult('Sale 300 rupees cash')}
              className="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-300 rounded-lg active:scale-95 transition-transform cursor-pointer"
            >
              "Sale ₹300 Cash"
            </button>
            <button
              type="button"
              onClick={() => handleSpeechResult('Dhai sau rupaye upi')}
              className="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-purple-300 rounded-lg active:scale-95 transition-transform cursor-pointer"
            >
              "Dhai Sau UPI (₹250)"
            </button>
            <button
              type="button"
              onClick={() => handleSpeechResult('Ramesh 500 udhaar')}
              className="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 rounded-lg active:scale-95 transition-transform cursor-pointer"
            >
              "Ramesh ₹500 Udhaar"
            </button>
            <button
              type="button"
              onClick={() => handleSpeechResult('Ramesh jama 200')}
              className="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-blue-300 rounded-lg active:scale-95 transition-transform cursor-pointer"
            >
              "Ramesh Jama ₹200"
            </button>
            <button
              type="button"
              onClick={() => handleSpeechResult('Chai 40 rupaye kharcha')}
              className="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-rose-300 rounded-lg active:scale-95 transition-transform cursor-pointer"
            >
              "Chai ₹40 Kharcha"
            </button>
            <button
              type="button"
              onClick={() => handleSpeechResult('Aaj ki total sale kitni hui')}
              className="text-xs px-2.5 py-1 bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 rounded-lg active:scale-95 transition-transform font-bold cursor-pointer"
            >
              "Aaj ki sale kitni hui?" 🎤
            </button>
            <button
              type="button"
              onClick={() => handleSpeechResult('Ramesh ka hisaab dikhao')}
              className="text-xs px-2.5 py-1 bg-amber-950/70 border border-amber-500/40 text-amber-300 rounded-lg active:scale-95 transition-transform font-bold cursor-pointer"
            >
              "Ramesh hisaab dikhao" 👤
            </button>
          </div>
        </div>

        {/* Ledger Transaction Feed */}
        <TransactionFeed
          transactions={transactions}
          onDeleteTransaction={(id) => handleUndo(id)}
        />
      </main>

      {/* Sticky Bottom Voice Dock */}
      <footer className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-slate-900/95 backdrop-blur-md border-t border-slate-800 py-3.5 px-6 z-30">
        <PttButton
          isListening={isListening}
          isProcessing={isProcessing}
          audioLevel={audioLevel}
          transcript={transcript}
          lang={lang}
          onToggleLang={toggleLanguage}
          onStart={startListening}
          onStop={stopListening}
        />
      </footer>

      {/* Floating Undo Toast (Active for 8s after each entry) */}
      <UndoToast
        lastTransaction={lastTx}
        onUndo={handleUndo}
        onDismiss={() => setLastTx(null)}
      />

      {/* Customer Khata Modal */}
      <CustomerKhataModal
        isOpen={isKhataOpen}
        onClose={() => setIsKhataOpen(false)}
      />
    </div>
  );
}

export default App;
