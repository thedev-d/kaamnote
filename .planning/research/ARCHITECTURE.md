# Architecture Research

**Domain:** Voice-First Local-First Ledger Architecture (KaamNote)
**Researched:** 2026-11-26
**Confidence:** HIGH

## System Architecture

```
┌────────────────────────────────────────────────────────┐
│                   Shopkeeper Interface                 │
│  [Large Push-to-Talk Button]   [Daylight UI Dashboard] │
└───────────────────────────┬────────────────────────────┘
                            │ Push-to-Talk Speech / Audio
                            ▼
┌────────────────────────────────────────────────────────┐
│               Audio & Speech Intake Layer              │
│  • MediaRecorder / Web Speech API (`hi-IN`, `en-IN`)   │
│  • Push-to-Talk Event Controller (Press/Hold/Release)  │
└───────────────────────────┬────────────────────────────┘
                            │ Raw Transcript / Intent
                            ▼
┌────────────────────────────────────────────────────────┐
│            Semantic Parser & Intent Engine             │
│  • Intent Classifier: [RECORD_ENTRY | QUERY_HISAAB]   │
│  • Entity Extractor: Amount, Mode, Type, Customer/Item │
│  • Colloquial Hindi Number Normalizer                  │
│  • Ambiguity & Clarification State Machine             │
└─────────────┬───────────────────────────────┬──────────┘
              │ Valid Entry                   │ Query Intent
              ▼                               ▼
┌───────────────────────────┐   ┌────────────────────────┐
│    Ledger State Engine    │   │  Hisaab Query Engine   │
│  • Transactions Table     │   │  • Date range rollup   │
│  • Customer Khata Balance │   │  • Customer balance    │
│  • Running Daily Summary  │   │  • Cash vs UPI split   │
│  • 1-Tap Undo Buffer      │   │                        │
└─────────────┬─────────────┘   └─────────────┬──────────┘
              │ Local Dexie.js (IndexedDB)    │ Query Result
              ▼                               ▼
┌────────────────────────────────────────────────────────┐
│                 Feedback & Voice Output                │
│  • Web Speech Synthesis (TTS in Hindi / Hinglish)      │
│  • Visual Confirmation Card with Instant 1-Tap Undo    │
└────────────────────────────────────────────────────────┘
```

## Component Boundaries

### 1. Speech Intake & Audio Layer (`src/services/audio`)
- Captures microphone input strictly while the button is pressed (`pointerdown`/`touchstart` to `pointerup`/`touchend`).
- Releases mic audio stream immediately on release to ensure zero accidental background listening.
- Produces normalized text stream for the parsing pipeline.

### 2. Semantic Parser Engine (`src/services/parser`)
- Intent determination:
  - **Record Entry**: Keywords like "sale", "rupaye", "cash", "upi", "udhaar", "jama", "kharcha".
  - **Query Hisaab**: Keywords like "kitna", "hisaab", "total", "aaj", "kal", "dikhao", "baki".
- Entity parsing:
  - Amount: regex and colloquial Hindi number dictionary ("dhai sau" = 250).
  - Transaction Type: `SALE` (Cash/UPI sale), `EXPENSE` (shop kharcha), `UDHAAR_GIVEN` (credit given to customer), `UDHAAR_COLLECTED` (customer repayment).
  - Payment Method: `CASH`, `UPI`, `UDHAAR`.
  - Party Name: extracted customer or expense label (e.g. "Ramesh", "Bijli bill").
- Clarification: If amount is missing or payment type is unresolved, triggers a targeted query state rather than committing guessed data.

### 3. Local-First Ledger DB (`src/services/db`)
- Powered by Dexie.js (IndexedDB) with schema:
  - `transactions`: id, timestamp, dateStr, type, amount, paymentMethod, customerId, note, isUndone.
  - `customers`: id, name, phone, currentBalance (positive = customer owes merchant, negative = advance), lastTransactionAt.
  - `daily_summaries`: dateStr, totalSales, totalCash, totalUpi, totalUdhaarGiven, totalUdhaarCollected, totalExpenses.
- All writes are transactional: creating an Udhaar transaction automatically updates customer `currentBalance` and `daily_summaries`.

### 4. Hisaab Query Engine (`src/services/query`)
- Aggregates metrics on demand for date filters ("aaj", "kal", "17 September", "is hafte").
- Builds humanized spoken answer (e.g. "Aaj ki total sale baais sau pachas rupaye hui, jisme barah sau cash aur ek hazaar UPI hai").

### 5. UI Presentation & Action Stack (`src/components`)
- `PttButton`: Bottom thumb-anchored microphone button with pulsing audio visualizer.
- `DailyOverview`: Top bar showing Total Sales, Cash in Hand, UPI, and Udhaar at a glance.
- `LedgerFeed`: Reverse chronological feed of transactions with type badges.
- `UndoToast`: 8-second floating card with progress bar allowing 1-tap immediate rollback.

## Data Flow

1. **User speaks**: "Ramesh 500 udhaar" (Hold button -> Speak -> Release).
2. **Parser extracts**: `{ type: 'UDHAAR_GIVEN', amount: 500, customerName: 'Ramesh', paymentMethod: 'UDHAAR' }`.
3. **Database writes**: Saves transaction, links/creates customer "Ramesh", increases Ramesh balance by 500, updates daily summary.
4. **Output feedback**:
   - Audio TTS: "Ramesh ke 500 rupaye udhaar likh diye gaye hain."
   - Screen: Displays confirmation card with Undo button.
   - Live Query refreshes dashboard numbers instantaneously.

## Suggested Build Order

1. **Phase 1: Foundation & Local Database Schema** — Dexie.js setup, TypeScript models, atomic ledger update logic, and unit tests.
2. **Phase 2: Push-to-Talk & Semantic Parser Engine** — Audio capture lifecycle, speech transcription, Hinglish entity parser, and colloquial number normalizer.
3. **Phase 3: Core Transaction Flows & Instant Feedback** — Sales, expenses, udhaar records, TTS audio feedback, and 1-tap Undo mechanism.
4. **Phase 4: Customer Khata & Account Ledgers** — Individual customer balance sheets, repayment tracking, and customer search.
5. **Phase 5: Conversational Hisaab Retrieval & Analytics** — Natural voice queries ("Aaj ki sale kitni hui?"), date range reporting, and day closing summary.
6. **Phase 6: PWA Packaging & Hardening** — Offline service worker, install manifest, daylight high-contrast UI polish, and cross-browser mobile testing.

---
*Architecture research for: KaamNote*
*Researched: 2026-11-26*
