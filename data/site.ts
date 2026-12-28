/** Everything the page says about you lives here. */

export const me = {
  name: "Rudra Patel",
  handle: "vyeos",
  url: "https://vyeos.vercel.app",
  email: "rudranpatel0980@gmail.com",
  tagline: "Keep those damn hands on your keyboard",
  description:
    "Rudra Patel builds web platforms for clients and native desktop apps in Rust. Computer science student at Adani University, Ahmedabad.",
  resume: "/resume.pdf",
  photo: "/rudra.webp",
};

export const links = [
  { name: "GitHub", icon: "github", url: "https://github.com/vyeos" },
  { name: "LinkedIn", icon: "linkedin", url: "https://www.linkedin.com/in/rudrapatel5435/" },
  { name: "X", icon: "x", url: "https://x.com/vye_os" },
  { name: "YouTube", icon: "youtube", url: "https://www.youtube.com/@vyeos" },
] as const;

export interface Link {
  label: string;
  url: string;
}

export interface Project {
  id: string;
  name: string;
  what: string;
  points?: string[];
  stack: string[];
  shot?: string;
  links: Link[];
}

export const clientWork: Project[] = [
  {
    id: "tms",
    name: "Transport TMS",
    what: "Software that Indian transport companies run on: consignment notes, dispatch, billing and driver payroll. I was lead contributor on a team of two.",
    points: [
      "Each company's data is kept apart with PostgreSQL row-level security and role-based access.",
      "Screens stay in sync live over Socket.IO.",
      "Web and mobile apps ship from one typed monorepo, with automated tests and CI/CD.",
    ],
    stack: ["NestJS", "React", "React Native", "PostgreSQL"],
    shot: "tms",
    links: [{ label: "Visit site", url: "https://tms.lucyentlabs.com" }],
  },
  {
    id: "vnp",
    name: "Vision and Path",
    what: "The website of a career services company in the U.S., built with one other developer. It takes bookings through Calendly and answers visitors with an AI assistant.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Groq SDK"],
    shot: "vnp",
    links: [{ label: "Visit site", url: "https://visionandpath.com" }],
  },
];

export const hull: Project = {
  id: "hull",
  name: "Hull",
  what: "A new shell for Windows 11. It replaces the taskbar and Start with a dock, a top bar, search, a control centre, notifications and Task View.",
  points: [
    "One native program, with no web view inside.",
    "A watchdog brings the Windows taskbar back if Hull ever crashes.",
    "Clipboard history is encrypted with DPAPI.",
  ],
  stack: ["Rust", "Win32", "Direct2D"],
  shot: "hull",
  links: [
    { label: "Download", url: "https://github.com/vyeos/hull/releases/latest" },
    { label: "Source", url: "https://github.com/vyeos/hull" },
  ],
};

export const desktopApps = [
  { id: "leaf", name: "Leaf", what: "A PDF reader with tabs, search and two-page spreads.", url: "https://github.com/vyeos/leaf" },
  { id: "still", name: "Still", what: "An image viewer that never touches a file until you save.", url: "https://github.com/vyeos/still" },
  { id: "reel", name: "Reel", what: "A video player that can also cut clips and save frames.", url: "https://github.com/vyeos/reel" },
];

export const smaller: Project[] = [
  {
    id: "zendra",
    name: "Zendra PDF",
    what: "Turns a prompt into a styled PDF, and can draw on your own files. I co-built it.",
    stack: ["Next.js", "FastAPI", "LangChain", "Pinecone", "PostgreSQL"],
    links: [
      { label: "Visit site", url: "https://zendrapdf.vercel.app" },
      { label: "Source", url: "https://github.com/vyeos/zendrapdf" },
    ],
  },
  {
    id: "nids",
    name: "Network intrusion detection",
    what: "Four models compared on UNSW-NB15 network traffic. The best reached 0.89 F1 and 0.987 ROC-AUC on 82,000 held-out rows.",
    stack: ["Python", "scikit-learn", "Streamlit"],
    links: [{ label: "Source", url: "https://github.com/vyeos/machine-learning-project" }],
  },
  {
    id: "vine",
    name: "Vine CMS",
    what: "A headless CMS for many teams, with rich-text editing and a public content API. I'm a contributor.",
    stack: ["Next.js", "TypeScript", "Convex"],
    links: [{ label: "Source", url: "https://github.com/vyeos/vine" }],
  },
  {
    id: "aspdc",
    name: "ASPDC",
    what: "The website of my university's programming club. I'm a contributor.",
    stack: ["Next.js", "TypeScript", "Drizzle"],
    links: [{ label: "Visit site", url: "https://aspdc.vercel.app" }],
  },
];

