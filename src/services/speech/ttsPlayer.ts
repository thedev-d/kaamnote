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

  public speak(_text: string) {
    // Completely silenced per user request (unpleasant voice playback removed)
  }

  /**
   * Voice confirmations removed per user preference.
   */
  public speakConfirmation(_tx: Transaction) {
    // Talkback confirmation removed
  }

  /**
   * Speaks rollback confirmation.
   */
  public speakUndo() {
    // Talkback confirmation removed
  }

  /**
   * Speaks daily hisaab query answer.
   */
  public speakQueryAnswer(_summary: DailySummary, _target?: string) {
    // Talkback query voice removed
  }
}

export const ttsPlayer = new TtsPlayer();
