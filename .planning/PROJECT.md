# KaamNote

## What This Is

KaamNote is a voice-first digital ledger for small shopkeepers, kirana owners, street vendors, and independent retailers in India. It enables shopkeepers to record daily transactions (cash/UPI sales, customer credit/udhaar, repayments/jama, and business expenses) simply by pressing and holding a microphone button and speaking. It automatically updates running daily totals and customer balances, answers voice queries about accounts ("hisaab"), and asks for clarification when inputs are ambiguous.

## Core Value

Shopkeepers can record and review their complete business hisaab accurately by speaking naturally in seconds, without disrupting customer service or typing figures.

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

(None yet — ship to validate)

### Active

<!-- Current scope. Building toward these. -->

- [ ] Push-to-talk voice recording interface designed for noisy shop environments (press-and-hold mic button)
- [ ] Multilingual / Hinglish speech transcription and natural language entity extraction (amount, transaction type, payment method, customer/party name)
- [ ] Support for core transaction types: Cash sales, UPI sales, Customer credit (Udhaar), Customer repayments (Jama/Vasooli), and Business expenses (Kharcha)
- [ ] Real-time ledger maintenance with running daily totals, cash in hand, and individual customer credit/debit balances
- [ ] Conversational hisaab retrieval / voice queries (e.g., "Aaj ki total sale kitni hui?", "17 September ka hisaab dikhao", date ranges, customer balance lookups)
- [ ] Intelligent clarification loop: proactively asks for clarification on missing or ambiguous details instead of guessing
- [ ] Instant audio feedback (TTS in Hindi/Hinglish) with clear visual confirmation card and 1-tap Undo for quick corrections
- [ ] Local-first / offline-ready data persistence (IndexedDB / SQLite) ensuring uninterrupted operation even with spotty connectivity
- [ ] Mobile-first responsive PWA interface installable directly to the shopkeeper's home screen

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- [Full inventory/barcode POS system] — v1 focuses strictly on rapid ledger bookkeeping and hisaab, not SKU inventory management
- [Payment gateway processing / merchant acquiring] — KaamNote tracks payment methods (Cash/UPI/Udhaar), it does not process bank transactions directly
- [Complex multi-branch tax/GST filing engine] — Targeted at micro and small retailers who need quick, effortless cash & credit tracking, not enterprise ERP accounting

## Context

- Target users: Indian kirana stores, street vendors, chai stalls, repair shops, and independent retail merchants.
- Operational environment: High ambient noise, frequent customer interruptions, hands often occupied.
- Connectivity: Often intermittent or spotty mobile network in crowded bazaars or rural areas, requiring robust offline capability.
- Language dynamics: Everyday transactional speech is predominantly Hinglish (mix of Hindi, English numbers, and regional idioms like "udhaar", "jama", "kharcha", "baki").
- Philosophy: "You run the shop. KaamNote keeps the hisaab." Software adapts to the merchant, not vice versa.

## Constraints

- **Platform**: Mobile-first Progressive Web App (PWA) — instant access via mobile browser, installable to home screen without App Store overhead.
- **Data Architecture**: Local-first / Offline-ready — all core recording and ledger state stored locally on device, syncing when online.
- **Interaction**: Push-to-talk audio input with voice TTS and visual card confirmation with immediate 1-tap Undo.

## Key Decisions

<!-- Decisions that constrain future work. Add throughout project lifecycle. -->

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Mobile-First PWA | Immediate accessibility on Android smartphones with zero install friction | — Pending |
| Local-First Data Storage | Guarantees instant ledger updates without latency or dependency on bazaar cellular connectivity | — Pending |
| Push-to-talk with TTS + Visual Undo | Eliminates background noise false triggers, gives immediate auditory reassurance, and provides quick error recovery | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-11-26 after initialization*
