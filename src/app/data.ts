// All site content lives here. Add a job or project by adding an entry.

export const profile = {
  name: "Caleb Cha",
  roles: [
    "full-stack developer",
    "Next.js + Supabase enjoyer",
    "browser extension tinkerer",
    "manga scraper builder",
    "professional cat servant",
  ],
  intro:
    "Western CS grad. Mostly full-stack, but I'll build whatever's fun: browser extensions, price trackers, games.",
  bio: [
    "I'm Caleb, a Computer Science grad from Western University. I mostly build full-stack web apps, but I'll happily wander off into browser extensions, data pipelines or whatever seems fun that week. I like making things that work (most of the time), spark a little joy, and occasionally impress my cats.",
    "When I'm not coding, you'll find me reading web novels or manga, gaming far too late into the night, playing volleyball, or trying to convince my two cats that I'm the boss. (Spoiler: I'm not.)",
  ],
  links: {
    github: "https://github.com/junoocha",
    linkedin: "https://www.linkedin.com/in/caleb-cha-826681299/",
    resume: "/resume.pdf",
  },
};

export const toolkit = [
  { name: "TypeScript", icon: "/tech-rain/ts.svg" },
  { name: "JavaScript", icon: "/tech-rain/js.svg" },
  { name: "Python", icon: "/tech-rain/python.svg" },
  { name: "React", icon: "/tech-rain/react.svg" },
  { name: "Next.js", icon: "/tech-rain/nextjs.svg" },
  { name: "Node.js", icon: "/tech-rain/node.svg" },
  { name: "FastAPI", icon: "/tech-rain/fastapi.svg" },
  { name: "PostgreSQL", icon: "/tech-rain/postgresql.svg" },
  { name: "Supabase", icon: "/tech-rain/supabase.svg" },
  { name: "Tailwind", icon: "/tech-rain/tailwind.svg" },
  { name: "Git", icon: "/tech-rain/git.svg" },
  { name: "Java", icon: "/tech-rain/java.svg" },
  { name: "C++", icon: "/tech-rain/cpp.svg" },
  { name: "Lua", icon: "/tech-rain/lua.svg" },
  { name: "SQL", icon: "/tech-rain/sql.svg" },
  { name: "HTML", icon: "/tech-rain/html.svg" },
];

export interface Experience {
  company: string;
  role: string;
  location: string;
  period: string;
  logo: string;
  url: string;
  points: string[];
}

export const experiences: Experience[] = [
  {
    company: "Rocscience",
    role: "Quality Control Engineer",
    location: "Toronto, ON (Hybrid)",
    period: "Jan 2026 – Present",
    logo: "/rocscience.png",
    url: "https://www.rocscience.com",
    points: [
      "Developing an in-house QA bot that uses a Rasa NLU model to turn plain-English test steps into automated actions.",
      "Automates the desktop apps with Windows UI Automation and Tesseract OCR; mapped tests for four products so far.",
      "Replacing the team's paid TestComplete setup.",
    ],
  },
  {
    company: "UBILD",
    role: "Full-Stack Intern",
    location: "Toronto, ON",
    period: "Jul 2024 – Dec 2024",
    logo: "/ubild.png",
    url: "https://ubild.com",
    points: [
      "Built a Supabase-backed admin panel from scratch: user data, profile links, job assignment and certification tracking.",
      "Refactored data fetching and rendering, cutting profile load time by 15%.",
      "Built and optimized API endpoints for new user-facing features.",
      "Added Playwright login tests to CI so auth flows stayed solid across merges.",
    ],
  },
  {
    company: "Enki",
    role: "Course Developer",
    location: "Remote",
    period: "Aug 2023 – Jul 2024",
    logo: "/enki.jpg",
    url: "https://enki.com",
    points: [
      "Wrote and published a full Roblox Scripting (Lua) course, reaching 1,000+ learners.",
      "Rewrote outdated beginner Python and Java lessons for clarity and engagement.",
      "Worked with senior developers through Git to ship content updates.",
    ],
  },
];

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  tech: string[];
  /** Static image shown by default. */
  cover: string;
  /** Optional animated preview, only loaded on hover / when expanded. */
  preview?: string;
  gallery: string[];
  points: string[];
  links: { live?: string; code?: string };
}

