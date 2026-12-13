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

export interface MissionObjective {
  number: string;
  title: string;
  description: string;
}

export const SITE_META = {
  initiativeFull: "Andhra Pradesh & Telangana Leadership Council (APTLC)",
  abbreviation: "APTLC",
  programmeIdentity: "MST Leadership Connect – Get Together",
  firstEventIdentity: "MST Leadership Connect – Get Together",
  tagline: "One Vision. Two States. One Leadership Family.",
  closingStatement: "Together We Lead. Together We Grow.",
  officialEmail: "aptlc.connect@gmail.com",
  informalStatusBadge: "Organized Leadership Network • AP & Telangana",
  informalStatusStatement:
    "APTLC is an organized leadership initiative dedicated to building a strong, connected, and empowered leadership network across Andhra Pradesh and Telangana.",
  conceptualDisclaimer:
    "Conceptual structure for discussion. Roles, responsibilities, appointments and authority are subject to consultation and approval.",
} as const;

export const NAV_ITEMS: NavItem[] = [
  { id: "vision", label: "Vision" },
  { id: "mission", label: "Mission" },
  { id: "aspiration", label: "Aspiration" },
  { id: "region", label: "Regions" },
  { id: "about", label: "About" },
  { id: "network", label: "Network" },
  { id: "retreat", label: "Retreat" },
  { id: "activities", label: "Activities" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
];

export const HERO_CONTENT = {
  mainHeadline: "Building Leaders. Connecting Communities. Creating the Future.",
  supportingHeadline: "One Vision. Two States. One Leadership Family.",
  description:
    "APTLC is committed to building an organized, empowered, and accountable leadership network across every district, mandal, and village of Andhra Pradesh and Telangana.",
  closingStatement: "Together We Lead. Together We Grow.",
} as const;

export const HERO_GLASS_PANELS = [
  {
    id: "venue",
    eyebrow: "Retreat Venue",
    value: "RB Resorts, Chirala",
    meta: "Andhra Pradesh, India",
  },
  {
    id: "dates",
    eyebrow: "Event Dates",
    value: "7–9 Dec 2027",
    meta: "3 Days • ~30 Active Leaders",
  },
  {
    id: "states",
    eyebrow: "Organisational Scope",
    value: "AP & Telangana",
    meta: "State → District → Mandal → Village",
  },
  {
    id: "registration",
    eyebrow: "Retreat Registration",
    value: "Registration Closed",
    meta: "aptlc.connect@gmail.com",
  },
] as const;

export const TRUST_STRIP_ITEMS = [
  { label: "Event", value: "MST Leadership Connect – Get Together" },
  { label: "Venue", value: "RB Resorts, Chirala, AP" },
  { label: "Event Dates", value: "7–9 December 2027 (3 Days)" },
  { label: "Expected Participation", value: "Approximately 30 Active Leaders" },
] as const;

export const VISION_CONTENT = {
  eyebrow: "Our Vision",
  heading: "Our Vision",
  primaryStatement:
    "To build a strong, united, transparent, and highly organized leadership network across Andhra Pradesh and Telangana, empowering individuals at every level to become responsible leaders, creating opportunities for growth, and driving the collective success of the MST Blockchain ecosystem.",
  supportingParagraphs: [
    "We envision an organized community where every State, District, Mandal, and Village has capable and committed leadership, where every individual has a voice, every leader has a responsibility, and every contribution creates meaningful impact.",
    "Through unity, teamwork, leadership development, strategic planning, and collective execution, we aim to transform our community into a powerful, self-driven organization that grows together and creates lasting value.",
  ],
} as const;

export const MISSION_CONTENT = {
  eyebrow: "Our Mission",
  heading: "Our Mission",
  intro:
    "To establish a structured leadership ecosystem across Andhra Pradesh and Telangana by:",
  objectives: [
    {
      number: "1",
      title: "Building Leadership at Every Level",
      description:
        "Identifying, developing, and empowering leaders from State to Village level.",
    },
    {
      number: "2",
      title: "Creating Unity & Collaboration",
      description:
        "Bringing leaders together under one common vision and strengthening coordination across both states.",
    },
    {
      number: "3",
      title: "Empowering Individuals",
      description:
        "Providing opportunities for people to develop leadership, communication, organizational, and management skills.",
    },
    {
      number: "4",
      title: "Strengthening Community Engagement",
      description:
        "Ensuring every region is actively connected, represented, and involved.",
    },
    {
      number: "5",
      title: "Encouraging Innovation & Ideas",
      description:
        "Creating an environment where leaders can share ideas, develop strategies, and contribute to organizational growth.",
    },
    {
      number: "6",
      title: "Building Accountability",
      description:
        "Establishing clear roles, responsibilities, reporting systems, and measurable goals.",
    },
    {
      number: "7",
      title: "Driving Sustainable Growth",
      description:
        "Building a strong foundation for the long-term development of the MST Blockchain ecosystem.",
    },
  ] as MissionObjective[],
} as const;

export const ASPIRATION_CONTENT = {
  eyebrow: "Our Long-Term Aspiration",
  heading: "Our Long-Term Aspiration",
  intro: "We aspire to create a model leadership organization where:",
  levels: ["State", "District", "Mandal", "Village"] as const,
  aspirations: [
    "Every district has an active leadership team.",
    "Every mandal has dedicated coordination.",
    "Every village has community representation.",
    "Every leader understands their role and responsibilities.",
    "Every member gets an opportunity to learn, contribute, and grow.",
    "Every initiative is driven by teamwork, transparency, and accountability.",
  ],
  concludingStatement:
    "APTLC is not just a leadership council. It is a platform to identify potential, develop leaders, connect communities, and turn a shared vision into collective action.",
} as const;

export const ABOUT_CONTENT = {
  eyebrow: "About APTLC",
  heading: "About APTLC",
  paragraphs: [
    "The Andhra Pradesh & Telangana Leadership Council (APTLC) is an organized leadership initiative dedicated to building a strong, connected, and empowered leadership network across Andhra Pradesh and Telangana, with a shared commitment to the growth and development of the MST Blockchain ecosystem.",
    "APTLC aims to bring together passionate individuals, committed community members, and capable leaders under one common vision. Through a structured organizational framework spanning State, District, Mandal, and Village levels, the council seeks to establish effective communication, regional coordination, leadership development, and collective participation.",
    "We believe that the strength of any organization lies in its people and the quality of its leadership. Our focus is not simply on assigning positions, but on identifying potential, nurturing leadership qualities, encouraging ownership, and creating opportunities for individuals to take meaningful responsibilities.",
    "APTLC provides a collaborative platform where leaders can exchange ideas, develop strategies, address regional challenges, coordinate initiatives, and work together towards common organizational objectives.",
    "By promoting unity, transparency, accountability, discipline, and teamwork, we aspire to create a self-driven leadership ecosystem in which every region is represented, every leader understands their responsibilities, and every contribution moves the organization forward.",
  ],
  beliefHeading: "Our approach is built on a simple belief:",
  beliefStatement:
    "Strong leadership creates strong communities, and strong communities create a stronger future.",
  commitmentParagraph:
    "APTLC is committed to transforming this belief into action by connecting people, developing leaders, strengthening organizational structures, and building a sustainable foundation for the future of MST Blockchain in Andhra Pradesh and Telangana.",
  closingLines: [
    "One Vision. Two States. One Leadership Family.",
    "Together We Lead. Together We Grow.",
  ],
  levels: ["State", "District", "Mandal", "Village"] as const,
} as const;

export const VISION_PILLARS: VisionPillar[] = [
  {
    number: "01",
    title: "Connect Leaders",
    summary: "Build real human trust across districts and states.",
    detail:
      "Bring active APTL community leaders from Andhra Pradesh and Telangana onto a shared, welcoming platform.",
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
    note: "Example city in North Coastal Andhra — active community leadership hub.",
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

export const RETREAT_EVENT_DETAILS = {
  eventTitle: "MST Leadership Connect – Get Together",
  organisingInitiative: "APTLC",
  venueProperty: "RB Resorts",
  location: "Chirala, Andhra Pradesh, India",
  venueFull: "RB Resorts, Chirala, Andhra Pradesh",
  datesShort: "7–9 December 2027",
  datesFull: "7th to 9th December 2027",
  duration: "3 days",
  expectedParticipation: "Approximately 30 active leaders",
  contribution: "₹5,000 per person",
  registrationStatus: "Registration Closed",
  registrationDeadlineStatus: "Completed",
  registrationMessage:
    "Registration for MST Leadership Connect – Get Together has been completed. For event-related enquiries, please contact aptlc.connect@gmail.com.",
  contactEmail: "aptlc.connect@gmail.com",
} as const;

export const RETREAT_CONFIRMED: RetreatFact[] = [
  { label: "Event", value: "MST Leadership Connect – Get Together" },
  { label: "Organising Initiative", value: "APTLC" },
  { label: "Venue / Property", value: "RB Resorts, Chirala, Andhra Pradesh" },
  { label: "Location", value: "Chirala, Andhra Pradesh, India" },
  { label: "Event Dates", value: "7th to 9th December 2027 (7–9 December 2027)" },
  { label: "Duration", value: "3 days" },
  { label: "Expected Participation", value: "Approximately 30 active leaders" },
  { label: "Cost / Contribution", value: "₹5,000 per person" },
  { label: "Registration Status", value: "Completed — Registration Closed" },
  { label: "Contact Email", value: "aptlc.connect@gmail.com" },
];

export const RETREAT_PENDING: RetreatFact[] = [];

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
      "Establish the structured leadership network across AP & Telangana and convene MST Leadership Connect – Get Together at RB Resorts, Chirala (7–9 December 2027) with approximately 30 active leaders.",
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
      "Evolve thoughtfully through member consensus and any required APTL Management guidance into a resilient leadership network.",
  },
];

export const PRIVACY_SUMMARY = {
  title: "Privacy, Consent & Governance Notice",
  points: [
    "Data Minimisation: Only necessary details will be collected when an expression-of-interest route is enabled by the initiative owner.",
    "Access Control: Submitted information is restricted to named authorised administrators and is never published in a public directory.",
    "No Guarantee: Expressing interest does not guarantee selection, membership, appointment, or event admission.",
    "Governance Boundary: Any future formal structure or official APTL organisational designation requires member consensus and APTL Management approval.",
  ],
} as const;
