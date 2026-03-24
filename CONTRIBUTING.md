# Contributing to DriveAudit

Thank you for your interest in contributing. This document explains how to get set up, what the codebase looks like, and how to submit a pull request.

---

## Getting started

Follow the setup instructions in [README.md](README.md) to run the project locally. The short version:

```bash
git clone https://github.com/aftabahmedfahim/driveaudit.git
cd driveaudit
npm install
cp .env.example .env   # fill in your Supabase + Google credentials
npm run dev
```

---

## Running tests

```bash
npm test           # run all tests once
npm run test:watch # re-run on file save (during development)
npm run coverage   # generate a coverage report in /coverage
```

Tests live alongside the source files they test: `src/lib/carbon.test.js` tests `src/lib/carbon.js`. New utility functions in `src/lib/` should come with a corresponding `.test.js` file.

---

## Branch naming

| Type | Pattern | Example |
|---|---|---|
| Feature | `feature/short-description` | `feature/dropbox-support` |
| Bug fix | `fix/short-description` | `fix/token-refresh-race` |
| Documentation | `docs/short-description` | `docs/carbon-methodology` |
| Tests | `test/short-description` | `test/drive-analysis` |

Always branch from `main`.

---

## Making a pull request

1. Fork the repository and create your branch from `main`
2. Make your changes
3. Run `npm test` and ensure all tests pass
4. Run `npm run build` and ensure it compiles without errors
5. Write a clear PR description: what the change does, why it's needed, and how to test it
6. Open the PR against `main`

---

## What to work on

The [Roadmap](README.md#roadmap) section in the README lists planned features. Issues labelled `good first issue` are the best place to start.

Areas where help is especially welcome:

- **Tests** — `src/lib/drive.js` has no unit tests yet. Functions like `analyzeFiles` and `findCrossDriveDuplicates` are pure and easy to test.
- **Dropbox support** — Adding OAuth + file metadata fetching for Dropbox accounts. Would follow the same pattern as the Google Drive integration.
- **Accessibility** — ARIA labels on icon buttons, keyboard navigation through the scan results tabs, focus management in the mobile drawer.
- **Localisation** — The UI is English-only. Internationalisation (i18n) support would open it up significantly.

---

## Code style

This project uses no linter config yet — keep to the existing patterns:

- Functional React components with hooks (no class components)
- `const` over `let` where the binding never changes
- Named exports for utilities (`export function calculateCarbonKg`), default exports for React components
- Tailwind for all styling — no external CSS files except `src/index.css`

---

## Questions

Open a GitHub Issue if you have a question, find a bug, or want to propose a feature before writing code.