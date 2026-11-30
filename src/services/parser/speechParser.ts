import type { ParsedSpeechResult, TransactionType, PaymentMethod } from '../../types/ledger';

// Map Devanagari numerals to ASCII digits
const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
};

export function convertDevanagariDigits(text: string): string {
  return text.replace(/[०-९]/g, (char) => DEVANAGARI_DIGITS[char] || char);
}

/**
 * Normalizes spaced out digits produced by speech engines
 * e.g. "5 0 0" -> "500", "3 0 0" -> "300", "4 0" -> "40"
 */
export function normalizeSpacedDigits(text: string): string {
  return text.replace(/\b(\d)(?:\s+(\d))+\b/g, (match) => match.replace(/\s+/g, ''));
}

// Colloquial & Compound Number Phrases (Hindi, Hinglish, English, Devanagari)
const COLLOQUIAL_NUMBER_MAP: Record<string, number> = {
  // Colloquial fractional multipliers
  'dhai hazaar': 2500,
  'dhai hazar': 2500,
  'ढाई हजार': 2500,
  'ढाई हज़ार': 2500,
  'dedh hazaar': 1500,
  'dedh hazar': 1500,
  'डेढ़ हजार': 1500,
  'डेढ़ हज़ार': 1500,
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
  'paune tin sau': 275,
  'पौने तीन सौ': 275,
  'sawa do sau': 225,
  'paune char sau': 375,

  // Common Hindi hundred combinations
  'ek sau': 100,
  'एक सौ': 100,
  'do sau': 200,
  'दू सौ': 200,
  'दो सौ': 200,
  'teen sau': 300,
  'tin sau': 300,
  'tin so': 300,
  'teen so': 300,
  'तीन सौ': 300,
  'char sau': 400,
  'chaar sau': 400,
  'चार सौ': 400,
  'tarso': 400,
  'paanch sau': 500,
  'panch sau': 500,
  'panzo sau': 500,
  'panzo': 500,
  'पांच सौ': 500,
  'पाँच सौ': 500,
  'chhe sau': 600,
  'che sau': 600,
  'छह सौ': 600,
  'saat sau': 700,
  'सात सौ': 700,
  'aath sau': 800,
  'आठ सौ': 800,
  'nau sau': 900,
  'नौ सौ': 900,

  // Common Hindi thousand combinations
  'ek hazaar': 1000,
  'ek hazar': 1000,
  'एक हजार': 1000,
  'do hazaar': 2000,
  'do hazar': 2000,
  'दो हजार': 2000,
  'teen hazaar': 3000,
  'char hazaar': 4000,
  'paanch hazaar': 5000,
  'panch hazar': 5000,
  'पांच हजार': 5000,
  'das hazaar': 10000,
  'das hazar': 10000,
  'दस हजार': 10000,
};

// Units and teens (0-19)
const UNITS_MAP: Record<string, number> = {
  zero: 0, shunya: 0, 'शून्य': 0,
  one: 1, ek: 1, ik: 1, 'एक': 1,
  two: 2, do: 2, du: 2, 'दू': 2, 'दो': 2,
  three: 3, teen: 3, tin: 3, 'तीन': 3, 'तिन': 3,
  four: 4, char: 4, chaar: 4, 'चार': 4,
  five: 5, paanch: 5, panch: 5, panzo: 5, 'पाँच': 5, 'पांच': 5,
  six: 6, chhe: 6, che: 6, 'छह': 6, 'छः': 6, 'छ': 6,
  seven: 7, saat: 7, 'सात': 7,
  eight: 8, aath: 8, 'आठ': 8,
  nine: 9, nau: 9, 'नौ': 9,
  ten: 10, das: 10, dus: 10, 'दस': 10,
  eleven: 11, gyarah: 11, 'ग्यारह': 11,
  twelve: 12, barah: 12, 'बारह': 12,
  thirteen: 13, terah: 13, 'तेरह': 13,
  fourteen: 14, chaudah: 14, 'चौदह': 14,
  fifteen: 15, pandrah: 15, 'पंद्रह': 15,
  sixteen: 16, solah: 16, 'सोलह': 16,
  seventeen: 17, satrah: 17, 'सत्रह': 17,
  eighteen: 18, atharah: 18, 'अट्ठारह': 18,
  nineteen: 19, unnis: 19, 'उन्नीस': 19,
};

