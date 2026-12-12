# PHASE 1 — MST-ATLC WEBSITE
## Requirement Analysis, Mobile-First UX Architecture & Visual Design Foundation

**Project:** MST AP & Telangana Leadership Council (`MST-ATLC`)  
**Programme Identity:** MST Leadership Connect – Get Together  
**First Event Identity:** MST AP & Telangana Founding Leadership Retreat – 2026  
**Tagline:** *ONE FAMILY. ONE VISION. ONE LEADERSHIP NETWORK.*  
**Source of Truth:** `MST_ATLC_Website_Project_Requirement_Document_PRD.docx` (v1.0, 12 December 2026)  
**Visual Benchmark:** Aeline aesthetic (atmospheric blue hero, sky/cloud gradients, centred editorial typography, floating glassmorphism panels, minimal pill CTAs, clean light/dark section transitions, controlled lime accents) adapted into a distinct MST-ATLC identity.  
**Phase Status:** Phase 1 Deliverable — **Pending Owner Review & Approval** (Do not proceed to Phase 2 implementation until approved).

---

## 1. Complete Requirement Analysis

### 1.1 Product Purpose & Positioning
- **Not a one-time event poster:** The site is the digital home for an informal, community-led leadership network across Andhra Pradesh and Telangana.
- **Core Goal:** Communicate leadership, unity, trust, collaboration, knowledge sharing, and collective growth while providing a clear, consent-based route to express interest.
- **Confirmed Baseline Facts:**
  - **Initial Status:** Informal, community-led leadership forum; *not* an already constituted official MST Management body.
  - **First Event Venue:** Visakhapatnam (Vizag), Andhra Pradesh (confirmed).
  - **Format:** Two-night, two-day retreat (travel, check-in, and checkout may span three calendar days).
  - **Initial Target:** ~20–30 active leaders (**Avengers & Above**, plus selected active leaders from other ranks).
  - **Selection Principle:** Contribution, active participation, collaboration, conduct, reliability, and commitment — rank alone is not the criterion.
  - **Future Cadence:** Approximately every two months, with different cities considered.

### 1.2 Governance & Content Guardrails (Non-Negotiable)
1. **Zero Fabrication:** Never invent or publish unconfirmed event dates, resort/property names, pricing, registration deadlines, contact details, leadership appointments, official endorsements, or management approvals.
2. **Confirmed vs. Pending Separation:** In the Retreat section, confirmed facts (Identity, Visakhapatnam venue, 2N/2D format, target group) must be visually distinct from pending logistics (exact dates, property name, fee/cost, schedule, deadline).
3. **Conceptual Leadership Disclaimer:** Any leadership structure visualisation must be labelled *Proposed / Conceptual / For Discussion* and display the exact required disclaimer:
   > *"Conceptual structure for discussion. Roles, responsibilities, appointments and authority are subject to consultation and approval."*
4. **Out-of-Scope Exclusions (MVP):** No wallet connections, token/staking integrations, payments/ticketing, public member directories, automated rank assignments, voting/elections, private chat/forums, or unapproved MST Management authority claims.

### 1.3 Functional & Non-Functional Priorities (PRD §7 & §10)
- **MUST:** Mobile-first responsive UI (320px–1920px), single-page anchor navigation (expandable to multi-page in Release 2), Hero, Vision (4 pillars), About (informal status), Accurate AP/Telangana map (8 example cities, no implied appointments), Conceptual Leadership Network + disclaimer, Retreat (confirmed vs. pending), Activities & Experience, Working CTAs, Verified Contact details, Privacy & Consent notice, Accessibility (WCAG AA contrast, keyboard navigation, focus states, semantic HTML, alt text), Performance (lazy-loaded below-fold media), Security (HTTPS, server-side validation, spam protection).
- **SHOULD:** Expression-of-Interest form (if approved by owner) with consent checkbox + confirmation state, CMS/data-separated content layer, SEO metadata, Telugu/English (`Noto Sans Telugu`) bilingual readiness.
- **COULD:** Approved gallery (Release 2 candidate) and privacy-conscious analytics (only after owner approval).

---

## 2. Sitemap & Navigation Structure

