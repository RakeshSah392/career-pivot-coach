/**
 * interviewQuestionBank.js
 *
 * Curated repository of role-specific and gap-targeted interview questions.
 * Designed for deterministic, transparent interview generation with clear rubrics.
 */

export const QUESTION_REPOSITORY = [
  // ── Docker
  {
    targetSkill: "Docker",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "How do multi-stage Docker builds optimize container images for production, and what security practices do you enforce in a production Dockerfile?",
    expectedKeyConcepts: [
      "multi-stage",
      "builder stage",
      "image size",
      "non-root user",
      "attack surface",
      "layer caching",
      "alpine or distroless",
      "vulnerability scanning",
    ],
    sampleAnswerOutline:
      "Explain separating the build environment from the lean runtime image using multiple FROM instructions, dropping unnecessary compilers, enforcing non-root users (USER directive), and pinning base image versions.",
  },

  // ── Kubernetes
  {
    targetSkill: "Kubernetes",
    questionType: "technical",
    difficulty: "advanced",
    questionText:
      "Explain how Kubernetes handles zero-downtime rolling updates, and how liveness vs readiness probes prevent traffic routing to unready pods.",
    expectedKeyConcepts: [
      "rolling update",
      "readiness probe",
      "liveness probe",
      "endpoints",
      "traffic routing",
      "maxSurge",
      "maxUnavailable",
      "graceful shutdown",
    ],
    sampleAnswerOutline:
      "Describe how readiness probes stop traffic from hitting newly started pods until warm, while liveness probes restart deadlocked pods. Detail rolling update strategies with maxSurge and maxUnavailable.",
  },

  // ── AWS
  {
    targetSkill: "AWS",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "How do you design a secure, highly available network topology on AWS for a backend API and private database cluster?",
    expectedKeyConcepts: [
      "vpc",
      "public subnet",
      "private subnet",
      "nat gateway",
      "security group",
      "multi-az",
      "bastion",
      "iam roles",
    ],
    sampleAnswerOutline:
      "Describe placing internet-facing load balancers in public subnets with NAT Gateways, while keeping backend compute and databases strictly in private subnets across multiple Availability Zones with least-privilege security groups.",
  },

  // ── Kafka
  {
    targetSkill: "Kafka",
    questionType: "system_design",
    difficulty: "advanced",
    questionText:
      "How does Apache Kafka guarantee message ordering, and how do consumer groups achieve horizontal scaling without race conditions?",
    expectedKeyConcepts: [
      "partition",
      "partition key",
      "consumer group",
      "offset",
      "ordering guarantee",
      "rebalance",
      "throughput",
      "idempotence",
    ],
    sampleAnswerOutline:
      "Explain that ordering is strictly guaranteed per partition, not across the entire topic. Detail how consumer groups assign partitions 1:1 to consumers, and how partition keys dictate destination partitions.",
  },

  // ── Redis
  {
    targetSkill: "Redis",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "Compare the Cache-Aside pattern with Write-Through caching in Redis. How do you handle cache invalidation and avoid cache stampedes?",
    expectedKeyConcepts: [
      "cache-aside",
      "write-through",
      "cache invalidation",
      "ttl",
      "stampede",
      "mutex",
      "stale data",
      "consistency",
    ],
    sampleAnswerOutline:
      "Detail Cache-Aside (app reads cache, falls back to DB on miss) vs Write-Through (cache updated synchronously on DB write). Address cache stampedes using probabilistic early expiration or distributed locks.",
  },

  // ── CI/CD
  {
    targetSkill: "CI/CD",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "Walk through your ideal automated deployment pipeline from Git pull request to production release. What automated gates must pass?",
    expectedKeyConcepts: [
      "linting",
      "unit tests",
      "integration tests",
      "artifact build",
      "branch protection",
      "canary or blue-green",
      "security scan",
      "automated rollback",
    ],
    sampleAnswerOutline:
      "Explain automated triggers on PR for linting, security SAST scanning, and unit tests, followed by artifact containerization, staging integration tests, and blue-green or canary release with automated healthcheck rollbacks.",
  },

  // ── TypeScript
  {
    targetSkill: "TypeScript",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "How do TypeScript conditional types, generics, and runtime validation tools (like Zod) bridge compile-time safety and untrusted API input?",
    expectedKeyConcepts: [
      "generics",
      "conditional types",
      "runtime validation",
      "schema inference",
      "zod",
      "type contract",
      "type safety",
      "unknown vs any",
    ],
    sampleAnswerOutline:
      "Discuss how TypeScript compiler checks vanish at runtime, making input parsing libraries essential. Explain using `z.infer` to extract compile-time types from runtime validation schemas.",
  },

  // ── Microservices
  {
    targetSkill: "Microservices",
    questionType: "system_design",
    difficulty: "advanced",
    questionText:
      "How do you maintain data consistency across decoupled microservices without relying on distributed two-phase commit transactions?",
    expectedKeyConcepts: [
      "saga pattern",
      "choreography",
      "orchestration",
      "compensating transaction",
      "eventual consistency",
      "idempotency",
      "outbox pattern",
    ],
    sampleAnswerOutline:
      "Discuss the Saga pattern using choreography or orchestration, compensating transactions for rollbacks, the transactional outbox pattern to avoid dual-write bugs, and idempotent consumers.",
  },

  // ── System Design
  {
    targetSkill: "System Design",
    questionType: "system_design",
    difficulty: "advanced",
    questionText:
      "How would you design a rate-limiting system capable of handling 500,000 requests per second across a globally distributed API cluster?",
    expectedKeyConcepts: [
      "sliding window",
      "token bucket",
      "redis cluster",
      "api gateway",
      "latency",
      "http 429",
      "distributed state",
      "atomic increment",
    ],
    sampleAnswerOutline:
      "Compare Token Bucket and Sliding Window log algorithms. Propose distributed counters via Redis cluster with Lua scripts, or edge rate-limiting at Cloudflare/API Gateway to protect backend services.",
  },

  // ── Testing & QA
  {
    targetSkill: "Testing & QA",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "What is the distinction between unit, integration, and contract testing? How do you prevent test suites from becoming slow and brittle?",
    expectedKeyConcepts: [
      "unit test",
      "integration test",
      "contract test",
      "test pyramid",
      "mocking",
      "isolation",
      "flakiness",
      "ci runtime",
    ],
    sampleAnswerOutline:
      "Reference the test pyramid with fast isolated unit tests at the base, followed by integration tests using ephemeral databases, and contract testing for inter-service API agreements without brittle end-to-end setups.",
  },

  // ── AI Agents, RAG & Vector Databases
  {
    targetSkill: "AI Agents",
    questionType: "technical",
    difficulty: "advanced",
    questionText:
      "How do you prevent tool-calling AI agents from entering infinite loops, hallucinating arguments, or leaking sensitive data across tool calls?",
    expectedKeyConcepts: [
      "max steps",
      "schema validation",
      "zod",
      "timeout",
      "allowlist",
      "sandboxing",
      "observability",
      "fallback",
    ],
    sampleAnswerOutline:
      "Enforce hard max-step/token budgets, validate every tool input against strict JSON/Zod schemas, restrict tools via least-privilege allowlists, sanitize untrusted tool outputs against prompt injection, and log structured traces per step.",
  },
  {
    targetSkill: "RAG",
    questionType: "system_design",
    difficulty: "advanced",
    questionText:
      "Design a production RAG pipeline for 50,000 internal PDFs where answers must cite exact sources and avoid hallucinations. How do you evaluate retrieval quality?",
    expectedKeyConcepts: [
      "chunking",
      "hybrid search",
      "reranking",
      "citations",
      "recall@k",
      "golden dataset",
      "metadata filtering",
      "refusal",
    ],
    sampleAnswerOutline:
      "Use structure-aware chunking with overlap, index both dense embeddings and BM25 for hybrid search, apply cross-encoder reranking, enforce source citations with refusal thresholds when context is weak, and track recall@5 and faithfulness on a golden eval set.",
  },
  {
    targetSkill: "Vector Databases",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "Compare HNSW vs. IVFFlat indexes in vector databases like pgvector or Qdrant. How do metadata filters and index staleness affect production systems?",
    expectedKeyConcepts: [
      "hnsw",
      "ivfflat",
      "recall",
      "latency",
      "memory",
      "metadata filter",
      "pre-filtering",
      "sync pipeline",
    ],
    sampleAnswerOutline:
      "HNSW gives faster query latency and higher recall at higher RAM cost; IVFFlat uses less memory with lower recall unless tuned with probes. Discuss pre-filtering vs post-filtering selectivity traps and incremental upsert/delete sync jobs.",
  },

  // ── QA / SDET / Test Automation & QA Strategy
  {
    targetSkill: "Playwright",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "Why do end-to-end Playwright suites become flaky in CI, and how do you architect locators, waits, and auth setup to eliminate flakiness?",
    expectedKeyConcepts: [
      "role-based locator",
      "auto-waiting",
      "trace viewer",
      "storageState",
      "isolation",
      "page object",
      "parallel",
      "network mocking",
    ],
    sampleAnswerOutline:
      "Avoid arbitrary sleeps and brittle CSS/XPath selectors; prefer getByRole/getByLabel with web-first assertions, isolate test data per worker, reuse authenticated storageState, shard runs in CI, and capture traces on failure.",
  },
  {
    targetSkill: "API Testing",
    questionType: "qa_strategy",
    difficulty: "intermediate",
    questionText:
      "Design an automated API testing strategy for a payments endpoint. Which positive, negative, security, and idempotency cases are mandatory?",
    expectedKeyConcepts: [
      "schema validation",
      "idempotency",
      "auth",
      "rbac",
      "status code",
      "negative case",
      "rate limit",
      "contract test",
    ],
    sampleAnswerOutline:
      "Cover happy-path schema assertions, boundary/invalid payloads (400/422), missing/expired tokens (401), cross-tenant access (403), duplicate idempotency-key replays, concurrency/race checks, and downstream timeout handling.",
  },
  {
    targetSkill: "Test Strategy & QA Processes",
    questionType: "qa_strategy",
    difficulty: "intermediate",
    questionText:
      "You inherit a product with only manual regression tests taking 3 days per release. How do you build a shift-left automation strategy over the first 60 days?",
    expectedKeyConcepts: [
      "risk-based",
      "test pyramid",
      "smoke suite",
      "ci gate",
      "api tests",
      "e2e",
      "metrics",
      "flakiness",
    ],
    sampleAnswerOutline:
      "Rank journeys by revenue/user risk, automate fast API & unit checks first before UI E2E, create a <10-minute PR smoke gate in CI, track defect escape rate and regression duration, and quarantine flaky specs immediately.",
  },
  {
    targetSkill: "Performance Testing",
    questionType: "qa_strategy",
    difficulty: "intermediate",
    questionText:
      "How do you design a k6 load test for a checkout API, and which metrics tell you whether the bottleneck is CPU, database locks, or connection pooling?",
    expectedKeyConcepts: [
      "p95",
      "p99",
      "throughput",
      "error rate",
      "threshold",
      "ramp-up",
      "connection pool",
      "saturation",
    ],
    sampleAnswerOutline:
      "Model smoke, load, stress, and spike profiles with explicit p95/p99 and error-rate thresholds. Correlate rising latency/5xx against DB pool wait time, lock contention, CPU throttling, and GC pauses.",
  },

  // ── Frontend & Accessibility
  {
    targetSkill: "React",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "How do you diagnose and fix unnecessary re-renders and stale-closure bugs in a complex React dashboard with live filters?",
    expectedKeyConcepts: [
      "profiler",
      "useMemo",
      "useCallback",
      "dependency array",
      "state colocation",
      "key prop",
      "stale closure",
      "cleanup",
    ],
    sampleAnswerOutline:
      "Measure first with React DevTools Profiler; colocate fast-changing state to lower subtrees, stabilize context values, use functional state updates to avoid stale closures, clean up async effects with AbortController, and memoize only proven bottlenecks.",
  },

  // ── Debugging Round Questions
  {
    targetSkill: "Production Latency Debugging",
    questionType: "debugging",
    difficulty: "advanced",
    questionText:
      "After a deploy, p99 API latency spiked from 120ms to 4.5s while CPU stayed below 35%. Walk through how you isolate the root cause step by step.",
    expectedKeyConcepts: [
      "rollback",
      "distributed tracing",
      "database",
      "n+1",
      "lock",
      "connection pool",
      "timeout",
      "diff",
    ],
    sampleAnswerOutline:
      "Mitigate customer impact first (rollback/canary halt if tied to deploy). Low CPU with high latency points to I/O waiting: inspect traces for slow spans, DB connection pool exhaustion, missing indexes, N+1 queries, locks, or downstream timeouts.",
  },
  {
    targetSkill: "Memory Leak Debugging",
    questionType: "debugging",
    difficulty: "intermediate",
    questionText:
      "A Node.js backend container gets OOMKilled every 6 hours under steady traffic. How do you reproduce, diagnose, and fix the memory leak?",
    expectedKeyConcepts: [
      "heap snapshot",
      "retainer",
      "event listener",
      "cache",
      "ttl",
      "metrics",
      "rss",
      "closure",
    ],
    sampleAnswerOutline:
      "Graph RSS vs heapUsed over time, take two heap snapshots separated by load intervals to diff retained objects, and inspect common culprits: unbounded in-memory caches/Maps, unremoved event listeners, timers, closures holding large buffers, or unclosed streams.",
  },

  // ── Next.js / Fullstack
  {
    targetSkill: "Next.js",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "When would you choose React Server Components vs Client Components in Next.js App Router, and how do caching and revalidation strategies differ between SSR, SSG, and ISR?",
    expectedKeyConcepts: [
      "server components",
      "client components",
      "ssr",
      "ssg",
      "isr",
      "revalidation",
      "hydration",
      "bundle size",
    ],
    sampleAnswerOutline:
      "Keep data fetching and secrets in Server Components to cut client JS bundles; mark only interactive leaves with 'use client'. Match static docs to SSG, periodic catalogs to ISR with revalidate tags, and per-user views to dynamic SSR.",
  },

  // ── Node.js
  {
    targetSkill: "Node.js",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "How does the Node.js event loop handle concurrent I/O without threads, and what strategies prevent CPU-heavy tasks or unbuffered file streams from blocking all requests?",
    expectedKeyConcepts: [
      "event loop",
      "libuv",
      "worker threads",
      "streams",
      "backpressure",
      "non-blocking",
      "microtask",
      "lag",
    ],
    sampleAnswerOutline:
      "Explain single-threaded JS execution with libuv offloading I/O. Move CPU-intensive tasks to Worker Threads or background queues, stream large payloads with pipeline() backpressure, and monitor p99 event loop lag.",
  },

  // ── Python
  {
    targetSkill: "Python",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "How does Python's GIL affect multithreading vs multiprocessing vs asyncio, and which concurrency model would you choose for a high-throughput FastAPI service?",
    expectedKeyConcepts: [
      "gil",
      "asyncio",
      "multiprocessing",
      "threading",
      "i/o bound",
      "cpu bound",
      "event loop",
      "worker",
    ],
    sampleAnswerOutline:
      "The GIL limits true parallel CPU execution in threads; use asyncio for concurrent I/O, multiprocessing or native extensions for CPU-bound work, and avoid blocking synchronous calls inside async FastAPI routes.",
  },

  // ── Java
  {
    targetSkill: "Java",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "How do JVM garbage collection pauses affect p99 API latency, and how do Java 21 virtual threads compare to platform thread pools for I/O-heavy microservices?",
    expectedKeyConcepts: [
      "jvm",
      "gc pause",
      "g1gc",
      "virtual threads",
      "platform threads",
      "thread pool",
      "latency",
      "memory",
    ],
    sampleAnswerOutline:
      "Discuss GC tuning (G1GC/ZGC) and heap sizing to tame tail pauses. Contrast expensive OS-backed platform threads with lightweight virtual threads (Project Loom) while avoiding thread pinning inside synchronized blocks.",
  },

  // ── Go
  {
    targetSkill: "Go",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "How do you prevent goroutine leaks in a Go HTTP service, and how do `context.Context` cancellation and buffered vs unbuffered channels shape backpressure?",
    expectedKeyConcepts: [
      "goroutine",
      "context",
      "cancellation",
      "channel",
      "backpressure",
      "timeout",
      "select",
      "race detector",
    ],
    sampleAnswerOutline:
      "Always pass request-scoped context with timeouts, close channels from the sender side, listen on ctx.Done() in select loops, bound worker pools for backpressure, and run `go test -race` in CI.",
  },

  // ── MongoDB
  {
    targetSkill: "MongoDB",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "How do you decide whether to embed or reference related data in MongoDB, and how does the ESR rule optimize compound indexes?",
    expectedKeyConcepts: [
      "embed",
      "reference",
      "16mb limit",
      "esr",
      "equality",
      "sort",
      "range",
      "explain",
    ],
    sampleAnswerOutline:
      "Embed small bounded 1:few subdocuments read together; reference unbounded 1:many lists to avoid hitting the 16MB doc cap. Order compound indexes Equality -> Sort -> Range and verify with explain('executionStats').",
  },

  // ── PostgreSQL
  {
    targetSkill: "PostgreSQL",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "Explain how PostgreSQL MVCC prevents readers from blocking writers, and what causes table bloat or write skew under snapshot isolation?",
    expectedKeyConcepts: [
      "mvcc",
      "tuple",
      "vacuum",
      "bloat",
      "isolation",
      "write skew",
      "serializable",
      "explain analyze",
    ],
    sampleAnswerOutline:
      "Row updates write new tuple versions visible per snapshot xmin/xmax. Autovacuum reclaims dead tuples unless long idle transactions stall it. Prevent cross-row write skew using SERIALIZABLE isolation or SELECT FOR UPDATE.",
  },

  // ── Fresher / Core MERN, React, JS & Express Fundamentals
  {
    targetSkill: "React",
    questionType: "technical",
    difficulty: "entry",
    questionText:
      "What is the difference between props and state in React, and why should you never mutate state directly instead of using setState / state updater functions?",
    expectedKeyConcepts: [
      "props",
      "state",
      "immutable",
      "re-render",
      "one-way data flow",
      "reference",
      "component",
    ],
    sampleAnswerOutline:
      "Props are read-only inputs passed from parent to child; state is mutable internal data owned by the component. Direct mutation keeps the same object reference so React skips re-rendering (Object.is check).",
  },
  {
    targetSkill: "React",
    questionType: "technical",
    difficulty: "entry",
    questionText:
      "How does the `useEffect` dependency array work, and what happens if you forget cleanup functions for timers, listeners, or fetch requests?",
    expectedKeyConcepts: [
      "useEffect",
      "dependency array",
      "cleanup",
      "memory leak",
      "stale closure",
      "AbortController",
      "mount",
    ],
    sampleAnswerOutline:
      "Empty array runs once on mount, omitted array runs after every render, listed deps re-run on change. Skipping cleanup leaks timers/listeners and lets stale fetch responses overwrite newer state.",
  },
  {
    targetSkill: "JavaScript",
    questionType: "technical",
    difficulty: "entry",
    questionText:
      "Explain closures, hoisting, and the difference between `var`, `let`, and `const` in JavaScript with a practical example.",
    expectedKeyConcepts: [
      "closure",
      "hoisting",
      "block scope",
      "function scope",
      "temporal dead zone",
      "var",
      "let",
      "const",
    ],
    sampleAnswerOutline:
      "Closures let an inner function retain access to outer lexical variables after the outer function returns. `var` is function-scoped and hoisted initialized to undefined; `let`/`const` are block-scoped in the TDZ until declaration.",
  },
  {
    targetSkill: "JavaScript",
    questionType: "technical",
    difficulty: "intermediate",
    questionText:
      "Walk through the JavaScript event loop: call stack, microtask queue (Promises), and macrotask queue (setTimeout). Why do Promises always run before setTimeout(fn, 0)?",
    expectedKeyConcepts: [
      "event loop",
      "call stack",
      "microtask",
      "macrotask",
      "promise",
      "setTimeout",
      "blocking",
    ],
    sampleAnswerOutline:
      "After the synchronous call stack empties, the runtime completely drains the microtask queue (Promise `.then`, `queueMicrotask`) before pulling the next macrotask callback like `setTimeout`.",
  },
  {
    targetSkill: "Express",
    questionType: "technical",
    difficulty: "entry",
    questionText:
      "How does middleware work in Express.js, what does calling `next(err)` do, and why is returning early after `res.status(404).json(...)` important?",
    expectedKeyConcepts: [
      "middleware",
      "next",
      "error handler",
      "request lifecycle",
      "headers already sent",
      "return",
      "validation",
    ],
    sampleAnswerOutline:
      "Middleware functions run sequentially with `(req, res, next)`. Calling `next(err)` jumps straight to 4-arg error middleware. Returning after sending a response prevents `ERR_HTTP_HEADERS_SENT` crashes.",
  },
  {
    targetSkill: "MongoDB",
    questionType: "technical",
    difficulty: "entry",
    questionText:
      "Compare SQL relational tables with MongoDB document collections. When would you choose MongoDB over PostgreSQL, and what is Mongoose's role in a MERN app?",
    expectedKeyConcepts: [
      "document",
      "schema",
      "relational",
      "join",
      "acid",
      "mongoose",
      "validation",
      "flexible",
    ],
    sampleAnswerOutline:
      "MongoDB stores flexible JSON-like documents great for nested, self-contained aggregates; SQL excels at complex JOINs and strict relational integrity. Mongoose adds ODM schema validation, hooks, and query helpers on top of the driver.",
  },
  {
    targetSkill: "MERN",
    questionType: "technical",
    difficulty: "entry",
    questionText:
      "Trace what happens end-to-end when a user logs into a MERN application: from submitting the React form to Express authentication, MongoDB lookup, password hashing, and storing the session token safely.",
    expectedKeyConcepts: [
      "bcrypt",
      "hash",
      "salt",
      "jwt",
      "httponly cookie",
      "cors",
      "authorization",
      "validation",
    ],
    sampleAnswerOutline:
      "React validates inputs and posts over HTTPS; Express validates payload, fetches user, compares password with bcrypt/argon2, issues short-lived token or HttpOnly Secure cookie (mitigating XSS), and protects downstream routes with auth middleware.",
  },
  {
    targetSkill: "Node.js",
    questionType: "technical",
    difficulty: "entry",
    questionText:
      "What is the difference between `Promise.all`, `Promise.allSettled`, and `async/await` error handling in Node.js?",
    expectedKeyConcepts: [
      "promise.all",
      "allSettled",
      "fail fast",
      "try catch",
      "concurrent",
      "rejection",
    ],
    sampleAnswerOutline:
      "`Promise.all` runs promises concurrently and rejects immediately on the first failure; `Promise.allSettled` waits for every outcome. Wrap `await` calls in `try/catch` and avoid sequential awaits for independent I/O.",
  },
  {
    targetSkill: "SQL",
    questionType: "technical",
    difficulty: "entry",
    questionText:
      "Explain the difference between `INNER JOIN`, `LEFT JOIN`, `WHERE`, and `HAVING` in SQL — and why `NOT IN` can unexpectedly return zero rows.",
    expectedKeyConcepts: [
      "inner join",
      "left join",
      "where",
      "having",
      "group by",
      "null",
      "not exists",
    ],
    sampleAnswerOutline:
      "`WHERE` filters rows before grouping; `HAVING` filters grouped aggregates. `LEFT JOIN` keeps unmatched left rows unless filtered out in `WHERE`. `NOT IN` breaks if the subquery yields any `NULL` — prefer `NOT EXISTS`.",
  },
  {
    targetSkill: "Python",
    questionType: "technical",
    difficulty: "entry",
    questionText:
      "What is the difference between a list, tuple, set, and dictionary in Python, and why is using a mutable default argument like `def f(items=[]):` a classic bug?",
    expectedKeyConcepts: [
      "mutable",
      "immutable",
      "hashable",
      "default argument",
      "none",
      "o(1) lookup",
    ],
    sampleAnswerOutline:
      "Lists are mutable sequences, tuples are immutable, sets/dicts use hash tables for O(1) average membership/lookup. Mutable defaults are evaluated once at function definition time, sharing state across calls — default to `None`.",
  },
  {
    targetSkill: "HTML & CSS",
    questionType: "technical",
    difficulty: "entry",
    questionText:
      "Why does semantic HTML matter for accessibility and SEO, and when would you choose Flexbox vs CSS Grid for a responsive layout?",
    expectedKeyConcepts: [
      "semantic",
      "accessibility",
      "screen reader",
      "flexbox",
      "css grid",
      "responsive",
      "1d",
      "2d",
    ],
    sampleAnswerOutline:
      "Semantic tags (`<nav>`, `<main>`, `<button>`) expose keyboard and screen-reader meaning automatically. Flexbox handles 1-dimensional alignment (rows or columns); CSS Grid handles 2-dimensional page/card layouts.",
  },
  {
    targetSkill: "Frontend",
    questionType: "technical",
    difficulty: "entry",
    questionText:
      "What causes CORS errors in the browser when your API already works in Postman, and what is the difference between `localStorage`, `sessionStorage`, and `HttpOnly` cookies?",
    expectedKeyConcepts: [
      "cors",
      "browser",
      "origin",
      "localStorage",
      "sessionStorage",
      "httponly cookie",
      "xss",
    ],
    sampleAnswerOutline:
      "CORS is enforced by browsers on cross-origin requests; Postman ignores it. `localStorage` persists across tabs and is readable by JS (XSS risk); `sessionStorage` is per-tab; `HttpOnly` cookies cannot be read by JS.",
  },

  // ── Behavioral: Outage & Incident Management
  {
    targetSkill: "Incident Management",
    questionType: "behavioral",
    difficulty: "intermediate",
    questionText:
      "Tell me about a high-severity production outage or bug you encountered. How did you triage, resolve it under pressure, and prevent recurrence?",
    expectedKeyConcepts: [
      "situation",
      "triage",
      "rollback",
      "root cause analysis",
      "post-mortem",
      "action items",
      "blameless",
      "communication",
    ],
    sampleAnswerOutline:
      "Structure using STAR (Situation, Task, Action, Result). Emphasize immediate mitigation (e.g. rollback or traffic shedding) over root-cause debugging during active outages, followed by a blameless post-mortem.",
  },

  // ── Behavioral: Technical Disagreement & Collaboration
  {
    targetSkill: "Cross-Functional Collaboration",
    questionType: "behavioral",
    difficulty: "intermediate",
    questionText:
      "Describe a situation where you had a strong technical disagreement with a team member or stakeholder on an architectural approach. How was it resolved?",
    expectedKeyConcepts: [
      "disagreement",
      "objective data",
      "benchmark",
      "active listening",
      "consensus",
      "compromise",
      "business impact",
      "commit",
    ],
    sampleAnswerOutline:
      "Use STAR format. Detail focusing on objective technical criteria (benchmarks, complexity, delivery timeline) rather than personal preference, actively listening, and finding consensus or disagreeing and committing.",
  },

  // ── Behavioral: Leadership & Mentorship
  {
    targetSkill: "Team Leadership",
    questionType: "behavioral",
    difficulty: "intermediate",
    questionText:
      "How do you approach mentoring junior or mid-level engineers, and how do you balance code review rigor with psychological safety?",
    expectedKeyConcepts: [
      "mentorship",
      "code review",
      "constructive feedback",
      "knowledge sharing",
      "growth",
      "pairing",
      "standards",
      "encouragement",
    ],
    sampleAnswerOutline:
      "Discuss pair programming, asking guided questions rather than dictating solutions, clearly differentiating between blocking bugs and non-blocking nitpicks in code reviews, and celebrating milestones.",
  },
];