// Tens (20-99)
const TENS_MAP: Record<string, number> = {
  twenty: 20, bees: 20, bis: 20, 'बीस': 20,
  ikkees: 21, ikkis: 21, 'इक्कीस': 21,
  baees: 22, bais: 22, 'बाईस': 22,
  teees: 23, teis: 23, 'तेईस': 23,
  chaubees: 24, chaubis: 24, 'चौबीस': 24,
  twentyfive: 25, pachees: 25, pachis: 25, 'पच्चीस': 25,
  thirty: 30, tees: 30, tis: 30, 'तीस': 30,
  paintis: 35, paintees: 35, 'पैंतीस': 35,
  forty: 40, fourty: 40, chalis: 40, challis: 40, chaalees: 40, 'चालीस': 40,
  paintalis: 45, pentalis: 45, 'पैंतालीस': 45,
  fifty: 50, pachas: 50, pachaas: 50, 'पचास': 50,
  pachpan: 55, 'पचपन': 55,
  sixty: 60, saath: 60, sath: 60, 'साठ': 60,
  pasath: 65, paisath: 65, 'पैंसठ': 65,
  seventy: 70, sattar: 70, 'सत्तर': 70,
  pachhattar: 75, pichhattar: 75, 'पचहत्तर': 75,
  eighty: 80, assi: 80, 'अस्सी': 80,
  pachasi: 85, 'पचासी': 85,
  ninety: 90, nabbe: 90, nawwe: 90, 'नब्बे': 90,
  panchanve: 95, 'पचानवे': 95,
};

// Scales (Multipliers)
const SCALES_MAP: Record<string, number> = {
  hundred: 100, sau: 100, so: 100, soh: 100, saw: 100, 'सौ': 100,
  thousand: 1000, hazaar: 1000, hazar: 1000, hazir: 1000, 'हजार': 1000, 'हज़ार': 1000, k: 1000,
  lakh: 100000, laakh: 100000, lac: 100000, 'लाख': 100000,
  crore: 10000000, 'करोड़': 10000000,
};

/**
 * Parses contiguous natural language number tokens into an integer.
 * e.g. ["three", "hundred", "fifty"] -> 350
 * e.g. ["teen", "sau", "bees"] -> 320
 * e.g. ["two", "fifty"] -> 250
 */
function parseWordsToNumber(words: string[]): number | undefined {
  let total = 0;
  let current = 0;
  let foundAny = false;

  for (let i = 0; i < words.length; i++) {
    const w = words[i].toLowerCase();
    if (w === 'and') continue;

    if (SCALES_MAP[w]) {
      const scale = SCALES_MAP[w];
      if (current === 0) current = 1;
      if (scale >= 1000) {
        total += current * scale;
        current = 0;
      } else {
        current = current * scale;
      }
      foundAny = true;
    } else if (TENS_MAP[w]) {
      const val = TENS_MAP[w];
      // Handle colloquial shorthand: "one fifty" -> 150, "two fifty" -> 250
      if (current >= 1 && current <= 9) {
        current = current * 100 + val;
      } else {
        current += val;
      }
      foundAny = true;
    } else if (UNITS_MAP[w] !== undefined) {
      const val = UNITS_MAP[w];
      current += val;
      foundAny = true;
    } else {
      if (foundAny) break;
    }
  }

  total += current;
  return foundAny ? total : undefined;
}

/**
 * Normalizes colloquial words and extracts amounts from text.
 * Handles digits, spaced digits, English words, Hindi/Hinglish, and compound numbers.
 */