### 2.1 MVP Single-Page Architecture (Expandable to Multi-Page)
The MVP uses a single-page anchored architecture with clean URL hash routes (`#vision`, `#region`, `#network`, `#retreat`, etc.) and a data-driven content model so Release 2 can promote sections (e.g., `/retreat`, `/gallery`, `/ap-telangana`) into standalone routes without refactoring.

```text
MST-ATLC Website (MVP Single-Page Root: /)
├── #home            — 1. Home / Hero
├── #trust-strip     — 2. Trust & Community Strip
├── #vision          — 3. Our Vision (4 Core Principles)
├── #region          — 4. Two States. One Leadership Family (AP & TG Map + Why Come Together)
├── #about           — 5. About MST-ATLC (Informal, Community-Led Identity)
├── #network         — 6. Leadership Network (Conceptual Model + Disclaimer)
├── #retreat         — 7. First Leadership Retreat (Vizag 2026: Confirmed vs. Pending)
├── #activities      — 8. Activities & Experience
├── #journey         — 9. The Future Journey (4-Stage Timeline)
├── #join            — 10. Join the Initiative (EOI Form / Approved Contact Route)
├── #contact         — 11. Contact (Verified Channels Only)
└── #privacy         — 12. Footer & Privacy Notice

Future Release 2 Expansion Hooks (Not active in MVP):
├── /gallery         — Approved community photo archive
├── /regions         — Dedicated AP & Telangana regional hubs
└── /admin           — Controlled submission & content management
```

### 2.2 Navigation Structure (Mobile-First)
- **Primary Mobile Header (≤ 767px):**
  - Compact floating glass pill bar (`height: 56px`, respecting `env(safe-area-inset-top)`).
  - **Left:** Official MST Blockchain Logo (owner-supplied) + `MST-ATLC` wordmark.
  - **Right:** Compact `Join` pill CTA (or icon+label on ≥ 360px) + Hamburger Menu button (`44×44px` touch target).
  - **Mobile Drawer (Full-height bottom/side sheet):** Lists concise anchor links: *Vision*, *Two States*, *About*, *Network*, *Retreat*, *Activities*, *Journey*, *Contact*, plus a full-width primary *Express Interest* CTA and optional `EN / తెలుగు` switcher (if approved).
- **Desktop Header (≥ 1024px):**
  - Centred floating glass pill navbar (`max-width: 1160px`, `height: 64px`).
  - **Left:** MST Logo + `MST-ATLC`.
  - **Centre (6 concise top-level links):** `Vision` · `Regions` · `About` · `Network` · `Retreat` · `Contact`.
  - **Right:** `Join Initiative` pill CTA (`#087A61` or `#D6B46A` / `#B8F25A` accent pill).

---

## 3. User Journeys

### 3.1 Journey A: First-Time Visitor / Community Member (Mobile-First)
1. **Land (`#home`):** Immediately grasps initiative name, tagline (*One Family. One Vision. One Leadership Network.*), and informal community-led status within 3 seconds.
2. **Validate (`#trust-strip` & `#vision`):** Sees key baseline facts (2 States, 20–30 Active Leaders, Vizag 2026) and the 4 Vision pillars.
3. **Relate (`#region` & `#about`):** Spots their city on the AP/Telangana map (e.g., Hyderabad, Vijayawada, Visakhapatnam) and understands why leaders are coming together.
4. **Understand Structure (`#network`):** Reviews the conceptual, non-hierarchical network model and reads the proposed-status disclaimer.
5. **Explore Gathering (`#retreat` & `#activities`):** Sees Visakhapatnam as the confirmed 2N/2D venue, clearly separated from pending logistics, plus retreat activities.
6. **Act (`#join` / `#contact`):** Taps one-handed `Express Interest` CTA → reads Privacy & Consent notice → submits form (if enabled) or uses verified contact link → receives clear confirmation.

### 3.2 Journey B: Active Leader / Selected Participant (Avengers & Above)
- Enters via shared mobile link (WhatsApp/Telegram) → jumps directly via anchor or quick scroll to `#retreat` and `#network` → checks selection principles (contribution & reliability over rank alone) → submits interest or contacts organiser.

### 3.3 Journey C: Initiative Owner / Authorised Editor (Post-Launch)
- Updates pending retreat details (date, resort, schedule) in separated content config/CMS once confirmed → reviews EOI submissions in restricted admin destination → follows up via approved process.

---

## 4. Mobile-First Wireframes

