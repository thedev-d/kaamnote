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
 * e.g. "5 0 0" -> "500", "2 5 7" -> "257", "4 0" -> "40"
 */
export function normalizeSpacedDigits(text: string): string {
  return text.replace(/\b(\d)(?:\s+(\d))+\b/g, (match) => match.replace(/\s+/g, ''));
}

// Single digits (0-9) in English, Hindi/Hinglish, and Devanagari
export const SINGLE_DIGIT_MAP: Record<string, number> = {
  // English
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,

  // Hindi / Hinglish
  shunya: 0,
  sunya: 0,
  ek: 1,
  ik: 1,
  do: 2,
  du: 2,
  teen: 3,
  tin: 3,
  char: 4,
  chaar: 4,
  paanch: 5,
  panch: 5,
  panzo: 5,
  chhe: 6,
  che: 6,
  saat: 7,
  aath: 8,
  nau: 9,

  // Devanagari
  'शून्य': 0,
  'एक': 1,
  'दो': 2,
  'दू': 2,
  'तीन': 3,
  'तिन': 3,
  'चार': 4,
  'पाँच': 5,
  'पांच': 5,
  'छह': 6,
  'छः': 6,
  'छ': 6,
  'सात': 7,
  'आठ': 8,
  'नौ': 9,
};

// Truly fractional colloquial multipliers that cannot be computed by direct multiplication
export const COLLOQUIAL_FRACTIONS: Record<string, number> = {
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
};