export function extractAmount(text: string): number | undefined {
  const textWithAsciiDigits = convertDevanagariDigits(text);
  let clean = textWithAsciiDigits.toLowerCase().replace(/,/g, ' ');

  // 1. Collapse spaced digits (e.g., "5 0 0" -> "500", "4 0" -> "40")
  clean = normalizeSpacedDigits(clean);

  // 2. Check direct colloquial compound matches (e.g. "dhai sau", "teen sau", "dedh hazar")
  for (const [phrase, value] of Object.entries(COLLOQUIAL_NUMBER_MAP)) {
    if (clean.includes(phrase)) {
      // Check if preceded or followed by additional tens/units e.g. "dhai sau pachas"
      const subTokens = clean.slice(clean.indexOf(phrase) + phrase.length).trim().split(/\s+/);
      if (subTokens.length > 0 && TENS_MAP[subTokens[0]]) {
        return value + TENS_MAP[subTokens[0]];
      }
      return value;
    }
  }

  // 3. Spelled-out digit words: "zero zero" -> "00", "double zero" -> "00"
  const digitWordsMap: Record<string, string> = {
    'zero zero zero': '000',
    'zero zero': '00',
    'double zero': '00',
    'triple zero': '000',
  };
  for (const [dw, rep] of Object.entries(digitWordsMap)) {
    clean = clean.replace(new RegExp(`\\b${dw}\\b`, 'g'), rep);
  }

  // 4. Digit + multiplier word (e.g. "5 sau" -> 500, "2 thousand" -> 2000, "1.5k" -> 1500)
  const digitScaleMatch = clean.match(
    /\b(\d+(?:\.\d+)?)\s*(sau|so|hundred|hazaar|hazar|thousand|k|lakh|laakh|lac|crore)\b/i
  );
  if (digitScaleMatch) {
    const num = parseFloat(digitScaleMatch[1]);
    const scaleWord = digitScaleMatch[2].toLowerCase();
    const mult = scaleWord === 'k' ? 1000 : SCALES_MAP[scaleWord] || 1;
    return Math.round(num * mult);
  }

  // 5. Numeric digits (e.g. "300", "500.00", "₹1200", "Rs 50", "40")
  const digitMatch = clean.match(
    /(?:(?:rs\.?|inr|₹|rupees?|rupaye?|rupya|रुपये|रुपए)\s*)?(\d+(?:\.\d+)?)/i
  );
  if (digitMatch && digitMatch[1]) {
    const val = parseFloat(digitMatch[1]);
    if (!isNaN(val) && val > 0) return Math.round(val);
  }

  // 6. Word-based number sequence (e.g. "three hundred", "one thousand fifty", "chalis")
  const tokens = clean.split(/\s+/).filter(Boolean);
  for (let i = 0; i < tokens.length; i++) {
    const parsed = parseWordsToNumber(tokens.slice(i));
    if (parsed !== undefined && parsed > 0) {
      return parsed;
    }
  }

  return undefined;
}

