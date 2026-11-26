# Project State: KaamNote (Prototype)

## Project Reference

See: .planning/PROJECT.md (updated 2026-11-26)

**Core value:** Shopkeepers can record and review their complete business hisaab accurately by speaking naturally in seconds, without disrupting customer service or typing figures.
**Current focus:** Voice Recognition Enhancement & Multilingual Verification

## Current Position

Phase: 1 of 2 Complete (Phase 2 enhanced)
Plan: All core voice ledger and conversational hisaab features operational
Status: Upgraded to multilingual Whisper model with robust semantic parser
Last activity: 2026-11-26 — Multilingual Whisper model + vernacular parser deployed

Progress: [████████░░] 80%

## Performance Metrics

**Velocity:**
- Total test cases: 17/17 passing
- Build status: Clean (0 errors, 2.14s)
- STT model: Xenova/whisper-base (Multilingual)
- Local fallback latency: ~1.5s

## Accumulated Context

### Decisions

- [Speech STT]: Replaced English-only `Xenova/whisper-tiny.en` with multilingual `Xenova/whisper-base` to prevent Hindi/Hinglish phonetic mangling.
- [Speech Parser]: Added Devanagari numerals (`०-९`), Hindi words (`ढाई सौ`, `डेढ़ हजार`, `सत्तर`), and robust keyword matching for colloquial variations (`udaar`, `oudhar`, `kurta`/`kertia` for kharcha, `kitini` for kitni).
- [Word Order]: Full support for `[Party] [Amount] [Type]`, `[Type] [Party] [Amount]`, and `[Item] [Amount] [Type]`.
- [Query Intent]: Connected customer balance conversational responses (`Ramesh ka hisaab dikhao`) directly to customer khata ledger balances with spoken TTS confirmation.

### Verification Status

- 17/17 verification test cases passing in `scripts/verify-prototype.ts`.
- Local dev server active at `http://localhost:5173/`.
