/**
 * mentorPlaybook.js
 *
 * Senior Principal Engineer (30+ yrs production experience) mentoring content
 * layered onto deterministic roadmap generation.
 *
 * Rules:
 * - Zero fabricated YouTube watch IDs — always uses targeted YouTube tutorial
 *   search URLs so links never hit "Video unavailable".
 * - Every milestone gets: mentorNote, productionTraps, interviewQuestions,
 *   YouTube video link, example mini-project (tied to targetRole), and JD alignment.
 */

const ytUrl = (query) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

const ghSearchUrl = (query) =>
  `https://github.com/search?q=${encodeURIComponent(query)}&type=repositories&s=stars&o=desc`;

const SKILL_MENTOR_NOTES = {
  Docker: {
    mentorNote:
      "Treat Docker like shipping your exact workbench inside a sealed crate. Learn why layers cache, why containers run as non-root, and how healthchecks save you from silent 3 AM outages.",
    traps: [
      "Copying node_modules or secrets into the image instead of using .dockerignore and multi-stage builds.",
      "Running containers as root in production or pinning `:latest` tags that break unpredictably.",
    ],
    questions: [
      "How does multi-stage building shrink image size and reduce security exposure?",
      "What is the difference between CMD and ENTRYPOINT, and how do Docker layer caches invalidate?",
    ],
    videoQuery: "Docker full course production multi stage builds tutorial",
    projectHint: "Multi-stage Dockerized API + DB stack with healthchecks and <150MB final image",
  },
  Kubernetes: {
    mentorNote:
      "Never jump into Kubernetes to look fancy — learn it to understand how systems survive machine failure. Master Pods, Deployments, Services, Probes, and Resource Limits before touching Helm or Istio.",
    traps: [
      "Deploying without readiness/liveness probes or CPU/memory requests & limits (one spike takes down the whole node).",
      "Debugging YAML by guessing instead of running `kubectl describe` and `kubectl logs --previous`.",
    ],
    questions: [
      "What happens step by step when a Deployment rolls out a new version with zero downtime?",
      "How do readiness probes differ from liveness probes when a database becomes slow?",
    ],
    videoQuery: "Kubernetes full course TechWorld with Nana production tutorial",
    projectHint: "Kind/Minikube deployment with HPA autoscaling, rolling updates, and ConfigMaps/Secrets",
  },
  AWS: {
    mentorNote:
      "Cloud isn't magic — it's someone else's Linux servers plus IAM permissions. If you truly understand VPC networking (public vs private subnets), least-privilege IAM, and CloudWatch alarms, every other AWS service clicks instantly.",
    traps: [
      "Attaching AdministratorAccess or wide `*` IAM permissions out of laziness.",
      "Forgetting billing alarms and leaving idle NAT Gateways or load balancers running.",
    ],
    questions: [
      "How do you isolate a production database from direct internet traffic inside an AWS VPC?",
      "When would you choose ECS/Fargate vs Lambda vs EC2 for a backend workload?",
    ],
    videoQuery: "AWS solutions architect hands on VPC IAM ECS full course tutorial",
    projectHint: "VPC + IAM least-privilege architecture diagram and deployed containerized service with CloudWatch logs",
  },
  Kafka: {
    mentorNote:
      "Kafka is a durable distributed commit log, not just a fancy queue. The day you truly understand partitions, consumer groups, offsets, and idempotent consumers is the day distributed systems stop intimidating you.",
    traps: [
      "Assuming global ordering across multiple partitions instead of ordering per partition key.",
      "Letting a single malformed 'poison pill' event crash a consumer group forever without a Dead Letter Queue.",
    ],
    questions: [
      "How does Kafka guarantee message ordering and how does consumer rebalancing work?",
      "How do you make a Kafka consumer idempotent under at-least-once delivery?",
    ],
    videoQuery: "Apache Kafka architecture tutorial producer consumer groups production",
    projectHint: "Order → Payment event pipeline with KRaft Docker Compose, partition keys, and DLQ retry handler",
  },
  "CI/CD": {
    mentorNote:
      "If a human has to remember 12 commands to deploy, production WILL break on a Friday. Build pipelines that are boring, fast, repeatable, and block bad merges automatically.",
    traps: [
      "Hardcoding secrets in workflow files instead of encrypted repository/environment secrets.",
      "Skipping dependency/test caching so developers wait 20 minutes and start bypassing CI.",
    ],
    questions: [
      "How do you structure CI/CD so pull requests run fast checks while main triggers safe deployments?",
      "What rollback strategy do you use when a production deployment fails a smoke test?",
    ],
    videoQuery: "GitHub Actions CI CD full course Docker automated testing deployment",
    projectHint: "GitHub Actions pipeline running lint, tests, Docker build, and security scan on every PR",
  },
  TypeScript: {
    mentorNote:
      "Good TypeScript prevents whole categories of 2 AM bugs before code ever runs. Stop slapping `any` everywhere — use `unknown`, discriminated unions, and runtime validation (Zod) at API boundaries.",
    traps: [
      "Thinking TypeScript validates runtime HTTP payloads (types disappear after compilation!).",
      "Over-engineering clever nested generics that nobody on the team can read six months later.",
    ],
    questions: [
      "Why do you still need Zod or runtime validation if your backend is written in TypeScript?",
      "When should you use `unknown` instead of `any`, and how do discriminated unions simplify state handling?",
    ],
    videoQuery: "TypeScript full course production best practices Matt Pocock tutorial",
    projectHint: "Strict TypeScript REST API with Zod schema-inferred DTOs and zero `any` types",
  },
  Redis: {
    mentorNote:
      "Caching makes slow things fast and careless caching makes right things wrong. Learn TTLs, cache invalidation strategies, atomic operations, and what happens the second Redis restarts cold (thundering herd!).",
    traps: [
      "Caching without a TTL or invalidation plan, serving stale data for days.",
      "Running `KEYS *` on a large production Redis instance (it blocks the single-threaded event loop!).",
    ],
    questions: [
      "How do cache-aside and write-through caching differ, and how do you prevent cache stampedes?",
      "How would you implement a sliding-window rate limiter atomically in Redis?",
    ],
    videoQuery: "Redis crash course caching rate limiting Node.js production tutorial",
    projectHint: "Express API with Redis cache-aside layer, TTL invalidation, and sliding-window HTTP 429 rate limiter",
  },
  React: {
    mentorNote:
      "Great React engineers think in data flow and state ownership, not clever hooks. Keep state as local and minimal as possible, derive values instead of syncing them in `useEffect`, and measure before memoizing.",
    traps: [
      "Putting derived state inside `useEffect`, causing extra renders and subtle infinite loops.",
      "Using array index as `key` on dynamic lists that reorder or filter.",
    ],
    questions: [
      "When is `useEffect` the wrong tool, and how do you avoid unnecessary re-renders cleanly?",
      "How do you handle race conditions when fetching data inside rapidly changing UI filters?",
    ],
    videoQuery: "React 19 patterns hooks performance production best practices tutorial",
    projectHint: "Accessible React dashboard with AbortController fetches, optimistic updates, and clean state ownership",
  },
  "Next.js": {
    mentorNote:
      "Know exactly where every line of code executes — Server Component, Client Component, Edge, or API route. Security bugs happen when developers blur that boundary.",
    traps: [
      "Adding `'use client'` at the top of the whole layout and losing Server Component performance benefits.",
      "Leaking secret env vars or heavy server libraries into client bundles.",
    ],
    questions: [
      "How do Server Components differ from SSR, and when do you need `'use client'`?",
      "How do caching and revalidation strategies affect dynamic vs static pages?",
    ],
    videoQuery: "Next.js App Router full course Server Components production tutorial",
    projectHint: "Full-stack Next.js App Router app with server mutations, Suspense streaming, and auth middleware",
  },
  "Node.js": {
    mentorNote:
      "One single event loop serves thousands of users — treat blocking it like a crime. Learn async error handling, graceful shutdown (`SIGTERM`), connection pooling, and streaming for large payloads.",
    traps: [
      "Running CPU-heavy synchronous work (giant JSON loops, crypto sync calls) on the main thread.",
      "Leaving unhandled promise rejections or forgetting graceful shutdown so active requests get killed on deploy.",
    ],
    questions: [
      "How does the Node.js event loop handle microtasks vs macrotasks, and what blocks it?",
      "How do you implement graceful shutdown for an Express/Node server behind a load balancer?",
    ],
    videoQuery: "Node.js internals event loop streams production architecture tutorial",
    projectHint: "Production-hardened Node.js API with structured logging, rate limits, graceful SIGTERM shutdown, and load test",
  },
  MongoDB: {
    mentorNote:
      "Schema design in MongoDB is driven by your access patterns, not textbook normalization. Put indexes where your `WHERE` and `SORT` clauses actually hit — and always verify with `.explain('executionStats')`.",
    traps: [
      "Unbounded arrays inside a single document that silently grow toward the 16MB limit.",
      "Shipping queries without compound indexes, triggering slow full collection scans under load.",
    ],
    questions: [
      "When should you embed a subdocument vs reference another collection in MongoDB?",
      "How do you design a compound index following the ESR (Equality, Sort, Range) rule?",
    ],
    videoQuery: "MongoDB schema design indexing aggregation pipeline production tutorial",
    projectHint: "Indexed MongoDB analytics & CRUD service benchmarked before/after `.explain()` optimization",
  },
  PostgreSQL: {
    mentorNote:
      "Every great engineer respects relational databases — ACID transactions, foreign keys, and `EXPLAIN ANALYZE` will outlive every trendy framework. Learn window functions, partial indexes, and locking.",
    traps: [
      "N+1 query loops inside application code instead of joins or batched lookups.",
      "Opening long-running transactions that hold locks and stall concurrent traffic.",
    ],
    questions: [
      "What does `EXPLAIN ANALYZE` tell you, and when does Postgres ignore an index?",
      "How do isolation levels prevent or allow phantom reads and lost updates?",
    ],
    videoQuery: "PostgreSQL performance indexing EXPLAIN ANALYZE transactions tutorial",
    projectHint: "Transactional PostgreSQL ledger API with migrations, foreign keys, and EXPLAIN-verified indexes",
  },
  SQL: {
    mentorNote:
      "Master joins, GROUP BY, CTEs, and window functions so deeply you can solve analytics problems in your sleep. Clean SQL turns a 200-line JavaScript loop into a 10-line instant query.",
    traps: [
      "Confusing `WHERE` (before grouping) with `HAVING` (after grouping).",
      "Using `SELECT *` in production code instead of projecting explicit columns.",
    ],
    questions: [
      "What is the difference between `RANK()`, `DENSE_RANK()`, and `ROW_NUMBER()`?",
      "How does a correlated subquery compare with a CTE or JOIN for performance?",
    ],
    videoQuery: "SQL window functions CTEs query optimization interview tutorial",
    projectHint: "Analytics query pack solving cohort retention, top-N per group, and running totals on sample dataset",
  },
  Python: {
    mentorNote:
      "Write Python that reads like calm English — type hints, virtual environments, list/dict comprehensions when clear, and pytest fixtures. Never mutate a list while iterating over it.",
    traps: [
      "Using mutable default arguments like `def fn(items=[]):` causing hidden cross-call state bugs.",
      "Blocking async FastAPI routes with synchronous `requests.get()` calls.",
    ],
    questions: [
      "How does Python's GIL affect CPU-bound vs I/O-bound concurrency?",
      "When should you use generators instead of building full lists in memory?",
    ],
    videoQuery: "Python production best practices typing pytest async tutorial",
    projectHint: "Typed Python FastAPI service with pytest suite, Ruff linting, and async I/O endpoints",
  },
  "System Design": {
    mentorNote:
      "Great system design isn't memorizing Netflix diagrams — it's calmly naming the bottlenecks, picking boring reliable defaults, and defending trade-offs with back-of-the-envelope numbers.",
    traps: [
      "Jumping straight into microservices and Kafka for a problem a single PostgreSQL DB handles easily.",
      "Ignoring failure modes, retry storms, observability, and read/write ratios.",
    ],
    questions: [
      "How would you design a rate limiter or URL shortener handling 10x traffic spikes?",
      "Where would you place caching, queues, and read replicas — and what breaks if each goes down?",
    ],
    videoQuery: "System design primer distributed systems trade offs interview course",
    projectHint: "2-page Architecture Decision Record (ADR) + sequence diagram + k6 load benchmark of your own API",
  },
  "Testing & QA": {
    mentorNote:
      "Tests aren't bureaucracy — they're the seatbelt that lets you ship fast without sweating. Focus on high-value unit logic + realistic integration tests rather than brittle mocks of everything.",
    traps: [
      "Testing implementation details instead of observable user/API behavior (every refactor breaks tests).",
      "Ignoring flaky tests — one unreliable test destroys trust in the entire CI suite.",
    ],
    questions: [
      "How do you decide what belongs in a unit test vs integration test vs E2E test?",
      "How do you eliminate flakiness in CI test suites that share a database or network?",
    ],
    videoQuery: "Software testing pyramid Jest integration testing best practices tutorial",
    projectHint: "Automated unit + integration + RBAC contract test suite running cleanly in GitHub Actions",
  },
  Playwright: {
    mentorNote:
      "Real E2E confidence comes from role-based locators, isolated test data, and trace viewer debugging — never `waitForTimeout(3000)` hacks.",
    traps: [
      "Using fragile CSS/XPath selectors tied to layout classes instead of `getByRole` / `getByLabel`.",
      "Sharing mutable state between parallel browser specs.",
    ],
    questions: [
      "Why does Playwright auto-waiting eliminate most Selenium flake, and when do web-first assertions matter?",
      "How do you reuse authenticated sessions across specs safely in parallel?",
    ],
    videoQuery: "Playwright end to end testing full course TypeScript CI traces tutorial",
    projectHint: "Playwright POM suite covering login, CRUD, error states, and trace zip artifacts on CI failure",
  },
  "AI Agents": {
    mentorNote:
      "An AI agent is just a software loop around an untrusted stochastic model. Treat model output like user input: validate schemas strictly, cap tool iterations, log every trace, and build an eval suite before tweaking prompts.",
    traps: [
      "No max-step guard or timeout — one confused prompt spirals into an infinite bill.",
      "Evaluating quality by 'vibes' instead of a repeatable golden test dataset.",
    ],
    questions: [
      "How do you prevent prompt injection when an agent reads external web pages or user uploads?",
      "How do you evaluate tool-calling accuracy and latency systematically?",
    ],
    videoQuery: "AI agents tool calling MCP evaluation production engineering tutorial",
    projectHint: "Zod-validated tool-calling agent with step limits, structured trace logs, and 20-case golden eval suite",
  },
  RAG: {
    mentorNote:
      "80% of RAG failures are retrieval failures, not LLM failures. Fix your chunking boundaries, metadata filters, and hybrid search before blaming the model prompt.",
    traps: [
      "Chopping documents blindly mid-sentence with tiny overlap so crucial context disappears.",
      "Never checking retrieval recall@k separately from final answer generation.",
    ],
    questions: [
      "Why does hybrid search (BM25/keyword + vector similarity) beat pure dense embeddings on technical docs?",
      "How do you measure faithfulness and prevent hallucinated citations in RAG?",
    ],
    videoQuery: "RAG pipeline chunking hybrid search reranking evaluation tutorial",
    projectHint: "End-to-end cited RAG API comparing keyword vs vector vs hybrid retrieval on a 20-question eval set",
  },
  "Horizontal & Vertical Scaling": {
    mentorNote:
      "Always scale vertically first when it buys calm simplicity — then scale horizontally when redundancy, zero-downtime deploys, or single-machine ceilings force your hand. Horizontal scaling only works once your app servers become truly stateless.",
    traps: [
      "Scaling app servers horizontally while keeping sessions or uploaded files on local server disk (breaks on the very next request!).",
      "Adding 10 API servers in front of 1 unindexed database — you just DDoS your own database faster.",
    ],
    questions: [
      "When is vertical scaling smarter than horizontal scaling, and where does each hit a hard limit?",
      "What must you change in a stateful monolith before putting it behind a load balancer?",
    ],
    videoQuery: "horizontal vs vertical scaling load balancing stateless architecture system design",
    projectHint: "Load-tested API comparing 1 instance vs 3 stateless replicas behind Nginx/load balancer with shared Redis state",
  },
  "Vector Databases": {
    mentorNote:
      "A vector database trades exact perfection for sub-50ms approximate nearest-neighbor (ANN) speed. Understand cosine vs dot-product similarity, HNSW graph parameters (`M`, `efSearch`), and metadata pre-filtering before choosing Pinecone over pgvector.",
    traps: [
      "Post-filtering huge vector results by tenant/user ID and accidentally returning 0 matches.",
      "Re-using old embeddings after switching embedding models (different vector spaces = pure garbage recall!).",
    ],
    questions: [
      "How does HNSW approximate search work conceptually, and what is the recall vs memory trade-off?",
      "When is pgvector inside Postgres enough vs running a dedicated cluster like Qdrant or Pinecone?",
    ],
    videoQuery: "vector database HNSW indexing pgvector Qdrant tutorial explained",
    projectHint: "100k-vector semantic search benchmark comparing exact scan vs HNSW recall, latency, and tenant metadata filtering",
  },
  "HNSW & ANN Indexing": {
    mentorNote:
      "HNSW is a skip-list turned into a multi-layer proximity graph. Knowing how `M`, `efConstruction`, and `efSearch` shift latency vs recall puts you ahead of 90% of GenAI applicants.",
    traps: [
      "Cranking `efSearch` too high in production and blowing your p99 latency SLA.",
      "Ignoring quantization (PQ / Scalar) when RAM costs explode past 1M vectors.",
    ],
    questions: [
      "Explain why HNSW builds layered graphs and how `efSearch` affects query accuracy and speed.",
      "How do IVF and HNSW differ when indexing millions of high-dimensional embeddings?",
    ],
    videoQuery: "HNSW approximate nearest neighbor vector search deep dive explained",
    projectHint: "Interactive notebook/script plotting HNSW recall@10 vs p95 latency across 4 `efSearch` values",
  },
  "LoRA / QLoRA Fine-Tuning": {
    mentorNote:
      "Never fine-tune first when prompting or RAG solves 80% of the job faster and cheaper. Reach for LoRA/QLoRA when you need consistent domain style, structured format, or lower latency on a smaller model — and curate clean data obsessively.",
    traps: [
      "Fine-tuning on noisy, unverified data expecting it to 'learn facts' (use RAG for fresh facts!).",
      "Skipping baseline evaluation against the untuned base model and never proving real lift.",
    ],
    questions: [
      "How does LoRA freeze base weights and reduce trainable parameters with low-rank adapters?",
      "When should you pick RAG vs LoRA fine-tuning vs better prompt engineering?",
    ],
    videoQuery: "LoRA QLoRA fine tuning LLM tutorial huggingface explained",
    projectHint: "Reproducible QLoRA fine-tuning pipeline comparing base vs tuned model accuracy on a held-out 100-item test set",
  },
  "SOLID Principles": {
    mentorNote:
      "SOLID isn't academic jargon for UML diagrams — it's how you keep changes localized so fixing billing doesn't accidentally break login. Focus first on Single Responsibility and Dependency Inversion; the rest follow naturally.",
    traps: [
      "Creating 12 premature interfaces for a single class that will only ever have one implementation.",
      "Stuffing HTTP parsing, business rules, and SQL queries inside a single giant controller method.",
    ],
    questions: [
      "Give a real bug caused by violating Open/Closed or Liskov Substitution in production code.",
      "How does Dependency Inversion make unit testing external APIs effortless?",
    ],
    videoQuery: "SOLID principles practical code examples software architecture",
    projectHint: "Before/after refactor of a monolithic service into clean SOLID layers with isolated unit tests",
  },
  "Design Patterns (Creational/Structural/Behavioral)": {
    mentorNote:
      "Know ~6 battle-tested patterns deeply (Strategy, Factory, Observer, Adapter, Decorator, Builder) instead of memorizing 23 names for trivia. Patterns should remove `if/else` spaghetti — never add unnecessary indirection.",
    traps: [
      "Forcing Singleton everywhere (turns into hidden global state that ruins parallel tests).",
      "Over-abstracting tiny modules until nobody can trace where code actually executes.",
    ],
    questions: [
      "How would you replace a 10-branch payment/discount `if/else` chain with Strategy + Factory?",
      "Compare Adapter vs Decorator vs Proxy with real backend examples.",
    ],
    videoQuery: "design patterns Strategy Factory Observer Decorator practical tutorial",
    projectHint: "Extensible Notification & Discount engine implementing Strategy, Factory, and Observer with clean tests",
  },
  "LLD Machine Coding (Parking Lot/LRU/Splitwise)": {
    mentorNote:
      "In LLD interviews, interviewers grade clarity, extensibility, and edge cases — not rushing to type 500 lines. Spend the first 8 minutes clarifying requirements, core entities, APIs, and concurrency risks before writing a single class.",
    traps: [
      "Forgetting thread safety/race conditions (e.g., two cars claiming the same parking spot simultaneously).",
      "Hardcoding one rule (e.g. one pricing strategy) making follow-up requirements painful to add.",
    ],
    questions: [
      "How do you design an O(1) thread-safe LRU cache with TTL expiration?",
      "Walk through extending a Parking Lot LLD to support EV charging spots and dynamic surge pricing.",
    ],
    videoQuery: "low level design machine coding parking lot LRU cache Splitwise tutorial",
    projectHint: "Modular Parking Lot + O(1) LRU Cache + Splitwise solver with clean interfaces and unit tests",
  },
  "CAP Theorem & Consistency": {
    mentorNote:
      "Network partitions ALWAYS happen eventually — so real distributed systems pick between Consistency (CP) and Availability (AP) per workflow, not globally. Bank balances choose CP; social likes choose AP.",
    traps: [
      "Saying 'our system supports C, A, and P' — forgetting partitions aren't optional in networks.",
      "Designing cross-service transfers without idempotency keys or compensating rollback (Saga).",
    ],
    questions: [
      "In a payment system vs a news feed, which side of CAP would you pick during a network split and why?",
      "How do strong, causal, and eventual consistency show up in real user experience?",
    ],
    videoQuery: "CAP theorem eventual consistency distributed systems explained simply",
    projectHint: "Architecture memo contrasting CP vs AP workflows plus idempotent retry demo using simulated network delays",
  },
  "Database Sharding & Replication": {
    mentorNote:
      "Replication solves read scale and failover; sharding solves write and storage ceilings — and makes cross-shard joins and transactions brutally expensive. Exhaust indexing, caching, and read replicas BEFORE sharding.",
    traps: [
      "Picking a low-cardinality or monotonic shard key (e.g. timestamp) that creates a molten 'hot shard'.",
      "Forgetting replication lag — user updates profile, refreshes immediately, sees stale data from a replica!",
    ],
    questions: [
      "How do you pick a good shard key, and how do you handle celebrity/hot-key traffic?",
      "How do you prevent 'read-your-own-writes' glitches with primary-replica replication?",
    ],
    videoQuery: "database sharding replication read replicas system design explained",
    projectHint: "Docker Compose Postgres primary + read replica setup demonstrating write routing and replica lag handling",
  },
};