// Stop words for party / customer name extraction
const STOP_WORDS = new Set([
  // Sales keywords & mis-transcriptions
  'sale', 'sales', 'sail', 'sel', "c'il", 'bikri', 'becha', 'bechi', 'beche', 'sold', 'सेल', 'बिक्री',

  // Payment modes & mis-transcriptions
  'cash', 'gash', 'kash', 'ges', 'nagad', 'rokhad', 'rokda', 'कैश', 'नकद',
  'upi', 'online', 'gpay', 'googlepay', 'phonepe', 'paytm', 'qr', 'scanner', 'कार्ड', 'यूपीआई',

  // Currencies & units
  'rupaye', 'rupees', 'rupee', 'rupya', 'rupia', 'rs', 'inr', 'रुपये', 'रुपए', 'paise', 'paisa',

  // Credit (Udhaar) keywords & mis-transcriptions
  'udhaar', 'udhar', 'udaar', 'udar', 'oudhar', 'baki', 'baaki', 'baqi', 'credit', 'khata', 'due', 'उधार', 'बाकी', 'खाता',

  // Repayment keywords
  'jama', 'wapas', 'wapis', 'repay', 'chuktaye', 'chukta', 'vasool', 'vasooli', 'paid', 'returned', 'received', 'cleared', 'जमा', 'वापस', 'वसूल',

  // Expense keywords & mis-transcriptions
  'kharcha', 'kharch', 'karcha', 'kurta', 'kertia', 'expense', 'expenses', 'bill', 'spent', 'cost', 'खर्चा', 'खर्च',

  // Grammar particles & fillers
  'a', 'an', 'the', 'and', 'or', 'to', 'for', 'from', 'of', 'in', 'on', 'with',
  'ji', 'aa', 'aah', 'ah', 'bhi',
  'ka', 'ki', 'ke', 'ko', 'se', 'ne', 'mein', 'me', 'diye', 'liye', 'diya', 'liya', 'hua', 'hui',
  'likh', 'do', 'aaj', 'kal', 'parson', 'today', 'yesterday', 'tomorrow', 'pe', 'par', 'hai', 'kya', 'tha', 'the', 'thi',
  'please', 'note', 'karo', 'kar', 'lo', 'de', 'bhai', 'bhaiya', 'sir', 'sahab',
  'का', 'की', 'के', 'को', 'से', 'ने', 'में', 'दिए', 'लिए', 'दिया', 'लिया', 'हुआ', 'हुई',
  'लिख', 'दो', 'आज', 'कल', 'परसों', 'पे', 'पर', 'है', 'क्या', 'था', 'थी', 'थे', 'करो',

  // Query words
  'hisaab', 'hisab', 'dikhao', 'batao', 'total', 'kitna', 'kitni', 'kitne', 'kitini', 'kitinie', 'kitti', 'kitta',
  'summary', 'bataiye', 'how', 'much', 'what', 'is', 'are', 'balance', 'show', 'report',
  'कितना', 'कितनी', 'कितने', 'हिसाब', 'दिखाओ', 'बताओ',

  // English Number words
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
  'twenty', 'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four', 'twenty-five',
  'thirty', 'thirty-five', 'forty', 'fourty', 'forty-five', 'fifty', 'fifty-five',
  'sixty', 'sixty-five', 'seventy', 'seventy-five', 'eighty', 'eighty-five', 'ninety', 'ninety-five',
  'hundred', 'thousand', 'lakh', 'crore',

  // Hindi / Hinglish Number words
  'shunya', 'ek', 'ik', 'do', 'du', 'teen', 'tin', 'char', 'chaar', 'paanch', 'panch', 'panzo',
  'chhe', 'che', 'saat', 'aath', 'nau', 'das', 'dus',
  'gyarah', 'barah', 'terah', 'chaudah', 'pandrah', 'solah', 'satrah', 'atharah', 'unnis',
  'bees', 'bis', 'ikkees', 'ikkis', 'baees', 'bais', 'teees', 'teis', 'chaubees', 'chaubis',
  'pachees', 'pachis', 'tees', 'tis', 'paintis', 'paintees',
  'challis', 'chalis', 'chaalees', 'paintalis', 'pentalis',
  'pachas', 'pachaas', 'pachpan', 'saath', 'sath', 'pasath', 'paisath',
  'sattar', 'pachhattar', 'pichhattar', 'assi', 'pachasi', 'nabbe', 'nawwe', 'panchanve',
  'sau', 'so', 'soh', 'saw', 'hazaar', 'hazar', 'lakh', 'laakh', 'lac', 'crore',
  'dhai', 'dedh', 'sawa', 'paune', 'tarso',

  // Devanagari numbers
  'एक', 'दो', 'दू', 'तीन', 'तिन', 'चार', 'पाँच', 'पांच', 'छह', 'छः', 'छ', 'सात', 'आठ', 'नौ', 'दस',
  'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अट्ठारह', 'उन्नीस', 'बीस',
  'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस', 'तीस', 'पैंतीस', 'चालीस', 'पैंतालीस', 'पचास', 'पचपन',
  'साठ', 'सत्तर', 'अस्सी', 'नब्बे', 'सौ', 'हजार', 'हज़ार', 'लाख', 'करोड़', 'ढाई', 'डेढ़', 'सवा', 'पौने'
]);

/**
 * Extracts party, customer or expense item name from speech.
 */