> **Design Rule:** Designed at `320px` and `375px` first; zero horizontal overflow; `44×44px` minimum touch targets; one-handed thumb-zone CTAs; no hover-dependent interactions.

### 4.1 Mobile Viewport (`320px` – `430px`, Single-Column Stack)
```text
+---------------------------------------+
| [MST] MST-ATLC       [Join]  [ = ]    | <- 56px Sticky Glass Pill (Safe-Area)
+---------------------------------------+
|  * Informal Community-Led Initiative  | <- Status Pill Badge
|                                       |
|      ONE FAMILY. ONE VISION.          |
|      ONE LEADERSHIP NETWORK.          | <- Centred Editorial Display
|                                       |
|  Connecting active MST leaders across |
|  Andhra Pradesh & Telangana...        |
|                                       |
|  [  Express Interest / Join  ]        | <- Full-width Pill CTA (48px h)
|  [     Explore the Vision    ]        | <- Secondary Glass Pill (48px h)
|                                       |
|  +-------------------------------+    |
|  | Vizag 2026 | 20-30 Leaders    |    | <- Stacked/Swipeable Glass Cards
|  +-------------------------------+    |    (No overlapping desktop floats!)
+---------------------------------------+
|  TRUST & COMMUNITY STRIP              |
|  [2 States] [Informal] [Every 2 Mo]   | <- 2x2 grid or horizontal snap pills
+---------------------------------------+
|  OUR VISION (Soft White #F5F7FA)      |
|  +-------------------------------+    |
|  | 01 Connect Leaders            |    |
|  +-------------------------------+    |
|  | 02 Improve Communication      |    | <- 1-col stacked cards, 16px gap
|  +-------------------------------+    |
|  | 03 Share Knowledge            |    |
|  +-------------------------------+    |
|  | 04 Grow Together              |    |
|  +-------------------------------+    |
+---------------------------------------+
|  TWO STATES. ONE LEADERSHIP FAMILY.   |
|  +-------------------------------+    |
|  |   [Clean AP & TG SVG Map]     |    | <- Interactive tap-to-highlight
|  |   8 City Pins (No coords)     |    |    city chips below map
|  +-------------------------------+    |
|  [Visakhapatnam] [Hyderabad] [+]      | <- Tappable 44px-tall city pills
|  Why Come Together (5 concise cards)  |
+---------------------------------------+
|  ABOUT MST-ATLC (Editorial Light)     |
|  "Community Before Hierarchy..."      |
|  - Informal starting point            |
|  - Contribution over rank alone       |
+---------------------------------------+
|  LEADERSHIP NETWORK (Deep Navy)       |
|  [Badge: Conceptual / For Discussion] |
|  +-------------------------------+    |
|  |   Hub-and-Spoke / Radial      |    | <- Simplified vertical node
|  |   Interactive Accordion Nodes |    |    clusters on <430px
|  +-------------------------------+    |
|  ! Disclaimer: Conceptual structure.. | <- High-contrast callout box
+---------------------------------------+
|  FIRST LEADERSHIP RETREAT (Vizag)     |
|  [Confirmed Card]   [Pending Card]    | <- Clear visual separation
|  - Vizag, AP        - Exact Dates     |
|  - 2 Nights/2 Days  - Resort Name     |
|  - ~20-30 Leaders   - Fee / Deadline  |
+---------------------------------------+
|  ACTIVITIES & EXPERIENCE              |
|  Horizontal Snap Carousel / Stack     | <- 5 experience cards
+---------------------------------------+
|  THE FUTURE JOURNEY (4-Stage)         |
|  1. Foundation -> 2. Regional ->      | <- Vertical timeline with left rail
|  3. Knowledge  -> 4. Collective       |
+---------------------------------------+
|  JOIN THE INITIATIVE (#join)          |
|  +-------------------------------+    |
|  | Name, City, Rank (opt), Note  |    | <- 16px+ inputs (prevents iOS zoom)
|  | [x] Privacy & Consent         |    | <- 44px touch target row
|  | [   Submit Expression (48px) ]|    |
|  +-------------------------------+    |
+---------------------------------------+
|  CONTACT & FOOTER (#071426)           |
|  Verified Channels | Privacy Notice   |
|  Informal Status | (c) MST-ATLC       |
+---------------------------------------+
```

