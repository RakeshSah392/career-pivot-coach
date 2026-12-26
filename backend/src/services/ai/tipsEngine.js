/**
 * tipsEngine.js
 *
 * Field-Specific Interview Tips engine covering any engineering role:
 * - What interviewers actually look for
 * - Common traps & instant rejections
 * - How to frame past projects / pivots credibly
 * - Typical interview loop breakdown
 */

const DOMAIN_TIPS = {
  ai_agents: {
    domain: "ai_agents",
    title: "AI Agent / LLM Engineer",
    whatInterviewersLookFor: [
      "Deterministic engineering around non-deterministic models: JSON/Zod validation, retries, step budgets, and fallbacks.",
      "Honest evaluation discipline: golden datasets, recall@k, faithfulness, latency, and cost-per-task tracking.",
      "Clear grasp of RAG trade-offs (chunking, hybrid BM25+vector search, reranking, citation grounding).",
      "Security awareness: prompt injection defenses, least-privilege tool allowlists, and PII redaction.",
    ],
    commonTraps: [
      "Claiming RAG 'eliminates hallucinations' or 'retrains the LLM'.",
      "Demoing a happy-path LangChain script without timeouts, error handling, or eval metrics.",
      "Using an LLM for tasks a simple deterministic regex, SQL query, or rule handles faster and cheaper.",
      "Ignoring token cost, p95 latency, and context-window truncation.",
    ],
    howToFrameProjects: [
      "Start with the failure mode you solved (e.g., 'Answers drifted without citations'), not the framework logo.",
      "Share before-vs-after eval numbers (e.g., 'Added hybrid search + reranking; recall@5 rose from [X%] to [Y%]').",
      "Show one guardrail you built (max-step cap, schema retry, or refusal rule when retrieval confidence is low).",
    ],
    roundBreakdown: [
      { round: "Technical Coding", focus: "APIs, async Python/TS, retries, streaming, JSON schema parsing." },
      { round: "AI System Design", focus: "RAG ingestion, vector index sizing, tool-calling state machine, eval pipeline." },
      { round: "Debugging / Evals", focus: "Diagnose bad retrieval, hallucinated tool args, or latency spikes." },
      { round: "Behavioral / Product", focus: "Balancing accuracy vs. latency vs. cost with non-technical stakeholders." },
    ],
  },

  qa_sdet: {
    domain: "qa_sdet",
    title: "QA Automation Engineer / SDET",
    whatInterviewersLookFor: [
      "Balanced Test Pyramid mindset: fast unit & API tests carrying the load, lean E2E tests for critical revenue paths.",
      "Flakiness elimination: role-based locators, auto-waiting assertions, isolated test data, and trace artifacts.",
      "Shift-left habits: working with devs on testability, PR smoke gates in CI, and risk-based prioritization.",
      "Ability to read code, debug network/DB failures, and automate API + performance checks (Postman/k6/REST Assured).",
    ],
    commonTraps: [
      "Recommending Thread.sleep / fixed timeouts instead of explicit web-first waits.",
      "Trying to automate 100% of test cases at the brittle UI E2E layer.",
      "Treating QA as 'bug finding at the end of a sprint' instead of quality prevention in design/CI.",
      "Skipping negative, auth/RBAC (401/403), idempotency, and boundary cases.",
    ],
    howToFrameProjects: [
      "Manual→Automation pivot: frame your manual domain knowledge as a superpower for spotting high-risk edge cases.",
      "Quantify speed/reliability gains (e.g., 'Cut regression from [X days] to [Y min] in GitHub Actions with [Z%] flake rate').",
      "Show an architecture choice: Page Object Model, reusable storageState auth, or API test seeding.",
    ],
    roundBreakdown: [
      { round: "Automation Coding", focus: "Writing clean Playwright/Selenium specs, Page Objects, or API contract tests." },
      { round: "QA Strategy", focus: "Test matrix for an ambiguous feature (auth, checkout, notifications)." },
      { round: "Debugging & CI", focus: "Triaging flaky CI runs, reading traces, network HARs, and logs." },
      { round: "Behavioral", focus: "Pushing back on risky releases with objective defect/risk data." },
    ],
  },

  frontend: {
    domain: "frontend",
    title: "Frontend / UI Engineer",
    whatInterviewersLookFor: [
      "Strong state ownership: local vs. lifted vs. server cache (React Query/TanStack) vs. global state.",
      "Performance literacy: profiling re-renders, bundle splitting, debouncing, and Core Web Vitals (LCP/INP/CLS).",
      "Accessibility (a11y) fundamentals: semantic HTML, keyboard focus traps, ARIA, and contrast.",
      "Resilient UX: loading skeletons, empty states, optimistic updates, error boundaries, and race-condition cleanup.",
    ],
    commonTraps: [
      "Sprinkling `useMemo` / `useCallback` everywhere without profiling first.",
      "Forgetting cleanup / `AbortController` in effects, causing stale-response bugs.",
      "Using `div onClick` instead of native `<button>`/`<a>`, breaking keyboard & screen-reader users.",
      "Assuming happy-path API responses with no error/empty/slow-network handling.",
    ],
    howToFrameProjects: [
      "Walk through a real UX/perf issue you fixed (e.g., 'Virtualized 10k-row table; INP dropped from [Xms] to [Yms]').",
      "Explain why you picked a state architecture and one trade-off it introduced.",
      "Highlight cross-browser, mobile responsiveness, and accessibility checks you actually ran.",
    ],
    roundBreakdown: [
      { round: "UI Coding", focus: "Building an accessible interactive widget (search, modal, debounced list) cleanly." },
      { round: "JS/TS Fundamentals", focus: "Event loop, closures, promises, immutability, strict typing." },
      { round: "Frontend Architecture", focus: "Caching, design systems, SSR/CSR/ISR, and performance budgets." },
      { round: "Behavioral", focus: "Partnering with designers/PMs to negotiate scope vs. craft." },
    ],
  },

  cloud_devops: {
    domain: "cloud_devops",
    title: "Cloud / DevOps / SRE Engineer",
    whatInterviewersLookFor: [
      "Reliability engineering: SLIs/SLOs, error budgets, zero-downtime rollouts, and automated rollbacks.",
      "Security by default: least-privilege IAM, private subnets, non-root minimal containers, secrets management.",
      "Infrastructure as Code discipline: repeatable Terraform modules, remote state locking, drift detection.",
      "Observability depth: RED/USE metrics, structured logging, distributed tracing, and actionable alerts.",
    ],
    commonTraps: [
      "Confusing readiness vs. liveness probes or running containers as root with `:latest` tags.",
      "Pasting hardcoded secrets into YAML, Terraform vars, or Dockerfiles.",
      "Alerting on noisy raw CPU spikes instead of user-facing error rate / latency SLO burn.",
      "Skipping disaster recovery / rollback rehearsal ('backups exist' ≠ 'restore tested').",
    ],
    howToFrameProjects: [
      "Lead with reliability or speed impact (e.g., 'Deployment time cut from [X min] to [Y min] with auto-rollback').",
      "Mention blast-radius control: multi-AZ, canary traffic split, or IAM boundary enforcement.",
      "Share a real incident triage story focused on immediate mitigation + blameless post-mortem.",
    ],
    roundBreakdown: [
      { round: "Linux / Networking / Scripting", focus: "DNS, TLS, TCP, processes, bash/Python automation." },
      { round: "Cloud & K8s Deep Dive", focus: "VPC, IAM, multi-stage Docker, rolling updates, HPA, Ingress." },
      { round: "Incident Debugging", focus: "Live outage triage from metrics, logs, and recent deploy diffs." },
      { round: "Behavioral", focus: "Blameless incident culture and prioritizing toil reduction." },
    ],
  },

  backend: {
    domain: "backend",
    title: "Backend / API Engineer",
    whatInterviewersLookFor: [
      "Data modeling & query efficiency: indexing, pagination, transactions, N+1 avoidance, and migrations.",
      "API robustness: idempotency, schema validation, auth/RBAC ownership checks, rate limiting, and error contracts.",
      "Distributed thinking: timeouts, retries with jitter, circuit breakers, and async queues.",
      "Clean layering and observability (structured logs, latency histograms, traceable request IDs).",
    ],
    commonTraps: [
      "Calling external APIs without timeouts, retries, or backoff/jitter.",
      "Claiming TypeScript or client validation protects backend routes at runtime.",
      "Missing authorization checks on `/:id` endpoints (IDOR vulnerabilities).",
      "Over-engineering microservices before a clean modular monolith stops scaling.",
    ],
    howToFrameProjects: [
      "Frame scale and constraints explicitly (RPS, data volume, consistency needs, p95 target).",
      "Show a trade-off decision (e.g., 'Chose Postgres + Redis cache-aside over adding Kafka prematurely').",
      "Mention how you tested failure paths and secured data boundaries.",
    ],
    roundBreakdown: [
      { round: "Coding / API Design", focus: "REST contracts, data structures, concurrency, validation, tests." },
      { round: "Database & Caching", focus: "Indexes, isolation levels, TTL invalidation, cache stampedes." },
      { round: "System Design", focus: "Throughput, partitioning, queues, idempotency, failure recovery." },
      { round: "Behavioral", focus: "Managing tech debt, incident response, and cross-team specs." },
    ],
  },

  data_engineering: {
    domain: "data_engineering",
    title: "Data Engineer",
    whatInterviewersLookFor: [
      "Idempotent, backfillable pipelines with clear schema evolution and data-quality gates.",
      "Strong SQL & modeling fundamentals: partitioning, window functions, star/snowflake schemas, CDC.",
      "Operational awareness: handling late-arriving data, skew, dead-letter queues, and warehouse cost.",
      "Clear lineage and SLA monitoring (freshness, row-count anomalies, null spikes).",
    ],
    commonTraps: [
      "Writing non-idempotent jobs that duplicate rows on retry.",
      "Ignoring skew/partition pruning, causing massive warehouse scans.",
      "Skipping automated schema/null checks until stakeholders report broken dashboards.",
    ],
    howToFrameProjects: [
      "Highlight volume, freshness SLA, and cost reduction (e.g., 'Partitioned table cut query spend by [X%]').",
      "Describe how you handled bad records, schema changes, or backfills cleanly.",
    ],
    roundBreakdown: [
      { round: "SQL & Python", focus: "Window functions, CTEs, deduping, batch/stream transforms." },
      { round: "Data Modeling", focus: "Fact/dimension tables, SCD Type 2, partitioning/clustering." },
      { round: "Pipeline Design", focus: "ETL/ELT orchestration, idempotency, quality checks, SLAs." },
      { round: "Behavioral", focus: "Partnering with analytics/ML teams on trustworthy metrics." },
    ],
  },

  fullstack: {
    domain: "fullstack",
    title: "Fullstack Software Engineer",
    whatInterviewersLookFor: [
      "End-to-end ownership: translating a user problem across UI, API contract, DB schema, and deployment.",
      "Clear pragmatic trade-offs: shipping clean working increments without over-engineering.",
      "Security & correctness across boundaries: runtime validation, authz, error states, and automated tests.",
      "Crisp communication across product, design, and infrastructure.",
    ],
    commonTraps: [
      "Going deep on only frontend or only backend and ignoring the contract between them.",
      "Trusting client-side validation or skipping error/loading states.",
      "Building complex abstractions instead of delivering a testable vertical slice.",
    ],
    howToFrameProjects: [
      "Structure as: User Problem → End-to-End Architecture → One Hard Trade-off → Measurable Outcome.",
      "Be explicit about which parts you personally designed, shipped, and monitored.",
    ],
    roundBreakdown: [
      { round: "Practical Fullstack", focus: "API + state + validation + edge cases on a real mini-feature." },
      { round: "System Design", focus: "Data flow, caching, auth, and scaling bottlenecks end to end." },
      { round: "Debugging", focus: "Tracing a bug across browser network tab, API logs, and DB." },
      { round: "Behavioral", focus: "Ambiguous scope, shipping speed vs. quality, collaboration." },
    ],
  },
};