/**
 * Generates an interview question dynamically for a skill not present in the static repository.
 */
export const createDynamicQuestion = (
  skillName,
  questionType = "technical",
  { seniority = "mid", targetRole = "Software Engineer", variant = 0 } = {}
) => {
  const difficulty =
    seniority === "junior" ? "entry" : seniority === "mid" ? "intermediate" : "advanced";
  const scopeLabel =
    seniority === "staff"
      ? "multi-team architecture and org-wide reliability"
      : seniority === "senior"
      ? "high-scale production trade-offs and failure recovery"
      : seniority === "junior"
      ? "core fundamentals and safe debugging habits"
      : "production implementation and maintainability";

  if (questionType === "behavioral") {
    const prompts = [
      `Describe a challenging ${targetRole} project where you used ${skillName}. What trade-offs did you weigh, and how did you measure success?`,
      `Tell me about a time a mistake or limitation involving ${skillName} slowed delivery. How did you recover and share lessons with the team?`,
    ];
    return {
      targetSkill: skillName,
      questionType: "behavioral",
      difficulty,
      questionText: prompts[variant % prompts.length],
      expectedKeyConcepts: [
        skillName.toLowerCase(),
        "trade-off",
        "challenge",
        "impact",
        "measurable result",
        "collaboration",
      ],
      sampleAnswerOutline:
        "Frame using the STAR method: describe the business challenge, the decision around the skill, trade-offs encountered, and quantifiable outcomes.",
    };
  }

  const prompts = [
    `As a ${seniority} ${targetRole}, how would you design for ${scopeLabel} when using ${skillName} in production?`,
    `Walk through a subtle production failure or bottleneck involving ${skillName}. How would you detect it early, mitigate user impact, and prevent recurrence?`,
    `Which common anti-patterns or scaling traps trip up teams adopting ${skillName}, and what measurable guardrails would you put in place?`,
  ];

  return {
    targetSkill: skillName,
    questionType,
    difficulty,
    questionText: prompts[variant % prompts.length],
    expectedKeyConcepts: [
      skillName.toLowerCase(),
      "architecture",
      "production",
      "scalability",
      "pitfall",
      "performance",
      "monitoring",
    ],
    sampleAnswerOutline:
      `Discuss the fundamental responsibilities of ${skillName}, concrete trade-offs at ${seniority} level, common failure modes, and how you monitor and test it in production.`,
  };
};

