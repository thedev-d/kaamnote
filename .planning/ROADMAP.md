# Roadmap: KaamNote

## Overview

KaamNote delivers a complete voice-first bookkeeping assistant for Indian micro-retailers in 5 vertical MVP phases. Starting from a fully functional voice-recorded cash/UPI sale slice in Phase 1, each subsequent phase expands the system with end-to-end user-facing capabilities: smart clarification loops, customer credit (udhaar) khata tracking, conversational voice hisaab queries, and production PWA offline hardening.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

- [ ] **Phase 1: Local Ledger & Cash/UPI Voice Recording Slice** - Push-to-talk recording, Hinglish parser, local IndexedDB ledger, spoken confirmation, and 1-tap Undo.
- [ ] **Phase 2: Clarification Loop & Expense Tracking** - Proactive clarification dialogues for ambiguous speech and shop expense (kharcha) logging.
- [ ] **Phase 3: Customer Credit (Udhaar) & Khata Management** - Customer balance accounts (Lena/Dena), credit recording, repayments, and statement views.
- [ ] **Phase 4: Conversational Hisaab Retrieval & Analytics** - Natural voice query answering ("Aaj ki total sale kitni hui?"), date range summaries, and closing reports.
- [ ] **Phase 5: PWA Offline Hardening, Daylight UI & Polish** - 100% offline service worker, installable mobile PWA manifest, and outdoor sunlight high-contrast theme.

---

## Phase Details

### Phase 1: Local Ledger & Cash/UPI Voice Recording Slice
**Goal**: Enable shopkeepers to record cash and UPI sales by holding a mic button, speaking in Hinglish, seeing immediate ledger updates, hearing spoken confirmation, and having an 8-second 1-tap Undo safety buffer.
**Mode:** mvp
**Depends on**: Nothing (first phase)
**Requirements**: VOICE-01, VOICE-02, VOICE-03, PARSER-01, PARSER-02, PARSER-03, LEDGER-01, LEDGER-02, LEDGER-03, LEDGER-04, FEEDBACK-01, FEEDBACK-02, FEEDBACK-03
**Success Criteria** (what must be TRUE):
  1. User can press and hold the bottom mic button, speak "Sale 300 cash" or "Dhai sau rupaye UPI", and release to record.
  2. System accurately parses amount (with vernacular number handling like "dhai sau" = 250), payment method, and transaction type.
  3. Transaction commits to local IndexedDB (Dexie.js) with zero network dependency; running daily totals update instantly.
  4. System plays back audio confirmation in Hindi ("Sale 300 rupaye cash darj ho gayi") via Web SpeechSynthesis.
  5. An 8-second sticky card displays the recorded sale with an immediate 1-tap Undo button that rolls back the entry.
**Plans**: 3 plans

Plans:
- [ ] 01-01: Project scaffold, Dexie.js local database schema, integer math helpers, and running daily totals store.
- [ ] 01-02: Push-to-talk audio controller, Web Speech API integration, Hinglish regex parser, and vernacular number normalizer.
- [ ] 01-03: Dashboard UI, live audio waveform visualizer, speech confirmation player, and 1-tap Undo buffer.

### Phase 2: Clarification Loop & Expense Tracking
**Goal**: Prevent dirty ledger data by introducing an intelligent clarification dialogue state machine for ambiguous speech and adding business expense (kharcha) tracking.
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: PARSER-04
**Success Criteria** (what must be TRUE):
  1. Speaking a phrase with missing details (e.g., "Ramesh ko diye" without amount) prompts KaamNote to ask "Kitne rupaye?" instead of guessing.
  2. User can answer with a brief follow-up utterance (e.g., "500") to cleanly complete the pending transaction.
  3. User can record business expenses ("Bijli bill 1200 kharcha", "Chai 40 rupaye kharcha") which correctly deduct from Cash in Hand.
**Plans**: 2 plans