### 4.2 Tablet Viewport (`768px`)
- **Hero:** Centred typography with 2-up glass summary cards below CTAs.
- **Vision:** 2×2 card grid (`24px` gap).
- **Two States:** Map on top (`max-width: 520px` centred) + 2-column *Why Come Together* cards below.
- **Retreat:** Side-by-side 2-column split (*Confirmed Details* vs. *Pending Details*).
- **Journey:** 2×2 connected milestone grid.

---

## 5. Desktop Wireframes (`1024px` / `1440px`)

```text
+-----------------------------------------------------------------------------+
|   [MST] MST-ATLC     Vision  Regions  About  Network  Retreat    [ Join ]   |
+-----------------------------------------------------------------------------+
|                      * Informal, Community-Led Initiative                   |
|                                                                             |
|  [Glass Card: AP & TG]        ONE FAMILY. ONE VISION.      [Glass Card:     |
|   8 Cities Connected         ONE LEADERSHIP NETWORK.        Vizag 2026]     |
|                                                                             |
|                       Connecting active MST leaders across                  |
|                       Andhra Pradesh & Telangana...                         |
|                       [ Express Interest ]  [ Explore Vision ]              |
|                                                                             |
|  [Float: 20-30 Leaders]                                [Float: 2-Mo Rhythm] |
+-----------------------------------------------------------------------------+
|  TRUST & COMMUNITY STRIP (Full-width subtle glass bar, 4-5 items inline)    |
+-----------------------------------------------------------------------------+
|  OUR VISION (Soft White #F5F7FA, max-w-1200px)                              |
|  [01 Connect]    [02 Communicate]    [03 Knowledge]    [04 Grow Together]   |
+-----------------------------------------------------------------------------+
|  TWO STATES. ONE LEADERSHIP FAMILY. (2-Column Editorial Split 55% / 45%)    |
|  +----------------------------------+  +----------------------------------+ |
|  |  Interactive AP & Telangana      |  |  Why Come Together               | |
|  |  Vector Map (8 City Markers)     |  |  - Bridge regional distance      | |
|  |  [AP]  [Telangana]               |  |  - Close communication gaps      | |
|  +----------------------------------+  |  - Share field experience        | |
|                                        |  - Collective problem-solving    | |
|                                        +----------------------------------+ |
+-----------------------------------------------------------------------------+
|  ABOUT MST-ATLC (Editorial Asymmetric 40% / 60% Layout)                     |
|  Left: Pull-quote & Guiding Principles | Right: Narrative + Informal Status |
+-----------------------------------------------------------------------------+
|  LEADERSHIP NETWORK (Deep Navy #071426 + Cyan/Emerald Glow)                 |
|  [Badge: Proposed / Conceptual Structure for Discussion]                    |
|  +------------------------------------------------------------------------+ |
|  |  Interactive Hub-and-Spoke / Orbital Network Diagram                   | |
|  |  Community Head <-> Core Council <-> 4 Regional + 4 Special Nodes      | |
|  +------------------------------------------------------------------------+ |
|  [Pinned Disclaimer Banner: "Conceptual structure for discussion..."]       |
+-----------------------------------------------------------------------------+
|  FIRST LEADERSHIP RETREAT — VISAKHAPATNAM 2026 (2-Column Split)             |
|  [Left: Confirmed Baseline Card]       [Right: Pending Logistics Card]      |
+-----------------------------------------------------------------------------+
|  ACTIVITIES & EXPERIENCE (3+2 Bento Grid on Soft White)                     |
+-----------------------------------------------------------------------------+
|  THE FUTURE JOURNEY (Horizontal 4-Step Connected Timeline)                  |
|  (01 Foundation) ===> (02 Regional) ===> (03 Knowledge) ===> (04 Growth)    |
+-----------------------------------------------------------------------------+
|  JOIN THE INITIATIVE (2-Column: Value + Privacy | EOI Form Card)            |
+-----------------------------------------------------------------------------+
|  CONTACT & FOOTER (#071426, 3-Column Footer + Privacy Notice + Disclaimer)  |
+-----------------------------------------------------------------------------+
```

---

## 6. Complete Colour & Typography System