const normalizeQuestionText = (text = "") =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const matchesSkill = (questionSkill = "", target = "") => {
  const qs = questionSkill.toLowerCase();
  const ts = target.toLowerCase();
  if (qs === ts) return true;
  if (ts.length >= 3 && qs.includes(ts)) return true;
  if (qs.length >= 3 && ts.includes(qs)) return true;
  return false;
};

// Cloud/Infra skills must NEVER leak into Frontend/MERN/SQL/Python/QA interviews
// unless explicitly selected in techStacks, gapSkills, or targetRole.
const INFRA_ONLY_SKILLS = new Set([
  "docker",
  "kubernetes",
  "aws",
  "ci/cd",
  "terraform",
  "kafka",
  "microservices",
]);

const ROLE_FAMILY_SKILLS = {
  frontend: ["react", "javascript", "frontend", "html & css", "typescript", "next.js"],
  mern: ["mern", "react", "javascript", "node.js", "express", "mongodb", "frontend", "html & css"],
  backend: ["node.js", "express", "sql", "postgresql", "mongodb", "redis", "javascript", "python", "java", "go"],
  python: ["python", "sql", "postgresql", "redis", "ai agents", "rag", "vector databases"],
  java: ["java", "sql", "postgresql", "redis", "system design"],
  go: ["go", "sql", "postgresql", "redis", "system design"],
  sql: ["sql", "postgresql", "mongodb", "redis"],
  ai: ["ai agents", "rag", "vector databases", "python", "system design"],
  qa: ["testing & qa", "playwright", "api testing", "test strategy & qa processes", "performance testing", "javascript"],
  cloud: ["aws", "docker", "kubernetes", "ci/cd", "kafka", "redis", "microservices", "system design", "production latency debugging", "memory leak debugging"],
  system: ["system design", "microservices", "redis", "kafka", "postgresql", "production latency debugging", "memory leak debugging"],
};

