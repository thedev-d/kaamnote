import type { ParsedSpeechResult, TransactionType, PaymentMethod } from '../../types/ledger';

// Map Devanagari numerals to ASCII digits
const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
};

export function convertDevanagariDigits(text: string): string {
  return text.replace(/[०-९]/g, (char) => DEVANAGARI_DIGITS[char] || char);
}

const HINDI_NUMBER_MAP: Record<string, number> = {
  // Colloquial compounds (Hinglish + Devanagari)
  'dhai sau': 250,
  'dhai so': 250,
  'ढाई सौ': 250,
  'dedh sau': 150,
  'dedh so': 150,
  'डेढ़ सौ': 150,
  'sawa sau': 125,
  'सवा सौ': 125,
  'paune do sau': 175,
  'पौने दो सौ': 175,
  'paune teen sau': 275,
  'पौने तीन सौ': 275,
  'dhai hazaar': 2500,
  'dhai hazar': 2500,
  'ढाई हजार': 2500,
  'ढाई हज़ार': 2500,
  'dedh hazaar': 1500,
  'dedh hazar': 1500,
  'डेढ़ हजार': 1500,
  'char sau': 400,
  'chaar sau': 400,
  'tarso': 400,
  'paanch sau': 500,
  'panch sau': 500,
  'panzo sau': 500,
  'panzo': 500,

  // Single numbers & tens (Hinglish)
  ek: 1,
  do: 2,
  teen: 3,
  char: 4,
  chaar: 4,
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
  so: 100,
  hazaar: 1000,
  hazar: 1000,
  lakh: 100000,
  laakh: 100000,

  // Devanagari words
  'एक': 1,
  'दो': 2,
  'तीन': 3,
  'चार': 4,
  'पाँच': 5,
  'पांच': 5,
  'छह': 6,
  'छः': 6,
  'सात': 7,
  'आठ': 8,
  'नौ': 9,
  'दस': 10,
  'ग्यारह': 11,
  'बारह': 12,
  'तेरह': 13,
  'चौदह': 14,
  'पंद्रह': 15,
  'सोलह': 16,
  'सत्रह': 17,
  'अट्ठारह': 18,
  'उन्नीस': 19,
  'बीस': 20,
  'पच्चीस': 25,
  'तीस': 30,
  'पैंतीस': 35,
  'चालीस': 40,
  'पैंतालीस': 45,
  'पचास': 50,
  'पचपन': 55,
  'साठ': 60,
  'सत्तर': 70,
  'अस्सी': 80,
  'नब्बे': 90,
  'सौ': 100,
  'हजार': 1000,
  'हज़ार': 1000,
  'लाख': 100000,
};

/**
 * Normalizes colloquial words and extracts amounts from text.
 */
