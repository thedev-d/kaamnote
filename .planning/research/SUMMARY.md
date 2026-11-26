# Project Research Summary

**Project:** KaamNote
**Domain:** Voice-First Mobile PWA Digital Ledger (Indian Retail / Kirana)
**Researched:** 2026-11-26
**Confidence:** HIGH

## Executive Summary

KaamNote is a voice-first bookkeeping assistant tailored specifically for Indian micro-merchants (kiranas, street stalls, local service shops) operating in noisy, fast-paced retail environments. Existing apps (like Khatabook, Vyapar, and OkCredit) suffer from high data-entry friction, intrusive loan advertisements, and heavy UI menus that force shopkeepers to look away from customers while handling cash and packaging items.

The winning technical architecture combines a **strictly Push-to-Talk (PTT)** voice intake system with a **local-first IndexedDB (Dexie.js)** reactive ledger engine and instant on-device Text-to-Speech (TTS) confirmation. By decoupling voice transaction logging from internet latency and avoiding hotword/continuous listening, KaamNote completely eliminates false noise triggers and network-induced lag.

Critical project risks involve handling vernacular Indian numeric idioms ("dhai sau", "dedh hazaar") and handling ambiguous statements without guessing. These risks are mitigated through a dedicated colloquial normalizer, an intelligent clarification loop, and an unmissable 1-tap Undo safety buffer.

## Key Findings

### Recommended Stack

React 19 with Vite and TypeScript provides a lightweight, reactive mobile UI foundation. Styling is handled via modern Tailwind CSS with high-contrast tokens for outdoor daylight visibility. Data storage is 100% local-first via Dexie.js (IndexedDB) with reactive `useLiveQuery` hooks. Speech intake leverages the native Web Audio & MediaRecorder API with Web Speech API transcription, while spoken confirmations run through native Web SpeechSynthesis for zero-latency auditory feedback. Service worker and installability are delivered via `vite-plugin-pwa`.

**Core technologies:**
- **React 19 + TypeScript + Vite**: Fast, robust typing for ledger financial math.
- **Dexie.js (IndexedDB)**: Local-first ACID transactional ledger state with zero network latency.
- **Push-to-Talk Web Audio + Web Speech API**: Prevents shop noise triggers and provides instantaneous transcription.
- **Web Speech Synthesis**: Zero-cost, instantaneous Hindi/Hinglish audio feedback.
- **vite-plugin-pwa**: Complete offline support and friction-free home-screen install.

### Expected Features

**Must have (table stakes):**
- Push-to-talk press-and-hold microphone button.
- Multilingual Hinglish entity extraction for sales, udhaar, jama, and expenses.
- Running daily overview: Total Sales, Cash in Hand, UPI, and Udhaar totals.
- Customer Khata ledger with individual running balance sheets (Lena/Dena).
- Instant audio confirmation (TTS) + visual confirmation card.
- 1-Tap Undo buffer (8-second window to reverse misheard entries).
- Full offline functionality.

**Should have (competitive differentiators):**
- Conversational Hisaab Retrieval (Voice queries: "Aaj ki total sale kitni hui?", "17 September ka hisaab").
- Proactive Clarification Dialogue ("Kitne rupaye? Cash ya Udhaar?") instead of guessing.
- Indian colloquial number normalizer ("dhai sau" = 250, "dedh hazaar" = 1500).
- High-contrast sunlight readability mode.

**Defer (v2+):**
- Inventory barcode tracking (adds unwanted data entry burden).
- Live UPI payment gateway processing (adds KYC & bank dependency).

### Architecture Approach

A clean five-tier pipeline:
1. **Audio & PTT Intake Layer**: Strict touch lifecycle capture.
2. **Semantic Parser & Intent Engine**: Intent classification (Record vs Query), entity extraction, colloquial normalizer, and clarification state machine.
3. **Local-First Ledger Engine**: Dexie.js schema with atomic updates to transactions, customers, and daily summaries.
4. **Hisaab Query & Analytics Engine**: Aggregates date-range metrics and formats humanized spoken summaries.
5. **UI & Action Stack**: Large thumb-anchored PTT button, daylight-optimized dashboard, and sticky Undo buffer.

### Critical Pitfalls

1. **Ambient Shop Noise**: Solved via strict Push-to-Talk (no wake words, immediate mic cutoff on touch release).
2. **Vernacular Number Mistakes**: Solved via dedicated Hindi/Hinglish colloquial number parser test fixtures.
3. **Network Latency Friction**: Solved via 100% local-first IndexedDB architecture and on-device Web Speech APIs.
4. **Silent AI Guessing**: Solved via an explicit clarification dialogue state machine.
5. **Financial Rounding Errors**: Solved via integer arithmetic for all currency operations.

## Implications for Roadmap

### Suggested Phase Breakdown:
- **Phase 1: Foundation & Local Ledger DB** — Core models, Dexie.js database, atomic transaction updates, customer khata balances, and integer arithmetic helpers.
- **Phase 2: Push-to-Talk & Semantic Parsing Engine** — Audio PTT controller, Web Speech API integration, Hinglish entity extraction, and colloquial number normalizer.
- **Phase 3: Core Transaction Workflows & Safety Stack** — Recording cash/UPI sales, expenses, and credit; TTS audio confirmation, and 1-tap Undo buffer.
- **Phase 4: Customer Khata & Account Management** — Customer directory, balance tracking (Lena/Dena), repayment logging, and customer transaction timeline.
- **Phase 5: Conversational Hisaab Queries & Analytics** — Natural voice queries ("Aaj ki sale kitni hui?"), date range hisaab summaries, and daily closing calculations.
- **Phase 6: PWA Packaging, Daylight UI & Hardening** — Offline service worker, manifest, mobile ergonomics, high-contrast sunlight mode, and end-to-end user verification.

---
*Research summary for: KaamNote*
*Researched: 2026-11-26*
