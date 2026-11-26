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