### 6.1 Brand & Atmospheric Colour Tokens
| Token Name | Hex / Value | Role & Usage | Contrast / Accessibility Note |
| :--- | :--- | :--- | :--- |
| `--bg-navy-deep` | `#071426` | Primary dark surface (Network, Footer, dark accents) | Base for `#F5F7FA` text (`>15:1` ratio) |
| `--bg-hero-sky-top` | `#0A2E5C` | Atmospheric hero upper sky gradient | Deep azure base |
| `--bg-hero-sky-mid` | `#16579E` | Mid-hero atmospheric sky & cloud luminosity | Smoothly blends with `#42C7D9` radial glow |
| `--bg-hero-sky-glow` | `#3B82D6` | Horizon atmospheric bloom behind centred headline | Softened with cloud/mist radial masks |
| `--bg-soft-white` | `#F5F7FA` | Primary light section canvas (Vision, About, Retreat) | Base for `#071426` text (`>15:1` ratio) |
| `--surface-card-light` | `#FFFFFF` | Elevated cards on `#F5F7FA` | `1px solid rgba(7, 20, 38, 0.08)` |
| `--surface-glass-dark` | `rgba(11, 29, 54, 0.58)` | Floating hero & network glass panels | `backdrop-filter: blur(16px)`, border `rgba(255,255,255,0.16)` |
| `--brand-emerald` | `#087A61` | Primary brand action / trust accent | Use `#0A8F72` for hover; pair with `#FFFFFF` text (`5.1:1`) |
| `--brand-gold` | `#D6B46A` | Champagne Gold — leadership prestige & milestones | Use on `#071426` (`9.4:1`); never use as small text on white |
| `--brand-cyan` | `#42C7D9` | Network connections, map nodes, atmospheric highlights | Use on `#071426` (`9.6:1`) |
| `--accent-lime-ctrl` | `#B8F25A` | Controlled Aeline-inspired lime pill highlight / status dot | Use **sparingly** (max 1–2 accents per viewport) with `#071426` text (`13.8:1`) |
| `--text-muted-light` | `#475569` | Secondary body copy on `#F5F7FA` / `#FFFFFF` | `>6.5:1` contrast |
| `--text-muted-dark` | `#B8C7DC` | Secondary body copy on `#071426` | `>9.2:1` contrast |

### 6.2 Typography System
- **Primary Font:** `Plus Jakarta Sans` (Weights: `400`, `500`, `600`, `700`, `800`).
- **Fallback:** `Inter`, `-apple-system`, `BlinkMacSystemFont`, `sans-serif`.
- **Telugu Ready (Conditional):** `Noto Sans Telugu` (loaded only if bilingual support is approved).
- **Fluid Mobile-First Scale (`clamp()`):**
  - `Display / Hero H1`: `clamp(2rem, 6vw + 0.5rem, 4.25rem)` (`32px` @ 320px → `68px` @ 1440px), `line-height: 1.08`, `letter-spacing: -0.025em`, `font-weight: 800`.
  - `Section H2`: `clamp(1.625rem, 3.2vw + 0.5rem, 2.75rem)` (`26px` → `44px`), `line-height: 1.15`, `letter-spacing: -0.02em`, `font-weight: 700`.
  - `Card H3`: `clamp(1.125rem, 1.2vw + 0.5rem, 1.375rem)` (`18px` → `22px`), `line-height: 1.3`, `font-weight: 600`.
  - `Body`: `1rem` (`16px` minimum on mobile; `17px–18px` on desktop), `line-height: 1.65`, `max-width: 65ch`.
  - `Label / Eyebrow`: `0.75rem` (`12px`), `font-weight: 700`, `letter-spacing: 0.08em`, `text-transform: uppercase`.
  - `Form Inputs`: Minimum `16px` (`1rem`) font-size on mobile to prevent automatic iOS Safari zoom on focus.

---

## 7. Component & Spacing Guidelines

### 7.1 Spacing & Grid System
- **Base Unit:** `4px` (`0.25rem`).
- **Mobile Container Padding:** `16px` (`320px–374px`), `20px` (`375px–767px`).
- **Desktop Container Max-Width:** `1200px` (standard content), `1320px` (hero/network canvas).
- **Section Vertical Rhythm:** `64px` top/bottom on mobile (`<768px`), `96px–120px` on desktop (`≥1024px`).
- **Card Padding:** `20px` on mobile, `28px–32px` on desktop.

