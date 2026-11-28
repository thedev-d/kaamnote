# KaamNote — A Voice-First Digital Ledger for Indian Retail

> **"You run the shop. KaamNote keeps the hisaab."**

KaamNote is a voice-first digital ledger built specifically for Indian kirana store owners, street vendors, and independent retail shopkeepers. It eliminates manual paper registers (*bahi-khata*) and mental calculations by letting shopkeepers record sales, credit (*udhaar*), repayments (*jama*), and expenses (*kharcha*) simply by speaking naturally in Hinglish, Hindi, or English.

---

## ⚡ Quick Start (One Command with Docker)

Per the submission guidelines, KaamNote starts with a single command on **port 3000** with **zero API keys or configuration**:

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/kaamnote.git
cd kaamnote

# 2. Run with Docker Compose
docker compose up
```

Open your browser to:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 💻 Local Development Setup (Without Docker)

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev
```

App will be available at **[http://localhost:3000](http://localhost:3000)** (or port 5173 if port 3000 is occupied).

### Automated Verification Test Suite

```bash
node --experimental-strip-types scripts/verify-prototype.ts
```
*(Runs 17/17 automated test cases verifying number parsing, colloquial amounts like "dhai sau", Devanagari numerals, party names, and queries).*

---

## 🎯 Key Capabilities

- **🎙️ Push-to-Talk (Hold-to-Speak)**: Activates only while held to prevent accidental background noise pickups in crowded bazaars. Also supports single-tap mode.
- **🇮🇳 Colloquial Indian English & Hindi Parsing**:
  - Understands *"Sale 300 cash"*, *"Dhai sau rupaye upi"* (₹250), *"Ramesh 500 udhar"*, *"Chai 40 kharcha"*, *"Ramesh jama 200"*.
  - Native support for Devanagari numerals (`०-९`) and Hindi phrases (`ढाई सौ`, `डेढ़ हजार`, `रमेश ५०० उधार`).
- **🛡️ 8-Second 1-Tap Undo Safety Net**: Every recorded transaction displays an 8-second progress toast with instant rollback to safeguard against speech slips.
- **📊 Real-Time Daily Stats**: Instant tiles for Total Sales, Cash in Hand, UPI Collections, Udhaar Given, and Shop Expenses.
- **👥 Customer Khata (Credit Ledger)**: Searchable party ledger tracking individual net balances (*Lena / Dena*).
- **🗣️ Conversational Hisaab Queries**: Spoken questions like *"Aaj ki total sale kitni hui?"* or *"Ramesh ka hisaab dikhao"* instantly summarize today's ledger on-screen.
- **🔒 100% Offline-First & Private**: Powered by client-side IndexedDB (Dexie.js). **No external API keys (OpenAI / Google) required**.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons.
- **Storage**: IndexedDB via Dexie.js (ACID atomic transactions, integer rupee math).
- **Speech Engine**: Browser Web Speech API with seamless local Whisper audio transcription fallback via Node.js + ffmpeg.
- **Port**: 3000 (configurable via `PORT` environment variable).

---

## 📄 License

MIT License — built for the Hackathon Prototype.
