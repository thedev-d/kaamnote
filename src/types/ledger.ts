export type TransactionType = 'SALE' | 'EXPENSE' | 'UDHAAR_GIVEN' | 'UDHAAR_COLLECTED';
export type PaymentMethod = 'CASH' | 'UPI' | 'UDHAAR';

export interface Transaction {
  id?: number;
  timestamp: number;
  dateStr: string; // YYYY-MM-DD
  type: TransactionType;
  amount: number; // Integer in Indian Rupees
  paymentMethod: PaymentMethod;
  partyName?: string; // Customer name or expense description
  note?: string;
  isUndone: boolean;
  rawSpeech?: string;
}

export interface DailySummary {
  dateStr: string; // Primary key (YYYY-MM-DD)
  totalSales: number; // Cash sales + UPI sales
  totalCash: number; // Total cash in hand (Cash sales + Udhaar collected - Cash expenses)
  totalUpi: number; // Total UPI sales + UPI repayments
  totalUdhaarGiven: number; // Total credit given today
  totalUdhaarCollected: number; // Total credit repaid today
  totalExpenses: number; // Total expenses today
  transactionCount: number;
}

export interface Customer {
  id?: number;
  name: string; // Unique customer name (e.g. "Ramesh", "Suresh")
  phone?: string;
  balance: number; // Positive = Customer owes merchant (Lena), Negative = Advance (Dena)
  lastTransactionAt: number;
}

export type SpeechIntent = 'RECORD' | 'QUERY' | 'UNKNOWN';

export interface ParsedSpeechResult {
  rawTranscript: string;
  intent: SpeechIntent;
  type?: TransactionType;
  amount?: number;
  paymentMethod?: PaymentMethod;
  partyName?: string;
  queryTarget?: string; // e.g. "total_sale", "customer_balance", "cash_in_hand"
  dateQuery?: string; // e.g. "today", "yesterday", or specific date string
  confidence: number;
  isMissingDetails?: boolean;
  missingField?: 'amount' | 'type' | 'paymentMethod';
}
