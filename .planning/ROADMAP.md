# Roadmap: KaamNote (Prototype)

## Overview

A lean, high-impact 2-phase prototype delivering the complete KaamNote voice-first experience: recording daily sales and expenses via push-to-talk speech with instant audio feedback in Phase 1, followed by customer khata credit tracking and conversational voice hisaab query answering in Phase 2.

## Phases

- [x] **Phase 1: Core Voice Ledger & Feedback Prototype** - Push-to-talk microphone, Hinglish entity parser, local IndexedDB ledger, cash/UPI/expense recording, Hindi TTS audio confirmation, and 1-tap Undo buffer.
- [ ] **Phase 2: Customer Khata & Conversational Hisaab Queries** - Customer credit (udhaar) and repayment (jama) balances, voice query answering ("Aaj ki total sale kitni hui?"), and mobile prototype UI polish.

---

## Phase Details

### Phase 1: Core Voice Ledger & Feedback Prototype
**Goal**: Deliver a functional prototype where a shopkeeper can press-to-talk, speak a sale or expense, see the ledger update instantly, hear spoken Hindi confirmation, and undo mistakes with 1 tap.
**Mode:** mvp
**Depends on**: Nothing (first phase)
**Requirements**: VOICE-01, VOICE-02, VOICE-03, PARSER-01, PARSER-02, PARSER-03, LEDGER-01, LEDGER-02, LEDGER-03, FEEDBACK-01, FEEDBACK-02
**Success Criteria** (what must be TRUE):
  1. Holding the bottom mic button and speaking "Sale 300 cash" or "Dhai sau rupaye UPI" records the transaction in local IndexedDB. ✓
  2. Running dashboard totals (Total Sales, Cash in Hand, UPI Total, Expenses) update in real-time. ✓
  3. System plays spoken Hindi audio confirmation ("Sale 300 rupaye cash darj ho gayi") via browser TTS. ✓
  4. An 8-second sticky card displays the recorded transaction with an active 1-tap Undo button that rolls back the entry. ✓
**Plans**: 2 plans

Plans:
- [x] 01-01: Scaffold project with Vite + React + Tailwind + Dexie.js, implement integer ledger schema and local state engine.
- [x] 01-02: Implement Push-to-Talk audio capture, Hinglish/colloquial number parser, TTS feedback player, and 1-tap Undo dashboard UI.

### Phase 2: Customer Khata & Conversational Hisaab Queries
**Goal**: Expand prototype with customer credit (udhaar/jama) accounts and conversational voice hisaab queries ("Aaj ki sale kitni hui?").
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: KHATA-01, KHATA-02, KHATA-03, QUERY-01, QUERY-02
**Success Criteria** (what must be TRUE):
  1. Speaking "Ramesh udhaar 500" logs credit, creates/updates Ramesh's Khata, and reflects in total pending credit.
  2. Speaking "Ramesh jama 200" reduces Ramesh's balance to ₹300 and increments cash collections.
  3. Asking "Aaj ki total sale kitni hui?" or "Ramesh ka hisaab dikhao" speaks and displays the calculated hisaab card.
  4. Customer Khata tab allows quick browsing of all customer balances (Lena/Dena).
**Plans**: 2 plans

Plans:
- [ ] 02-01: Customer Khata store, credit/repayment transactions, and conversational hisaab query engine.
- [ ] 02-02: Customer Khata view, query response cards, sample demo data button, and prototype UI polish.

---

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Core Voice Ledger & Feedback Prototype | 2/2 | Complete | 2026-11-26 |
| 2. Customer Khata & Conversational Hisaab Queries | 0/2 | Ready to plan | - |

---
*Roadmap generated: 2026-11-26*
*Last updated: 2026-11-26 after Phase 1 completion*