const inferAllowedFamilies = (targetRole = "", prioritizedSkills = []) => {
  const blob = `${targetRole} ${prioritizedSkills.join(" ")}`.toLowerCase();
  const families = new Set();
  if (/\b(mern|mean|full[\s-]?stack)\b/.test(blob)) families.add("mern");
  if (/\b(react|next\.?js|angular|vue|front[\s-]?end|ui\b|html|css|javascript|typescript)\b/.test(blob)) families.add("frontend");
  if (/\b(node\.?js|express|back[\s-]?end|api)\b/.test(blob)) families.add("backend");
  if (/\b(python|django|flask|fastapi)\b/.test(blob)) families.add("python");
  if (/\b(java|spring)\b/.test(blob)) families.add("java");
  if (/\b(golang|\bgo\b)\b/.test(blob)) families.add("go");
  if (/\b(sql|postgres|postgresql|mysql|database|dba|mongo)\b/.test(blob)) families.add("sql");
  if (/\b(ai|ml|llm|genai|rag|agent|vector|nlp|data scientist)\b/.test(blob)) families.add("ai");
  if (/\b(qa|sdet|test|playwright|selenium|cypress|automation)\b/.test(blob)) families.add("qa");
  if (/\b(cloud|devops|sre|platform|infra|aws|gcp|azure|docker|kubernetes|k8s|ci\/cd|terraform|kafka)\b/.test(blob)) families.add("cloud");
  if (/\b(system design|architect|staff|principal|distributed)\b/.test(blob)) families.add("system");
  return families;
};

