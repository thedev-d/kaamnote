# Requirements: KaamNote (Prototype)

**Defined:** 2026-11-26
**Core Value:** Shopkeepers can record and review their complete business hisaab accurately by speaking naturally in seconds, without disrupting customer service or typing figures.

## v1 Prototype Requirements

### Push-to-Talk Voice Interface (VOICE)

- [ ] **VOICE-01**: User can press and hold a dedicated bottom microphone button to capture speech
- [ ] **VOICE-02**: Live pulsing visual feedback displays while mic button is held
- [ ] **VOICE-03**: Releasing the button immediately stops capture and processes speech

### Hinglish Entity Extraction & Parser (PARSER)

- [ ] **PARSER-01**: System parses transaction types ("Sale", "Udhaar", "Jama", "Kharcha") in English, Hindi, and Hinglish
- [ ] **PARSER-02**: System normalizes colloquial Hindi and Indian numeric speech ("dhai sau" -> 250, "dedh hazaar" -> 1500)
- [ ] **PARSER-03**: System extracts amount, transaction type, payment mode (Cash, UPI, Udhaar), and party name

### Local Ledger & Summary (LEDGER)

- [ ] **LEDGER-01**: Transactions record with integer rupee accuracy in Dexie.js (IndexedDB)
- [ ] **LEDGER-02**: Running dashboard totals update immediately (Total Sales, Cash in Hand, UPI, Udhaar, Expenses)
- [ ] **LEDGER-03**: Reverse-chronological ledger feed with clear transaction badges and 1-tap delete/edit

### Customer Khata (KHATA)

- [ ] **KHATA-01**: Recording "Ramesh udhaar 500" automatically updates customer debt balance
- [ ] **KHATA-02**: Recording "Ramesh jama 200" reduces customer debt and records payment
- [ ] **KHATA-03**: Dedicated Customer Khata tab showing customer list, net balance (Lena/Dena), and transaction history

### Spoken Feedback & 1-Tap Undo (FEEDBACK)

- [ ] **FEEDBACK-01**: SpeechSynthesis TTS speaks voice confirmation in Hindi/Hinglish upon recording
- [ ] **FEEDBACK-02**: High-visibility sticky confirmation card with an 8-second 1-tap Undo button to reverse entries

### Conversational Hisaab Query (QUERY)

- [ ] **QUERY-01**: User can ask "Aaj ki total sale kitni hui?" or "Ramesh ka hisaab dikhao"
- [ ] **QUERY-02**: System calculates answer and speaks it back with an on-screen answer card

## Out of Scope

| Feature | Reason |
|---------|--------|
| Multi-device cloud sync & user login | Unnecessary complexity for prototype; runs locally in browser |
| SKU inventory barcode scanning | Prototype focuses on voice ledger hisaab |
| Payment gateway integration | Pure ledger tracking |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| VOICE-01 | Phase 1 | Pending |
| VOICE-02 | Phase 1 | Pending |
| VOICE-03 | Phase 1 | Pending |
| PARSER-01 | Phase 1 | Pending |
| PARSER-02 | Phase 1 | Pending |
| PARSER-03 | Phase 1 | Pending |
| LEDGER-01 | Phase 1 | Pending |
| LEDGER-02 | Phase 1 | Pending |
| LEDGER-03 | Phase 1 | Pending |
| FEEDBACK-01 | Phase 1 | Pending |
| FEEDBACK-02 | Phase 1 | Pending |
| KHATA-01 | Phase 2 | Pending |
| KHATA-02 | Phase 2 | Pending |
| KHATA-03 | Phase 2 | Pending |
| QUERY-01 | Phase 2 | Pending |
| QUERY-02 | Phase 2 | Pending |

**Coverage:**
- Prototype requirements: 16 total
- Mapped to phases: 16
- Unmapped: 0 ✓

---
*Requirements defined: 2026-11-26*
*Last updated: 2026-11-26 after prototype scoping*