Plans:
- [ ] 02-01: Clarification state machine, pending transaction cache, and audio prompt generator for missing fields.
- [ ] 02-02: Expense category tracking, cash outflow calculations, and clarification modal/bottom sheet UI.

### Phase 3: Customer Credit (Udhaar) & Khata Management
**Goal**: Give shopkeepers a voice-driven digital Khata book to manage customer credit (udhaar) and repayments (jama) with running balances and individual customer account views.
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: KHATA-01, KHATA-02, KHATA-03, KHATA-04
**Success Criteria** (what must be TRUE):
  1. Saying "Ramesh udhaar 500" creates/updates customer Ramesh, adds ₹500 to customer balance (Lena), and updates daily credit given.
  2. Saying "Ramesh jama 200" records repayment, reduces Ramesh debt to ₹300, and adds ₹200 to daily Cash/UPI collections.
  3. Merchant can open a dedicated Customer Khata screen, search customers, and view their full credit/payment timeline.
**Plans**: 2 plans

Plans:
- [ ] 03-01: Customer database tables, customer credit ledger logic (Lena/Dena balance calculations), and udhaar/jama speech hooks.
- [ ] 03-02: Customer Khata list UI, search bar, detailed customer ledger modal, and quick customer action buttons.

### Phase 4: Conversational Hisaab Retrieval & Analytics
**Goal**: Allow shopkeepers to ask natural voice questions about their business accounts and get instantaneous spoken and visual hisaab summaries.
**Mode:** mvp
**Depends on**: Phase 1, Phase 2, Phase 3
**Requirements**: QUERY-01, QUERY-02, QUERY-03
**Success Criteria** (what must be TRUE):
  1. Asking "Aaj ki total sale kitni hui?" or "Aaj cash kitna aaya?" triggers audio response stating exact totals along with an on-screen answer card.
  2. Asking for specific dates ("17 September ka hisaab dikhao", "Kal ka hisaab") aggregates and displays the historical hisaab breakdown.
  3. Asking "Ramesh ka hisaab dikhao" retrieves and speaks Ramesh's net pending balance.
**Plans**: 2 plans

Plans:
- [ ] 04-01: Hisaab query classifier, date parser ("aaj", "kal", date ranges), and natural language speech response builder.
- [ ] 04-02: Query result overlay card, date range picker filter, and daily closing summary screen.

### Phase 5: PWA Offline Hardening, Daylight UI & Polish
**Goal**: Package KaamNote into a 100% offline-capable, home-screen installable PWA with daylight-optimized touch ergonomics for outdoor bazaar use.
**Mode:** mvp
**Depends on**: Phase 4
**Requirements**: PWA-01, PWA-02, PWA-03
**Success Criteria** (what must be TRUE):
  1. App passes PWA installability criteria, prompts "Add to Home Screen", and loads with custom KaamNote icon and splash screen.
  2. App functions without error in complete offline/airplane mode, maintaining full ledger recording capabilities.
  3. High-contrast daylight theme provides optimal outdoor sunlight readability for street vendors.
**Plans**: 2 plans

Plans:
- [ ] 05-01: Vite PWA setup, Workbox asset precaching, web manifest configuration, and offline fallback verification.
- [ ] 05-02: Sunlight high-contrast styling tokens, mobile touch ergonomics audit, sound effects, and final user acceptance testing.

---

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Local Ledger & Cash/UPI Voice Recording Slice | 0/3 | Not started | - |
| 2. Clarification Loop & Expense Tracking | 0/2 | Not started | - |
| 3. Customer Credit (Udhaar) & Khata Management | 0/2 | Not started | - |
| 4. Conversational Hisaab Retrieval & Analytics | 0/2 | Not started | - |
| 5. PWA Offline Hardening, Daylight UI & Polish | 0/2 | Not started | - |

---
*Roadmap generated: 2026-11-26*
*Last updated: 2026-11-26 after initialization*
