# CivicLens AI

**Understand. Verify. Take Action.**

AI-powered civic problem-solving, public-service navigation, and complaint preparation platform built for **MLH HackDay TIU 2026** (Techno India University, Kolkata — 20 December 2026).

---

## Problem Statement

> "People often struggle to understand public information, identify the correct government service, and take the necessary steps to resolve everyday civic problems. How can AI transform complicated public information into simple, accessible, and actionable guidance for every citizen?"

## Solution Overview

CivicLens AI guides citizens through a single, trustworthy workflow:

**Describe → Understand → Verify → Act → Track**

A citizen does not need to know government terminology, department boundaries, or form names before getting useful guidance. In Greater Kolkata alone, jurisdiction matters — for example, Kolkata proper uses **KMC**, **Salt Lake Sector V** is governed by **NDITA**, and residential Salt Lake (Sectors I–III) falls under **Bidhannagar Municipal Corporation (BMC)**. CivicLens AI helps citizens route requests accurately using verified official sources.

## Key Implemented Features

1. **Intelligent Civic Intake (`Workspace`)**
   - Natural-language problem or question input (English, Hindi, or Bengali).
   - Auto-detection of category and intent (`civic_complaint`, `service_navigation`, `scheme_discovery`, `general_info`) so scheme questions are NOT forced into complaint forms.
   - Optional locality/ward field and privacy-first warnings (no unnecessary personal ID collection).
   - Concise clarifying questions when descriptions are vague or missing jurisdiction.

2. **Verified Official Source Retrieval (`Official Sources`)**
   - Curated MVP registry of **17 verified official portals** covering KMC, NDITA (Salt Lake Sector V), BMC (Bidhannagar), WB CMO (`cmo.wb.gov.in`), WB e-District, Banglarbhumi, Swasthya Sathi, Lakshmir Bhandar, Kanyashree, WB Student Credit Card, WBSEDCL, myScheme, UMANG, CPGRAMS, and RTI Online.
   - Displays issuing authority, verified official links, contact/helpline channels, match explanations, jurisdiction scope warnings, and `lastVerified` dates.
   - Returns honest empty results when no relevant source exists — never invents URLs or phone numbers.

3. **Hybrid AI Explanation Engine**
   - **Live mode:** Server-side Google Gemini integration (`gemini-2.5-flash` by default) with strict JSON schema validation (`zod`), prompt-injection-safe instructions, and citation grounding (unknown/invented source IDs are automatically stripped).
   - **Zero-key fallback mode:** Transparent, deterministic rule-based local engine so the entire application works reliably offline or without an API key (never fakes live AI calls).

4. **Civic Document & Photo Explainer**
   - Accepts optional JPEG, PNG, WEBP, PDF, TXT, or CSV uploads (5 MB max, strict allowlist, memory-only processing — never written to public disk).
   - Uses Gemini multimodal vision/doc analysis when `GEMINI_API_KEY` is configured; extracts local text previews for `.txt`/`.csv` and explicitly declines to fabricate visual findings when no API key is configured.
   - Clearly separates **visibly present facts** from **inferred guidance**.

5. **Action Readiness Check**
   - Explicit checklist indicator showing whether enough information and source context exist to prepare the next step (explicitly labeled as *not* a prediction of government approval or complaint outcome).

6. **Editable Complaint & Application Draft Generator**
   - Supports four document types: `Civic Complaint Draft`, `Application Cover Letter`, `Public-Service Enquiry`, and `Personal Action Checklist` in English, Hindi, and Bengali.
   - Strictly preserves user-provided facts and leaves clear `[PLACEHOLDER]` markers for missing details.
   - Highlights remaining placeholders, with one-click **Copy**, **Download `.TXT`**, and **Print / Save PDF**.
   - Explicitly states that drafts are **not** automatically submitted to any government portal.

7. **Multilingual Accessibility (EN / हिंदी / বাংলা)**
   - Centralized dictionary in `src/i18n/translations.ts` covering navigation, intake, categories, results, drafts, reports, and notices. Preserves official portal names and URLs verbatim.

8. **Personal Report History (`My Reports`)**
   - Persistent server-side local JSON storage (atomic writes) with automatic browser `localStorage` fallback if backend storage is unreachable (clearly disclosed).
   - Search, status/category filters, inline status updates, draft viewer/copy modal, and delete controls.
   - Preloaded `[Example]` records are read-only and strictly separated from personal reports.

---

## Architecture

