// All site content lives here. Edit this file to update the portfolio.

export const profile = {
  first: "Utkarsh",
  last: "Sahgal",
  role: "Software Engineer",
  tagline: "Full-stack · cloud-native · AI-agent infrastructure",
  location: "Jaipur, India",
  email: "utkarsh.sahgal02@gmail.com",
  phone: "+91 72688 92121",
  phoneHref: "tel:+917268892121",
  github: "https://github.com/UtkarshSahgal",
  linkedin: "https://www.linkedin.com/in/utkarsh-sahgal",
  instagram: "https://www.instagram.com/_.utkarshsahgal._/",
  instagramHandle: "_.utkarshsahgal._",
  resume: "assets/Utkarsh_Sahgal_Resume.pdf",

  // Front-facing photo used only for the 3D dot portrait on the home page.
  photo: "assets/photo.jpg",
  // Rough 3D shape of the head in the photo (fractions of the photo's
  // width/height): head ellipse incl. hair, nose tip, and where the body starts.
  head: { cx: 0.49, cy: 0.42, rx: 0.36, ry: 0.36, noseX: 0.49, noseY: 0.55, neckY: 0.7 },

  summary:
    "I build reliable, production-quality software, from React and Node.js frontends down to containerized microservices, Kubernetes and infrastructure-as-code. Lately: governance layers that let AI agents earn trust through statistics, not vibes.",

  // Click a skill and the avatar "thinks" about what it is.
  // Tiers go smallest → largest so they stack into a pyramid.
  skills: [
    { group: "Databases", items: [
      { name: "PostgreSQL", use: "A powerful open-source relational database with transactions, JSON and rich indexing." },
      { name: "MySQL", use: "A popular open-source relational database, fast and simple for web apps." },
    ] },
    { group: "DevOps", items: [
      { name: "Docker", use: "Packages an app and everything it needs into a container that runs the same anywhere." },
      { name: "Kubernetes", use: "Orchestrates containers: schedules, scales and heals them across a cluster." },
      { name: "CI/CD", use: "Continuous integration and delivery: every commit is tested, built and shipped automatically." },
    ] },
    { group: "Languages", items: [
      { name: "C++", use: "A fast, compiled language with low-level control, loved for systems and competitive coding." },
      { name: "JavaScript", use: "The language of the web: it makes pages interactive and runs servers through Node.js." },
      { name: "Python", use: "A readable, general-purpose language big in AI, data and backend work." },
      { name: "SQL", use: "The query language for relational databases: select, join, filter and aggregate data." },
    ] },
    { group: "Frameworks & tools", items: [
      { name: "React", use: "A JavaScript library for building UIs out of reusable, state-driven components." },
      { name: "Node.js", use: "A JavaScript runtime for servers, built on Chrome's V8 engine with non-blocking I/O." },
      { name: "Next.js", use: "A React framework with routing, server rendering and API routes built in." },
      { name: "FastAPI", use: "A modern Python web framework for fast, type-checked APIs with auto-generated docs." },
      { name: "LangGraph", use: "A library for building stateful, multi-step LLM agents as graphs of nodes." },
      { name: "GitHub Actions", use: "GitHub's built-in automation: workflows that test, build and deploy on every push." },
    ] },
  ],

};

// Each project is a cassette tape. colors = [cover base, cover accent].
export const tapes = [
  {
    id: "earned-autonomy",
    cover: "assets/covers/earned-autonomy.svg",
    title: "Earned Autonomy Engine",
    hit: "Incl. the hit single “Trust Engine”",
    feat: "feat. FastAPI & LangGraph",
    stack: ["Python", "FastAPI", "LangGraph", "PostgreSQL", "Next.js", "Docker"],
    blurb:
      "A governance layer that lets AI invoice agents earn spending authority (₹500 to ₹10,000) through statistical evidence and human approval. Human audit sampling drops from 100% to 5% as agents earn trust.",
    tracks: [
      "Owned the Trust Engine: Wilson-score bounds, 4-part weighted trust score",
      "Two-stage drift detection with automatic autonomy clawback",
      "Explainable reason codes for every autonomy change",
      "Hash-chained audit log + RBAC on FastAPI / Postgres",
      "LangGraph panel of 4 LLM agents that explain, never override",
      "1,550-decision simulation, zero lost decisions · 174 tests",
    ],
    links: [{ label: "GitHub", url: "https://github.com/UtkarshSahgal/EarnedAutonomyEngine" }],
    // [deep base, neon glow, duotone tint]
    colors: ["#2a0748", "#ff3dbd", "#b026ff"],
  },
  {
    id: "devops-pipeline",
    cover: "assets/covers/cloud-pipeline.svg",
    title: "Cloud-Native Pipeline",
    hit: "Incl. “Ship It (to EKS)”",
    label: "DevOps",
    feat: "feat. Kubernetes & Terraform",
    stack: ["Docker", "Kubernetes", "AWS EKS", "Terraform", "Node.js", "GitHub Actions"],
    blurb:
      "A microservices app (React/Vite + two Node/Express services) shipped end to end: multi-stage Docker images, Terraform-provisioned AWS, and CI/CD that deploys to EKS.",
    tracks: [
      "Multi-stage Docker builds for minimal images",
      "Terraform modules for dev, test and prod",
      "Matrix CI builds; failed tests block deploys",
      "Docker Compose with health-checked dependencies",
      "EKS with Ingress path-based routing",
      "ConfigMaps, Secrets & encrypted GitHub secrets",
    ],
    links: [{ label: "GitHub", url: "https://github.com/UtkarshSahgal/DevOpsUpdated" }],
    colors: ["#120a4a", "#8c6bff", "#4d2cff"],
  },
  {
    id: "student-directory",
    cover: "assets/covers/student-directory.svg",
    title: "Student Directory",
    hit: "Incl. “Semantic Search”",
    feat: "feat. Next.js & Gemini",
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Auth.js", "Gemini"],
    blurb:
      "Students upload a resume or project notes and AI turns it into an editable profile card in a public, searchable directory, with semantic search that understands meaning, not just keywords.",
    tracks: [
      "Gemini structured output validated with Zod",
      "Consent-first: public only when opted in and published",
      "Semantic search with Gemini embeddings + keyword merge",
      "Skill, subject, grade and project filters",
      "Server-side PDF text extraction, no file stored",
    ],
    links: [
      { label: "Live site", url: "https://buildemics-gram-8ggp.vercel.app/" },
      { label: "GitHub", url: "https://github.com/UtkarshSahgal/BuildemicsGram" },
    ],
    colors: ["#4a0838", "#ff7ae0", "#e0249e"],
  },
];