// Exhaustive dictionary of numbers 0 to 99 across English, Hindi/Hinglish, and Devanagari
export const NUMBERS_1_TO_99: Record<string, number> = {
  // 0-9
  zero: 0, shunya: 0, sunya: 0, 'शून्य': 0,
  one: 1, ek: 1, ik: 1, 'एक': 1,
  two: 2, do: 2, du: 2, 'दू': 2, 'दो': 2,
  three: 3, teen: 3, tin: 3, 'तीन': 3, 'तिन': 3,
  four: 4, char: 4, chaar: 4, 'चार': 4,
  five: 5, paanch: 5, panch: 5, panzo: 5, 'पाँच': 5, 'पांच': 5,
  six: 6, chhe: 6, che: 6, 'छह': 6, 'छः': 6, 'छ': 6,
  seven: 7, saat: 7, 'सात': 7,
  eight: 8, aath: 8, 'आठ': 8,
  nine: 9, nau: 9, 'नौ': 9,

  // 10-19
  ten: 10, das: 10, dus: 10, 'दस': 10,
  eleven: 11, gyarah: 11, ghyarah: 11, 'ग्यारह': 11,
  twelve: 12, barah: 12, baarah: 12, 'बारह': 12,
  thirteen: 13, terah: 13, 'तेरह': 13,
  fourteen: 14, chaudah: 14, chodah: 14, 'चौदह': 14,
  fifteen: 15, pandrah: 15, pandra: 15, 'पंद्रह': 15,
  sixteen: 16, solah: 16, sola: 16, 'सोलह': 16,
  seventeen: 17, satrah: 17, satra: 17, 'सत्रह': 17,
  eighteen: 18, atharah: 18, athara: 18, 'अट्ठारह': 18,
  nineteen: 19, unnis: 19, unnees: 19, 'उन्नीस': 19,

  // 20-29
  twenty: 20, bees: 20, bis: 20, 'बीस': 20,
  'twenty-one': 21, 'twenty one': 21, ikkees: 21, ikkis: 21, 'इक्कीस': 21,
  'twenty-two': 22, 'twenty two': 22, baees: 22, bais: 22, 'बाईस': 22,
  'twenty-three': 23, 'twenty three': 23, teees: 23, teis: 23, 'तेईस': 23,
  'twenty-four': 24, 'twenty four': 24, chaubees: 24, chaubis: 24, 'चौबीस': 24,
  'twenty-five': 25, 'twenty five': 25, pachees: 25, pachis: 25, 'पच्चीस': 25,
  'twenty-six': 26, 'twenty six': 26, chhabees: 26, chhabis: 26, 'छब्बीस': 26,
  'twenty-seven': 27, 'twenty seven': 27, sattaees: 27, sattais: 27, 'सत्ताईस': 27,
  'twenty-eight': 28, 'twenty eight': 28, atthaees: 28, atthais: 28, 'अट्ठाईस': 28,
  'twenty-nine': 29, 'twenty nine': 29, untees: 29, untis: 29, 'उनतीस': 29,

  // 30-39
  thirty: 30, tees: 30, tis: 30, 'तीस': 30,
  'thirty-one': 31, 'thirty one': 31, iktees: 31, iktis: 31, 'इकत्तीस': 31,
  'thirty-two': 32, 'thirty two': 32, battees: 32, battis: 32, 'बत्तीस': 32,
  'thirty-three': 33, 'thirty three': 33, tentees: 33, tentis: 33, 'तैंतीस': 33,
  'thirty-four': 34, 'thirty four': 34, chautees: 34, chautis: 34, 'चौंतीस': 34,
  'thirty-five': 35, 'thirty five': 35, paintis: 35, paintees: 35, 'पैंतीस': 35,
  'thirty-six': 36, 'thirty six': 36, chhattis: 36, chhattees: 36, 'छत्तीस': 36,
  'thirty-seven': 37, 'thirty seven': 37, saintees: 37, saintis: 37, 'सैंतीस': 37,
  'thirty-eight': 38, 'thirty eight': 38, adhtees: 38, adhtis: 38, 'अड़तीस': 38,
  'thirty-nine': 39, 'thirty nine': 39, untaalees: 39, untalis: 39, unchalis: 39, 'उनतालीस': 39, 'उनचालीस': 39,

  // 40-49
  forty: 40, fourty: 40, chalis: 40, challis: 40, chaalees: 40, 'चालीस': 40,
  'forty-one': 41, 'forty one': 41, iktalis: 41, iktallis: 41, 'इकतालीस': 41,
  'forty-two': 42, 'forty two': 42, bayalis: 42, byalis: 42, 'बयालीस': 42,
  'forty-three': 43, 'forty three': 43, taintalis: 43, taintallis: 43, 'तैंतालीस': 43,
  'forty-four': 44, 'forty four': 44, chavalis: 44, chauvalis: 44, chawalis: 44, 'चवालीस': 44,
  'forty-five': 45, 'forty five': 45, paintalis: 45, pentalis: 45, 'पैंतालीस': 45,
  'forty-six': 46, 'forty six': 46, chhiyalis: 46, chiyalis: 46, 'छियालीस': 46,
  'forty-seven': 47, 'forty seven': 47, saintalis: 47, sentalis: 47, 'सैंतालीस': 47,
  'forty-eight': 48, 'forty eight': 48, adhtalis: 48, ardhtalis: 48, 'अड़तालीस': 48,
  'forty-nine': 49, 'forty nine': 49, unchas: 49, unchass: 49, 'उनचास': 49,

  // 50-59 (including 57 sattavan / satavan / सत्तावन)
  fifty: 50, pachas: 50, pachaas: 50, 'पचास': 50,
  'fifty-one': 51, 'fifty one': 51, ikyavan: 51, ikyawan: 51, ikawan: 51, 'इक्यावन': 51,
  'fifty-two': 52, 'fifty two': 52, baavan: 52, bawan: 52, baawan: 52, 'बावन': 52,
  'fifty-three': 53, 'fifty three': 53, tirpan: 53, trepan: 53, 'तिरपन': 53, 'तिरेपन': 53,
  'fifty-four': 54, 'fifty four': 54, chauvan: 54, chawon: 54, chauwan: 54, 'चौवन': 54,
  'fifty-five': 55, 'fifty five': 55, pachpan: 55, pachawon: 55, 'पचपन': 55,
  'fifty-six': 56, 'fifty six': 56, chhappan: 56, chhapan: 56, 'छप्पन': 56,
  'fifty-seven': 57, 'fifty seven': 57, sattavan: 57, satavan: 57, sattawan: 57, satawan: 57, 'सत्तावन': 57,
  'fifty-eight': 58, 'fifty eight': 58, atthavan: 58, athavan: 58, atthawan: 58, 'अट्ठावन': 58,
  'fifty-nine': 59, 'fifty nine': 59, unsath: 59, unsat: 59, 'उनसठ': 59,

  // 60-69
  sixty: 60, saath: 60, sath: 60, 'साठ': 60,
  'sixty-one': 61, 'sixty one': 61, iksath: 61, iksat: 61, 'इकसठ': 61,
  'sixty-two': 62, 'sixty two': 62, baasath: 62, basath: 62, 'बासठ': 62,
  'sixty-three': 63, 'sixty three': 63, tirsath: 63, tarsath: 63, 'तिरसठ': 63,
  'sixty-four': 64, 'sixty four': 64, chausath: 64, chausat: 64, 'चौसठ': 64,
  'sixty-five': 65, 'sixty five': 65, pasath: 65, paisath: 65, 'पैंसठ': 65,
  'sixty-six': 66, 'sixty six': 66, chhiyasath: 66, chiyasath: 66, 'छियासठ': 66,
  'sixty-seven': 67, 'sixty seven': 67, sadsath: 67, sarsath: 67, 'सरसठ': 67,
  'sixty-eight': 68, 'sixty eight': 68, ardsath: 68, arsath: 68, 'अड़सठ': 68,
  'sixty-nine': 69, 'sixty nine': 69, unhattar: 69, unhatar: 69, unhatter: 69, 'उनहत्तर': 69,

  // 70-79
  seventy: 70, sattar: 70, satar: 70, 'सत्तर': 70,
  'seventy-one': 71, 'seventy one': 71, ikhattar: 71, ikhatter: 71, 'इकहत्तर': 71,
  'seventy-two': 72, 'seventy two': 72, bahattar: 72, bahatter: 72, 'बहत्तर': 72,
  'seventy-three': 73, 'seventy three': 73, tihattar: 73, tihatter: 73, 'तिहत्तर': 73,
  'seventy-four': 74, 'seventy four': 74, chauhattar: 74, chauhatter: 74, 'चौहत्तर': 74,
  'seventy-five': 75, 'seventy five': 75, pachhattar: 75, pichhattar: 75, 'पचहत्तर': 75,
  'seventy-six': 76, 'seventy six': 76, chhihattar: 76, chhihatter: 76, 'छिहत्तर': 76,
  'seventy-seven': 77, 'seventy seven': 77, sathattar: 77, satattar: 77, 'सतहत्तर': 77,
  'seventy-eight': 78, 'seventy eight': 78, athattar: 78, 'अठहत्तर': 78,
  'seventy-nine': 79, 'seventy nine': 79, unyasi: 79, unasi: 79, unassi: 79, 'उन्यासी': 79, 'उनासी': 79,

  // 80-89
  eighty: 80, assi: 80, asi: 80, 'अस्सी': 80,
  'eighty-one': 81, 'eighty one': 81, ikyasi: 81, ikyassi: 81, 'इक्यासी': 81,
  'eighty-two': 82, 'eighty two': 82, bayasi: 82, bayassi: 82, 'बयासी': 82,
  'eighty-three': 83, 'eighty three': 83, tirasi: 83, tirassi: 83, 'तिरासी': 83,
  'eighty-four': 84, 'eighty four': 84, chaurasi: 84, chorasi: 84, 'चौरासी': 84,
  'eighty-five': 85, 'eighty five': 85, pachasi: 85, pachassi: 85, 'पचासी': 85,
  'eighty-six': 86, 'eighty six': 86, chhiyasi: 86, chiyasi: 86, 'छियासी': 86,
  'eighty-seven': 87, 'eighty seven': 87, satasi: 87, sattasi: 87, 'सत्तासी': 87,
  'eighty-eight': 88, 'eighty eight': 88, athasi: 88, atthasi: 88, 'अठासी': 88, 'अट्ठासी': 88,
  'eighty-nine': 89, 'eighty nine': 89, nawasi: 89, navasi: 89, nauasi: 89, 'नवासी': 89,

  // 90-99
  ninety: 90, nabbe: 90, nawwe: 90, 'नब्बे': 90,
  'ninety-one': 91, 'ninety one': 91, ikyanve: 91, ikyanbe: 91, 'इक्यानवे': 91,
  'ninety-two': 92, 'ninety two': 92, baanve: 92, baanbe: 92, 'बानवे': 92,
  'ninety-three': 93, 'ninety three': 93, tiranve: 93, tiranbe: 93, 'तिरानवे': 93,
  'ninety-four': 94, 'ninety four': 94, chauranve: 94, chauranbe: 94, 'चौरानवे': 94,
  'ninety-five': 95, 'ninety five': 95, panchanve: 95, panchanbe: 95, 'पचानवे': 95, 'पंचानवे': 95,
  'ninety-six': 96, 'ninety six': 96, chhiyanve: 96, chhiyanbe: 96, 'छियानवे': 96,
  'ninety-seven': 97, 'ninety seven': 97, sattanve: 97, sattanbe: 97, 'सत्तानवे': 97,
  'ninety-eight': 98, 'ninety eight': 98, atthanve: 98, atthanbe: 98, 'अट्ठानवे': 98,
  'ninety-nine': 99, 'ninety nine': 99, ninyanve: 99, ninanve: 99, 'निन्यानवे': 99,
};

