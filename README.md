# MST-ATLC Website (Phase 2 Implementation)

Mobile-first, single-page Next.js (App Router) + TypeScript + Tailwind CSS website for the **MST AP & Telangana Leadership Council (MST-ATLC)** — *One Family. One Vision. One Leadership Network.*

## Tech Stack
- **Framework:** Next.js 16 (App Router, `src/` directory)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 + CSS design tokens in `src/app/globals.css`
- **Motion:** Framer Motion (`src/components/Reveal.tsx`, respects `prefers-reduced-motion`)
- **Icons:** `lucide-react`
- **Fonts:** `Plus Jakarta Sans` & `Inter` via `next/font/google`

## Project Structure
- `src/data/siteContent.ts` — Single source of truth for all initiative copy, confirmed vs. pending retreat facts, AP & Telangana cities, conceptual leadership model, and disclaimers.
- `src/components/` — Modular, reusable section components (`Navbar`, `HeroSection`, `TrustStrip`, `VisionSection`, `RegionalMapSection`, `AboutSection`, `LeadershipNetworkSection`, `RetreatSection`, `ActivitiesSection`, `JourneySection`, `JoinSection`, `ContactFooterSection`).
- `src/app/layout.tsx` & `src/app/globals.css` — Root metadata, viewport safe-area config, and design tokens.

## Getting Started
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the site.

## Production Build & Lint
```bash
npm run lint
npm run build
npm start
```

## Environment Variables
See `.env.example`. No client-side secrets are used. Form submission endpoints remain disabled until owner approval of recipient, consent wording, and retention policy.

## Outstanding Owner-Supplied Inputs (Pending Phase 3 / Launch)
1. Official **MST Blockchain logo** (SVG/PNG) to replace the `MST` slot in `src/components/Navbar.tsx`.
2. **Verified contact details** (email, phone/WhatsApp, social links) for `src/components/ContactFooterSection.tsx`.
3. **EOI form activation approval** (recipient, consent wording, spam protection, retention policy).
4. **Confirmed Retreat logistics** (exact dates, Visakhapatnam property name, cost, deadline) in `src/data/siteContent.ts`.
