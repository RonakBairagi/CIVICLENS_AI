# CivicLens AI

**Understand. Verify. Take Action.**

CivicLens AI is an open-source civic information, public-service navigation, and complaint-preparation platform built for **MLH HackDay TIU 2026** (Techno India University, Kolkata).

Citizens often struggle with confusing government terminology, unclear municipal boundaries, and fragmented portals. CivicLens AI transforms everyday civic questions, public notices, and photographs into clear explanations, verified official links, and editable drafts — while keeping a strict boundary between **verified official sources**, **AI-generated guidance**, and **user-provided facts**.

> **Who it helps:** Students navigating scholarships, residents facing damaged roads or drainage issues, families checking health/welfare portals, and older citizens decoding official notices — with primary coverage focused on **Kolkata & West Bengal** alongside key Government of India portals.

---

## Key Features

### Implemented & Working

| Module | What It Does |
| :--- | :--- |
| **Civic Assistant** | Natural-language intake (English, Hindi, Bengali), intent detection, Action Readiness Check, clarifying questions, contextual follow-up chat (`POST /api/civic/chat`), and unified **Tavily → Gemini** sourced research workflow. |
| **Verified Source Registry** | Curated collection of **17 verified official portals** including KMC (`kmc.wb.gov.in`), Salt Lake Sector V / **NDITA** (`ndita.org`), Bidhannagar / **BMC** (`bmcwbgov.in`), WB CMO, WB e-District, Banglarbhumi, Swasthya Sathi, Lakshmir Bhandar, Kanyashree, WB Student Credit Card, WBSEDCL, myScheme, UMANG, CPGRAMS, and RTI Online. |
| **Live Tavily Official-Domain Search** | Server-side **Tavily** search (`Authorization: Bearer` header, supports `TAVILY_API_KEY` or `SEARCH_API_KEY`) restricted to official domains (`gov.in`, `wb.gov.in`, `kmcgov.in`, `ndita.org`, `bmcwbgov.in`, `wbsedcl.in`, `nic.in`). Preserves live results even if Gemini fails. |
| **Firebase Google Sign-In** | Official Firebase Web SDK (`firebase/auth`) with Google sign-in (popup on desktop, redirect fallback on mobile), persistent auth listener, signed-in profile menu, sign-out, and graceful error handling. |
| **Interactive Civic Map** | Open-source **Leaflet + OpenStreetMap** map (no API key required) showing verified headquarters for **KMC**, **NDITA**, and **BMC**, plus click-to-estimate Greater Kolkata jurisdiction routing. |
| **Document & Photo Explainer** | Memory-only upload validation (5 MB cap; JPEG, PNG, WEBP, PDF, TXT, CSV). Separates visibly extracted facts, dates, actions, required documents, and plain-language civic terms from AI interpretation. |
| **Complaint & Document Generator** | Generates editable drafts across **6 types** (`Civic Complaint`, `Public-Service Enquiry`, `Application Cover Letter`, `Request for Clarification`, `Structured Issue Summary`, `Action Checklist`) and **4 tones** (`Formal`, `Concise`, `Polite & Urgent`, `Plain & Simple`), highlighting `[PLACEHOLDER]` fields with Copy, `.TXT`, and Print/PDF export. |
| **Personal Report History** | Saves drafts and status updates. Uses local server JSON storage in Express mode, and cleanly falls back to browser `localStorage` on stateless Cloudflare deployments (clearly labeled as local-only). |
| **Dark / Light Theme & Backdrop** | Coherent light and dark themes with anti-flash loading, system-preference default, `localStorage` persistence, and a restored animated SVG/CSS civic topographic background (`z-0`) respecting `prefers-reduced-motion`. |
| **Multilingual Accessibility** | Consistent `EN` / `हिं` (Hindi) / `বাং` (Bengali) localization preserving entered form text and official portal names/URLs verbatim. |

### Not Yet Implemented / Planned

- Multi-user authentication and cloud-synchronized report storage (e.g., Supabase / Firebase / Cloudflare D1).
- Automated submission directly into government grievance portals (requires authorized official APIs).
- Expansion beyond the curated 17-portal Kolkata / West Bengal / core national dataset.

---

## Screenshots & Interface