/**
 * Checks whether a repository question is strictly relevant to the user's chosen role/stacks.
 * Prevents AWS/Docker/Kubernetes/CI-CD leakage into non-cloud interviews!
 */
export const isQuestionAllowedForScope = (question, { targetRole = "", prioritizedSkills = [] } = {}) => {
  const skillLower = (question.targetSkill || "").toLowerCase();
  if (question.questionType === "behavioral") return true;

  // Directly requested stack/skill always allowed.
  if (prioritizedSkills.some((s) => matchesSkill(skillLower, s))) return true;

  const families = inferAllowedFamilies(targetRole, prioritizedSkills);
  const roleBlob = `${targetRole} ${prioritizedSkills.join(" ")}`.toLowerCase();
  const explicitlyWantsCloud =
    families.has("cloud") ||
    /\b(cloud|devops|sre|aws|docker|kubernetes|k8s|ci\/cd|deployment|terraform|kafka)\b/.test(roleBlob);

  // Never leak infra-only questions unless the candidate asked for cloud/DevOps!
  if (INFRA_ONLY_SKILLS.has(skillLower) && !explicitlyWantsCloud) {
    return false;
  }

  if (families.size === 0) return true;
  for (const fam of families) {
    if ((ROLE_FAMILY_SKILLS[fam] || []).includes(skillLower)) return true;
  }
  return false;
};

