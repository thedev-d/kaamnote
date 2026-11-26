# KaamNote (Prototype)

## What This Is

KaamNote is a voice-first digital ledger prototype for small shopkeepers, kirana owners, and street vendors in India. It enables shopkeepers to record transactions (cash/UPI sales, customer udhaar, repayments, and expenses) simply by holding a microphone button and speaking naturally in Hinglish. It maintains a running ledger and customer balances, answers voice questions about hisaab, and confirms entries with audio feedback and a 1-tap Undo safety buffer.

## Core Value

Shopkeepers can record and review their complete business hisaab accurately by speaking naturally in seconds, without disrupting customer service or typing figures.

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

(None yet — ship to validate)

### Active

<!-- Prototype scope. Building toward these. -->

- [ ] Push-to-talk voice recording interface designed for noisy shop environments (press-and-hold mic button)
- [ ] Multilingual / Hinglish speech transcription and natural language entity extraction (amount, transaction type, payment method, customer/party name)
- [ ] Support for core transaction types: Cash sales, UPI sales, Customer credit (Udhaar), Customer repayments (Jama/Vasooli), and Business expenses (Kharcha)
- [ ] Real-time ledger maintenance with running daily totals, cash in hand, and individual customer credit/debit balances
- [ ] Conversational hisaab retrieval / voice queries (e.g., "Aaj ki total sale kitni hui?", "Ramesh ka hisaab dikhao")
- [ ] Instant audio feedback (TTS in Hindi/Hinglish) with clear visual confirmation card and 1-tap Undo for quick corrections
- [ ] Local-first data persistence (IndexedDB / Dexie.js) ensuring 100% offline reliability in browser

### Out of Scope

<!-- Explicit boundaries for prototype. -->

- [Production cloud multi-device sync & auth] — Prototype runs locally in the browser with zero login friction
- [Barcode scanner & inventory SKU catalog] — Focus is strictly on rapid voice hisaab, not SKU inventory
- [Direct bank UPI payment gateway collection] — Pure digital ledger tracking, no bank payment integration
- [Full native app store builds] — Prototype delivered as responsive mobile-first web app

## Context

- Project Scope: **Working Interactive Prototype** demonstrating the core voice-first user experience.
- Target users: Indian kirana stores, street vendors, chai stalls, and independent retail merchants.
- Operational environment: High ambient noise, hands occupied, quick transactions.
- Language dynamics: Everyday transactional Hinglish (Hindi + English numbers + terms like "udhaar", "jama", "kharcha").
- Philosophy: "You run the shop. KaamNote keeps the hisaab."

## Constraints

- **Platform**: Responsive Mobile-First Web Prototype — runs instantly in any modern browser.
- **Data Architecture**: Local-first via Dexie.js (IndexedDB) for zero-latency instant updates.
- **Interaction**: Push-to-talk audio input with voice TTS and visual card confirmation with immediate 1-tap Undo.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Prototype Scope | Streamline to core voice-first ledger, customer khata, and voice hisaab query features | ✓ Good |
| Web Audio + Web Speech API | Instant zero-setup in-browser microphone capture and speech recognition | — Pending |
| Local IndexedDB | No server or database setup required; works immediately in browser | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

---
*Last updated: 2026-11-26 after prototype scoping*