export function extractAmount(text: string): number | undefined {
  // Convert Devanagari digits (०-९) to ASCII
  const textWithAsciiDigits = convertDevanagariDigits(text);
  const clean = textWithAsciiDigits.toLowerCase().replace(/,/g, '');

  // 1. Check direct compound matches like "dhai sau", "dedh hazaar", "ढाई सौ"
  for (const [phrase, value] of Object.entries(HINDI_NUMBER_MAP)) {
    if (phrase.includes(' ') && clean.includes(phrase)) {
      return value;
    }
  }

  // 2. Check for numeric digits like "300", "500.00", "₹1200", "Rs 50", "40"
  const digitMatch = clean.match(/(?:(?:rs\.?|inr|₹|rupees?|rupaye?|rupya|रुपये|रुपए)\s*)?(\d+(?:\.\d+)?)/i);
  if (digitMatch && digitMatch[1]) {
    const val = parseFloat(digitMatch[1]);
    if (!isNaN(val) && val > 0) return Math.round(val);
  }

  // 3. Check for single Hindi/vernacular words
  for (const [word, value] of Object.entries(HINDI_NUMBER_MAP)) {
    if (!word.includes(' ')) {
      const regex = new RegExp(`(?:^|[\\s.,!?;:])${word}(?:$|[\\s.,!?;:])`, 'i');
      if (regex.test(clean)) {
        // Look for multipliers like "do sau" (200), "teen hazaar" (3000), "दो सौ"
        const multiMatch = clean.match(
          new RegExp(`(\\d+|ek|do|teen|char|chaar|paanch|panch|chhe|che|saat|aath|nau|das|एक|दो|तीन|चार|पाँच|पांच|छह|सात|आठ|नौ|दस)\\s+${word}`, 'i')
        );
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
 * Extracts party, customer or expense item name from speech.
 */
export function extractPartyName(text: string, type: TransactionType): string | undefined {
  const textWithAsciiDigits = convertDevanagariDigits(text);
  const clean = textWithAsciiDigits.replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, ' ').trim();

  // Comprehensive stop words list
  const stopWords = new Set([
    // Sales keywords & mis-transcriptions
    'sale', 'sales', 'sail', 'sel', "c'il", 'bikri', 'becha', 'bechi', 'beche', 'सेल', 'बिक्री',

    // Payment modes & mis-transcriptions
    'cash', 'gash', 'kash', 'ges', 'nagad', 'rokhad', 'rokda', 'कैश', 'नकद',
    'upi', 'online', 'gpay', 'googlepay', 'phonepe', 'paytm', 'qr', 'scanner', 'यूपीआई',

    // Currencies & units
    'rupaye', 'rupees', 'rupee', 'rupya', 'rs', 'inr', 'रुपये', 'रुपए',

    // Credit (Udhaar) keywords & mis-transcriptions
    'udhaar', 'udhar', 'udaar', 'udar', 'oudhar', 'baki', 'baaki', 'baqi', 'credit', 'khata', 'उधार', 'बाकी', 'खाता',

    // Repayment keywords
    'jama', 'wapas', 'wapis', 'repay', 'chuktaye', 'chukta', 'vasool', 'vasooli', 'जमा', 'वापस',

    // Expense keywords & mis-transcriptions (like "kurta", "kertia")
    'kharcha', 'kharch', 'karcha', 'kurta', 'kertia', 'expense', 'expenses', 'bill', 'खर्चा', 'खर्च',

    // Grammar particles & fillers
    'a', 'ji', 'aa', 'aah', 'ah', 'to', 'bhi',
    'ka', 'ki', 'ke', 'ko', 'se', 'ne', 'mein', 'diye', 'liye', 'diya', 'liya', 'hua', 'hui',
    'likh', 'do', 'aaj', 'kal', 'parson', 'pe', 'par', 'hai', 'kya', 'tha', 'the',
    'please', 'note', 'karo', 'kar', 'lo', 'de', 'bhai',
    'का', 'की', 'के', 'को', 'से', 'ने', 'में', 'दिए', 'लिए', 'दिया', 'लिया', 'हुआ', 'हुई',
    'लिख', 'दो', 'आज', 'कल', 'पे', 'पर', 'है', 'क्या', 'था', 'करो',

    // Query words
    'hisaab', 'hisab', 'dikhao', 'batao', 'total', 'kitna', 'kitni', 'kitini', 'kitinie', 'kitti', 'kitta',
    'summary', 'bataiye', 'कितना', 'कितनी', 'हिसाब', 'दिखाओ', 'बताओ',

    // Numbers (Hinglish & Devanagari)
    'ek', 'do', 'teen', 'char', 'chaar', 'paanch', 'panch', 'panzo', 'chhe', 'che', 'saat', 'aath', 'nau', 'das',
    'gyarah', 'barah', 'terah', 'chaudah', 'pandrah', 'solah', 'satrah', 'atharah', 'unnis', 'bees',
    'pachees', 'tees', 'paintis', 'challis', 'chalis', 'pentalis', 'pachas', 'pachpan',
    'saath', 'sath', 'pasath', 'sattar', 'assi', 'nabbe', 'sau', 'so', 'hazaar', 'hazar', 'lakh', 'laakh',
    'dhai', 'dedh', 'sawa', 'paune', 'tarso',
    'एक', 'दो', 'तीन', 'चार', 'पाँच', 'पांच', 'छह', 'छः', 'सात', 'आठ', 'नौ', 'दस',
    'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अट्ठारह', 'उन्नीस', 'बीस',
    'पच्चीस', 'तीस', 'पैंतीस', 'चालीस', 'पैंतालीस', 'पचास', 'पचपन',
    'साठ', 'सत्तर', 'अस्सी', 'नब्बे', 'सौ', 'हजार', 'हज़ार', 'लाख',
  ]);

  const words = clean
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 0 && !stopWords.has(w.toLowerCase()) && isNaN(Number(w)));

  if (words.length > 0) {
    // Return capitalized party/item name
    return words
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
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
  const lower = convertDevanagariDigits(text).toLowerCase();

  // 1. Detect QUERY intent
  const isQuery =
    lower.includes('kitna') ||
    lower.includes('kitni') ||
    lower.includes('kitini') ||
    lower.includes('kitinie') ||
    lower.includes('kitne') ||
    lower.includes('kitti') ||
    lower.includes('kitta') ||
    lower.includes('total') ||
    lower.includes('hisaab') ||
    lower.includes('hisab') ||
    lower.includes('dikhao') ||
    lower.includes('batao') ||
    lower.includes('bataiye') ||
    lower.includes('summary') ||
    lower.includes('baki') ||
    lower.includes('baaki') ||
    lower.includes('कितना') ||
    lower.includes('कितनी') ||
    lower.includes('कितने') ||
    lower.includes('हिसाब') ||
    lower.includes('दिखाओ') ||
    lower.includes('बताओ') ||
    // Common Whisper phonetic mangles for "Aaj ki sale kitni hui"
    /(?:a\s*ji|aah|a\s*ja).*sail/i.test(lower);

  // If query indicators present and it's not a record command like "udhaar likh do"
  const isRecordCommand = lower.includes('likh') || lower.includes('darj') || lower.includes('note kar');

  if (isQuery && !isRecordCommand) {
    const partyName = extractPartyName(text, 'SALE');
    let queryTarget = 'total_sale';

    if (partyName && (lower.includes('hisaab') || lower.includes('hisab') || lower.includes('batao') || lower.includes('dikhao') || lower.includes('khata'))) {
      queryTarget = 'customer_balance';
    } else if (lower.includes('cash') || lower.includes('gash') || lower.includes('kash') || lower.includes('nagad') || lower.includes('कैश') || lower.includes('नकद')) {
      queryTarget = 'cash_in_hand';
    } else if (lower.includes('upi') || lower.includes('online') || lower.includes('gpay') || lower.includes('phonepe') || lower.includes('paytm') || lower.includes('यूपीआई')) {
      queryTarget = 'total_upi';
    } else if (lower.includes('udhaar') || lower.includes('udhar') || lower.includes('udaar') || lower.includes('udar') || lower.includes('oudhar') || lower.includes('baki') || lower.includes('baaki') || lower.includes('उधार') || lower.includes('बाकी')) {
      queryTarget = 'customer_balance';
    } else if (lower.includes('kharcha') || lower.includes('kharch') || lower.includes('karcha') || lower.includes('kurta') || lower.includes('kertia') || lower.includes('expense') || lower.includes('खर्चा') || lower.includes('खर्च')) {
      queryTarget = 'total_expenses';
    }

    let dateQuery = 'today';
    if (lower.includes('kal') || lower.includes('कल')) {
      dateQuery = 'yesterday';
    }

    return {
      rawTranscript: text,
      intent: 'QUERY',
      queryTarget,
      dateQuery,
      partyName,
      confidence: 0.95,
    };
  }

  // 2. Detect Transaction Type
  let type: TransactionType = 'SALE';

  const hasUdhaarKeywords =
    lower.includes('udhaar') ||
    lower.includes('udhar') ||
    lower.includes('udaar') ||
    lower.includes('udar') ||
    lower.includes('oudhar') ||
    lower.includes('credit') ||
    lower.includes('baki') ||
    lower.includes('baaki') ||
    lower.includes('baqi') ||
    lower.includes('khata') ||
    lower.includes('उधार') ||
    lower.includes('बाकी') ||
    lower.includes('खाता');

  const hasRepayKeywords =
    lower.includes('jama') ||
    lower.includes('wapas') ||
    lower.includes('wapis') ||
    lower.includes('repay') ||
    lower.includes('chuktaye') ||
    lower.includes('chukta') ||
    lower.includes('paise de') ||
    lower.includes('mil gaya') ||
    lower.includes('mil gaye') ||
    lower.includes('vasooli') ||
    lower.includes('vasool') ||
    lower.includes('जमा') ||
    lower.includes('वापस') ||
    lower.includes('वसूल');

  const hasExpenseKeywords =
    lower.includes('kharcha') ||
    lower.includes('kharch') ||
    lower.includes('karcha') ||
    lower.includes('kurta') || // Phonetic Whisper mis-hearing for "kharcha"
    lower.includes('kertia') || // Phonetic Whisper mis-hearing for "kharcha"
    lower.includes('expense') ||
    lower.includes('expenses') ||
    lower.includes('bill') ||
    lower.includes('chai') ||
    lower.includes('petrol') ||
    lower.includes('diesel') ||
    lower.includes('kiraya') ||
    lower.includes('nashta') ||
    lower.includes('khana') ||
    lower.includes('doodh') ||
    lower.includes('बिजली') ||
    lower.includes('किराया') ||
    lower.includes('पेट्रोल') ||
    lower.includes('चाय') ||
    lower.includes('खर्चा') ||
    lower.includes('खर्च');

  if (hasRepayKeywords) {
    type = 'UDHAAR_COLLECTED';
  } else if (hasUdhaarKeywords) {
    type = 'UDHAAR_GIVEN';
  } else if (hasExpenseKeywords) {
    type = 'EXPENSE';
  } else {
    type = 'SALE';
  }

  // 3. Detect Payment Method
  let paymentMethod: PaymentMethod = 'CASH';
  const hasUpiKeywords =
    lower.includes('upi') ||
    lower.includes('online') ||
    lower.includes('gpay') ||
    lower.includes('google pay') ||
    lower.includes('phonepe') ||
    lower.includes('phone pe') ||
    lower.includes('paytm') ||
    lower.includes('qr') ||
    lower.includes('scanner') ||
    lower.includes('यूपीआई') ||
    lower.includes('ऑनलाइन');

  if (hasUpiKeywords) {
    paymentMethod = 'UPI';
  } else if (type === 'UDHAAR_GIVEN') {
    paymentMethod = 'UDHAAR';
  } else {
    paymentMethod = 'CASH';
  }

  // 4. Extract Amount & Party Name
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