export const inferDomainFromRole = (targetRole = "") => {
  const lower = targetRole.toLowerCase();
  if (/\b(sdet|qa|quality assurance|test automation|testing|playwright|selenium)\b/.test(lower)) return "qa_sdet";
  if (/\b(ai agent|agentic|llm|rag|genai|ai engineer|ml engineer|machine learning)\b/.test(lower)) return "ai_agents";
  if (/\b(devops|sre|platform|cloud|infra|kubernetes)\b/.test(lower)) return "cloud_devops";
  if (/\b(frontend|front[- ]end|ui|react|vue|angular|next\.js)\b/.test(lower)) return "frontend";
  if (/\b(data engineer|etl|analytics engineer|spark|airflow)\b/.test(lower)) return "data_engineering";
  if (/\b(backend|back[- ]end|api engineer|node|java|python|go)\b/.test(lower)) return "backend";
  return "fullstack";
};

export const getInterviewTipsForRole = ({ targetRole = "", roleDomain = null }) => {
  const domain = roleDomain && DOMAIN_TIPS[roleDomain] ? roleDomain : inferDomainFromRole(targetRole);
  const tips = DOMAIN_TIPS[domain] || DOMAIN_TIPS.fullstack;
  return {
    ...tips,
    targetRole: targetRole || tips.title,
    availableDomains: Object.values(DOMAIN_TIPS).map((d) => ({
      domain: d.domain,
      title: d.title,
    })),
  };
};
