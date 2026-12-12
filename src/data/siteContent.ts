export interface NavItem {
  id: string;
  label: string;
}

export interface VisionPillar {
  number: string;
  title: string;
  summary: string;
  detail: string;
}

export interface CityNode {
  id: string;
  name: string;
  state: "Andhra Pradesh" | "Telangana";
  /** Approximate normalised SVG coordinates inside 400x440 AP+TG map viewBox */
  x: number;
  y: number;
  note: string;
}

export interface NetworkGroup {
  id: string;
  title: string;
  roleType: "Hub" | "Council" | "Regional" | "Special" | "Community";
  description: string;
  items: string[];
}

export interface RetreatFact {
  label: string;
  value: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
}

export interface JourneyStage {
  stage: string;
  title: string;
  description: string;
}

export const SITE_META = {
  initiativeFull: "MST AP & Telangana Leadership Council",
  abbreviation: "MST-ATLC",
  programmeIdentity: "MST Leadership Connect – Get Together",
  firstEventIdentity: "MST AP & Telangana Founding Leadership Retreat – 2026",
  tagline: "ONE FAMILY. ONE VISION. ONE LEADERSHIP NETWORK.",
  informalStatusBadge: "Informal, Community-Led Leadership Initiative",
  informalStatusStatement:
    "MST-ATLC begins as an informal, community-led leadership forum across Andhra Pradesh and Telangana — not an already constituted official MST Management body.",
  conceptualDisclaimer:
    "Conceptual structure for discussion. Roles, responsibilities, appointments and authority are subject to consultation and approval.",
} as const;

