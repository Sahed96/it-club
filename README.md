# SIT Foundation — Inventive Technology (IT) Club Website

Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui. Data is stored in
localStorage for now; Supabase wiring is marked with `TODO (Supabase)` in
`src/lib/store.ts` and the schema lives in `supabase/schema.sql`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

On the Windows PC: double-click `run-dev.bat` (installs once, then starts the
dev server at http://localhost:3000).

## Build

```bash
npm run build
npm start          # serves the production build
```

For Cloudflare Pages: build command `npm run build` (standard Next.js on
Workers via OpenNext — static export is NOT used, because the site needs no
API routes; the form submits directly browser → Supabase once wired).

## Pages

- `/` — home: goals, fees (১০০ + ১,০০০ + ২০০ = ১,৩০০ টাকা), how to join, contacts
- `/apply` — 4-step application form (personal → education/documents → payment
  TrxID → review). No payment gateway: the applicant pays by bKash/Nagad and
  pastes the TrxID. Submit shows the application ID big, with a copy button.
- `/status` — applicant dashboard: mobile number + application ID lookup,
  status, member number, digital member card when approved.
- `/admin` — admin dashboard. Demo login: `admin` / `admin123` (demo only;
  real login will be Supabase Auth email + password). Search by name, ID,
  mobile or TrxID; approve/reject; approval generates a member number.

## Notes

- Fonts are self-hosted: Noto Sans Bengali (Bengali) + Inter (English/Latin),
  loaded with `next/font/local` — the site works offline after build.
- Animation is deliberately very light: GSAP fade/slide on scroll + step
  transitions, and two small Lottie files (`public/lottie/`). No Lenis.
  Reduced-motion is respected everywhere.
- Google sign-in is a small secondary button (placeholder until Supabase Auth
  OAuth is wired). Primary login: mobile + application ID (applicants),
  email + password (admins).
- The paper form's yellow header and yellow-blue Project Head Office footer
  are identical on every page (`src/components/site-header.tsx`,
  `src/components/site-footer.tsx`).
