import { parseSpeech } from '../src/services/parser/speechParser.ts';

console.log('--- RUNNING KAAMNOTE VERIFICATION TEST SUITE ---');

const testCases = [
  {
    input: 'Sale 300 rupees cash',
    expectedType: 'SALE',
    expectedAmount: 300,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Dhai sau rupaye upi',
    expectedType: 'SALE',
    expectedAmount: 250,
    expectedMethod: 'UPI',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Ramesh 500 udhaar',
    expectedType: 'UDHAAR_GIVEN',
    expectedAmount: 500,
    expectedMethod: 'UDHAAR',
    expectedParty: 'Ramesh',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Ramesh jama 200',
    expectedType: 'UDHAAR_COLLECTED',
    expectedAmount: 200,
    expectedParty: 'Ramesh',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Chai 40 rupaye kharcha',
    expectedType: 'EXPENSE',
    expectedAmount: 40,
    expectedMethod: 'CASH',
    expectedParty: 'Chai',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Aaj ki total sale kitni hui',
    expectedIntent: 'QUERY',
    expectedTarget: 'total_sale',
  },
  {
    input: 'Ramesh ka hisaab dikhao',
    expectedIntent: 'QUERY',
    expectedTarget: 'customer_balance',
    expectedParty: 'Ramesh',
  },
  // Real-world user logs & phonetic variations
  {
    input: 'Chai 40 kurta',
    expectedType: 'EXPENSE',
    expectedAmount: 40,
    expectedParty: 'Chai',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Kertia 100 Petrol',
    expectedType: 'EXPENSE',
    expectedAmount: 100,
    expectedParty: 'Petrol',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Udaar Ramesh 500.',
    expectedType: 'UDHAAR_GIVEN',
    expectedAmount: 500,
    expectedParty: 'Ramesh',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Dev 500 Udaar',
    expectedType: 'UDHAAR_GIVEN',
    expectedAmount: 500,
    expectedParty: 'Dev',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Jethin 500 Udaar',
    expectedType: 'UDHAAR_GIVEN',
    expectedAmount: 500,
    expectedParty: 'Jethin',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Kalpana 500 cash',
    expectedType: 'SALE',
    expectedAmount: 500,
    expectedMethod: 'CASH',
    expectedParty: 'Kalpana',
    expectedIntent: 'RECORD',
  },
  {
    input: 'A ji ki, sail, kitini, hui',
    expectedIntent: 'QUERY',
    expectedTarget: 'total_sale',
  },
  // Devanagari script cases
  {
    input: 'रमेश ५०० उधार',
    expectedType: 'UDHAAR_GIVEN',
    expectedAmount: 500,
    expectedParty: 'रमेश',
    expectedIntent: 'RECORD',
  },
  {
    input: 'सेल ३०० कैश',
    expectedType: 'SALE',
    expectedAmount: 300,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'चाय ४० खर्चा',
    expectedType: 'EXPENSE',
    expectedAmount: 40,
    expectedParty: 'चाय',
    expectedIntent: 'RECORD',
  },
  // Multi-token Romanized Hindi, English numbers, and spaced digits
  {
    input: 'Sale teen sau cash',
    expectedType: 'SALE',
    expectedAmount: 300,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Sale three hundred cash',
    expectedType: 'SALE',
    expectedAmount: 300,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Ramesh do sau udhar',
    expectedType: 'UDHAAR_GIVEN',
    expectedAmount: 200,
    expectedMethod: 'UDHAAR',
    expectedParty: 'Ramesh',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Ramesh three hundred udhar',
    expectedType: 'UDHAAR_GIVEN',
    expectedAmount: 300,
    expectedMethod: 'UDHAAR',
    expectedParty: 'Ramesh',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Ramesh 5 0 0 udhar',
    expectedType: 'UDHAAR_GIVEN',
    expectedAmount: 500,
    expectedMethod: 'UDHAAR',
    expectedParty: 'Ramesh',
    expectedIntent: 'RECORD',
  },
  {
    input: '3 0 0',
    expectedType: 'SALE',
    expectedAmount: 300,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: '4 0 rupaye',
    expectedType: 'SALE',
    expectedAmount: 40,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'One thousand rupees upi',
    expectedType: 'SALE',
    expectedAmount: 1000,
    expectedMethod: 'UPI',
    expectedIntent: 'RECORD',
  },
  {
    input: 'do sau bees cash',
    expectedType: 'SALE',
    expectedAmount: 220,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'ek sau pachas upi',
    expectedType: 'SALE',
    expectedAmount: 150,
    expectedMethod: 'UPI',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Chai forty kharcha',
    expectedType: 'EXPENSE',
    expectedAmount: 40,
    expectedMethod: 'CASH',
    expectedParty: 'Chai',
    expectedIntent: 'RECORD',
  },
  {
    input: 'two fifty cash',
    expectedType: 'SALE',
    expectedAmount: 250,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'दू सौ रुपये',
    expectedType: 'SALE',
    expectedAmount: 200,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'How much total sale today?',
    expectedIntent: 'QUERY',
    expectedTarget: 'total_sale',
  },
  // Complex numbers and single digits in Hindi and English
  {
    input: 'Ramesh 257 rupees',
    expectedType: 'SALE',
    expectedAmount: 257,
    expectedMethod: 'CASH',
    expectedParty: 'Ramesh',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Ramesh 2 5 7 rupees',
    expectedType: 'SALE',
    expectedAmount: 257,
    expectedMethod: 'CASH',
    expectedParty: 'Ramesh',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Ramesh do sau sattavan udhar',
    expectedType: 'UDHAAR_GIVEN',
    expectedAmount: 257,
    expectedMethod: 'UDHAAR',
    expectedParty: 'Ramesh',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Ramesh do sau satavan',
    expectedType: 'SALE',
    expectedAmount: 257,
    expectedMethod: 'CASH',
    expectedParty: 'Ramesh',
    expectedIntent: 'RECORD',
  },
  {
    input: 'Ramesh दो सौ सत्तावन',
    expectedType: 'SALE',
    expectedAmount: 257,
    expectedMethod: 'CASH',
    expectedParty: 'Ramesh',
    expectedIntent: 'RECORD',
  },
  {
    input: 'two hundred fifty seven',
    expectedType: 'SALE',
    expectedAmount: 257,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'two fifty seven',
    expectedType: 'SALE',
    expectedAmount: 257,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'do sau 57',
    expectedType: 'SALE',
    expectedAmount: 257,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: '2 sau 57',
    expectedType: 'SALE',
    expectedAmount: 257,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'do paanch saat',
    expectedType: 'SALE',
    expectedAmount: 257,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'do panch saat',
    expectedType: 'SALE',
    expectedAmount: 257,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'two five seven',
    expectedType: 'SALE',
    expectedAmount: 257,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'do shunya shunya',
    expectedType: 'SALE',
    expectedAmount: 200,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'five zero zero',
    expectedType: 'SALE',
    expectedAmount: 500,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'char zero',
    expectedType: 'SALE',
    expectedAmount: 40,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'teen sau paintis',
    expectedType: 'SALE',
    expectedAmount: 335,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'do sau saat',
    expectedType: 'SALE',
    expectedAmount: 207,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'paanch sau chaar',
    expectedType: 'SALE',
    expectedAmount: 504,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
  {
    input: 'ek sau ek',
    expectedType: 'SALE',
    expectedAmount: 101,
    expectedMethod: 'CASH',
    expectedIntent: 'RECORD',
  },
];

let passed = 0;
let failed = 0;

for (const tc of testCases) {
  const result = parseSpeech(tc.input);
  let ok = true;

  if (result.intent !== tc.expectedIntent) {
    console.error(`FAIL: "${tc.input}" - expected intent ${tc.expectedIntent}, got ${result.intent}`);
    ok = false;
  }
  if (tc.expectedTarget && result.queryTarget !== tc.expectedTarget) {
    console.error(`FAIL: "${tc.input}" - expected target ${tc.expectedTarget}, got ${result.queryTarget}`);
    ok = false;
  }
  if (tc.expectedType && result.type !== tc.expectedType) {
    console.error(`FAIL: "${tc.input}" - expected type ${tc.expectedType}, got ${result.type}`);
    ok = false;
  }
  if (tc.expectedAmount && result.amount !== tc.expectedAmount) {
    console.error(`FAIL: "${tc.input}" - expected amount ${tc.expectedAmount}, got ${result.amount}`);
    ok = false;
  }
  if (tc.expectedMethod && result.paymentMethod !== tc.expectedMethod) {
    console.error(`FAIL: "${tc.input}" - expected method ${tc.expectedMethod}, got ${result.paymentMethod}`);
    ok = false;
  }
  if (tc.expectedParty && result.partyName !== tc.expectedParty) {
    console.error(`FAIL: "${tc.input}" - expected party ${tc.expectedParty}, got ${result.partyName}`);
    ok = false;
  }

  if (ok) {
    console.log(`✓ PASS: "${tc.input}" -> ${JSON.stringify(result)}`);
    passed++;
  } else {
    failed++;
  }
}

console.log(`\nResults: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
console.log('ALL VERIFICATION CHECKS PASSED SUCCESSFULLY! ✓');