Screenshots are not yet committed to the repository. Once added under `docs/screenshots/`, they can be linked here directly.

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons |
| **Mapping** | Leaflet 1.9 + OpenStreetMap tiles (free, no API key required) |
| **Validation** | Zod v4 (strict request and structured AI output schemas) |
| **Edge Backend (Production)** | Cloudflare Pages Functions (`functions/api/[[path]].js`) |
| **Local / Node Backend** | Express 5 + Multer v2 (memory-only uploads) |
| **AI Provider (Optional)** | Google Gemini REST API (`gemini-3.5-flash-lite` — text, chat, vision, PDF) |
| **Live Web Search (Optional)** | Tavily Search API (filtered to official Indian government domains) |
| **Testing** | Node.js built-in test runner (`node --test`) |

---

## System Architecture

CivicLens AI uses a **dual-runtime API architecture**: the same validated source registry, Gemini/Tavily adapters, draft generator, and fallback rule engine run on both **Cloudflare Pages Functions** (production edge) and **Express 5** (local dev or standalone Node host).

```mermaid
flowchart LR
    User["Citizen Browser\n(React 19 + Vite + Leaflet)"]
    CF["Cloudflare Pages\n(Static dist/ + /api/* Functions)"]
    Node["Local Express 5 Server\n(Optional Node Hosting)"]
    Reg["Curated Registry\n(17 Verified Official Portals)"]
    Rules["Local Rule Engine\n(Zero-Key Fallback)"]
    Gemini["Google Gemini API\n(Optional: GEMINI_API_KEY)"]
    Tavily["Tavily Official Search\n(Optional: SEARCH_API_KEY)"]
    LocalDB["Report Persistence\n(Browser localStorage / Local JSON)"]

    User --> CF
    User -. "npm run dev / start" .-> Node
    CF --> Reg
    CF --> Rules
    CF -. "When configured" .-> Gemini
    CF -. "When configured" .-> Tavily
    Node --> Reg
    Node --> Rules
    Node -. "When configured" .-> Gemini
    Node -. "When configured" .-> Tavily
    User --> LocalDB
```

---

## Project Structure

```text
CIVICLENS_AI/
├── functions/
│   └── api/[[path]].js        # Cloudflare Pages Functions catch-all router for /api/*
├── public/
│   └── _headers               # Security headers served by Cloudflare Pages
├── server/
│   ├── data/sources.js        # 17 curated verified portals + jurisdiction matcher
│   ├── services/
│   │   ├── draftGenerator.js  # 6 document types × 4 tones (EN / HI / BN)
│   │   ├── geminiService.js   # Dual Node/Workers Gemini LLM, Chat, Vision & Doc service
│   │   ├── localAnalyzer.js   # Source-grounded zero-key fallback engine
│   │   ├── reportStore.js     # Atomic JSON store (Express local mode only)
│   │   ├── schemas.js         # Zod v4 validation schemas
│   │   ├── textExtractor.js   # Pure JS notice insight extractor (dates/actions/terms)
│   │   └── webSearchService.js# Optional Tavily official-domain search adapter
│   └── index.js               # Express 5 server (dev proxy & standalone Node host)
├── src/
│   ├── components/
│   │   ├── AboutView.tsx          # Settings, live status & responsible-AI guide
│   │   ├── CivicBackdrop.tsx      # Subtle reduced-motion SVG topographic background
│   │   ├── CivicMap.tsx           # Leaflet + OpenStreetMap jurisdiction map
│   │   ├── DocumentExplainerView.tsx
│   │   ├── DraftGeneratorView.tsx
│   │   ├── ErrorBoundary.tsx      # Prevents blank-screen crashes on unexpected errors
│   │   ├── Header.tsx             # 7-destination responsive navigation + EN/HI/BN switcher
│   │   ├── LandingView.tsx
│   │   ├── ReportsView.tsx
│   │   ├── SourcesView.tsx        # Directory + Tavily live search + Map tab
│   │   └── WorkspaceView.tsx      # Civic Assistant + follow-up chat
│   ├── i18n/translations.ts   # Complete EN / HI / BN dictionary
│   ├── lib/api.ts             # Hardened fetch client (rejects non-JSON/HTML fallbacks)
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── tests/
│   ├── api.test.js            # Express end-to-end tests (18 scenarios)
│   └── edge.test.js           # Cloudflare Pages Function Web-standard tests (7 scenarios)
├── .env.example               # Safe placeholder-only environment template
├── wrangler.jsonc             # Cloudflare Pages configuration
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## Prerequisites

- **Node.js** `20+` (tested on `v24.19.0`)
- **npm** (bundled with Node.js)
- **Git**

---

## Installation & Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/RonakBairagi/CIVICLENS_AI.git
   cd CIVICLENS_AI
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure optional environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` locally (never commit it). Without API keys, CivicLens AI still runs cleanly using its curated registry and verified local rule engine.

