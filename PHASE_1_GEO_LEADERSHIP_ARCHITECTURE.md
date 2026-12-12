# PHASE 1 ADDITION — INTERACTIVE GEOGRAPHICAL & LEADERSHIP PLATFORM
## UX Architecture, GeoJSON Data Design, Bilingual Spec & Admin Integration

**Reference Studied:** `ap_tg_leadership_council_statewide_leadership_vision_2027.html` (28 AP districts + 33 Telangana districts, `getStats()`, `I18N`, `openDistrictModal()`, `renderLeadershipMatrixSlide()`, `renderDirectoryCardsHTML()`)  
**Visual System:** Aeline-Inspired Bright Azure (`#087FC1`), Sky Blue (`#079FE0`), Pure White (`#FFFFFF`), Light Grey (`#F1F3F5`), Bright Lime (`#D5FF63`), Dark Text (`#111111`)  
**Phase Status:** Phase 1 Design & Architecture Only — **Pending Owner Approval Before Implementation.**

---

## 1. Interactive Dual-State Map Wireframes (AP & Telangana)

> **Geographical Rule:** Replace the HTML reference's stylised `<rect>` district tiles with **accurate GeoJSON / TopoJSON district polygons** rendered as native, responsive React SVG components.

### 1.1 Desktop Dual-Map Layout (`1024px` – `1440px`)
```text
+-------------------------------------------------------------------------------+
|  STATEWIDE GEOGRAPHICAL EXPLORATION              [ EN | తెలుగు ]   [Directory]  |
|  Live Derived Strip: [2 States] [61 Districts] [Total Mandals] [Approved ID]  |
+---------------------------------------+---------------------------------------+
|  STATE 01 • TELANGANA                 |  STATE 02 • ANDHRA PRADESH            |
|  [33 Districts]  [Mandals Count]      |  [28 Districts]  [Mandals Count]      |
|  +---------------------------------+  |  +---------------------------------+  |
|  |   Accurate TopoJSON / GeoJSON   |  |  |   Accurate TopoJSON / GeoJSON   |  |
|  |   Interactive District Polygons |  |  |   Interactive District Polygons |  |
|  |   (Hover: Azure Highlight +     |  |  |   (Hover: Azure Highlight +     |  |
|  |    Floating Glass Tooltip)      |  |  |    Floating Glass Tooltip)      |  |
|  +---------------------------------+  |  +---------------------------------+  |
|  Tap/click any district to inspect    |  Tap/click any district to inspect    |
+---------------------------------------+---------------------------------------+
```

### 1.2 District Selection Interactions
- **Hover (Desktop):** District polygon shifts to `#079FE0` / `#D5FF63` highlight with a lightweight floating glass tooltip showing *District Name (EN/TE)*, *Zone*, *HQ*, and *Total Mandals*.
- **Tap / Click (Mobile & Desktop):** Selects the district polygon (`#D5FF63` active fill, `#111111` stroke), updates a compact summary bar, and opens the **District Detail Experience** (Modal/Side Panel on desktop; Full-Screen Bottom Sheet on mobile) with a clear `Back to State Overview` action.

---

## 2. Mobile Map Experience (`320px` – `430px`)

```text
+---------------------------------------+
|  STATEWIDE EXPLORATION     [EN|తెలుగు]|
|  [ Telangana (33) ] [ Andhra (28) ]   | <- Segmented State Switcher Tabs
+---------------------------------------+
|  +---------------------------------+  |
|  |   Single-State Interactive      |  | <- Full-width crisp GeoJSON SVG
|  |   GeoJSON Map (Pinch/Tap Ready) |  |    (Avoids tiny 2-up maps on 320px)
|  +---------------------------------+  |
|  [ Quick Jump: Select District... v ] | <- Native/searchable fallback picker
+---------------------------------------+
|  SELECTED DISTRICT PREVIEW BAR        |
|  Visakhapatnam • 11 Mandals  [View ->]| <- 48px tap target opens bottom sheet
+---------------------------------------+
```
- **Why Segmented Tabs on Mobile:** Rendering two side-by-side 33-polygon maps on a `320px`–`390px` phone makes polygons too small to tap accurately (`< 44px`). Switching between **Telangana** and **Andhra Pradesh** tabs keeps every district cleanly tappable, paired with a quick-select dropdown for small districts (e.g., Hyderabad, Medchal-Malkajgiri).

