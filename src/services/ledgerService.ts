import { format } from 'date-fns';
import { db } from '../db';
import type { Transaction, DailySummary, Customer, TransactionType, PaymentMethod } from '../types/ledger';

export function getTodayDateStr(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export interface AddTransactionInput {
  type: TransactionType;
  amount: number;
  paymentMethod: PaymentMethod;
  partyName?: string;
  note?: string;
  rawSpeech?: string;
  dateStr?: string;
}

export const ledgerService = {
  getTodayDateStr,

  /**
   * Adds a transaction atomically, updating transactions, daily summary, and customer khata.
   */
  async addTransaction(input: AddTransactionInput): Promise<Transaction> {
    const dateStr = input.dateStr || getTodayDateStr();
    const amount = Math.round(Math.abs(input.amount)); // Enforce positive integer rupees
    const partyName = input.partyName?.trim() || undefined;

    return await db.transaction('rw', [db.transactions, db.customers, db.daily_summaries], async () => {
      const txData: Transaction = {
        timestamp: Date.now(),
        dateStr,
        type: input.type,
        amount,
        paymentMethod: input.paymentMethod,
        partyName,
        note: input.note,
        rawSpeech: input.rawSpeech,
        isUndone: false,
      };

      const txId = await db.transactions.add(txData);
      txData.id = txId;

      // Update Daily Summary
      let summary = await db.daily_summaries.get(dateStr);
      if (!summary) {
        summary = {
          dateStr,
          totalSales: 0,
          totalCash: 0,
          totalUpi: 0,
          totalUdhaarGiven: 0,
          totalUdhaarCollected: 0,
          totalExpenses: 0,
          transactionCount: 0,
        };
      }

      if (input.type === 'SALE') {
        summary.totalSales += amount;
        if (input.paymentMethod === 'CASH') summary.totalCash += amount;
        if (input.paymentMethod === 'UPI') summary.totalUpi += amount;
      } else if (input.type === 'EXPENSE') {
        summary.totalExpenses += amount;
        if (input.paymentMethod === 'CASH') summary.totalCash -= amount;
      } else if (input.type === 'UDHAAR_GIVEN') {
        summary.totalUdhaarGiven += amount;
      } else if (input.type === 'UDHAAR_COLLECTED') {
        summary.totalUdhaarCollected += amount;
        if (input.paymentMethod === 'CASH') summary.totalCash += amount;
        if (input.paymentMethod === 'UPI') summary.totalUpi += amount;
      }

      summary.transactionCount += 1;
      await db.daily_summaries.put(summary);

      // Update Customer Khata balance if party is specified
      if (partyName && (input.type === 'UDHAAR_GIVEN' || input.type === 'UDHAAR_COLLECTED')) {
        let customer = await db.customers.where('name').equalsIgnoreCase(partyName).first();
        if (!customer) {
          const custId = await db.customers.add({
            name: partyName,
            balance: 0,
            lastTransactionAt: Date.now(),
          });
          customer = { id: custId, name: partyName, balance: 0, lastTransactionAt: Date.now() };
        }

        const delta = input.type === 'UDHAAR_GIVEN' ? amount : -amount;
        await db.customers.update(customer.id!, {
          balance: customer.balance + delta,
          lastTransactionAt: Date.now(),
        });
      }

      return txData;
    });
  },

  /**
   * Undoes a transaction atomically, reversing daily summary and customer balance.
   */
  async undoTransaction(transactionId: number): Promise<boolean> {
    return await db.transaction('rw', [db.transactions, db.customers, db.daily_summaries], async () => {
      const tx = await db.transactions.get(transactionId);
      if (!tx || tx.isUndone) return false;

      // Mark transaction as undone
      await db.transactions.update(transactionId, { isUndone: true });

      // Revert Daily Summary
      const summary = await db.daily_summaries.get(tx.dateStr);
      if (summary) {
        if (tx.type === 'SALE') {
          summary.totalSales = Math.max(0, summary.totalSales - tx.amount);
          if (tx.paymentMethod === 'CASH') summary.totalCash -= tx.amount;
          if (tx.paymentMethod === 'UPI') summary.totalUpi = Math.max(0, summary.totalUpi - tx.amount);
        } else if (tx.type === 'EXPENSE') {
          summary.totalExpenses = Math.max(0, summary.totalExpenses - tx.amount);
          if (tx.paymentMethod === 'CASH') summary.totalCash += tx.amount;
        } else if (tx.type === 'UDHAAR_GIVEN') {
          summary.totalUdhaarGiven = Math.max(0, summary.totalUdhaarGiven - tx.amount);
        } else if (tx.type === 'UDHAAR_COLLECTED') {
          summary.totalUdhaarCollected = Math.max(0, summary.totalUdhaarCollected - tx.amount);
          if (tx.paymentMethod === 'CASH') summary.totalCash -= tx.amount;
          if (tx.paymentMethod === 'UPI') summary.totalUpi = Math.max(0, summary.totalUpi - tx.amount);
        }

        summary.transactionCount = Math.max(0, summary.transactionCount - 1);
        await db.daily_summaries.put(summary);
      }

      // Revert Customer Khata balance if party was recorded
      if (tx.partyName && (tx.type === 'UDHAAR_GIVEN' || tx.type === 'UDHAAR_COLLECTED')) {
        const customer = await db.customers.where('name').equalsIgnoreCase(tx.partyName).first();
        if (customer && customer.id) {
          const delta = tx.type === 'UDHAAR_GIVEN' ? -tx.amount : tx.amount;
          await db.customers.update(customer.id, {
            balance: customer.balance + delta,
            lastTransactionAt: Date.now(),
          });
        }
      }

      return true;
    });
  },

  /**
   * Retrieves summary for a specific date (defaults to today).
   */
  async getDailySummary(dateStr?: string): Promise<DailySummary> {
    const target = dateStr || getTodayDateStr();
    const existing = await db.daily_summaries.get(target);
    return existing || {
      dateStr: target,
      totalSales: 0,
      totalCash: 0,
      totalUpi: 0,
      totalUdhaarGiven: 0,
      totalUdhaarCollected: 0,
      totalExpenses: 0,
      transactionCount: 0,
    };
  },

  /**
   * Finds customer by partial or exact name match.
   */
  async getCustomerByName(name: string): Promise<Customer | undefined> {
    const clean = name.trim().toLowerCase();
    const all = await db.customers.toArray();
    return all.find((c) => c.name.toLowerCase().includes(clean) || clean.includes(c.name.toLowerCase()));
  },

  /**
   * Deletes a customer from the khata database.
   */
  async deleteCustomer(customerId: number): Promise<boolean> {
    const cust = await db.customers.get(customerId);
    if (!cust) return false;
    await db.customers.delete(customerId);
    return true;
  },

  /**
   * Deletes all settled customers whose balance is 0.
   */
  async deleteSettledCustomers(): Promise<number> {
    const settled = await db.customers.filter((c) => c.balance === 0).toArray();
    for (const c of settled) {
      if (c.id) await db.customers.delete(c.id);
    }
    return settled.length;
  },

  /**
   * Gets recent non-undone transactions.
   */
  async getRecentTransactions(limit = 30): Promise<Transaction[]> {
    return await db.transactions
      .filter((tx) => !tx.isUndone)
      .reverse()
      .sortBy('timestamp')
      .then((items) => items.slice(0, limit));
  },

  /**
   * Resets and clears the database (useful for testing and demo reset).
   */
  async clearAllData(): Promise<void> {
    await db.transaction('rw', [db.transactions, db.customers, db.daily_summaries], async () => {
      await db.transactions.clear();
      await db.customers.clear();
      await db.daily_summaries.clear();
    });
  },

  /**
   * Seeds demo data for instant testing.
   */
  async seedDemoData(): Promise<void> {
    const today = getTodayDateStr();
    await this.clearAllData();

    await this.addTransaction({
      type: 'SALE',
      amount: 350,
      paymentMethod: 'CASH',
      note: 'Kirana grocery sale',
      dateStr: today,
    });

    await this.addTransaction({
      type: 'SALE',
      amount: 180,
      paymentMethod: 'UPI',
      note: 'UPI QR payment',
      dateStr: today,
    });

    await this.addTransaction({
      type: 'UDHAAR_GIVEN',
      amount: 500,
      paymentMethod: 'UDHAAR',
      partyName: 'Ramesh Kumar',
      note: 'Rice & Oil on credit',
      dateStr: today,
    });

    await this.addTransaction({
      type: 'EXPENSE',
      amount: 40,
      paymentMethod: 'CASH',
      partyName: 'Chai & Snacks',
      note: 'Evening tea for staff',
      dateStr: today,
    });
  },
};