/**
 * Generates mentor metadata for ANY skill (curated entry when known,
 * crisp role-grounded fallback when specialized/unknown).
 */
export const getMentorGuidanceForSkill = (skillName, targetRole = "Software Engineer") => {
  const curated = SKILL_MENTOR_NOTES[skillName];
  if (curated) {
    return {
      mentorNote: curated.mentorNote,
      productionTraps: curated.traps,
      interviewQuestions: curated.questions,
      videoResource: {
        title: `YouTube: ${skillName} — Practical Deep Dive`,
        type: "video",
        url: ytUrl(`${curated.videoQuery}`),
      },
      projectResource: {
        title: `GitHub Examples: ${skillName} Starter & Reference Repos`,
        type: "project",
        url: ghSearchUrl(`${skillName} production example`),
      },
      exampleProject: {
        title: `${skillName} Mini-Project (${targetRole})`,
        description: curated.projectHint,
        referenceUrl: ghSearchUrl(`${skillName} example project`),
      },
    };
  }

  return {
    mentorNote: `Don't just read docs on ${skillName} — build one small, real slice of a ${targetRole} feature with it, break it on purpose, read the error logs, and document the trade-offs. That teaches more than 20 hours of passive video.`,
    productionTraps: [
      `Copying ${skillName} snippets without understanding failure modes, timeouts, or edge-case inputs.`,
      `Skipping automated tests or logging around your ${skillName} integration.`,
    ],
    interviewQuestions: [
      `Where does ${skillName} fit best in a ${targetRole} architecture, and when would you avoid it?`,
      `Walk through a real bug or bottleneck you'd expect when running ${skillName} in production.`,
    ],
    videoResource: {
      title: `YouTube: ${skillName} Full Tutorial & Best Practices`,
      type: "video",
      url: ytUrl(`${skillName} full tutorial production best practices ${targetRole}`),
    },
    projectResource: {
      title: `GitHub Examples: ${skillName} Reference Projects`,
      type: "project",
      url: ghSearchUrl(`${skillName} example`),
    },
    exampleProject: {
      title: `${skillName} Proof-of-Skill Mini-Project`,
      description: `Build a focused, tested prototype applying ${skillName} to a realistic ${targetRole} workflow with a crisp README.`,
      referenceUrl: ghSearchUrl(`${skillName} starter`),
    },
  };
};