---

## 3. District Detail Experience Wireframes

### 3.1 Desktop (Side Panel / Modal) & Mobile (Full-Screen Bottom Sheet)
```text
+-------------------------------------------------------------------------------+
|  [Andhra Pradesh]  [North Andhra / ఉత్తరాంధ్ర]                        [ X Back ]|
|  Visakhapatnam (విశాఖపట్నం)                                                   |
|  HQ: Visakhapatnam • Official Revenue Mandals • 11 Mandals                    |
+-------------------------------------------------------------------------------+
|  APPROVED LEADERSHIP SNAPSHOT (Derived from Single Source of Truth)           |
|  +------------------+ +------------------+ +----------------+ +-------------+ |
|  | District Status  | | Mandal Required  | | Mandal ID      | | Pending     | |
|  | [Public Approved]| | 11               | | [Approved #]   | | [Derived]   | |
|  +------------------+ +------------------+ +----------------+ +-------------+ |
|  * Public site shows ONLY owner-approved leadership counts/statuses.          |
+-------------------------------------------------------------------------------+
|  COMPLETE MANDAL ROSTER (11 Mandals)                                          |
|  [01 Anandapuram]  [02 Bheemunipatnam]  [03 Padmanabham]  [04 Seethammadhara] |
|  [05 Visakhapatnam Rural] ...                                                 |
+-------------------------------------------------------------------------------+
```

---

## 4. Searchable Statewide Directory Wireframe

```text
+-------------------------------------------------------------------------------+
|  STATEWIDE DISTRICT & MANDAL DIRECTORY                                        |
|  [ All States (61) ]  [ Andhra Pradesh (28) ]  [ Telangana (33) ]             |
|  [ Search district, headquarters, or mandal name (EN / తెలుగు)...          ]  |
+-------------------------------------------------------------------------------+
|  +------------------------------------+  +----------------------------------+ |
|  | AP • North Andhra      [11 Mandals]|  | TS • Central   [21 Mandals]      | |
|  | Visakhapatnam (విశాఖపట్నం)        |  | Hyderabad (హైదరాబాద్)          | |
|  | [Anandapuram] [Bheemunipatnam] ... |  | [Amberpet] [Ameerpet] ...        | |
|  | (Matched mandal highlighted #D5FF63)| | [Inspect District ->]            | |
|  +------------------------------------+  +----------------------------------+ |
```
- **Mobile Behaviour:** Filter pills wrap cleanly (`min-height: 40px`); search input uses `16px` font-size (no iOS Safari zoom); directory cards stack `1-column` on `< 768px`, `2-column` on `768px+`, `3-column` on `1280px+`.

---

## 5. Leadership Management Matrix Wireframe (`/admin/leadership-matrix`)

> **Governance Rule:** Interactive controls (`toggleDistrictLeader`, `adjustMandalLeaders`) exist **only inside the authenticated `/admin` panel** — never exposed as editable public buttons.

```text
+-------------------------------------------------------------------------------+
|  ADMIN: LEADERSHIP MANAGEMENT MATRIX     [State: AP | TG | All]  [Approve All]|
|  Live Derived Totals:                                                         |
|  AP: 28 Dist (X ID / Y Vac) • Z Mandals | TG: 33 Dist | Combined: 61 Dist    |
+-------------------------------------------------------------------------------+
|  District        | Mandals | Dist Leader | Mandal Req | Identified | Pending |
|  Visakhapatnam   | 11      | [o Vacant]  | 11         | [-] 0 [+]  | 11      |
|  ...             | ...     | [✓ Approved]| ...        | [-] 3 [+]  | ...     |
+-------------------------------------------------------------------------------+
|  Approval Workflow: Draft Changes -> Owner Review -> Publish to Public Site   |
+-------------------------------------------------------------------------------+
```
- **Mobile Admin Matrix:** Converts table rows into stacked district cards with `44×44px` `-` / `+` stepper buttons and a single-tap District Leader status toggle.