### 7.2 Core Component Specifications
1. **Pill CTAs:** `border-radius: 9999px`, `min-height: 48px` (exceeds `44×44px` rule), `padding: 0 24px`, `font-weight: 600`.
   - *Primary:* Solid `#087A61` (light bg) or `#B8F25A` / `#D6B46A` with `#071426` text (dark/hero bg).
   - *Secondary:* Glassmorphic outline (`1px solid rgba(255,255,255,0.28)` on dark; `1px solid rgba(7,20,38,0.2)` on light).
2. **Glassmorphism Panels:** `border-radius: 20px`, `backdrop-filter: blur(16px)`, subtle `1px` inner highlight border; fallback to `rgba(11, 29, 54, 0.92)` if `backdrop-filter` is unsupported.
3. **Editorial Info Cards:** `border-radius: 20px`, soft shadow (`0 10px 30px -10px rgba(7,20,38,0.08)`), generous internal whitespace, clear icon/number badge.
4. **Status Badges:** Compact pill (`height: 28px`, `font-size: 12px`) distinguishing `Confirmed` (Emerald `#087A61`), `Pending Confirmation` (Amber/Gold `#D6B46A`), and `Conceptual / For Discussion` (Cyan `#42C7D9`).
5. **Form Controls:** `min-height: 48px`, `border-radius: 12px`, `16px` text, visible `2px` focus ring (`#42C7D9` / `#087A61`), inline validation errors, and explicit consent checkbox with full-row `44px+` tap target.

---

## 8. Hero Section Design (Aeline-Inspired, MST-ATLC Identity)

- **Atmosphere:** Full-bleed sky-and-cloud atmospheric blue backdrop (`#0A2E5C` → `#16579E` → soft horizon cloud mist using CSS radial gradients + lightweight SVG/WebP cloud layers — zero heavy video blocking mobile load).
- **Top Eyebrow Pill:** Subtle glass pill with controlled lime status dot: `Informal Community-Led Leadership Initiative • AP & Telangana`.
- **Centred Typography:**
  - H1: **ONE FAMILY. ONE VISION. ONE LEADERSHIP NETWORK.**
  - Subtitle: *MST AP & Telangana Leadership Council (MST-ATLC) — bringing active community leaders together to connect, share knowledge, and grow collectively.*
- **Action Cluster:**
  - Mobile: Stacked full-width pill buttons (`Express Interest` primary + `Explore the Vision` secondary).
  - Desktop: Side-by-side centred pill buttons (`gap: 16px`).
- **Floating Glassmorphism Panels:**
  - *Desktop (≥1024px):* 3–4 peripheral floating glass cards framing the centred headline without overlapping text (e.g., *Visakhapatnam 2026 • Founding Retreat*, *20–30 Active Leaders*, *2 States • 8+ Cities*, *~2-Month Gathering Rhythm*).
  - *Mobile (<768px):* Reorganised cleanly **below** the CTA cluster as a 2-column compact grid or horizontal snap-scroll strip so the headline and CTAs sit cleanly above the fold (`100svh`).

---

## 9. Section-by-Section Visual Design