export const projects: Project[] = [
  {
    slug: "algomon",
    title: "Algomon",
    tagline: "A Pokémon card price tracker with its own eBay overlay.",
    tech: ["Python", "FastAPI", "PostgreSQL", "TypeScript", "React", "Chrome extension"],
    cover: "/projects/algomon-home.png",
    gallery: [
      "/projects/algomon-ebay-listing.png",
      "/projects/algomon-ebay-summary.png",
      "/projects/algomon-ebay-details.png",
      "/projects/algomon-ebay-verdict.png",
      "/projects/algomon-model.png",
      "/projects/algomon-model-signal.png",
      "/projects/algomon-card.png",
    ],
    points: [
      "Tracks daily prices for 21,000+ cards from TCGplayer, Cardmarket and eBay, in Postgres behind a FastAPI backend.",
      "A browser extension badges eBay listings with the market price and a verdict on the deal.",
      "A model weighs signals like momentum, set age and popularity to predict which cards beat the market, tested on past prices.",
      "Price-history site with charts, market indexes and deal alerts.",
    ],
    links: { live: "https://algomon.pages.dev/" },
  },
  {
    slug: "wormscans",
    title: "WormScans",
    tagline: "A manga & manhwa reader with its own scraping pipeline.",
    tech: ["Next.js", "Supabase", "TypeScript", "Python", "Playwright"],
    cover: "/projects/worm3-poster.jpg",
    preview: "/projects/worm3.gif",
    gallery: ["/projects/worm1.png", "/projects/worm2.jpg"],
    points: [
      "Automated a Python scraping pipeline, cutting manual upload time by 70% across hundreds of chapters.",
      "Responsive reader UI with search filters and keyboard navigation.",
      "Admin features secured with Supabase auth and token gating.",
    ],
    links: {
      live: "https://www.wormscans.ca/",
      code: "https://github.com/junoocha/WormScans",
    },
  },
  {
    slug: "fractal-tree",
    title: "Fractal Tree Generator",
    tagline: "Grow symmetrical fractal trees with live controls.",
    tech: ["React", "Next.js", "TypeScript"],
    cover: "/projects/tree3-poster.jpg",
    preview: "/projects/tree3.gif",
    gallery: ["/projects/tree4.jpg", "/projects/tree1.jpg", "/projects/tree2.jpg"],
    points: [
      "Recursive binary-tree renderer with frame-based animation using React hooks.",
      "Live controls for branching, angles, colours and animation speed.",
      "Smooth drag and zoom gestures on both mobile and desktop.",
    ],
    links: {
      live: "https://fractal-tree-gen.vercel.app/",
      code: "https://github.com/junoocha/FractalTreeGen",
    },
  },
  {
    slug: "dnd",
    title: "DnD Stat Setter",
    tagline: "Roll and assign D&D ability scores, with sassy narration.",
    tech: ["React", "Next.js", "Supabase", "TypeScript"],
    cover: "/projects/dnd1-poster.jpg",
    preview: "/projects/dnd1.gif",
    gallery: ["/projects/dnd1.jpg", "/projects/dnd3.gif"],
    points: [
      "Clean UI that simplifies a fiddly stat-setting workflow, with animated dice rolls.",
      "Multiple creation methods, with data persisted via REST APIs and Supabase.",
      "Deployed on Vercel with serverless Next.js API routes.",
    ],
    links: {
      live: "https://the-better-dnd-setter.vercel.app/",
      code: "https://github.com/junoocha/the-better-dnd-setter",
    },
  },
];
