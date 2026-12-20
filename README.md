# CivicLens AI

**Understand. Verify. Take Action.**

AI-powered civic problem-solving, public-service navigation, document explanation, and complaint preparation platform built for **MLH HackDay TIU 2026** (Techno India University, Kolkata).

---

## Core Workflow

**Describe → Understand → Verify → Act → Track**

Citizens describe a civic problem or public-service question in plain English, Hindi, or Bengali. CivicLens AI distinguishes **verified official sources** from **AI-generated guidance** and **user-provided facts**, helps route Greater Kolkata jurisdictions accurately (**KMC** vs **NDITA Salt Lake Sector V** vs **BMC Salt Lake Residential**), and produces editable drafts without ever fabricating citations or falsely claiming a complaint has been submitted.

---

## Implemented Capabilities

1. **Civic Assistant (`Civic Assistant`)**
   - Natural-language intake with auto-detection of category and intent (`civic_complaint`, `service_navigation`, `scheme_discovery`, `general_info`).
   - Structured explanation, likely responsible authority, Action Readiness Check, and clarifying questions when input is vague.
   - **Contextual Follow-Up Chat** (`POST /api/civic/chat`) that keeps active issue context without asking citizens to repeat details.
   - Optional 5-minute server-side caching for identical live Gemini analysis requests.

2. **Explore Official Services & Interactive Civic Map (`Explore Services`)**
   - **17 curated verified official portals** covering KMC, NDITA (Salt Lake Sector V), BMC (Bidhannagar), WB CMO (`cmo.wb.gov.in`), WB e-District, Banglarbhumi, Swasthya Sathi, Lakshmir Bhandar, Kanyashree, WB Student Credit Card, WBSEDCL, myScheme, UMANG, CPGRAMS, and RTI Online.
   - Optional **Live Official-Domain Web Search** (`GET /api/civic/search-live`) via **Tavily** when `SEARCH_API_KEY` is configured — restricted strictly to official domains (`gov.in`, `wb.gov.in`, `kmcgov.in`, `ndita.org`, `bmcwbgov.in`, `wbsedcl.in`, `nic.in`).
   - **Open-Source Interactive Civic Map** powered by **Leaflet + OpenStreetMap** (zero API key required): shows verified headquarters pins for KMC, NDITA, and BMC, and lets users click the map to estimate Greater Kolkata jurisdiction and pass the location into Civic Assistant.

3. **Dedicated Document & Photo Explainer (`Document Explainer`)**
   - Memory-only upload validation (5 MB max, strict allowlist: JPEG, PNG, WEBP, PDF, TXT, CSV).
   - Separates **visibly present facts** from **AI interpretation**, extracting important dates, required actions, mentioned documents, and simple explanations of civic terms (e.g., *Khatian*, *Mutation*, *Ward/Borough*, *Empanelled Hospital*).
   - Uses Gemini multimodal Vision/Document AI when `GEMINI_API_KEY` is configured; runs local text extraction for `.txt`/`.csv` and explicitly declines to fabricate visual content for uninspected photos/PDFs without an API key.

4. **Complaint & Document Generator (`Complaint Generator`)**
   - Supports **6 document types**: `Civic Complaint`, `Public-Service Enquiry`, `Application Cover Letter`, `Request for Clarification`, `Structured Issue Summary`, and `Action Checklist`.
   - Supports **4 writing tones**: `Formal`, `Concise`, `Polite & Urgent`, and `Plain & Simple`.
   - Preserves user facts, inserts explicit `[PLACEHOLDER]` markers for missing details, highlights remaining placeholders, and supports **Copy**, **Download `.TXT`**, **Print / Save PDF**, and **Save to My Reports**.

5. **Personal Report History (`My Reports`)**
   - Atomic local server JSON persistence with clearly disclosed browser `localStorage` fallback when backend storage is unreachable.
   - Search, status/category filters, inline status updates, draft viewer/copy modal, delete controls, and strictly read-only `[Example]` records.

6. **Multilingual UI & Accessibility (`EN / हिंदी / বাংলা`)**
   - Switching languages preserves entered form text and active context.
   - Restraint-first visual design with a **subtle animated civic topographic background** (`CivicBackdrop.tsx`) that scales opacity per page, pauses when the tab is hidden, respects `prefers-reduced-motion`, and includes a manual pause toggle in **Settings**.

---

## Environment Configuration (Server-Side Only)

Copy `.env.example` to `.env` (already in `.gitignore`):

```env
PORT=3001
GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
GEMINI_MODEL=gemini-2.5-flash
SEARCH_API_KEY=YOUR_TAVILY_SEARCH_API_KEY_HERE
REPORTS_DB_PATH=server/data/reports.json
NODE_ENV=development
```

- **Gemini API key:** Free tier available from [Google AI Studio](https://aistudio.google.com). Use a valid API model ID such as `gemini-2.5-flash`.
- **Tavily Search key (optional):** Free tier available from [Tavily](https://tavily.com) for live official-domain web retrieval.
- **Civic Maps:** Uses free OpenStreetMap + Leaflet — **no API key required**.
- **Security rule:** Never prefix secret keys with `VITE_`, never commit `.env`, and set production secrets inside your hosting platform's encrypted environment variables.

---

## Commands

```bash
npm install      # Install dependencies
npm run dev      # Start Express API (3001) + Vite dev server (5173)
npm run build    # Type-check and build production bundle into dist/
npm start        # Serve production app + API on http://localhost:3001
npm test         # Run automated end-to-end API test suite (18 tests)
```

> On Windows PowerShell where script execution policy blocks `npm.ps1`, use `npm.cmd` (e.g., `npm.cmd run build`).

---

## Security & Responsible AI Notes

- Privileged API keys live strictly on the Express backend and are never bundled into `dist/`.
- Uploaded files are processed in RAM (never written to public disk) and framed as untrusted data to resist prompt injection.
- AI outputs are validated with `zod`; unknown/invented source IDs are stripped before display.
- CivicLens AI does **not** submit complaints automatically, does **not** authenticate official documents, and does **not** provide legal advice.
- Curated source coverage focuses on Kolkata, West Bengal, and major Indian portals — not every municipality in India.

---

## 2–3 Minute Demo Flow

1. **Home:** Highlight the understated civic aesthetic, subtle animated topographic backdrop, and live transparency ledger.
2. **Primary Flow:** Click *Damaged road near Ballygunge / Gariahat* → **Analyze & Verify Sources** → show **Grievance KMC 2.0**, Action Readiness Check, and non-submission banner.
3. **Jurisdiction Map:** Open **Explore Services → Interactive Civic Map**, click Salt Lake Sector V, and click *Use Location in Civic Assistant* to show automatic routing to **NDITA** (`ndita.org`).
4. **Follow-Up Chat:** Ask a contextual follow-up question right beneath the analysis.
5. **Document Explainer:** Upload a `.txt` public notice or PDF/photo to show extracted facts, dates, actions, and plain-language term definitions.
6. **Complaint Generator:** Click *Open in Complaint Generator*, switch tone (`Formal` → `Polite & Urgent`), edit placeholders, copy or print PDF, and save to **My Reports**.
7. **Multilingual Toggle:** Switch `EN` → `বাং` or `हिं` without losing entered text.
