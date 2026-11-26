# Requirements: KaamNote

**Defined:** 2026-11-26
**Core Value:** Shopkeepers can record and review their complete business hisaab accurately by speaking naturally in seconds, without disrupting customer service or typing figures.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Push-to-Talk Voice Interface (VOICE)

- [ ] **VOICE-01**: User can press and hold a dedicated thumb-sized microphone button to initiate voice capture without accidental trigger
- [ ] **VOICE-02**: System displays live pulsing visual audio feedback while the button is pressed
- [ ] **VOICE-03**: Releasing the button immediately stops audio capture and triggers transcription

### Semantic Intent & Entity Parser (PARSER)

- [ ] **PARSER-01**: System recognizes transaction intents ("Sale", "Udhaar", "Jama", "Kharcha") in English, Hindi, and Hinglish
- [ ] **PARSER-02**: System normalizes colloquial Hindi and Indian numeric speech ("dhai sau" -> 250, "dedh hazaar" -> 1500, "paune do sau" -> 175)
- [ ] **PARSER-03**: System extracts amount, transaction type, payment mode (Cash, UPI, Udhaar), and party name from natural speech
- [ ] **PARSER-04**: System triggers an interactive clarification dialogue when mandatory fields (amount or type) are missing instead of guessing

### Core Transaction Ledger & Balance Math (LEDGER)

- [ ] **LEDGER-01**: System records transactions with integer rupee accuracy (zero floating-point math errors)
- [ ] **LEDGER-02**: System persists all transactions locally in IndexedDB (Dexie.js) with zero network dependency
- [ ] **LEDGER-03**: System maintains running daily dashboard totals (Total Sales, Cash in Hand, UPI, Total Udhaar, Total Expenses)
- [ ] **LEDGER-04**: User can view reverse-chronological transaction history with payment method badges

### Customer Credit & Khata Book (KHATA)

- [ ] **KHATA-01**: System creates and maintains individual customer balance accounts (Lena / Dena)
- [ ] **KHATA-02**: Recording credit ("Ramesh udhaar 500") automatically increments customer's outstanding balance and logs ledger history
- [ ] **KHATA-03**: Recording repayment ("Ramesh jama 200") reduces customer debt and increments Cash/UPI totals
- [ ] **KHATA-04**: User can search customers and view full individual account statements

### Spoken Feedback & Safety Undo (FEEDBACK)

- [ ] **FEEDBACK-01**: System speaks back audio confirmation via Web Speech Synthesis in Hindi/Hinglish upon recording
- [ ] **FEEDBACK-02**: System presents a high-visibility confirmation card with an 8-second 1-tap Undo button
- [ ] **FEEDBACK-03**: Tapping Undo immediately rolls back the transaction, ledger totals, and customer balance

### Voice Hisaab Query & Reporting (QUERY)

- [ ] **QUERY-01**: User can ask spoken questions about today's business ("Aaj ki total sale kitni hui?", "Aaj cash kitna aaya?")
- [ ] **QUERY-02**: System computes and speaks back the answer with an on-screen hisaab summary card
- [ ] **QUERY-03**: User can query past dates and date ranges ("17 September ka hisaab dikhao", "Kal ka hisaab")

### Mobile Ergonomics & Offline Hardening (PWA)

- [ ] **PWA-01**: Application functions 100% offline via service worker asset caching
- [ ] **PWA-02**: UI provides high-contrast daylight styling optimized for outdoor sunlit market stalls
- [ ] **PWA-03**: App is installable as a standalone Progressive Web App on mobile devices

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Cloud Backup & Multi-Device Sync

- **SYNC-01**: Optional end-to-end encrypted backup to Google Drive or merchant cloud
- **SYNC-02**: Multi-counter synchronization for shops with multiple sales attendants

### Customer WhatsApp Reminders

- **WHATSAPP-01**: 1-tap generate WhatsApp payment reminder link with customer balance for udhaar accounts

### Thermal Bluetooth Printer

- **PRINT-01**: Connect via Web Bluetooth to 58mm thermal receipt printer for instant paper slips

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Barcode scanner & product SKU inventory | Adds massive catalog data-entry burden that causes small kiranas to abandon apps |
| Direct UPI payment gateway collection | Introduces bank KYC, merchant acquiring fees, and server dependency |
| Continuous hotword listening ("Hey KaamNote") | Noisy shop environment causes false recordings and drains mobile battery |
| Mandatory user registration / phone OTP gate | Users must be able to use the app immediately without onboarding friction |

## Traceability

Which phases cover which requirements.

| Requirement | Phase | Status |
|-------------|-------|--------|
| VOICE-01 | Phase 1 | Pending |
| VOICE-02 | Phase 1 | Pending |
| VOICE-03 | Phase 1 | Pending |
| PARSER-01 | Phase 1 | Pending |
| PARSER-02 | Phase 1 | Pending |
| PARSER-03 | Phase 1 | Pending |
| PARSER-04 | Phase 2 | Pending |
| LEDGER-01 | Phase 1 | Pending |
| LEDGER-02 | Phase 1 | Pending |
| LEDGER-03 | Phase 1 | Pending |
| LEDGER-04 | Phase 1 | Pending |
| KHATA-01 | Phase 3 | Pending |
| KHATA-02 | Phase 3 | Pending |
| KHATA-03 | Phase 3 | Pending |
| KHATA-04 | Phase 3 | Pending |
| FEEDBACK-01 | Phase 1 | Pending |
| FEEDBACK-02 | Phase 1 | Pending |
| FEEDBACK-03 | Phase 1 | Pending |
| QUERY-01 | Phase 4 | Pending |
| QUERY-02 | Phase 4 | Pending |
| QUERY-03 | Phase 4 | Pending |
| PWA-01 | Phase 5 | Pending |
| PWA-02 | Phase 5 | Pending |
| PWA-03 | Phase 5 | Pending |

**Coverage:**
- v1 requirements: 23 total
- Mapped to phases: 23
- Unmapped: 0 ✓

---
*Requirements defined: 2026-11-26*
*Last updated: 2026-11-26 after initialization*