---

## 6. Live Derived Statistics Architecture

All public and admin counters **must** compute dynamically from one authoritative dataset (`getLeadershipStats(districts)` — equivalent to `getStats()` in the HTML reference), never hardcoded separately:
- `totalStates`: `2`
- `totalDistricts`: `apDistricts.length + tgDistricts.length` (`61` when all 28 AP + 33 TG are verified)
- `totalMandals`: sum of verified mandals per district
- `districtRequired`: `totalDistricts` (1 per district)
- `districtIdentified`: count of districts with `approvedLeaderStatus === 'identified'`
- `mandalRequired`: `totalMandals` (1 per mandal)
- `mandalIdentified`: sum of `approvedMandalLeadersIdentified` (clamped `0 <= x <= mandals.length`)
- `pendingPositions`: `(districtRequired - districtIdentified) + (mandalRequired - mandalIdentified)`

---

## 7. Geographical Data Architecture & Accuracy

### 7.1 Separation of Geometry vs. Editable Leadership Records
1. **Static Geometry Layer (`src/data/geo/`):**
   - `ap-districts.topojson` & `tg-districts.topojson` (TopoJSON/GeoJSON polygons keyed by stable district code `AP01`–`AP28`, `TS01`–`TS33`).
   - **Source & Licensing Governance:** Must be sourced from an appropriately licensed official/open dataset (e.g., Survey of India / Census / DataMeet India / CCLA Revenue Gazette) and validated before publication.
   - **Metadata Header (`geo-manifest.json`):** Stores `source`, `license`, `verificationDate`, and `version` (e.g., `Dec 2026 CCLA Gazette`).
2. **Editable Leadership & Directory Layer (SQLite / Admin DB):**
   - `geo_districts`: `id`, `state`, `zone`, `zone_te`, `name`, `name_te`, `hq`, `is_visible`, `dataset_version`.
   - `geo_mandals`: `id`, `district_id`, `name`, `name_te`, `sort_order`, `is_verified`.
   - `geo_leadership_records`: `district_id`, `district_leader_status` (`vacant` | `identified`), `mandal_leaders_identified`, `approval_status` (`draft` | `approved`), `approved_by`, `approved_at`.
   - Historical snapshots are preserved via `audit_logs` rather than silently overwriting past records.

---

## 8. Bilingual Experience Specifications (EN / తెలుగు)

- **Toggle Control:** Clean pill switcher `[ EN | తెలుగు ]` in the public header and map/directory toolbar.
- **Typography:** Load `Noto Sans Telugu` (`400`, `500`, `600`, `700`) via `next/font/google` and apply `lang="te"` + `font-telugu` when Telugu is active.
- **Translated Scope:**
  - Navigation labels, hero/section headings, map state badges, zone names (`zone` / `zoneTe`), district names (`name` / `nameTe`), mandal names (where verified; fallback cleanly to English if Telugu transliteration is pending verification), and District Detail / Directory labels.

---

## 9. Admin Management Wireframes (`/admin/regions` & `/admin/leadership-matrix`)

- **District & Mandal Editor:** Filter by State/District, edit verified English/Telugu names, mark records verified, toggle public visibility.
- **Approval Gate:** Content/Region Admins can save leadership updates as `Draft`; only `Owner / Super Admin` (or approved publisher) can mark records `Approved` so they appear on the public website.

---

**Approval Gate:** Please review [PHASE_1_GEO_LEADERSHIP_ARCHITECTURE.md](file:///Users/fayazshaik/Desktop/Dad/PHASE_1_GEO_LEADERSHIP_ARCHITECTURE.md) and confirm approval (plus GeoJSON dataset source preference) before beginning Phase 2 implementation of the dual-state maps, directory, and admin matrix.
