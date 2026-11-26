import type { ParsedSpeechResult, TransactionType, PaymentMethod, SpeechIntent } from '../../types/ledger';

const HINDI_NUMBER_MAP: Record<string, number> = {
  // Colloquial compounds
  'dhai sau': 250,
  'dedh sau': 150,
  'sawa sau': 125,
  'paune do sau': 175,
  'paune teen sau': 275,
  'dhai hazaar': 2500,
  'dedh hazaar': 1500,

  // Single numbers & tens
  ek: 1,
  do: 2,
  teen: 3,
  char: 4,
  paanch: 5,
  panch: 5,
  chhe: 6,
  che: 6,
  saat: 7,
  aath: 8,
  nau: 9,
  das: 10,
  gyarah: 11,
  barah: 12,
  terah: 13,
  chaudah: 14,
  pandrah: 15,
  solah: 16,
  satrah: 17,
  atharah: 18,
  unnis: 19,
  bees: 20,
  pachees: 25,
  tees: 30,
  paintis: 35,
  challis: 40,
  chalis: 40,
  pentalis: 45,
  pachas: 50,
  pachpan: 55,
  saath: 60,
  sath: 60,
  pasath: 65,
  sattar: 70,
  assi: 80,
  nabbe: 90,
  sau: 100,
  hazaar: 1000,
  hazar: 1000,
  lakh: 100000,
};

/**
 * Normalizes colloquial words and extracts amounts from text.
 */
export function extractAmount(text: string): number | undefined {
  const clean = text.toLowerCase().replace(/,/g, '');

  // 1. Check direct compound matches like "dhai sau", "dedh hazaar"
  for (const [phrase, value] of Object.entries(HINDI_NUMBER_MAP)) {
    if (phrase.includes(' ') && clean.includes(phrase)) {
      return value;
    }
  }

  // 2. Check for numeric digits like "300", "500.00", "₹1200", "Rs 50"
  const digitMatch = clean.match(/(?:(?:rs\.?|inr|₹|rupees?|rupaye?)\s*)?(\d+(?:\.\d+)?)/i);
  if (digitMatch && digitMatch[1]) {
    const val = parseFloat(digitMatch[1]);
    if (!isNaN(val) && val > 0) return Math.round(val);
  }

  // 3. Check for single Hindi/vernacular words
  for (const [word, value] of Object.entries(HINDI_NUMBER_MAP)) {
    if (!word.includes(' ')) {
      const regex = new RegExp(`\\b${word}\\b`, 'i');
      if (regex.test(clean)) {
        // Look for multipliers like "do sau" (200), "teen hazaar" (3000)
        const multiMatch = clean.match(new RegExp(`(\\d+|ek|do|teen|char|paanch|chhe|saat|aath|nau|das)\\s+${word}`, 'i'));
        if (multiMatch && multiMatch[1]) {
          const multVal = isNaN(Number(multiMatch[1]))
            ? HINDI_NUMBER_MAP[multiMatch[1].toLowerCase()] || 1
            : Number(multiMatch[1]);
          return multVal * value;
        }
        return value;
      }
    }
  }

  return undefined;
}

/**
 * Extracts party or customer name from speech.
 */