```text
Browser (React 19 + TypeScript + Vite + Tailwind CSS v4)
   │  /api/* (proxied in dev; same-origin in production)
   ▼
Express 5 API Server (server/index.js)
   ├── Zod Request & AI Output Validation (server/services/schemas.js)
   ├── Multer v2 Memory-Only Upload Guard (5 MB, strict MIME allowlist)
   ├── Verified Source Registry & Matcher (server/data/sources.js)
   ├── Live Gemini Service (server/services/geminiService.js)
   ├── Verified Local Rule Engine (server/services/localAnalyzer.js)
   ├── Editable Draft Generator (server/services/draftGenerator.js)
   └── Atomic JSON Report Store (server/services/reportStore.js)
```

Secrets such as `GEMINI_API_KEY` remain **strictly server-side** and are never exposed in frontend bundles.

---

## Setup & Local Development

### Prerequisites
- Node.js 20+ (tested on Node v24.19.0)
- npm

### 1. Install dependencies
```bash
npm install
```

### 2. Optional: Enable Live Gemini AI (Free Tier)
```bash
cp .env.example .env
```
Open `.env` and add your free-tier API key from Google AI Studio (https://aistudio.google.com):
```env
GEMINI_API_KEY=your_google_ai_studio_key
```
> **Note:** Do **not** prefix the key with `VITE_`. Without `GEMINI_API_KEY`, CivicLens AI automatically runs in clearly labeled **Local Verified Rule-Based Mode**.

### 3. Run in development mode (API + Vite frontend)
```bash
npm run dev
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001/api/health

### 4. Build & run production server
```bash
npm run build
npm start
```
Serves both the built frontend (`dist/`) and `/api/*` from http://localhost:3001.

---

## Running Tests

```bash
npm test
```
Runs the end-to-end automated API test suite (`tests/api.test.js`) covering:
- Health & secret-leakage checks
- Jurisdiction routing (KMC vs Salt Lake Sector V NDITA vs Bidhannagar BMC)
- Vague-input clarification detection
- Service navigation & scheme discovery adaptation
- Bengali & Hindi multilingual queries
- Empty source retrieval / out-of-state filtering
- Draft generation with `[PLACEHOLDER]` safety
- File upload validation (`.txt`, `.png`, invalid `.exe` rejection)
- Full report CRUD & read-only protection on `[Example]` records
- Request validation (`400`) and unknown route handling (`404`)

---

## 2–3 Minute Hackathon Demo Flow

1. **Home:** Highlight the tagline (*Understand. Verify. Take Action.*), the 5-step workflow, and the transparent **Platform Status** badge.
2. **Primary Demo (Road Repair):** Click *"Damaged road near Ballygunge / Gariahat"* → **Analyze & Find Verified Guidance**. Show the structured summary, **KMC Grievance 2.0** verified links/helplines, Action Readiness Check, and non-submission banner.
3. **Jurisdiction Differentiator:** Switch location to `Salt Lake Sector V, near College More` → re-analyze and show CivicLens AI switching accurately to **NDITA** (`ndita.org`), not KMC!
4. **Adaptive Scheme Workflow:** Click *"West Bengal Student Credit Card guidance"* to prove it switches from complaint drafting to `scheme_discovery` with an action checklist.
5. **Multilingual Switch:** Toggle header language to **বাংলা** or **हिं**.
6. **Draft & Track:** Generate an editable complaint draft, highlight `[PLACEHOLDER]` safety markers, copy or download `.TXT`, click **Save to My Reports**, and show it persisted under **My Reports**.

---

## Privacy, Responsible AI & Known Limitations

- **Curated scope:** 17 verified official portals focused on Kolkata, West Bengal, and major Indian portals — **not** comprehensive coverage of every municipality in India.
- **No auto-submission:** CivicLens AI prepares editable drafts and links official portals; it does not file complaints on a citizen's behalf.
- **No legal/eligibility guarantees:** Users must verify official rules, fees, and deadlines directly on the linked government portal.
- **Data minimization:** Avoid uploading Aadhaar/PAN numbers, passwords, or OTPs. Uploaded files are processed in memory and not stored on disk.
- **Local persistence:** Saved reports use a local server JSON file (or browser `localStorage` fallback), not multi-user authenticated cloud sync yet.

## Future Roadmap

- Multi-user authentication + cloud persistence (Firebase Auth & Firestore with strict security rules).
- Expanded district/municipality dataset across West Bengal (Howrah, New Town NKDA, Siliguri, Durgapur) and other Indian states.
- Voice intake for accessibility and older citizens.
- Authorized official portal integrations if/when APIs become available.

---

**Team:** Built for MLH HackDay TIU 2026 · Techno India University, Kolkata.