4. **Start local development** (Express API on `3001` + Vite frontend on `5173`)
   ```bash
   npm run dev
   ```
   > **Windows PowerShell tip:** If execution policy blocks `npm.ps1`, use `npm.cmd` (e.g., `npm.cmd run dev`).

5. **Build & run locally in production mode**
   ```bash
   npm run build
   npm start
   ```
   Serves both `dist/` and `/api/*` at `http://localhost:3001`.

---

## Environment Variables & API Configuration

See [.env.example](.env.example) for the safe template. All AI/search keys are **private server-side secrets** — never prefix them with `VITE_`.

| Variable | Type | Required | Purpose |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | **Secret** | Optional | Enables live Gemini analysis (`x-goog-api-key` header), follow-up chat, Vision AI, and PDF/notice explanation. |
| `GEMINI_MODEL` | Text | Optional | Valid Gemini REST API model ID. Defaults to `gemini-3.5-flash-lite` (note: `gemini-2.5-flash` returns HTTP `404` for new users). |
| `TAVILY_API_KEY` / `SEARCH_API_KEY` | **Secret** | Optional | Enables live official-domain web search via [Tavily](https://tavily.com) (`Authorization: Bearer` header). Either name is accepted. |
| `VITE_FIREBASE_API_KEY` | Public (build) | Optional | Firebase Web App API key for Google sign-in. |
| `VITE_FIREBASE_AUTH_DOMAIN` | Public (build) | Optional | Firebase Auth domain (e.g., `your-project.firebaseapp.com`). |
| `VITE_FIREBASE_PROJECT_ID` | Public (build) | Optional | Firebase project identifier. |
| `VITE_FIREBASE_STORAGE_BUCKET` | Public (build) | Optional | Firebase storage bucket (optional for Auth). |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Public (build) | Optional | Firebase sender ID (optional for Auth). |
| `VITE_FIREBASE_APP_ID` | Public (build) | Optional | Firebase Web App ID. |
| `REPORTS_DB_PATH` | Text | Optional | Express-only path for local JSON reports (`server/data/reports.json`). |
| `ALLOWED_ORIGINS` | Text | Optional | Express-only comma-separated CORS allowlist if frontend & backend are hosted separately. |
| `PORT` | Text | Optional | Express server port (`3001` default). |
| `NODE_ENV` | Text | Optional | `development` or `production`. |

### Firebase Google Sign-In Setup Checklist (Manual Console Steps)

1. Open [Firebase Console](https://console.firebase.google.com) and register a **Web App** in your project.
2. Under **Authentication → Sign-in method**, enable **Google**.
3. Under **Authentication → Settings → Authorized domains**, add your deployed Cloudflare domain (e.g., `*.workers.dev` / `*.pages.dev` / custom domain) and `localhost`.
4. Add the `VITE_FIREBASE_*` public web config values to your local `.env` and Cloudflare **Build variables** (never add Firebase Admin private keys!).
5. Redeploy so Vite embeds the public `VITE_FIREBASE_*` config into the build.

**What happens when keys are missing?**
- Missing `GEMINI_API_KEY`: Clearly displays **Local Mode** and runs the verified rule-based engine without faking AI responses or fabricating photo/PDF contents.
- Missing `SEARCH_API_KEY`: Reports `available: false` and uses the curated 17-portal verified registry.
- Maps: Always active via free OpenStreetMap + Leaflet (no key required).

---

## Cloudflare Deployment (Workers Static Assets)

This repository includes **`wrangler.jsonc`**, **`worker.js`**, **`functions/api/[[path]].js`**, and **`public/_headers`** configured for **Cloudflare Workers Builds** (Cloudflare's default GitHub deployment flow), serving both the built React SPA (`dist/`) and all `/api/*` endpoints from a single Worker.

### Verified Cloudflare Workers Builds Settings

| Setting | Value |
| :--- | :--- |
| **Production branch** | `main` |
| **Root directory** | `/` (repository root) |
| **Build command** | `npm run build` |
| **Deploy command** | `npx wrangler deploy` |
| **Worker entry point** | `./worker.js` (configured in `wrangler.jsonc`) |
| **Static assets directory** | `./dist` (with `not_found_handling: "single-page-application"`) |

> **Important:** Do **not** set `NODE_ENV=production` as a **Build** variable in Cloudflare if it causes `npm ci` to skip `devDependencies` (`vite`, `typescript`, `@tailwindcss/vite`). Put runtime secrets in **Runtime Variables & Secrets** instead.
>
> **If your existing project is a Cloudflare Pages project (not Workers Builds):** Pages requires `wrangler pages deploy dist` (or Pages' Git preset `Vite`, build command `npm run build`, output directory `dist`) instead of `npx wrangler deploy`. Because Wrangler forbids mixing `pages_build_output_dir` and `main`/`assets` in the same `wrangler.jsonc`, keep your dashboard project type aligned with `wrangler.jsonc`.

### Setting Secrets in Cloudflare Dashboard (Manual Step)

Go to **Workers & Pages → your CivicLens AI project → Settings → Variables and Secrets**:

1. Add **`GEMINI_API_KEY`** as an **Encrypted Secret**.
2. Add **`GEMINI_MODEL`** as a **Text** variable set to `gemini-3.5-flash-lite`.
3. Optionally add **`SEARCH_API_KEY`** as an **Encrypted Secret** (Tavily).
4. **Trigger a new deployment** (pushing to `main` automatically starts a build when GitHub integration is connected).

> **Note on persistent reports:** Edge deployments have no local filesystem. `/api/reports` returns HTTP `501` with `storageMode: "browser-local-storage"`, and the frontend stores personal reports privately in your browser's `localStorage` with a clear disclosure banner.

---

## Security Practices

- **No secrets in frontend bundles:** All API calls go through `/api/*`; private keys never use `VITE_`.
- **Hardened `.gitignore`:** `.env`, `.env.local`, `.dev.vars`, `.wrangler/`, and local `server/data/reports.json` are excluded from Git.
- **Security headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy` are configured on Express, Pages Functions, and `public/_headers`.
- **Strict validation:** Request payloads, file MIME types, file sizes (5 MB cap), and structured Gemini JSON outputs are validated with **Zod v4**; unknown citation IDs are stripped server-side.
- **Prompt-injection protection:** User text and uploaded file contents are explicitly framed as untrusted data.
- **Dependency audit:** Verified with `npm audit` (`0` reported vulnerabilities after upgrading to `zod@4`).
- **Scope note:** No automated third-party penetration test or independent security audit has been performed. If any API key was ever pasted into a public chat or committed in history, rotate it immediately in the provider console.

---

## Testing & Troubleshooting

### Available Commands

```bash
npm run typecheck   # TypeScript check (tsc --noEmit)
npm run build       # Type-check + production Vite build to dist/
npm test            # Run Express (18) + Cloudflare Pages Function (7) test suites
npm audit           # Check dependencies for known advisories
```

### Troubleshooting

| Symptom | Likely Cause & Fix |
| :--- | :--- |
| Website loads briefly then turns blank | Fixed in this release: previously, missing `/api/*` on static Cloudflare Pages returned HTML `200`, which `res.json().catch(() => ({}))` silently turned into `{}` and triggered an uncaught `TypeError`. `requestJson()` now rejects non-JSON responses, `ErrorBoundary` catches render errors, and `functions/api/[[path]].js` serves real JSON API routes. |
| "Local Mode" shown in header | `GEMINI_API_KEY` is not set in local `.env` or Cloudflare Pages Secrets. Add it and redeploy/restart. |
| Live official web search says unconfigured | `SEARCH_API_KEY` is optional; set it to enable Tavily official-domain search. |
| Saved reports don't appear on another device | Expected on Cloudflare Pages and local JSON mode — no cloud database is attached yet. |
| `npm.ps1 cannot be loaded` on Windows | Use `npm.cmd` instead of `npm` in PowerShell. |

---

## Current Limitations & Roadmap

### Current Limitations
- Curated registry contains **17 official portals** focused on Kolkata, West Bengal, and major Indian portals — not comprehensive coverage of every Indian municipality.
- No automated filing into external government grievance portals.
- No multi-user authentication or cross-device cloud report sync yet.
- Not a legal advisor or government agency; citizens must verify eligibility, fees, and deadlines on linked official portals.

### Planned Roadmap
- [ ] Cloud database & authentication (e.g., Supabase or Cloudflare D1 + Auth with strict per-user access control).
- [ ] Expanded municipality registry (Howrah, New Town NKDA, Siliguri, Durgapur, and additional Indian states).
- [ ] Voice intake for accessibility and older citizens.
- [ ] Code-split Leaflet chunk to reduce initial JS bundle size.

---

## Contributing & Licence

Contributions (especially verified official portals with source citations and jurisdictional notes) are welcome via Pull Request against `main`. Never include real API keys or private citizen information in commits or issues.

**Licence:** No licence file has been selected for this repository yet. Please contact the maintainer (`RonakBairagi`) before redistributing or reusing the code outside the hackathon context.
