<div align="center">
  <img src="public/logo.png" alt="DriveAudit Logo" height="80" />
  <h1>DriveAudit</h1>
  <p><strong>Clean drives, clear conscience.</strong></p>
  <p>Connect all your Google Drive accounts, find duplicate files across every one, calculate your carbon footprint, and delete digital clutter in one click.</p>

  <p>
    <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react" />
    <img src="https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite" />
    <img src="https://img.shields.io/badge/Supabase-Auth%20%2B%20DB-3ECF8E?style=flat-square&logo=supabase" />
    <img src="https://img.shields.io/badge/Tailwind-3-06B6D4?style=flat-square&logo=tailwindcss" />
    <img src="https://img.shields.io/badge/Framer_Motion-Animations-FF0055?style=flat-square" />
  </p>

  <p>Built by <a href="https://github.com/aftabahmedfahim">Aftab Ahmed Fahim</a></p>
</div>

---

## What is DriveAudit?

Most people have multiple Google Drive accounts — work, personal, side projects. Files get duplicated across all of them, old downloads pile up, and large forgotten files waste storage. Nobody notices because no tool looks across all your accounts at once.

DriveAudit fixes that. Connect all your drives, scan them together, and clean up your digital clutter — while seeing the real environmental cost of storing it all.

---

## Features

### Multi-account Drive management
Connect unlimited Google Drive accounts to a single dashboard. No more switching between accounts to manage your files.

### Cross-drive duplicate detection
Finds files that exist identically across multiple accounts using MD5 fingerprint matching — something no other tool does out of the box.

### Carbon footprint calculator
Every gigabyte of cloud storage has a CO₂ cost. DriveAudit calculates yours and translates it into real-world equivalents — km driven, hours of Netflix, minutes of flying.

### Search across all drives
One search bar to find any file across every connected Google Drive account instantly.

### One-click cleanup
Trash duplicate files, old files (2+ years untouched), and large forgotten files directly from the dashboard. Files go to Google's trash — recoverable for 30 days.

### Live storage bars
See how full each connected Drive is at a glance, with animated progress bars per account.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite 5 |
| Styling | Tailwind CSS 3 |
| Animations | Framer Motion |
| Auth + Database | Supabase |
| Drive API | Google Drive API v3 |
| Icons | Lucide React |

---

## Project structure

```
driveaudit/
├── public/
│   ├── logo.png               # App logo
│   └── fonts/                 # Custom fonts (Vamos, SF Pro Display)
├── src/
│   ├── components/
│   │   ├── CarbonSummary.jsx  # CO₂ footprint banner with animated numbers
│   │   ├── DriveCard.jsx      # Per-drive card (compact sidebar + full mode)
│   │   ├── DriveSearch.jsx    # Cross-drive file search
│   │   ├── ProtectedRoute.jsx # Auth guard
│   │   └── ScanResults.jsx    # Tabbed results panel
│   ├── context/
│   │   ├── AuthContext.jsx    # Supabase auth state
│   │   └── DrivesContext.jsx  # Connected drives state
│   ├── lib/
│   │   ├── carbon.js          # CO₂ calculation + equivalents
│   │   ├── drive.js           # Google Drive API + duplicate analysis
│   │   └── supabase.js        # Supabase client
│   ├── pages/
│   │   ├── AuthPage.jsx       # Login + signup
│   │   ├── Dashboard.jsx      # Main app (sidebar + content)
│   │   ├── Landing.jsx        # Public landing page
│   │   └── OAuthCallback.jsx  # Google OAuth redirect handler
│   ├── App.jsx                # Router
│   └── main.jsx               # Entry point
├── supabase/
│   ├── schema.sql             # Database tables + RLS policies
│   └── functions/             # Edge Functions (token exchange + refresh)
└── .env.example               # Environment variable template
```

---

## Getting started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) account (free)
- A [Google Cloud](https://console.cloud.google.com) account (free)

### 1. Clone and install

```bash
git clone https://github.com/aftabahmedfahim/driveaudit.git
cd driveaudit
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** → paste and run `supabase/schema.sql`
3. Go to **Settings → API** and copy your Project URL and anon key

### 3. Set up Google OAuth

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project → Enable **Google Drive API**
3. Go to **APIs & Services → Credentials → Create OAuth client ID**
4. Application type: **Web application**
5. Authorized redirect URIs: `http://localhost:5173/oauth/callback`
6. Copy your **Client ID** and **Client Secret**

### 4. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

Set Google secrets for Edge Functions (server-side only):

```bash
npx supabase@latest link --project-ref your-project-ref
npx supabase@latest secrets set GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com" GOOGLE_CLIENT_SECRET="your-client-secret"
```

Do not add `VITE_GOOGLE_CLIENT_SECRET` to frontend environment files.

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Deploying to production

### Vercel (recommended)

```bash
npm run build
```

1. Push to GitHub
2. Import repo at [vercel.com](https://vercel.com)
3. Add your environment variables in Vercel's dashboard
4. Add your production URL to Google OAuth's authorized redirect URIs:
   `https://your-app.vercel.app/oauth/callback`

---

## How the carbon calculation works

Cloud storage energy consumption is estimated at **0.0175 kWh per GB per year**, based on IEA and Greenpeace data for hyperscale data centres. This is multiplied by the global average grid carbon intensity of **475 gCO₂/kWh** to produce a per-GB annual CO₂ figure.

The result is converted into equivalents using:
- **Driving:** 170g CO₂/km (average petrol car)
- **Netflix:** 36g CO₂/hour (HD streaming)
- **Flying:** 90kg CO₂/hour per passenger

These are estimates. Actual figures vary by cloud provider region and energy mix.

---

## Security

- Google OAuth tokens are stored in Supabase with **Row Level Security** — users can only access their own data
- The Google Client Secret never reaches the browser — it is used only in server-side token exchanges
- File **content is never fetched** — only metadata (name, size, type, MD5 hash, modified date)
- Trashing files sends them to Google's trash — **recoverable for 30 days**, not permanently deleted

---

## Roadmap

- [ ] Weekly digest emails (Supabase cron + Resend)
- [ ] Dropbox support
- [ ] Shareable clutter score card
- [ ] Google app verification (remove test user restriction)
- [ ] Carbon savings certificate after cleanup
- [ ] Bulk select and trash

---

## License

MIT — free to use, modify, and distribute.

---

<div align="center">
  <p>Built with ☕ by <a href="https://github.com/aftabahmedfahim">Aftab Ahmed Fahim</a></p>
</div>