/**
 * Matches a week's focus skills to the single most relevant responsibility line
 * pulled straight from the user's pasted Job Description.
 */
export const matchJdResponsibility = (focusSkills = [], responsibilities = []) => {
  if (!Array.isArray(responsibilities) || responsibilities.length === 0) return "";
  for (const resp of responsibilities) {
    const rLow = resp.toLowerCase();
    const hit = focusSkills.find((s) => rLow.includes(s.toLowerCase().split(/[\s/(]/)[0]));
    if (hit) {
      return `Matches JD requirement: "${resp.slice(0, 140)}${resp.length > 140 ? "…" : ""}"`;
    }
  }
  return "";
};

/**
 * Builds the 30+ year Principal Engineer opening briefing & execution playbook
 * personalized strictly to the user's exact target role, company, score, and JD gaps.
 */
export const buildMentorBriefing = ({
  targetRole,
  targetCompany,
  matchScore = 0,
  demonstratedSkills = [],
  missingSkills = [],
  responsibilities = [],
  yearsOfExperience = 0,
}) => {
  const companyPart = targetCompany ? ` at ${targetCompany}` : "";
  const strengthText =
    demonstratedSkills.length > 0
      ? `You already have real proof in ${demonstratedSkills.slice(0, 4).join(", ")} — don't waste weeks re-learning what you already know.`
      : `Start calmly from fundamentals and build undeniable proof one small project at a time.`;

  const gapText =
    missingSkills.length > 0
      ? `Your biggest leverage right now is closing ${missingSkills.slice(0, 4).join(", ")}${missingSkills.length > 4 ? ` (+${missingSkills.length - 4} more)` : ""} in the exact order below so prerequisites click naturally.`
      : `You already cover the listed skills — shift into depth: latency, reliability, edge cases, and crisp system trade-offs.`;

  const seniorityTone =
    yearsOfExperience >= 5
      ? "At your experience level, interviewers don't hire you for syntax — they hire you for judgment, failure-mode thinking, and shipping calm systems under pressure."
      : "Don't chase certificates or tutorial binges. One clean, deployed GitHub project with tests and a sharp README beats ten half-finished courses every single time.";

  const jdLine =
    responsibilities.length > 0
      ? ` Every milestone below maps directly back to the ${responsibilities.length} responsibility point(s) in your target JD.`
      : "";

  const mentorOpeningLetter =
    `If I were sitting across the table coaching you for ${targetRole}${companyPart} (current match: ${matchScore}%), here is the honest plan: ${strengthText} ${gapText} ${seniorityTone}${jdLine}`;

  const executionPlaybook = [
    "Follow the 30/70 rule every week: spend at most 30% of your time on docs/YouTube videos, and 70% writing real code, breaking it, and fixing errors.",
    "Build one verifiable proof artifact per HIGH-priority skill (GitHub repo, passing CI badge, test report, or architecture diagram) and attach the link below.",
    "Before marking a week complete, answer both interview questions out loud in under 2 minutes each — if you stumble, revisit that exact concept.",
    "Keep a short `NOTES.md` documenting why you chose each tool/trade-off. That single file will turn you into the sharpest candidate in the interview room.",
    `Once you finish the HIGH-priority weeks, re-run Skill Gap Analysis and Mock Interviews specifically for ${targetRole}${companyPart} to measure real lift.`,
  ];

  return { mentorOpeningLetter, executionPlaybook };
};
