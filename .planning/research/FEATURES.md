# Features Research

**Domain:** Voice-First Digital Ledger for Indian Retailers & Kirana Stores
**Researched:** 2026-11-26
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Must-Have for v1)

| Feature | User Value | Complexity | Dependencies |
|---------|------------|------------|--------------|
| **Push-to-Talk Voice Interface** | Merchants record sales while actively handing goods or counting cash. | Low-Med | Web Audio API / MediaRecorder |
| **Hinglish/Colloquial Entity Extraction** | Recognizes "Sale 300 cash", "Ramesh udhaar 500", "Suresh jama 200", "Bijli bill 1200 kharcha". | Medium | Entity parser regex + fallback NLP |
| **Unified Ledger & Running Totals** | Immediate view of Total Sales, Cash in Hand, UPI Collected, Credit Given, Expenses. | Low | Local Database (Dexie.js) |
| **Customer Credit (Udhaar) Khata** | Dedicated customer ledger showing individual running balance (Lena/Dena) and transaction history. | Medium | Customer & Transaction data tables |
| **1-Tap Instant Undo & Edit** | When background noise causes an error, shopkeeper taps one button to immediately rollback. | Low | Transaction action stack |
| **Spoken Audio Confirmation (TTS)** | Shopkeeper hears audio verification without needing to stop and read the screen. | Low-Med | SpeechSynthesis API |
| **Offline-First Storage** | Zero lag and 100% reliability in crowded bazaar alleys with poor cell reception. | Medium | IndexedDB service layer |

### Differentiators (Competitive Edge)

| Feature | User Value | Complexity | Innovation |
|---------|------------|------------|------------|
| **Conversational Hisaab Query** | Ask "Aaj ki total sale kitni hui?" or "Ramesh ka hisaab dikhao" and get instant voice & card response. | Medium | Intent classifier + ledger aggregator |
| **Clarification Loop (No Guessing)** | If an entry lacks amount or payment method, KaamNote asks back ("Kitne rupaye?") rather than corrupting ledger. | Medium | State machine for pending prompts |
| **Colloquial Hindi Number Normalizer** | Parses colloquial phrases like "Dhai sau" (250), "Dedh hazaar" (1500), "Paune do sau" (175). | Medium | Domain-specific number parser |
| **Sunlight-Optimized Touch UI** | Large buttons, high-contrast colors, readable in outdoor street vendor carts. | Low | Tailwind CSS tokens |
| **No Ads / Zero Clutter** | Unlike Khatabook or OkCredit, no loan spam, no intrusive upsells, pure high-speed hisaab. | Zero | Product philosophy |

### Anti-Features (Deliberately NOT Building)

| Feature | Why Excluded |
|---------|--------------|
| **Barcode Scanner & Inventory Catalog** | Requires manual barcode scanning and inventory setup which 90% of kiranas abandon within 3 days. |
| **Live Payment Gateway Processing** | Tracking payments is fast; processing payments requires KYC, bank linking, and creates friction/distrust. |
| **Mandatory Cloud Login / Phone OTP Wall** | User should be able to open the app and record their first transaction in 2 seconds flat. |
| **Continuous Background Listening / Wake Word** | Noisy shop environment will trigger accidental entries from ambient conversation and customer haggling. |

---
*Features research for: KaamNote*
*Researched: 2026-11-26*