export const NAV_ITEMS: NavItem[] = [
  { id: "vision", label: "Vision" },
  { id: "region", label: "Regions" },
  { id: "about", label: "About" },
  { id: "network", label: "Network" },
  { id: "retreat", label: "Retreat" },
  { id: "activities", label: "Activities" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
];

export const HERO_GLASS_PANELS = [
  {
    id: "venue",
    eyebrow: "Founding Retreat",
    value: "Visakhapatnam",
    meta: "Confirmed Venue • 2026",
  },
  {
    id: "cohort",
    eyebrow: "Initial Cohort",
    value: "20–30 Leaders",
    meta: "Avengers & Above + Active Contributors",
  },
  {
    id: "states",
    eyebrow: "Regional Scope",
    value: "AP & Telangana",
    meta: "8+ Example Community Cities",
  },
  {
    id: "rhythm",
    eyebrow: "Future Rhythm",
    value: "~Every 2 Months",
    meta: "Different Cities Considered",
  },
] as const;

export const TRUST_STRIP_ITEMS = [
  { label: "Two States", value: "Andhra Pradesh & Telangana" },
  { label: "Starting Point", value: "Informal & Community-Led" },
  { label: "First Gathering", value: "Visakhapatnam (Vizag)" },
  { label: "Selection Principle", value: "Contribution Over Rank Alone" },
] as const;

export const VISION_PILLARS: VisionPillar[] = [
  {
    number: "01",
    title: "Connect Leaders",
    summary: "Build real human trust across districts and states.",
    detail:
      "Bring active MST Blockchain community leaders from Andhra Pradesh and Telangana onto a shared, welcoming platform.",
  },
  {
    number: "02",
    title: "Improve Communication",
    summary: "Close distance and alignment gaps.",
    detail:
      "Establish clearer, faster, and more consistent communication between active leaders across both Telugu-speaking states.",
  },
  {
    number: "03",
    title: "Share Knowledge",
    summary: "Exchange field lessons and practical experience.",
    detail:
      "Create an open environment where experienced and emerging leaders learn from each other and solve challenges together.",
  },
  {
    number: "04",
    title: "Grow Together",
    summary: "Strengthen collective community momentum.",
    detail:
      "Support emerging contributors and build a sustainable, collaborative leadership culture that benefits the wider community.",
  },
];

export const REGION_CITIES: CityNode[] = [
  {
    id: "hyderabad",
    name: "Hyderabad",
    state: "Telangana",
    x: 132,
    y: 132,
    note: "Example city in Telangana — community participation hub (no appointed coordinator implied).",
  },
  {
    id: "warangal",
    name: "Warangal",
    state: "Telangana",
    x: 185,
    y: 105,
    note: "Example city in Telangana — connecting active regional contributors.",
  },
  {
    id: "visakhapatnam",
    name: "Visakhapatnam",
    state: "Andhra Pradesh",
    x: 325,
    y: 158,
    note: "Confirmed venue for the MST AP & Telangana Founding Leadership Retreat – 2026.",
  },
  {
    id: "rajahmundry",
    name: "Rajahmundry",
    state: "Andhra Pradesh",
    x: 262,
    y: 205,
    note: "Example city in Coastal Andhra — part of the broader two-state community footprint.",
  },
  {
    id: "vijayawada",
    name: "Vijayawada",
    state: "Andhra Pradesh",
    x: 215,
    y: 235,
    note: "Example city in Andhra Pradesh — connecting central coastal community leaders.",
  },
  {
    id: "nellore",
    name: "Nellore",
    state: "Andhra Pradesh",
    x: 196,
    y: 315,
    note: "Example city in South Coastal Andhra — open to active community participation.",
  },
  {
    id: "kurnool",
    name: "Kurnool",
    state: "Andhra Pradesh",
    x: 112,
    y: 255,
    note: "Example city in Rayalaseema — bridging western AP community leaders.",
  },
  {
    id: "tirupati",
    name: "Tirupati",
    state: "Andhra Pradesh",
    x: 162,
    y: 365,
    note: "Example city in South Andhra — connecting southern regional leaders.",
  },
];

export const WHY_COME_TOGETHER = [
  {
    title: "Bridge Regional Distance",
    description:
      "Leaders across AP and Telangana often work in silos; shared gatherings turn distant names into trusted peers.",
  },
  {
    title: "Close Communication Gaps",
    description:
      "Direct, face-to-face alignment reduces misunderstandings and improves how community updates travel.",
  },
  {
    title: "Share Real Experience",
    description:
      "Practical insights from different cities help everyone avoid repeated mistakes and adopt what works.",
  },
  {
    title: "Collective Problem-Solving",
    description:
      "Complex community challenges become manageable when leaders brainstorm together in an open forum.",
  },
  {
    title: "Elevate Emerging Leaders",
    description:
      "Active, reliable contributors gain visibility, mentorship, and meaningful room to grow.",
  },
] as const;

export const ABOUT_PRINCIPLES = [
  {
    title: "Community Before Hierarchy",
    description:
      "Contribution, conduct, reliability, and active participation matter more than rank alone.",
  },
  {
    title: "Transparent & Grounded",
    description:
      "Confirmed facts, proposed discussion concepts, and pending logistics are always kept clearly separated.",
  },
  {
    title: "Gradual, Intentional Growth",
    description:
      "Start with a focused, high-trust founding cohort and evolve thoughtfully as community needs become clear.",
  },
] as const;

export const LEADERSHIP_NETWORK_GROUPS: NetworkGroup[] = [
  {
    id: "hub",
    title: "Community Head",
    roleType: "Hub",
    description: "Proposed stewardship anchor for guiding alignment and community consensus.",
    items: ["Proposed Stewardship Anchor (For Discussion)"],
  },
  {
    id: "council",
    title: "Core Leadership Council",
    roleType: "Council",
    description: "Proposed collaborative circle supporting shared vision, conduct, and continuity.",
    items: ["Proposed Cross-State Alignment Circle"],
  },
  {
    id: "regional",
    title: "Regional Coordination",
    roleType: "Regional",
    description: "Conceptual geographic touchpoints across both states — no appointments made.",
    items: ["North Andhra", "Coastal Andhra", "South Andhra", "Telangana"],
  },
  {
    id: "special",
    title: "Special Coordination",
    roleType: "Special",
    description: "Proposed functional focus areas to support gatherings and community learning.",
    items: [
      "Events & Operations",
      "Education & Knowledge",
      "Growth & Strategy",
      "Communication & Documentation",
    ],
  },
  {
    id: "wider",
    title: "Wider Leadership Community",
    roleType: "Community",
    description: "Active Avengers & Above plus selected committed leaders from other ranks.",
    items: ["Participating Leaders & Active Contributors Across AP & Telangana"],
  },
];

export const RETREAT_CONFIRMED: RetreatFact[] = [
  { label: "Event Identity", value: "MST AP & Telangana Founding Leadership Retreat – 2026" },
  { label: "Programme", value: "MST Leadership Connect – Get Together" },
  { label: "Confirmed Venue", value: "Visakhapatnam (Vizag), Andhra Pradesh" },
  { label: "Format & Duration", value: "Two-night, two-day retreat (travel/check-in may span 3 calendar days)" },
  { label: "Initial Cohort", value: "Approximately 20–30 active leaders" },
  { label: "Audience", value: "Avengers & Above, plus selected active leaders from other ranks" },
];

export const RETREAT_PENDING: RetreatFact[] = [
  { label: "Exact Event Dates", value: "Pending Confirmation — to be published after approval" },
  { label: "Resort / Property Name", value: "Pending Confirmation — Visakhapatnam venue selection underway" },
  { label: "Cost / Contribution", value: "Pending Confirmation — not yet finalised" },
  { label: "Registration Deadline", value: "Pending Confirmation — subject to owner approval" },
];

export const ACTIVITIES_LIST: ActivityItem[] = [
  {
    id: "welcome",
    title: "Welcome & Introductions",
    subtitle: "Arrival & Ice-Breakers",
    description:
      "Warm arrival reception, personal introductions across districts, and relaxed ice-breaker sessions to turn online peers into friends.",
  },
  {
    id: "shared",
    title: "Shared Experience",
    subtitle: "Outdoor Games & Meals",
    description:
      "Outdoor team activities, friendly games, shared meals, and informal conversations that strengthen camaraderie.",
  },
  {
    id: "knowledge",
    title: "Knowledge Sharing",
    subtitle: "Peer Learning Circles",
    description:
      "Focused discussions where leaders exchange practical field experiences, insights, and community-building lessons.",
  },
  {
    id: "collaboration",
    title: "Problem-Solving",
    subtitle: "Open Leadership Dialogues",
    description:
      "Constructive group dialogues addressing real regional challenges and exploring practical ways to support one another.",
  },
  {
    id: "planning",
    title: "Future Planning",
    subtitle: "Next Gatherings & Rhythm",
    description:
      "Aligning on ideas for future bi-monthly city gatherings and how leaders can stay connected between retreats.",
  },
];

export const JOURNEY_STAGES: JourneyStage[] = [
  {
    stage: "Stage 01",
    title: "Foundation",
    description:
      "Launch the informal community-led forum and convene the Founding Leadership Retreat in Visakhapatnam with 20–30 active leaders.",
  },
  {
    stage: "Stage 02",
    title: "Regional Connection",
    description:
      "Strengthen relationships across Andhra Pradesh and Telangana through regular ~2-month gatherings in different cities.",
  },
  {
    stage: "Stage 03",
    title: "Knowledge Sharing",
    description:
      "Build repeatable peer-learning habits, shared documentation, and mentorship pathways for emerging contributors.",
  },
  {
    stage: "Stage 04",
    title: "Collective Growth",
    description:
      "Evolve thoughtfully through member consensus and any required MST Management guidance into a resilient leadership network.",
  },
];

export const PRIVACY_SUMMARY = {
  title: "Privacy, Consent & Governance Notice",
  points: [
    "Data Minimisation: Only necessary details will be collected when an expression-of-interest route is enabled by the initiative owner.",
    "Access Control: Submitted information is restricted to named authorised administrators and is never published in a public directory.",
    "No Guarantee: Expressing interest does not guarantee selection, membership, appointment, or event admission.",
    "Governance Boundary: Any future formal structure or official MST organisational designation requires member consensus and MST Management approval.",
  ],
} as const;
