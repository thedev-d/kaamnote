<!-- GSD:project-start source:PROJECT.md -->
## Project

**KaamNote (Prototype)**

KaamNote is a voice-first digital ledger prototype for small shopkeepers, kirana owners, and street vendors in India. It enables shopkeepers to record transactions (cash/UPI sales, customer udhaar, repayments, and expenses) simply by holding a microphone button and speaking naturally in Hinglish. It maintains a running ledger and customer balances, answers voice questions about hisaab, and confirms entries with audio feedback and a 1-tap Undo safety buffer.

**Core Value:** Shopkeepers can record and review their complete business hisaab accurately by speaking naturally in seconds, without disrupting customer service or typing figures.

### Constraints

- **Platform**: Responsive Mobile-First Web Prototype — runs instantly in any modern browser.
- **Data Architecture**: Local-first via Dexie.js (IndexedDB) for zero-latency instant updates.
- **Interaction**: Push-to-talk audio input with voice TTS and visual card confirmation with immediate 1-tap Undo.
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

## Recommended Stack
### Core Technologies
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| React + TypeScript | 19.x / 5.x | Core UI & App State | High ecosystem maturity, component reusability, strict typing for ledger financial math. |
| Vite | 6.x | Build Tool & Dev Server | Sub-second HMR, optimized production chunks, first-class PWA plugin ecosystem. |
| Tailwind CSS | 4.x | Styling & Touch UI | Rapid utility classes, mobile-first responsive layout, easily supports high-contrast daylight mode. |
| Dexie.js (IndexedDB) | 4.x | Local-First Ledger DB | Bulletproof browser-local database with reactive live queries, transactional safety for balance calculations, zero network requirement. |
| Web Audio & MediaRecorder API | Native W3C | Push-to-Talk Capture | Zero-dependency microphone streaming, precise press-and-hold lifecycle, avoids false background noise triggers. |
| Web Speech API + Hybrid LLM Pipeline | Native + Cloud/Local | Hinglish STT & Entity Extraction | Dual-mode: Web Speech API (`hi-IN` / `en-IN`) for instant local transcription, paired with smart semantic entity extractor for transaction parsing. |
| Web Speech Synthesis API | Native W3C | Audio TTS Feedback | Instant on-device voice confirmation ("Ramesh ke 500 rupaye udhaar darj ho gaye") without network latency or API costs. |
| vite-plugin-pwa (Workbox) | 0.21.x | Offline Service Worker & PWA Manifest | Complete offline asset caching, background sync capabilities, and instant "Add to Home Screen". |
### Supporting Libraries
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| date-fns | 4.x | Date formatting & queries | Calculating "aaj", "kal", "17 September", date-range hisaab filters. |
| lucide-react | Latest | Mobile Icons | Large, clear touch affordances (mic, rupee symbol, cash, QR/UPI, udhaar red/green indicators). |
| clsx + tailwind-merge | 2.x | Dynamic class merging | Styling transaction status badges and confirmation cards. |
| canvas-confetti | 1.9.x | Gamified satisfaction | Optional positive audio/visual reward upon completing daily closing balance. |
### Development Tools
| Tool | Purpose | Notes |
|------|---------|-------|
| Vitest | Fast Unit Testing | Testing ledger balance math, entity extraction regexes, and date range query parsing. |
| Playwright | End-to-End Testing | Testing voice flow simulation, PWA offline mode, and IndexedDB transaction integrity. |
## Installation
# Core
# Dev dependencies & PWA
## Alternatives Considered
| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Dexie.js (IndexedDB) | SQLite via OPFS/Wasm | When building complex SQL relational reporting; Dexie is lighter and has lower memory overhead on budget mobile phones. |
| Web Speech API (Hybrid) | Heavy Client-side Whisper Wasm | Whisper Wasm requires 100MB+ model download which is impractical on entry-level Android devices on 2G/3G connections. |
| Vite PWA | Native React Native / Flutter | If hardware Bluetooth thermal receipt printers or SMS SIM detection are mandatory in Phase 1. PWA offers zero-install friction. |
## What NOT to Use
| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Pure Cloud DB (Firebase/Supabase only) | Drops or stalls ledger entries when cellular connectivity drops in dense bazaar alleys. | Local-first Dexie.js with background replication. |
| Continuous Voice Listening (Hotword "Hey KaamNote") | Background shop chatter, traffic, and haggling will cause frequent accidental ledger writes. | Strict Push-to-Talk (Hold to speak, release to process). |
| Floating point arithmetic for currency | Causes rounding errors in rupee sums over hundreds of transactions. | Integer paisa / decimal-safe representation. |
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