export function extractPartyName(text: string, type: TransactionType): string | undefined {
  const textWithAsciiDigits = convertDevanagariDigits(text);
  // Normalize spaced digits first so they don't leave rogue single digits
  let clean = normalizeSpacedDigits(textWithAsciiDigits);
  clean = clean.replace(/[.,/#!$%^&*;:{}=\-_`~()?"'\\]/g, ' ').trim();

  const words = clean
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 0 && !STOP_WORDS.has(w.toLowerCase()) && isNaN(Number(w)) && !/^\d+(?:\.\d+)?k$/i.test(w));

  if (words.length > 0) {
    // Return capitalized party/item name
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
    lower.includes('how much') ||
    lower.includes('what is') ||
    lower.includes('balance') ||
    lower.includes('show me') ||
    lower.includes('report') ||
    lower.includes('status') ||
    lower.includes('कितना') ||
    lower.includes('कितनी') ||
    lower.includes('कितने') ||
    lower.includes('हिसाब') ||
    lower.includes('दिखाओ') ||
    lower.includes('बताओ') ||
    // Common Whisper phonetic mangles for "Aaj ki sale kitni hui"
    /(?:a\s*ji|aah|a\s*ja).*sail/i.test(lower);

  // If query indicators present and it's not an explicit record command like "udhaar likh do"
  const isRecordCommand =
    lower.includes('likh') ||
    lower.includes('darj') ||
    lower.includes('note') ||
    lower.includes('record') ||
    lower.includes('add');

  if (isQuery && !isRecordCommand) {
    const partyName = extractPartyName(text, 'SALE');
    let queryTarget = 'total_sale';

    if (
      partyName &&
      (lower.includes('hisaab') ||
        lower.includes('hisab') ||
        lower.includes('batao') ||
        lower.includes('dikhao') ||
        lower.includes('khata') ||
        lower.includes('balance') ||
        lower.includes('due'))
    ) {
      queryTarget = 'customer_balance';
    } else if (
      lower.includes('cash') ||
      lower.includes('gash') ||
      lower.includes('kash') ||
      lower.includes('nagad') ||
      lower.includes('कैश') ||
      lower.includes('नकद')
    ) {
      queryTarget = 'cash_in_hand';
    } else if (
      lower.includes('upi') ||
      lower.includes('online') ||
      lower.includes('gpay') ||
      lower.includes('phonepe') ||
      lower.includes('paytm') ||
      lower.includes('यूपीआई')
    ) {
      queryTarget = 'total_upi';
    } else if (
      lower.includes('udhaar') ||
      lower.includes('udhar') ||
      lower.includes('udaar') ||
      lower.includes('udar') ||
      lower.includes('oudhar') ||
      lower.includes('baki') ||
      lower.includes('baaki') ||
      lower.includes('credit') ||
      lower.includes('उधार') ||
      lower.includes('बाकी')
    ) {
      queryTarget = 'customer_balance';
    } else if (
      lower.includes('kharcha') ||
      lower.includes('kharch') ||
      lower.includes('karcha') ||
      lower.includes('kurta') ||
      lower.includes('kertia') ||
      lower.includes('expense') ||
      lower.includes('expenses') ||
      lower.includes('खर्चा') ||
      lower.includes('खर्च')
    ) {
      queryTarget = 'total_expenses';
    }

    let dateQuery = 'today';
    if (lower.includes('kal') || lower.includes('कल') || lower.includes('yesterday')) {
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
    lower.includes('borrow') ||
    lower.includes('lent') ||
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
    lower.includes('paid back') ||
    lower.includes('cleared') ||
    lower.includes('settled') ||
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
    lower.includes('kurta') ||
    lower.includes('kertia') ||
    lower.includes('expense') ||
    lower.includes('expenses') ||
    lower.includes('bill') ||
    lower.includes('chai') ||
    lower.includes('tea') ||
    lower.includes('petrol') ||
    lower.includes('diesel') ||
    lower.includes('kiraya') ||
    lower.includes('rent') ||
    lower.includes('nashta') ||
    lower.includes('khana') ||
    lower.includes('doodh') ||
    lower.includes('milk') ||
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
