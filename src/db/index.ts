import Dexie, { type EntityTable } from 'dexie';
import type { Transaction, DailySummary, Customer } from '../types/ledger';

export class KaamNoteDatabase extends Dexie {
  transactions!: EntityTable<Transaction, 'id'>;
  customers!: EntityTable<Customer, 'id'>;
  daily_summaries!: EntityTable<DailySummary, 'dateStr'>;

  constructor() {
    super('KaamNoteDB');
    this.version(1).stores({
      transactions: '++id, dateStr, timestamp, type, paymentMethod, isUndone, partyName',
      customers: '++id, &name, balance, lastTransactionAt',
      daily_summaries: '&dateStr',
    });
  }
}

export const db = new KaamNoteDatabase();
