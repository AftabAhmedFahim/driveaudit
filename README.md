<div align="center">
  <img src="public/logo.png" alt="DriveAudit Logo" height="80" />

  # DriveAudit

  **Clean drives, clear conscience.**

  Connect all your Google Drive accounts, find duplicate files across every one, calculate your carbon footprint, and delete digital clutter — in one place.

  [![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://react.dev)
  [![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite)](https://vitejs.dev)
  [![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20DB-3ECF8E?style=flat-square&logo=supabase)](https://supabase.com)
  [![Tailwind](https://img.shields.io/badge/Tailwind-3-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
  [![Framer Motion](https://img.shields.io/badge/Framer_Motion-Animations-FF0055?style=flat-square)](https://www.framer.com/motion/)
  [![MIT License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

  **Live demo:** [driveaudit.vercel.app](https://driveaudit.vercel.app) &nbsp;·&nbsp; **Built by** [Aftab Ahmed Fahim](https://github.com/aftabahmedfahim)
</div>

---

## Table of contents

- [What is DriveAudit?](#what-is-driveaudit)
- [Features](#features)
- [Carbon footprint methodology](#carbon-footprint-methodology)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Deploying to production](#deploying-to-production)
- [Security model](#security-model)
- [Running tests](#running-tests)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## What is DriveAudit?

Most people accumulate multiple Google Drive accounts over time — a personal account, a work account, a university account, an old one they forgot about. Files get duplicated silently across all of them: the same report.pdf, the same backup.zip, the same folder of photos — stored twice, three times, sometimes four.

Nobody notices, because no tool looks across all accounts simultaneously.

DriveAudit fixes that. It connects to all your Google Drives at once, scans them together using MD5 fingerprint matching, and surfaces every duplicate, stale file, and storage hog across every account in a single dashboard. It also calculates the real CO₂ cost of keeping all that data alive — and lets you delete the waste in one click.

> Files sent to trash go to Google's own trash bin and remain **recoverable for 30 days**. DriveAudit never permanently deletes anything.

---

## Features

### Multi-account Google Drive management
Connect unlimited Google Drive accounts to a single dashboard. No more switching tabs. No more separate logins. One view for everything.

### Cross-drive duplicate detection
Identifies files that exist identically across multiple accounts using **MD5 checksum fingerprinting** — the same algorithm used by cloud storage providers to verify file integrity. No other consumer tool performs this cross-account comparison out of the box.

### Carbon footprint calculator
Every gigabyte of cloud storage consumes electricity and emits CO₂. DriveAudit quantifies your personal cloud storage footprint and translates it into tangible real-world equivalents: kilometres driven, hours of streaming video, minutes of flying. See the [methodology section](#carbon-footprint-methodology) for the full calculation and sources.

### One search bar across all drives
Type a filename and instantly find it across every connected Google Drive account. No need to search each account separately.
Only files owned by each connected account are included (not "Shared with me" items).

### One-click cleanup
Select duplicate files, old files (untouched for 2+ years), or large files (>100 MB) and trash them directly from the dashboard — no need to open Google Drive at all.
Cleanup actions apply to owned files only; shared files that you don't own are excluded from scans.

### Live storage visualisation
Animated progress bars show how full each connected Drive is, at a glance.

---

## Carbon footprint methodology

DriveAudit estimates the annual CO₂ emissions from storing files in cloud storage. This section documents every constant, formula, and source used in [`src/lib/carbon.js`](src/lib/carbon.js).
For a standalone deep-dive (derivations + references), see [`CARBON_METHODOLOGY.md`](CARBON_METHODOLOGY.md).

### The core formula

```
CO₂ (kg/year) = Size (GB) × Energy intensity (kWh/GB/year) × Grid carbon intensity (kg CO₂/kWh)
```

Implemented in code:

```js
export function calculateCarbonKg(sizeBytes) {
  const sizeGb = sizeBytes / (1024 ** 3)
  const kWh = sizeGb * KWH_PER_GB_PER_YEAR            // energy consumed per year
  const gCO2 = kWh * CARBON_INTENSITY_G_PER_KWH        // emissions from that energy
  return gCO2 / 1000                                    // convert g → kg
}
```

### Constants and sources

| Constant | Value | What it represents | Source |
|---|---|---|---|
| `KWH_PER_GB_PER_YEAR` | **0.06 kWh/GB/year** | Electricity consumed per GB of data stored in a hyperscale cloud data centre for one year, including server overhead, cooling, and power delivery (PUE). | Greenly (2023), derived from Dell PowerEdge server LCAs, cloud provider PUE disclosures, and NRDC storage use rate estimates. [greenly.earth](https://greenly.earth/en-gb/blog/industries/what-is-the-carbon-footprint-of-data-storage) |
| `CARBON_INTENSITY_G_PER_KWH` | **481 g CO₂/kWh** | Global average grid carbon intensity in 2023 — grams of CO₂ emitted per kilowatt-hour of electricity generated. | IEA / Statista (2023). [statista.com](https://www.statista.com/statistics/943137/global-emissions-intensity-power-sector-by-country/) |
| `KG_CO2_PER_KM_CAR` | **0.170 kg CO₂/km** | Average CO₂ emissions per kilometre for a medium petrol/diesel passenger car. | UK Department for Transport, DESNZ Greenhouse Gas Conversion Factors (2023). [gov.uk](https://www.gov.uk/government/statistics/transport-and-environment-statistics-2023/transport-and-environment-statistics-2023) |
| `KG_CO2_PER_HOUR_NETFLIX` | **0.055 kg CO₂/hour** | Average CO₂e emitted per hour of video streaming (including end-user device, home router, CDN, and data centre), validated by Carbon Trust and Netflix. | Carbon Trust, *Carbon Impact of Video Streaming* (2021), validated with IEA, Lawrence Berkeley National Lab, and University of Bristol. [about.netflix.com](https://about.netflix.com/en/news/the-true-climate-impact-of-streaming) |
| `KG_CO2_PER_FLIGHT_HOUR` | **90 kg CO₂/hour** | CO₂e per passenger per hour of commercial flight (economy class, short-to-medium haul average). | UK Department for Transport, Journey Emissions Comparisons (2023). [gov.uk](https://www.gov.uk/government/publications/transport-energy-and-environment-statistics-notes-and-definitions/journey-emissions-comparisons-methodology-and-guidance) |

### Worked example

For a user with **50 GB** of total files across all connected drives:

```
Energy = 50 GB × 0.06 kWh/GB/year = 3.00 kWh/year
CO₂    = 3.00 kWh × 481 g/kWh     = 1,443 g/year = 1.44 kg CO₂/year

Equivalents:
  km driven      = 1.44 kg ÷ 0.170 kg/km  ≈ 8.5 km
  Netflix hours  = 1.44 kg ÷ 0.055 kg/hr  ≈ 26 hours
  Flight minutes = 1.44 kg ÷ 90 kg/hr × 60 ≈ 1 minute
```

Note: the UI rounds equivalent values using `Math.round`, so this example displays `8 km`, `26 hours`, and `1 minute` in-app.

### Limitations and assumptions

These are estimates. Actual figures vary based on:

- **Cloud provider region and energy mix** — Google data centres in regions running on renewable energy emit far less than the global average used here. DriveAudit uses a conservative global average to reflect the uncertainty of where Google Drive data is actually stored.
- **Storage tier** — Google Drive uses a mix of SSD, HDD, and cold storage tiers. The 0.06 kWh/GB figure approximates hyperscale warm storage; cold/archive storage uses significantly less energy.
- **Transfer vs. storage** — This model accounts for storage only, not the energy used when uploading or downloading files. Transfer emissions are typically an order of magnitude higher per GB but are one-time, not annual.
- **Device and network** — The Netflix streaming figure includes end-user device emissions; the storage figure does not, because files at rest do not require end-user devices to consume energy.

---

## Tech stack

| Layer | Technology | Version |
|---|---|---|
| Frontend | React | 18 |
| Build tool | Vite | 5 |
| Styling | Tailwind CSS | 3 |
| Animations | Framer Motion | 12 |
| Auth + Database | Supabase | 2 |
| Drive API | Google Drive API | v3 |
| Serverless functions | Supabase Edge Functions | (Deno) |
| Icons | Lucide React | latest |
| Deployment | Vercel | — |

---

## Project structure

```
driveaudit/
├── public/
│   ├── logo.png                    # App logo
│   └── fonts/                      # Custom fonts (SF Pro Display, Sreda)
├── src/
│   ├── components/
│   │   ├── CarbonSummary.jsx       # CO₂ footprint banner with animated counters
│   │   ├── DriveCard.jsx           # Per-drive card (compact sidebar + full mode)
│   │   ├── DriveSearch.jsx         # Cross-drive file search
│   │   ├── ProtectedRoute.jsx      # Auth guard for dashboard routes
│   │   └── ScanResults.jsx         # Tabbed results panel (dupes, old, large files)
│   ├── context/
│   │   ├── AuthContext.jsx         # Supabase auth state (login, logout, session)
│   │   └── DrivesContext.jsx       # Connected drives state + token refresh
│   ├── lib/
│   │   ├── carbon.js               # CO₂ calculation + real-world equivalents
│   │   ├── drive.js                # Google Drive API calls + duplicate analysis
│   │   └── supabase.js             # Supabase client initialisation
│   ├── pages/
│   │   ├── AuthPage.jsx            # Login + signup
│   │   ├── Dashboard.jsx           # Main app (sidebar + content area)
│   │   ├── Landing.jsx             # Public landing page
│   │   ├── OAuthCallback.jsx       # Google OAuth redirect handler
│   │   └── Privacy.jsx             # Privacy policy page
│   ├── App.jsx                     # React Router routes
│   └── main.jsx                    # App entry point
├── supabase/
│   ├── schema.sql                  # Database tables + Row Level Security policies
│   └── functions/
│       ├── exchange-drive-token/   # Exchanges OAuth code for access/refresh tokens
│       └── refresh-drive-token/    # Refreshes an expired access token
├── .env.example                    # Required environment variables template
├── vercel.json                     # Vercel SPA routing config
└── vite.config.js                  # Vite build configuration
```

---

## Getting started

### Prerequisites

- Node.js 18 or higher
- A [Supabase](https://supabase.com) account (free tier is sufficient)
- A [Google Cloud](https://console.cloud.google.com) account (free)

### 1. Clone and install

```bash
git clone https://github.com/aftabahmedfahim/driveaudit.git
cd driveaudit
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** → paste and run the contents of `supabase/schema.sql`
3. Go to **Settings → API** and copy your **Project URL** and **anon key**

### 3. Set up Google OAuth

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project
3. Enable the **Google Drive API** (APIs & Services → Enable APIs)
4. Go to **APIs & Services → Credentials → Create OAuth 2.0 Client ID**
5. Application type: **Web application**
6. Authorised redirect URIs: `http://localhost:5173/oauth/callback`
7. Copy your **Client ID** and **Client Secret**

> The Google Client Secret is used only in Supabase Edge Functions. It never reaches the browser.

### 4. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

Set the Google secret for Edge Functions (server-side only — never in `.env`):

```bash
npx supabase@latest link --project-ref your-project-ref
npx supabase@latest secrets set \
  GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com" \
  GOOGLE_CLIENT_SECRET="your-client-secret"
```

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Deploying to production

### Vercel (recommended)

```bash
npm run build
```

1. Push your repository to GitHub
2. Import the repo at [vercel.com](https://vercel.com/new)
3. Add your environment variables in Vercel's **Settings → Environment Variables**
4. Add your production URL to Google OAuth's authorised redirect URIs:
   ```
   https://your-app.vercel.app/oauth/callback
   ```

The `vercel.json` file in this repo already handles SPA routing — no additional configuration needed.

---

## Security model

| Concern | How DriveAudit handles it |
|---|---|
| **Google Client Secret** | Never sent to the browser. Used only inside Supabase Edge Functions (server-side Deno runtime). |
| **OAuth access tokens** | Stored in Supabase with Row Level Security — each user can only read their own tokens. |
| **File content** | Never fetched. DriveAudit uses the Google Drive API to retrieve file **metadata only** (name, size, MIME type, MD5 hash, modification date) for files owned by the connected account (excluding "Shared with me"). Your files are never read or transmitted. |
| **Deletion** | Files are moved to Google's trash, not permanently deleted. They remain **recoverable for 30 days** from within Google Drive. |
| **Authentication** | Handled entirely by Supabase Auth (email/password). Sessions are managed via Supabase's secure JWT infrastructure. |

---

## Running tests

Unit tests cover the carbon calculation functions in `src/lib/carbon.js`.

```bash
# Install Vitest (if not already installed)
npm install -D vitest

# Run tests
npm test
```

Test file: [`src/lib/carbon.test.js`](src/lib/carbon.test.js)

The tests verify:
- Zero-byte files produce zero emissions
- Known input sizes produce correct kWh and CO₂ values
- Real-world equivalents (km driven, Netflix hours, flight minutes) calculate correctly
- Edge cases: files under 1 KB, files over 1 TB

---

## Roadmap

- [ ] Weekly digest emails — storage and carbon summary via Supabase cron + Resend
- [ ] Dropbox support
- [ ] Shareable carbon score card
- [ ] Google app verification (remove test user restriction for public access)
- [ ] Carbon savings certificate after cleanup
- [ ] Bulk select and trash
- [ ] Dark/light mode toggle

---

## Contributing

Contributions are welcome. Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a pull request.

**Areas where help is especially useful:**
- Writing additional unit tests for `drive.js`
- Adding Dropbox OAuth support
- Improving accessibility (ARIA labels, keyboard navigation)
- Translating the UI

---

## License

MIT — free to use, modify, and distribute. See [`LICENSE`](LICENSE) for details.

---

<div align="center">
  Built with ☕ by <a href="https://github.com/aftabahmedfahim">Aftab Ahmed Fahim</a>
  <br/>
  <sub>CSE undergraduate, Ahsanullah University of Science and Technology, Dhaka, Bangladesh</sub>
</div>