| # | Section | Surface & Mood | Mobile Layout | Desktop Layout | Key Content & Guardrails |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Home / Hero** | Atmospheric Sky Blue | Centred stack + below-CTA glass pills | Centred editorial + peripheral glass panels | Initiative name, tagline, informal status, 2 CTAs. |
| **2** | **Trust & Community Strip** | Deep Navy / Translucent | 2×2 compact stat/fact pills | 4-column horizontal bar | `2 States (AP & TG)` · `Informal Community-Led` · `~20–30 Active Leaders` · `Vizag 2026`. |
| **3** | **Our Vision** | Soft White `#F5F7FA` | 1-col stacked cards | 4-col equal-height grid | *Connect Leaders*, *Improve Communication*, *Share Knowledge*, *Grow Together*. |
| **4** | **Two States. One Leadership Family.** | Soft White `#F5F7FA` + Cyan/Emerald pins | Map on top + tappable city pills + 5 stacked reasons | 55/45 split: Interactive AP & TG SVG map left, *Why Come Together* right | Exact 8 cities: Visakhapatnam, Vijayawada, Tirupati, Rajahmundry, Nellore, Kurnool, Hyderabad, Warangal. **No implied coordinator appointments.** |
| **5** | **About MST-ATLC** | Crisp White `#FFFFFF` | Editorial quote + concise bullets | 40/60 editorial split | Explains informal, community-led starting point; contribution & reliability over rank alone. |
| **6** | **Leadership Network** | Deep Navy `#071426` | Collapsible/stacked node groups + pinned disclaimer | Interactive hub-and-spoke SVG/HTML network | Community Head, Core Council, 4 Regional + 4 Special Coordination nodes, Wider Community. **Must show verbatim PRD disclaimer.** |
| **7** | **First Leadership Retreat** | Soft White `#F5F7FA` | Stacked Confirmed Card then Pending Card | 2-col split: Confirmed vs. Pending | Confirmed: *MST AP & Telangana Founding Leadership Retreat – 2026*, *Visakhapatnam*, *2N/2D*, *~20–30 leaders*. Pending: *Dates, Resort, Cost, Deadline*. |
| **8** | **Activities & Experience** | Crisp White `#FFFFFF` | Horizontal snap-scroll cards with dots | 3+2 Bento editorial grid | Welcome & ice-breakers, outdoor games/meals, knowledge sharing, problem-solving, future planning. |
| **9** | **The Future Journey** | Deep Navy `#071426` | Vertical left-rail timeline | Horizontal 4-stage connected track | *Foundation → Regional Connection → Knowledge Sharing → Collective Growth*. |
| **10** | **Join the Initiative** | Soft White `#F5F7FA` | Single-col form card (`16px` inputs) | 2-col: Expectations & Privacy left, Form right | Fields per PRD §9 (Name, Phone/WhatsApp, City/Region, Rank [opt], Areas, Motivation, **Required Consent**). Note: submission ≠ guaranteed selection. |
| **11** | **Contact** | Soft White / Bordered | Stacked verified contact cards | 3-col contact tiles | Verified channels only (placeholder-blocked until owner supplies details). |
| **12** | **Footer & Privacy Notice** | Deep Navy `#071426` | Stacked links + Privacy + Disclaimer | 3-col footer + Privacy summary bar | Informal status reminder, conceptual disclaimer, data purpose/retention notice. |

---

## 10. Mobile & Desktop Responsive Behaviour Specifications

### 10.1 Breakpoint Matrix
| Viewport | Device Class | Columns | Key Layout Adjustments |
| :--- | :--- | :--- | :--- |
| `320px` | Small Android / iPhone SE | 1 | `16px` side padding; hero H1 `32px`; 1-col cards; hamburger drawer; `overflow-x: clip`. |
| `360px` | Standard Android | 1 | `16px–20px` padding; 2-col compact trust pills; comfortable single-hand CTAs. |
| `375px` | iPhone Mini / SE | 1 | Same as 360px + `env(safe-area-inset-*)` padding on sticky header & drawer. |
| `390px` | iPhone 14/15/16 | 1 | Optimal mobile baseline; `100svh` hero framing avoids Safari bottom-bar jump. |
| `412px` | Pixel / Galaxy | 1 | Slightly wider card breathing room; 2-up mini-pills in Trust strip. |
| `430px` | iPhone Pro Max | 1 | Generous line lengths (`45–55ch`); smooth snap-carousel peek for next card. |
| `768px` | iPad / Android Tablet | 2 | 2×2 Vision grid; 2-col Retreat split; sticky glass navbar expands or keeps clean drawer. |
| `1024px` | Tablet Landscape / Laptop | 2–3 | Full desktop nav bar; 2-col Map/Why split; floating hero glass panels appear. |
| `1440px` | Standard Desktop | 3–4 | `1200px` content container; 4-col Vision & Journey; full hub-and-spoke network. |
| `1920px` | Large Desktop | 3–4 | Max-width capped at `1320px` so lines never over-stretch; atmospheric background spans 100vw. |

### 10.2 Android Chrome & iOS Safari Specific Rules
- **Dynamic Viewport:** Use `min-height: 100svh` (small viewport height) for Hero so mobile browser address bars never clip CTAs.
- **Safe Areas:** Apply `padding-top: env(safe-area-inset-top)` and `padding-bottom: env(safe-area-inset-bottom)` to fixed headers, drawers, and footer.
- **Zero Hover Dependency:** All tooltips/details (e.g., AP/TG city pins, Network nodes) must activate on **tap/click** with an explicit close/active state, never hover-only.
- **Form Zoom Prevention:** All `<input>`, `<select>`, and `<textarea>` elements use `font-size: 16px` minimum so iOS Safari never zooms the viewport.