// Scales (Multipliers)
export const SCALES_MAP: Record<string, number> = {
  hundred: 100, sau: 100, so: 100, soh: 100, saw: 100, 'सौ': 100,
  thousand: 1000, hazaar: 1000, hazar: 1000, hazir: 1000, 'हजार': 1000, 'हज़ार': 1000, k: 1000,
  lakh: 100000, laakh: 100000, lac: 100000, 'लाख': 100000,
  crore: 10000000, 'करोड़': 10000000,
};

/**
 * Checks if a sequence of words represents consecutive single digits (e.g. "two five seven" -> 257, "do paanch saat" -> 257)
 */
export function parseConsecutiveSingleDigits(words: string[]): { value: number; consumed: number } | null {
  const digits: number[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i].toLowerCase();
    if (SINGLE_DIGIT_MAP[w] !== undefined) {
      digits.push(SINGLE_DIGIT_MAP[w]);
    } else {
      break;
    }
  }
  // Only concatenate if at least two consecutive digits are spoken (e.g., "do paanch saat", "two five seven", "char zero")
  if (digits.length >= 2) {
    return {
      value: parseInt(digits.join(''), 10),
      consumed: digits.length,
    };
  }
  return null;
}

/**
 * Parses natural language number tokens into an integer.
 * Handles complex combinations like:
 * - "two hundred fifty seven" -> 257
 * - "do sau sattavan" -> 257
 * - "two fifty seven" -> 257
 * - "do sau saat" -> 207
 * - "do sau 57" -> 257
 * - "paanch sau chaar" -> 504
 * - "do paanch saat" -> 257
 */
