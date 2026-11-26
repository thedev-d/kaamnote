# Pitfalls Research

**Domain:** Voice-First Indian Retail Ledger (KaamNote)
**Researched:** 2026-11-26
**Confidence:** HIGH

## Critical Pitfalls & Mitigation Strategies

### 1. Ambient Noise & Accidental Transcriptions
- **Pitfall:** Busy kirana stores and roadside stalls are full of honking, street banter, customer bargaining, and temple/mosque loudspeakers. A continuous listening mic or wake-word triggers erroneous transactions.
- **Warning Signs:** Random garbled entries appearing in the ledger; shopkeepers complaining about phantom transactions.
- **Prevention:** Strict **Push-to-Talk (PTT)** architecture. Mic is active ONLY while the finger is holding the button. Immediate release cuts audio stream. Add a minimum duration check (< 0.5s speech is discarded as accidental tap).
- **Phase Mapping:** Phase 2 (Audio & Speech Intake Layer).

### 2. Misinterpretation of Colloquial Indian Numbers
- **Pitfall:** Standard western speech parsers fail on common Indian vernacular counting terms like "dhai sau" (250), "dedh hazaar" (1500), "sawa sau" (125), "paune teen sau" (275), or Hindi digit words ("challis", "pachas", "sattar").
- **Warning Signs:** A 250 rupee transaction getting recorded as 200 or 100 rupees; merchants losing trust in calculation accuracy.
- **Prevention:** Build a dedicated vernacular number normalizer rule engine with comprehensive test fixtures for Hindi/Hinglish numeric idioms.
- **Phase Mapping:** Phase 2 (Semantic Parser Engine).

### 3. Latency & Network Dependency
- **Pitfall:** If the voice processing or database requires a round-trip to a cloud server over a spotty 2G/3G bazaar cellular connection, speech confirmation takes 2-5 seconds. Shopkeepers will immediately revert to paper.
- **Warning Signs:** Spinners on screen while customers are waiting to pay and leave.
- **Prevention:** Local-first architecture. Store data locally in IndexedDB (Dexie.js). Use on-device Web Speech API and client-side deterministic parsing for instantaneous (<400ms) execution and feedback.
- **Phase Mapping:** Phase 1 (Local DB) & Phase 3 (Execution Pipeline).

### 4. Silent Guessing on Ambiguous Statements
- **Pitfall:** When a user says "Ramesh ko 500 diye", an AI might guess whether it was customer credit, expense, or loan repayment. Guessing wrong corrupts accounts and causes disputes.
- **Warning Signs:** Merchant discovers discrepancies between customer credit balance and actual accounts.
- **Prevention:** Never guess. When critical entities (type or payment mode) are ambiguous, transition to a quick clarification dialogue ("Kya yeh Udhaar hai ya Kharcha?") with 1-tap quick buttons and voice answer.
- **Phase Mapping:** Phase 3 (Clarification Loop).

### 5. Lack of Rapid Error Recovery
- **Pitfall:** In a busy shop, speech mistakes will happen. If fixing a mistake requires navigating menus, editing fields, and confirming modals, the friction is too high.
- **Warning Signs:** Users abandon app when a wrong entry cannot be cancelled instantly.
- **Prevention:** 1-Tap Undo. Every recorded transaction immediately shows a high-visibility, 8-10 second sticky Undo card at the bottom of the screen. A single tap reverses the ledger update instantly.
- **Phase Mapping:** Phase 3 (Feedback & Undo Stack).

### 6. Floating Point Financial Discrepancies
- **Pitfall:** JavaScript floating point numbers (`0.1 + 0.2 !== 0.3`) accumulate rounding errors over hundreds of daily transactions.
- **Warning Signs:** Daily total doesn't match sum of individual transactions by a few paise or rupees.
- **Prevention:** Store all ledger amounts as integer values (rupees or integer paise) with safe arithmetic helper functions.
- **Phase Mapping:** Phase 1 (Database Schema & Math Helpers).

---
*Pitfalls research for: KaamNote*
*Researched: 2026-11-26*