/**
 * Difficulty preference order matched to seniority level.
 */
const rankBySeniority = (questions = [], seniority = "mid") => {
  const preferredOrder =
    seniority === "junior"
      ? { entry: 0, intermediate: 1, advanced: 2 }
      : seniority === "mid"
      ? { intermediate: 0, entry: 1, advanced: 2 }
      : { advanced: 0, intermediate: 1, entry: 2 };
  return [...questions].sort(
    (a, b) => (preferredOrder[a.difficulty] ?? 1) - (preferredOrder[b.difficulty] ?? 1)
  );
};

/**
 * Selects and generates a tailored, non-repeating, role-strict question set for an interview session.
 *
 * @param {object} params
 * @param {string[]} params.gapSkills - Skills identified from SkillGapAnalysis
 * @param {string[]} [params.techStacks=[]] - Explicit user-selected tech stacks
 * @param {string} [params.seniority="mid"] - "junior" | "mid" | "senior" | "staff"
 * @param {string} params.targetRole - Target job title
 * @param {string} [params.interviewType="technical"] - Round type
 * @param {number} [params.questionCount=3] - Number of questions to generate (1 to 8)
 * @param {string[]} [params.avoidQuestionTexts=[]] - Recently asked questions to skip
 * @returns {Array<object>} Selected questions ready for session embedding
 */
