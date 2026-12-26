/**
 * siteKnowledge.js
 *
 * Structured, chunk-friendly knowledge base for the Career Pivot Coach
 * Site-Aware RAG Assistant. Covers all 13 workspace routes, core workflows,
 * Offline PWA sync, and common troubleshooting FAQs.
 */

export const WORKSPACE_ROUTES = [
  '/dashboard',
  '/profile',
  '/resume',
  '/ats',
  '/ats-checker',
  '/analysis',
  '/roadmap',
  '/dsa',
  '/games',
  '/tips',
  '/interviews',
  '/tracker',
  '/analytics',
  '/settings',
];

export const SITE_KNOWLEDGE_DOCS = [
  {
    id: 'route-dashboard',
    source: '/dashboard',
    metadata: { route: '/dashboard', label: 'Open Dashboard' },
    text: `Dashboard Overview (/dashboard): Your central Career Pivot Coach command hub showing live pipeline readiness across Profile, Resume Upload, Skill Gap Analysis, Learning Roadmap, Mock Interviews, ATS Optimization, and Job Tracker. Cards refresh silently in the background without flickering.`,
  },
  {
    id: 'route-profile',
    source: '/profile',
    metadata: { route: '/profile', label: 'Edit Profile' },
    text: `Candidate Profile (/profile): Set your name, current role, target pivot role, years of experience, weekly study hours, and core skills. Updating your target role or skill inventory improves Skill Gap Analysis, Learning Roadmap, and Mock Interview targeting.`,
  },
  {
    id: 'route-resume',
    source: '/resume',
    metadata: { route: '/resume', label: 'Upload Resume' },
    text: `Resume Intelligence (/resume): Upload a PDF, DOCX, or TXT resume. Files are parsed strictly in memory with zero permanent disk storage of raw resume binaries. Extracted skills and clean text feed directly into Skill Gap Analysis and the 2-step ATS Resume Optimizer.`,
  },
  {
    id: 'route-ats',
    source: '/ats',
    metadata: { route: '/ats', label: 'Open Resume Advisor' },
    text: `Section-Wise Resume Advisor (/ats): Non-destructive 5-step workflow. Upload your PDF/TXT resume, enter your preferred role and paste the JD. Every section of your resume is scanned verbatim (never rewritten or deleted). Each section gets an explicit verdict ("No Change Needed — Keep As Is" or "Update Recommended" or "Missing Section"), exact missing keywords to add, actionable instructions, and optional copyable examples. Download the Markdown Action Guide anytime.`,
  },
  {
    id: 'route-ats-checker',
    source: '/ats-checker',
    metadata: { route: '/ats-checker', label: 'Open ATS Score Checker' },
    text: `ATS Score Checker (/ats-checker): Dedicated deterministic ATS scoring tool for comparing multiple resume versions side-by-side. Supports both JD-Matched scoring (35% Keywords + 25% Semantic + 20% Impact + 20% Format) and Standalone structural checks (30% Sections + 30% Format + 25% Impact + 15% Content Quality) with exact auditable math formulas and zero random numbers.`,
  },
  {
    id: 'route-analysis',
    source: '/analysis',
    metadata: { route: '/analysis', label: 'Run Skill Gap Analysis' },
    text: `Skill Gap Analysis (/analysis): Evaluates your resume and profile against a target job description to calculate a transparent Readiness Score, matched skills, missing high/medium/low-priority skills, and transferable strengths. Works deterministically offline, with optional Cloud AI contextual insights when AI consent is enabled.`,
  },
  {
    id: 'route-roadmap',
    source: '/roadmap',
    metadata: { route: '/roadmap', label: 'View Learning Roadmap' },
    text: `Learning Roadmap & Projects (/roadmap): Generates a structured milestone roadmap aligned to your skill gaps and weekly study hours. Track milestone statuses (pending, in progress, completed) and submit Proof-of-Work links (GitHub repo, live demo URL, write-up) for portfolio projects to strengthen your interview credibility.`,
  },
  {
    id: 'route-dsa',
    source: '/dsa',
    metadata: { route: '/dsa', label: 'Practice DSA & Qs' },
    text: `DSA & Top 250 Interview Questions (/dsa): Covers 250 curated questions across Arrays/Strings, Trees/Graphs, DP/Greedy, Frontend, Backend, SQL/DB, Cloud/DevOps, System Design, QA/SDET, and AI Agents/RAG. Includes Starter Cheat Sheets, progressive hints/approaches/complexity reveals, properly indented multi-line code blocks with Copy Code button, direct LeetCode problem links for DSA, official docs links for non-DSA, YouTube tutorial links, Spaced-Repetition weak-spot queue, and optional AI code review.`,
  },
  {
    id: 'route-games',
    source: '/games',
    metadata: { route: '/games', label: 'Play Mini-Games' },
    text: `Brain-Break Mini-Games (/games): Five bite-sized study breaks with high-score and streak tracking. Includes Pattern Match, Complexity Sprint (45s Big-O quiz), Bug Hunt (production bug spotting), Tech Memory Flip (18 concept pairs), and Code Snake (classic offline arcade game with arrow/WASD and mobile D-pad controls). Quiz games use Fisher-Yates non-repeating shuffling and support Fresh AI Rounds when online.`,
  },
  {
    id: 'route-tips',
    source: '/tips',
    metadata: { route: '/tips', label: 'Interview Tips & Outreach' },
    text: `Interview Tips & Outreach (/tips): Role- and domain-specific interview strategy playbooks plus grounded outreach drafting for cover letters, LinkedIn DMs, and cold recruiter emails tailored to a pasted job description.`,
  },
  {
    id: 'route-interviews',
    source: '/interviews',
    metadata: { route: '/interviews', label: 'Start Mock Interview' },
    text: `Mock Interview Studio (/interviews): Realistic multi-stack mock interviews supporting Technical, System Design, Debugging, QA Strategy, Behavioral (STAR), and Mixed formats. Select multiple tech stacks (React, Next.js, TypeScript, Node.js, Python, Java, Go, MongoDB, PostgreSQL, Redis, Kafka, Docker, Kubernetes, AWS, Playwright/QA, AI Agents/LLMs, System Design) or custom stacks plus Seniority Level (junior, mid, senior, staff). Questions never repeat across recent sessions, answers get anti-buzzword rubric or semantic LLM grading, and each answer triggers 1 adaptive follow-up question.`,
  },
  {
    id: 'route-tracker',
    source: '/tracker',
    metadata: { route: '/tracker', label: 'Open Job Tracker' },
    text: `Job Application Tracker (/tracker): Track every application across Saved, Applied, Interview, Offer, and Rejected stages, including company, role, URL, salary range, location, linked tailored resume, and notes.`,
  },
  {
    id: 'route-analytics',
    source: '/analytics',
    metadata: { route: '/analytics', label: 'View Proof Analytics' },
    text: `Before / After Proof Analytics (/analytics): Quantifies your pivot progress with visual comparisons of Baseline vs Latest Readiness Score, ATS Score lift across tailored resumes, DSA solved counts, Mock Interview trends, and Proof-of-Work project completion.`,
  },
  {
    id: 'route-settings',
    source: '/settings',
    metadata: { route: '/settings', label: 'Open Settings' },
    text: `Settings & Theme (/settings): Switch between Light, Dark, and System appearance themes, review account verification status, and manage privacy preferences and offline cache status.`,
  },
  {
    id: 'offline-pwa-sync',
    source: '/dashboard',
    metadata: { route: '/dashboard', label: 'Go to Dashboard' },
    text: `Offline PWA & IndexedDB Auto-Sync: Career Pivot Coach caches app assets for offline use and saves offline mutations (like DSA progress, game high scores, and tracker updates) into an IndexedDB sync queue. When connectivity returns, queued updates sync automatically to MongoDB.`,
  },
  {
    id: 'faq-ats-metrics',
    source: '/ats',
    metadata: { route: '/ats', label: 'Open ATS Optimizer' },
    text: `FAQ — Why are [X%] metric placeholders not inside exported PDFs or DOCX files? By design, the ATS Optimizer NEVER injects fake numbers or [X%] placeholders into your tailoredText or exported resume files so you never accidentally send an unfinished placeholder to a recruiter. Instead, Suggested Metric Improvements appear strictly in a separate helper panel inside the UI.`,
  },
  {
    id: 'faq-api-offline',
    source: '/dashboard',
    metadata: { route: '/dashboard', label: 'Check Dashboard Status' },
    text: `FAQ — What does "API Offline" or "DB Disconnected" mean? Hover over the status pill in the top header to see the exact cause: "Backend server unreachable" means the Node/Express API on port 5000 is stopped or blocked; "DB Disconnected" means MongoDB Atlas lost connectivity. Click the status pill anytime to immediately retry the health check without reloading.`,
  },
  {
    id: 'faq-email-verify',
    source: '/settings',
    metadata: { route: '/settings', label: 'Check Account Settings' },
    text: `FAQ — Why is access blocked with EMAIL_NOT_VERIFIED (HTTP 403)? All protected workspace endpoints require a verified Firebase email address. Open your verification email link, refresh your sign-in session, and the "Verify Email" badge will clear automatically.`,
  },
  {
    id: 'faq-readiness-score',
    source: '/analysis',
    metadata: { route: '/analysis', label: 'Open Skill Gap Analysis' },
    text: `FAQ — Why is my readiness score low? A low score usually reflects missing high-priority JD skills not yet evidenced in your resume or profile, or missing resume upload. To raise it honestly: (1) complete targeted Roadmap milestones & Proof-of-Work projects, (2) practice matching DSA/technical questions, and (3) use the 2-step ATS Optimizer to clearly highlight genuine skills you already possess.`,
  },
];