export function extractPartyName(text: string, type: TransactionType): string | undefined {
  const clean = text.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, ' ').trim();

  // Common stop words to strip out
  const stopWords = new Set([
    'sale', 'bikri', 'cash', 'nagad', 'upi', 'online', 'rupaye', 'rupees', 'rs', 'inr',
    'udhaar', 'udhar', 'jama', 'wapas', 'kharcha', 'expense', 'ka', 'ki', 'ke', 'ko',
    'se', 'ne', 'mein', 'diye', 'liye', 'hua', 'hui', 'likh', 'do', 'aaj', 'kal',
    'please', 'note', 'karo', 'kar', 'lo', 'pe', 'par',
    'hisaab', 'hisab', 'dikhao', 'batao', 'total', 'kitna', 'kitni', 'baki', 'kya', 'hai',
    // Number words
    'ek', 'do', 'teen', 'char', 'paanch', 'panch', 'chhe', 'che', 'saat', 'aath', 'nau', 'das',
    'gyarah', 'barah', 'terah', 'chaudah', 'pandrah', 'solah', 'satrah', 'atharah', 'unnis', 'bees',
    'pachees', 'tees', 'paintis', 'challis', 'chalis', 'pentalis', 'pachas', 'pachpan',
    'saath', 'sath', 'pasath', 'sattar', 'assi', 'nabbe', 'sau', 'hazaar', 'hazar', 'lakh',
    'dhai', 'dedh', 'sawa', 'paune'
  ]);

  const words = clean.split(/\s+/).filter((w) => !stopWords.has(w.toLowerCase()) && isNaN(Number(w)));

  if (words.length > 0) {
    // Return capitalized party name
    return words
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }

  if (type === 'EXPENSE') return 'Shop Kharcha';
  return undefined;
}

/**
 * Parses raw speech utterance into a structured transaction or hisaab query.
 */
export function parseSpeech(transcript: string): ParsedSpeechResult {
  const text = transcript.trim();
  const lower = text.toLowerCase();

  // Detect QUERY intent
  const isQuery =
    lower.includes('kitna') ||
    lower.includes('kitni') ||
    lower.includes('total') ||
    lower.includes('hisaab') ||
    lower.includes('dikhao') ||
    lower.includes('batao') ||
    lower.includes('summary') ||
    lower.includes('baki');

  if (isQuery && !lower.includes('likh') && !lower.includes('darj')) {
    let queryTarget = 'total_sale';
    if (lower.includes('cash')) queryTarget = 'cash_in_hand';
    else if (lower.includes('upi')) queryTarget = 'total_upi';
    else if (lower.includes('udhaar') || lower.includes('baki')) queryTarget = 'customer_balance';
    else if (lower.includes('kharcha')) queryTarget = 'total_expenses';

    let dateQuery = 'today';
    if (lower.includes('kal')) dateQuery = 'yesterday';

    return {
      rawTranscript: text,
      intent: 'QUERY',
      queryTarget,
      dateQuery,
      partyName: extractPartyName(text, 'SALE'),
      confidence: 0.9,
    };
  }

  // Detect Transaction Type
  let type: TransactionType = 'SALE';

  if (lower.includes('udhaar') || lower.includes('udhar') || lower.includes('credit') || lower.includes('baki')) {
    type = 'UDHAAR_GIVEN';
  } else if (lower.includes('jama') || lower.includes('wapas') || lower.includes('repay') || lower.includes('chuktaye') || lower.includes('paise de')) {
    type = 'UDHAAR_COLLECTED';
  } else if (lower.includes('kharcha') || lower.includes('expense') || lower.includes('bill') || lower.includes('chai') || lower.includes('petrol') || lower.includes('kiraya')) {
    type = 'EXPENSE';
  } else {
    type = 'SALE';
  }

  // Detect Payment Method
  let paymentMethod: PaymentMethod = 'CASH';
  if (lower.includes('upi') || lower.includes('online') || lower.includes('gpay') || lower.includes('phonepe') || lower.includes('paytm') || lower.includes('qr') || lower.includes('scanner')) {
    paymentMethod = 'UPI';
  } else if (type === 'UDHAAR_GIVEN') {
    paymentMethod = 'UDHAAR';
  } else {
    paymentMethod = 'CASH';
  }

  // Extract Amount
  const amount = extractAmount(text);
  const partyName = extractPartyName(text, type);

  const isMissingDetails = amount === undefined || amount <= 0;

  return {
    rawTranscript: text,
    intent: 'RECORD',
    type,
    amount,
    paymentMethod,
    partyName,
    confidence: isMissingDetails ? 0.4 : 0.95,
    isMissingDetails,
    missingField: isMissingDetails ? 'amount' : undefined,
  };
}