export const alsoMade: Link[] = [
  { label: "Hush, a voice recorder", url: "https://github.com/vyeos/hush" },
  { label: "Volt, a control panel for ASUS laptops", url: "https://github.com/vyeos/volt" },
  { label: "Vshl, a shell in C", url: "https://github.com/vyeos/vshl" },
];

/** Each skill, and where on this page it was used. `at` is the id of a project above. */
const P = {
  tms: { label: "Transport TMS", at: "tms" },
  vnp: { label: "Vision and Path", at: "vnp" },
  hull: { label: "Hull", at: "hull" },
  apps: { label: "Leaf, Still and Reel", at: "apps" },
  zendra: { label: "Zendra PDF", at: "zendra" },
  vine: { label: "Vine CMS", at: "vine" },
  aspdc: { label: "ASPDC", at: "aspdc" },
  nids: { label: "Network intrusion detection", at: "nids" },
  vshl: { label: "Vshl, a shell", url: "https://github.com/vyeos/vshl" },
  snake: { label: "Snake, my first game", url: "https://github.com/vyeos/love-snake" },
  termtype: { label: "TermType, a typing trainer", url: "https://github.com/vyeos/TermType" },
  dots: { label: "my Neovim setup", url: "https://github.com/vyeos/dotmac" },
  livery: { label: "Livery, a desktop theming tool", url: "https://github.com/vyeos/livery" },
} satisfies Record<string, { label: string; at?: string; url?: string }>;

export type Use = { label: string; at?: string; url?: string };

export const skills: { group: string; items: { name: string; used: Use[] }[] }[] = [
  {
    group: "Languages",
    items: [
      { name: "TypeScript", used: [P.tms, P.vnp, P.vine, P.aspdc, P.zendra] },
      { name: "JavaScript", used: [] },
      { name: "Rust", used: [P.hull, P.apps] },
      { name: "Python", used: [P.nids, P.zendra, P.livery] },
      { name: "C", used: [P.vshl] },
      { name: "Go", used: [P.termtype] },
      { name: "Lua", used: [P.snake, P.dots] },
      { name: "SQL", used: [P.tms, P.zendra] },
    ],
  },
  {
    group: "Web and mobile",
    items: [
      { name: "Next.js", used: [P.vnp, P.zendra, P.vine, P.aspdc] },
      { name: "React", used: [P.tms, P.vnp, P.zendra, P.vine, P.aspdc] },
      { name: "React Native (Expo)", used: [P.tms] },
      { name: "NestJS", used: [P.tms] },
      { name: "FastAPI", used: [P.zendra] },
      { name: "Tailwind CSS", used: [P.vnp] },
    ],
  },
  {
    group: "Data and AI",
    items: [
      { name: "PostgreSQL", used: [P.tms, P.zendra] },
      { name: "Drizzle", used: [P.aspdc] },
      { name: "Prisma", used: [] },
      { name: "Convex", used: [P.vine] },
      { name: "scikit-learn", used: [P.nids] },
      { name: "LangChain", used: [P.zendra] },
      { name: "Pinecone", used: [P.zendra] },
    ],
  },
  {
    group: "Tools",
    items: [
      { name: "GitHub Actions", used: [P.apps] },
      { name: "Linux", used: [P.livery] },
      { name: "Neovim", used: [P.dots] },
      { name: "Git", used: [] },
      { name: "Docker", used: [] },
    ],
  },
];

export const education = [
  { place: "Adani University", what: "B.Tech. in Computer Science and Engineering (AI & ML), CGPA 8.4/10", when: "2024 to 2028" },
  { place: "Puna International School", what: "Grade 12 (CBSE), 90%", when: "2024" },
  { place: "ASIA English School", what: "Grade 10 (CBSE), 94%", when: "2022" },
];

export const videos = [
  { title: "The File Explorer Microsoft Should Have Made", id: "ih3Ub09WSfI" },
  { title: "Replace Windows with this ...", id: "z-hNwKuFlVo" },
  { title: "Hyprland's Quickshell is Nuts", id: "ClciWWCFHls" },
];

/** What the rooftops shout when you cut a kite. The first one opens every game. */
export const shouts = [
  { say: "Kai po che!", means: "I've cut it!" },
  { say: "Lapet!", means: "wind it in!" },
  { say: "E gayo!", means: "there it goes!" },
  { say: "Aavjo!", means: "goodbye, come again!" },
  { say: "Jordar!", means: "superb!" },
  { say: "Moj padi gai!", means: "that was fun!" },
  { say: "Dheel de!", means: "give it some slack!" },
  { say: "Khench!", means: "pull!" },
  { say: "Su vaat chhe!", means: "now we're talking!" },
  { say: "404: kite not found", means: "you've met a developer" },
  { say: "git cut --force", means: "no undo for that one" },
  { say: "String is null", means: "a kite with no string, and a bad joke" },
];
