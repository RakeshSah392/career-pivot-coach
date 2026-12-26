/**
 * Starter Cheat Sheets — shown at the top of every Question Bank section.
 * Each sheet gives: when to recognize, 2–3 solving patterns, Big-O, and common traps.
 */

export const CHEAT_SHEETS = {
  dsa_arrays: {
    id: 'dsa_arrays',
    title: 'DSA: Arrays, Strings & Two Pointers',
    subtitle: 'High-frequency coding round foundation',
    whenToRecognize: 'Contiguous subarrays/substrings, sorted pairs, duplicates, palindromes, or O(1) extra-space in-place edits.',
    patterns: [
      { name: 'Two Pointers', tip: 'Move left/right pointers toward each other (sorted arrays) or slow/fast (in-place dedupe / cycle).' },
      { name: 'Sliding Window', tip: 'Expand right to satisfy constraint, shrink left while valid/invalid to track min/max window.' },
      { name: 'Hash Map / Prefix Sum', tip: 'Store seen values or cumulative sums to turn nested O(n²) scans into O(n) lookups.' },
    ],
    complexity: 'Typical: Time O(n) | Space O(1)–O(n)',
    commonTraps: [
      'Forgetting empty array / single-element / all-negative edge cases.',
      'Prefix-sum map must seed `{ 0: 1 }` or `{ 0: -1 }` before the loop.',
      'Using substring slicing inside tight loops (adds hidden O(n) copy cost).',
    ],
  },
  dsa_trees_graphs: {
    id: 'dsa_trees_graphs',
    title: 'DSA: Trees, Graphs & Traversals',
    subtitle: 'BFS, DFS, Topological Sort & Shortest Paths',
    whenToRecognize: 'Hierarchies, grids, dependencies, connected components, cycles, or minimum steps/hops.',
    patterns: [
      { name: 'DFS (Recursion / Stack)', tip: 'Use for paths, subtree heights, post-order aggregation, and cycle detection.' },
      { name: 'BFS (Queue)', tip: 'Use whenever you need shortest path in an unweighted graph/grid or level-order output.' },
      { name: 'Topological Sort / Union-Find', tip: 'Kahn’s indegree queue for ordering tasks; Union-Find for dynamic connectivity & MST.' },
    ],
    complexity: 'Typical: Time O(V + E) | Space O(V)',
    commonTraps: [
      'Forgetting a `visited` set in graphs (infinite loops on cycles).',
      'Marking nodes visited on pop instead of push in BFS (duplicate queue work).',
      'Assuming a binary tree is balanced or is a BST without checking constraints.',
    ],
  },
  dsa_dp_greedy: {
    id: 'dsa_dp_greedy',
    title: 'DSA: DP, Greedy & Binary Search',
    subtitle: 'Optimization, counting & search-space reduction',
    whenToRecognize: '“Max/min ways”, overlapping subproblems, monotonic feasibility predicate, or sorted/rotated search.',
    patterns: [
      { name: '1D / 2D Dynamic Programming', tip: 'Define state clearly, write recurrence + base case, then optimize space to 1D row/vars.' },
      { name: 'Binary Search on Answer', tip: 'When “is capacity X feasible?” is monotonic, binary search X in [lo, hi].' },
      { name: 'Greedy + Interval Sorting', tip: 'Sort by end time (non-overlapping) or start time (merging) and prove local choice is safe.' },
    ],
    complexity: 'DP: O(n·m) | Binary Search: O(n log R) | Greedy: O(n log n)',
    commonTraps: [
      'Using greedy when overlapping subproblems require DP (e.g., arbitrary coin change).',
      'Infinite binary search loop (`mid = Math.floor((lo + hi)/2)` with `lo = mid`).',
      'Wrong iteration direction in 0/1 vs. unbounded knapsack (backward vs. forward).',
    ],
  },
  frontend: {
    id: 'frontend',
    title: 'Frontend: React, JS/TS & Web Performance',
    subtitle: 'UI state, event loop, rendering & a11y',
    whenToRecognize: 'DOM/browser rounds, React component architecture, Core Web Vitals, accessibility, and async UX.',
    patterns: [
      { name: 'State Colocation & Server Cache', tip: 'Keep ephemeral UI state local; treat API data as cached server state with stale/refetch.' },
      { name: 'Event Loop Reasoning', tip: 'Sync → Microtasks (Promises/queueMicrotask) → Macrotasks (setTimeout/I/O) → Paint.' },
      { name: 'Measure-First Perf', tip: 'Profile before memoizing; debounce input, virtualize long lists, cancel stale fetches.' },
    ],
    complexity: 'Focus: Render count, LCP/INP/CLS, Bundle size',
    commonTraps: [
      'Missing `AbortController` cleanup causing out-of-order stale responses.',
      'Using array index as React `key` on reorderable/deletable lists.',
      'Building clickable `<div>` instead of semantic `<button>` with keyboard support.',
    ],
  },
  backend: {
    id: 'backend',
    title: 'Backend: APIs, Auth, Caching & Concurrency',
    subtitle: 'Production server reliability & security',
    whenToRecognize: 'API design, authentication/RBAC, rate limiting, retries, timeouts, queues, and memory leaks.',
    patterns: [
      { name: 'Defense in Depth', tip: 'Authenticate → verify ownership/RBAC → validate runtime schema (Zod) → parameterize DB queries.' },
      { name: 'Resilient External Calls', tip: 'Always set timeouts, bounded retries with exponential backoff + jitter, and circuit breakers.' },
      { name: 'Cache-Aside + TTL', tip: 'Check cache → miss reads DB → populate with TTL; invalidate on writes & guard stampedes.' },
    ],
    complexity: 'Focus: p95/p99 latency, Throughput, Idempotency',
    commonTraps: [
      'Checking auth token but forgetting resource ownership (IDOR bug).',
      'Retrying non-idempotent POST writes without an idempotency key.',
      'Trusting TypeScript types for untrusted runtime HTTP payloads.',
    ],
  },
  sql_db: {
    id: 'sql_db',
    title: 'SQL, Indexing & Database Internals',
    subtitle: 'Queries, ACID, locking & schema design',
    whenToRecognize: 'Slow queries, pagination, aggregations, concurrency anomalies, SQL vs. NoSQL choices.',
    patterns: [
      { name: 'Window Functions & CTEs', tip: 'Use `ROW_NUMBER()`, `RANK()`, `LAG()/LEAD()` instead of correlated subqueries.' },
      { name: 'B-Tree Composite Indexes', tip: 'Equality columns first, range/sort columns last (leftmost prefix rule).' },
      { name: 'Keyset / Cursor Pagination', tip: 'Replace `OFFSET 100000` with `WHERE id > last_id ORDER BY id LIMIT n`.' },
    ],
    complexity: 'Index lookup: O(log n) vs. Seq scan: O(n)',
    commonTraps: [
      'Wrapping an indexed column in a function (`LOWER(email)`) breaks index usage.',
      'N+1 queries inside application loops instead of JOINs or batched `$in`.',
      'Confusing `READ COMMITTED`, `REPEATABLE READ`, and `SERIALIZABLE` anomalies.',
    ],
  },
  cloud_devops: {
    id: 'cloud_devops',
    title: 'Cloud, Docker, Kubernetes & CI/CD',
    subtitle: 'Containers, orchestration, IaC & observability',
    whenToRecognize: 'Deployment pipelines, zero-downtime releases, VPC/IAM networking, incident response, SLOs.',
    patterns: [
      { name: 'Hardened Multi-Stage Images', tip: 'Build in SDK stage → copy artifacts to slim/distroless runtime → run as non-root.' },
      { name: 'Zero-Downtime Rollouts', tip: 'Readiness probe gates traffic, liveness restarts hung pods, `maxUnavailable: 0`.' },
      { name: 'RED / SLO Observability', tip: 'Track Rate, Errors, Duration + structured logs + distributed trace IDs; alert on SLO burn.' },
    ],
    complexity: 'Focus: MTTR, Change Failure Rate, Cost & Blast Radius',
    commonTraps: [
      'Confusing readiness (traffic routing) vs. liveness (container restart) probes.',
      'Using `:latest` image tags or storing secrets directly in Git/YAML/Terraform vars.',
      'Skipping restore drills — untested backups fail during real outages.',
    ],
  },
  system_design: {
    id: 'system_design',
    title: 'System Design & Distributed Architecture',
    subtitle: 'Scalable, fault-tolerant architectures',
    whenToRecognize: '“Design X” open-ended rounds (URL shortener, chat, feed, rate limiter, payments, search).',
    patterns: [
      { name: '4-Step Structure', tip: '1) Scope & SLAs → 2) Back-of-envelope scale → 3) High-level diagram → 4) Bottlenecks & trade-offs.' },
      { name: 'Async Decoupling', tip: 'Use queues/Kafka + outbox pattern + idempotent consumers for heavy/bursty workflows.' },
      { name: 'Horizontal Scale Levers', tip: 'Stateless app tier, read replicas, CDN/Redis cache, consistent hashing/sharding.' },
    ],
    complexity: 'Back-of-envelope: 1M req/day ≈ 12 RPS | 1B ≈ 11.6k RPS',
    commonTraps: [
      'Jumping straight into Kafka/Kubernetes before clarifying read/write ratio & SLAs.',
      'Single points of failure or dual-write bugs between DB and message broker.',
      'Forgetting hot keys, backpressure, and graceful degradation.',
    ],
  },
  qa_sdet: {
    id: 'qa_sdet',
    title: 'QA Automation, SDET & Test Strategy',
    subtitle: 'Flake-free UI/API/load suites & quality gates',
    whenToRecognize: 'Test matrices, flaky CI debugging, Playwright/Selenium architecture, k6 load testing.',
    patterns: [
      { name: 'Risk-Based Test Pyramid', tip: 'Many fast unit/API checks, lean high-signal E2E specs covering critical revenue journeys.' },
      { name: 'Anti-Flake UI Specs', tip: 'Role-based locators, auto-waiting assertions, isolated test data, reused `storageState` auth.' },
      { name: 'API Contract Matrix', tip: 'Happy path schema + 400 invalid + 401/403 RBAC + idempotency + rate limits + timeouts.' },
    ],
    complexity: 'Focus: PR gate <10 min, Flake rate <1%, Escape rate',
    commonTraps: [
      'Using `Thread.sleep` / hard timeouts instead of web-first explicit waits.',
      'Automating every edge case through the slow browser UI layer.',
      'Sharing mutable test records across parallel CI workers.',
    ],
  },
  ai_agents: {
    id: 'ai_agents',
    title: 'AI Agents, RAG & LLM Engineering',
    subtitle: 'Grounded retrieval, tool calling & evals',
    whenToRecognize: 'Building reliable LLM features, citation-grounded Q&A, multi-step agents, eval harnesses.',
    patterns: [
      { name: 'Hybrid RAG Pipeline', tip: 'Structure-aware chunking → BM25 + dense vector search → rerank → cite + refuse if low score.' },
      { name: 'Bounded Tool-Calling Loop', tip: 'Max-step/token budget, Zod-validated args, least-privilege tool allowlist, trace logging.' },
      { name: 'Eval-Driven Iteration', tip: 'Golden dataset measuring recall@k, faithfulness, p95 latency, and cost-per-query on every prompt change.' },
    ],
    complexity: 'Focus: Recall@5, Faithfulness %, Cost/query, p95 latency',
    commonTraps: [
      'Claiming RAG eliminates all hallucinations or retrains model weights.',
      'Passing untrusted tool/web outputs straight into prompts without injection defenses.',
      'Using an LLM where deterministic validation, regex, or SQL is 100× cheaper and exact.',
    ],
  },
};

export const SECTION_ORDER = [
  'dsa_arrays',
  'dsa_trees_graphs',
  'dsa_dp_greedy',
  'frontend',
  'backend',
  'sql_db',
  'cloud_devops',
  'system_design',
  'qa_sdet',
  'ai_agents',
];
