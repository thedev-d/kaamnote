import type { Transaction, DailySummary } from '../../types/ledger';

class TtsPlayer {
  private isMuted: boolean = false;
  private selectedVoice: SpeechSynthesisVoice | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        this.selectVoice();
      };
      this.selectVoice();
    }
  }

  private selectVoice() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    // Prioritize Hindi or Indian English voice
    this.selectedVoice =
      voices.find((v) => v.lang === 'hi-IN' || v.lang === 'hi_IN') ||
      voices.find((v) => v.lang === 'en-IN' || v.name.toLowerCase().includes('india')) ||
      voices[0] ||
      null;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public speak(text: string) {
    if (this.isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel(); // Stop any pending speech
      const utterance = new SpeechSynthesisUtterance(text);
      if (this.selectedVoice) {
        utterance.voice = this.selectedVoice;
      }
      utterance.rate = 1.05; // Slightly brisk, natural speaking cadence
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Speech synthesis playback error:', err);
    }
  }

  /**
   * Generates and speaks natural Hindi confirmation for a transaction.
   */
  public speakConfirmation(tx: Transaction) {
    let message = '';
    const party = tx.partyName ? `${tx.partyName} ka ` : '';

    switch (tx.type) {
      case 'SALE':
        message = `Sale ${tx.amount} rupaye ${tx.paymentMethod === 'UPI' ? 'UPI' : 'cash'} darj ho gayi.`;
        break;
      case 'EXPENSE':
        message = `${tx.partyName || 'Dukan'} ${tx.amount} rupaye kharcha likh diya gaya.`;
        break;
      case 'UDHAAR_GIVEN':
        message = `${tx.partyName || 'Grahak'} ke ${tx.amount} rupaye udhaar likh diye gaye.`;
        break;
      case 'UDHAAR_COLLECTED':
        message = `${tx.partyName || 'Grahak'} se ${tx.amount} rupaye jama ho gaye.`;
        break;
      default:
        message = `${tx.amount} rupaye darj ho gaye.`;
    }

    this.speak(message);
  }

  /**
   * Speaks rollback confirmation.
   */
  public speakUndo() {
    this.speak('Pichla entry wapas le liya gaya.');
  }

  /**
   * Speaks daily hisaab query answer.
   */
  public speakQueryAnswer(summary: DailySummary, target?: string) {
    if (target === 'cash_in_hand') {
      this.speak(`Aaj cash in hand ${summary.totalCash} rupaye hai.`);
      return;
    }
    if (target === 'total_upi') {
      this.speak(`Aaj UPI se total ${summary.totalUpi} rupaye aaye hain.`);
      return;
    }
    if (target === 'total_expenses') {
      this.speak(`Aaj total kharcha ${summary.totalExpenses} rupaye hua hai.`);
      return;
    }

    // Default to total sales
    this.speak(
      `Aaj ki total sale ${summary.totalSales} rupaye hui, jisme ${summary.totalCash} cash aur ${summary.totalUpi} UPI hai.`
    );
  }
}

export const ttsPlayer = new TtsPlayer();