---

## 11. Motion & Interaction Guidelines

- **Philosophy:** Subtle, atmospheric, purposeful — never distracting or heavy on mobile CPUs.
- **Hero Ambient Motion:** Gentle CSS-only drift on cloud/glow layers (`transform` & `opacity` only, GPU-composited) + subtle floating micro-bob (`±6px`, `6s–8s ease-in-out`) on desktop glass panels.
- **Scroll Reveals:** Clean `opacity: 0 → 1` + `translateY(16px → 0)` over `500ms cubic-bezier(0.22, 1, 0.36, 1)` triggered once via `IntersectionObserver`.
- **Interactive Tap Feedback:** `scale(0.98)` active state on pill buttons (`120ms`); crisp `2px` focus-visible outline for keyboard users.
- **Accessibility Mandatory Rule:** Wrap all ambient/scroll animations in `@media (prefers-reduced-motion: reduce)` to disable movement cleanly.

---

## 12. Asset Requirements & Missing Owner-Supplied Inputs

### 12.1 Missing Visual & Content Inputs (Blocked Until Owner Supplies)
1. **Aeline Reference Screenshot:** Mentioned in the Phase 1 brief as uploaded, but **not present in the workspace**. *(Phase 1 used the explicit Aeline visual characteristics specified in the prompt; please share the screenshot if specific micro-details should be matched).*
2. **Original MST Blockchain Logo:** High-res SVG/PNG required before final visual design/build (PRD §11: *must preserve exact proportions; do not redraw or substitute*).
3. **Verified Contact Details:** Official email, phone/WhatsApp, and approved social links (PRD §14).
4. **Approved Initiative & Disclaimer Wording:** Final sign-off on copy and whether the conceptual leadership model is approved for public display.
5. **Real Community Photos & Usage Permission:** Required before any Gallery/event photos are published (no AI/stock photos may be presented as real event photos).
6. **Confirmed Retreat Logistics (Publish ONLY when confirmed):** Exact dates, Visakhapatnam resort/property name, cost/contribution, registration deadline.

### 12.2 Open Owner Decisions (PRD §17)
1. **Language:** English-only MVP or English + Telugu (`Noto Sans Telugu`) toggle from launch?
2. **Intake Route:** Enable the Expression-of-Interest (EOI) form in MVP, or use an approved WhatsApp/email contact route first?
3. **Submission Access:** Who receives EOI submissions and who are the named authorised administrators?
4. **CMS vs. Static:** Is a headless CMS needed in Release 1, or developer-managed structured content files?
5. **Domain, Hosting & Analytics:** Which domain/hosting accounts will be used, and is privacy-conscious analytics approved?

---

## 13. Technical Implementation Recommendation (For Phase 2)

- **Frontend Framework:** **Next.js (App Router) + TypeScript + Tailwind CSS** (or **Astro + Tailwind CSS** if zero-CMS static/lightweight form route is preferred). Next.js is recommended because it cleanly supports:
  - Single-page MVP with instant expansion to `/gallery`, `/regions`, and `/admin` in Release 2.
  - Built-in `next/font/google` optimisation for `Plus Jakarta Sans` and conditional `Noto Sans Telugu`.
  - Built-in API routes / Server Actions for secure, validated EOI form submission with server-side spam protection (honeypot + rate limiting / Turnstile if approved) and environment-variable secrets.
  - Clean separation of content data (`src/data/siteContent.ts` — single source of truth for confirmed vs. pending facts) from UI components.
- **Form & Data Handling (If EOI Form Enabled):** Server Action → validated with `zod` → stored in an owner-controlled database/sheet (e.g., Supabase Postgres with RLS or encrypted email/webhook) over HTTPS, with explicit consent timestamping and documented retention/deletion policy.
- **Hosting & CI/CD:** **Vercel** or **Cloudflare Pages** under an owner-controlled account, with automatic HTTPS, preview/staging URLs for owner QA before production launch, and Git version control.
- **QA & Verification Plan:** Automated Lighthouse mobile audit (Performance, Accessibility ≥95, SEO), cross-device testing on Android Chrome & iOS Safari (`320px`–`1920px`), `prefers-reduced-motion` check, and strict PRD governance audit before launch.