export function parseWordsToNumber(words: string[]): number | undefined {
  let total = 0;
  let current = 0;
  let foundAny = false;

  for (let i = 0; i < words.length; i++) {
    const w = words[i].toLowerCase();
    if (w === 'and') continue;

    // 1. Check for consecutive single digits starting at this position e.g. "do paanch saat"
    const digitSeq = parseConsecutiveSingleDigits(words.slice(i));
    if (digitSeq) {
      current += digitSeq.value;
      i += digitSeq.consumed - 1;
      foundAny = true;
      continue;
    }

    // 2. Check if token itself is numeric digits e.g. "57" in "do sau 57"
    if (/^\d+$/.test(w)) {
      const numVal = parseInt(w, 10);
      current += numVal;
      foundAny = true;
      continue;
    }

    // 3. Scale words (hundred, sau, thousand, hazaar, lakh, crore)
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
    } else if (NUMBERS_1_TO_99[w] !== undefined) {
      const val = NUMBERS_1_TO_99[w];
      // Handle colloquial shorthand: "two fifty seven" -> 2 * 100 + 50 + 7 = 257
      if (current >= 1 && current <= 9 && val >= 20) {
        current = current * 100 + val;
      } else {
        current += val;
      }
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
 * Handles digits, spaced digits, single digits in Hindi/English, and complex numbers like 257.
 */
export function extractAmount(text: string): number | undefined {
  const textWithAsciiDigits = convertDevanagariDigits(text);
  let clean = textWithAsciiDigits.toLowerCase().replace(/,/g, ' ');

  // 1. Collapse spaced digits (e.g., "2 5 7" -> "257", "5 0 0" -> "500", "4 0" -> "40")
  clean = normalizeSpacedDigits(clean);

  // 2. Check fractional colloquial phrases ("dhai sau" = 250, "dedh sau" = 150)
  for (const [phrase, value] of Object.entries(COLLOQUIAL_FRACTIONS)) {
    if (clean.includes(phrase)) {
      const subTokens = clean.slice(clean.indexOf(phrase) + phrase.length).trim().split(/\s+/);
      if (subTokens.length > 0 && NUMBERS_1_TO_99[subTokens[0]]) {
        return value + NUMBERS_1_TO_99[subTokens[0]];
      }
      return value;
    }
  }

  // 3. Consecutive single digits e.g. "do paanch saat" -> 257, "two five seven" -> 257, "five zero zero" -> 500
  const tokens = clean.split(/\s+/).filter(Boolean);
  for (let i = 0; i < tokens.length; i++) {
    const seq = parseConsecutiveSingleDigits(tokens.slice(i));
    if (seq) {
      return seq.value;
    }
  }

  // 4. Digit + multiplier word (e.g. "2 sau 57" -> 257, "5 sau" -> 500, "2 thousand" -> 2000, "1.5k" -> 1500)
  const digitScaleMatch = clean.match(
    /\b(\d+(?:\.\d+)?)\s*(sau|so|hundred|hazaar|hazar|thousand|k|lakh|laakh|lac|crore)\b/i
  );
  if (digitScaleMatch) {
    const num = parseFloat(digitScaleMatch[1]);
    const scaleWord = digitScaleMatch[2].toLowerCase();
    const mult = scaleWord === 'k' ? 1000 : SCALES_MAP[scaleWord] || 1;
    // Check if followed by remainder number e.g. "2 sau 57" or "2 sau sattavan"
    const remainingText = clean.slice(digitScaleMatch.index! + digitScaleMatch[0].length).trim();
    const remTokens = remainingText.split(/\s+/);
    if (remTokens.length > 0) {
      if (/^\d+$/.test(remTokens[0])) {
        return Math.round(num * mult) + parseInt(remTokens[0], 10);
      } else if (NUMBERS_1_TO_99[remTokens[0]] !== undefined) {
        return Math.round(num * mult) + NUMBERS_1_TO_99[remTokens[0]];
      }
    }
    return Math.round(num * mult);
  }

  // 5. Word-based number sequence (e.g. "do sau sattavan", "do sau 57", "two hundred fifty seven", "do sau saat")
  for (let i = 0; i < tokens.length; i++) {
    const parsed = parseWordsToNumber(tokens.slice(i));
    if (parsed !== undefined && parsed > 0) {
      return parsed;
    }
  }

  // 6. Explicit numeric digits (e.g. "257", "₹257", "300.00", "Rs 50", "40")
  const digitMatch = clean.match(
    /(?:(?:rs\.?|inr|₹|rupees?|rupaye?|rupya|रुपये|रुपए)\s*)?(\d+(?:\.\d+)?)/i
  );
  if (digitMatch && digitMatch[1]) {
    const val = parseFloat(digitMatch[1]);
    if (!isNaN(val) && val > 0) return Math.round(val);
  }

  return undefined;
}

// Stop words for party / customer name extraction - comprehensive exclusion of all number tokens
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
  'jama', 'wapas', 'wapis', 'repay', 'chuktaye', 'chukta', 'vasool', 'vasooli', 'paid', 'returned', 'received', 'cleared', 'settled', 'जमा', 'वापस', 'वसूल',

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

  // All single digits, numbers 1-99, scales, and colloquial fractions
  ...Object.keys(NUMBERS_1_TO_99),
  ...Object.keys(SINGLE_DIGIT_MAP),
  ...Object.keys(SCALES_MAP),
  ...Object.keys(COLLOQUIAL_FRACTIONS).flatMap((k) => k.split(/\s+/)),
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
    .filter(
      (w) =>
        w.length > 0 &&
        !STOP_WORDS.has(w.toLowerCase()) &&
        isNaN(Number(w)) &&
        !/^\d+(?:\.\d+)?k$/i.test(w)
    );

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