export const generateQuestionsForSession = ({
  gapSkills = [],
  techStacks = [],
  seniority = "mid",
  targetRole = "Software Engineer",
  interviewType = "technical",
  questionCount = 3,
  avoidQuestionTexts = [],
}) => {
  const count = Math.max(1, Math.min(30, questionCount));
  const selected = [];
  const usedSkills = new Set();
  const avoided = new Set(avoidQuestionTexts.map(normalizeQuestionText).filter(Boolean));
  const usedTexts = new Set(avoided);

  const canUse = (q) => !usedTexts.has(normalizeQuestionText(q.questionText));
  const pushUnique = (q) => {
    selected.push(q);
    usedTexts.add(normalizeQuestionText(q.questionText));
    usedSkills.add(q.targetSkill.toLowerCase());
  };

  // Prioritize explicit user-selected techStacks; strip unrelated cloud/infra gapSkills
  // so stale profile/analysis skills never leak into e.g. MERN or React interviews.
  const roleBlob = `${targetRole} ${(techStacks || []).join(" ")}`.toLowerCase();
  const explicitCloud = /\b(cloud|devops|sre|aws|gcp|azure|docker|kubernetes|k8s|ci\/cd|terraform|kafka)\b/.test(
    roleBlob
  );
  const safeGapSkills = (gapSkills || []).filter(
    (s) => explicitCloud || !INFRA_ONLY_SKILLS.has(String(s).trim().toLowerCase())
  );

  const prioritizedSkills = Array.from(
    new Set(
      (techStacks && techStacks.length > 0 ? techStacks : safeGapSkills)
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
  const scope = { targetRole, prioritizedSkills };
  const rankedRepo = rankBySeniority(QUESTION_REPOSITORY, seniority);

  const behavioralTarget =
    interviewType === "mixed"
      ? Math.max(1, Math.floor(count / 2))
      : interviewType === "behavioral"
      ? count
      : 0;

  const technicalLimit =
    interviewType === "behavioral" ? 0 : count - behavioralTarget;

  // 1. Gather non-repeating questions matching prioritized tech stacks (calibrated to seniority)
  if (interviewType !== "behavioral") {
    for (const skill of prioritizedSkills) {
      if (selected.length >= technicalLimit) break;
      if (usedSkills.has(skill.toLowerCase())) continue;

      const matched = rankedRepo.find(
        (q) =>
          matchesSkill(q.targetSkill, skill) &&
          q.questionType !== "behavioral" &&
          canUse(q)
      );

      if (matched) {
        pushUnique({ ...matched });
      } else {
        // Generate a fresh dynamic variant that hasn't appeared in recent sessions.
        let added = false;
        for (let variant = 0; variant < 3; variant++) {
          const dyn = createDynamicQuestion(
            skill,
            interviewType === "mixed" ? "technical" : interviewType,
            { seniority, targetRole, variant }
          );
          if (canUse(dyn)) {
            pushUnique(dyn);
            added = true;
            break;
          }
        }
        if (!added) {
          pushUnique(
            createDynamicQuestion(
              `${skill} (Deep Dive ${selected.length + 1})`,
              interviewType === "mixed" ? "technical" : interviewType,
              { seniority, targetRole, variant: selected.length }
            )
          );
        }
      }
    }
  }

  // 2. Add behavioral questions if type is "behavioral" or "mixed"
  if (interviewType === "behavioral" || interviewType === "mixed") {
    const behavioralPool = rankedRepo.filter(
      (q) => q.questionType === "behavioral" && canUse(q)
    );
    for (const bq of behavioralPool) {
      if (selected.length >= count) break;
      if (!usedSkills.has(bq.targetSkill.toLowerCase())) {
        pushUnique({ ...bq });
      }
    }
  }

  // 3. Fill remaining slots STRICTLY from role-allowed repository questions (zero AWS/Docker leakage!)
  if (selected.length < count) {
    const remainingPool = rankedRepo.filter(
      (q) =>
        canUse(q) &&
        isQuestionAllowedForScope(q, scope) &&
        (interviewType === "mixed" ||
          (interviewType === "behavioral" && q.questionType === "behavioral") ||
          (interviewType === "technical" && q.questionType !== "behavioral") ||
          q.questionType === interviewType)
    );

    // First pass: prefer distinct skills
    for (const q of remainingPool) {
      if (selected.length >= count) break;
      if (!usedSkills.has(q.targetSkill.toLowerCase())) {
        pushUnique({ ...q });
      }
    }
    // Second pass: allow additional questions on the same in-scope skill (e.g., 2nd React question!)
    for (const q of remainingPool) {
      if (selected.length >= count) break;
      if (canUse(q)) {
        pushUnique({ ...q });
      }
    }
  }

  // 4. Fallback strictly stays on the candidate's chosen skills/role (never pulls random cloud Qs)
  let fallbackIdx = 0;
  while (selected.length < count) {
    const baseSkill =
      prioritizedSkills[fallbackIdx % Math.max(1, prioritizedSkills.length)] || targetRole;
    const candidateQ = createDynamicQuestion(
      baseSkill,
      interviewType === "behavioral" ? "behavioral" : interviewType === "mixed" ? "technical" : interviewType,
      { seniority, targetRole, variant: fallbackIdx }
    );
    if (canUse(candidateQ)) {
      pushUnique(candidateQ);
    } else {
      pushUnique({
        ...candidateQ,
        questionText: `${candidateQ.questionText} [Scenario #${selected.length + 1} for ${seniority} ${targetRole}]`,
      });
    }
    fallbackIdx += 1;
  }

  return selected.slice(0, count);
};
