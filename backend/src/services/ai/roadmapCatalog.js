/**
 * roadmapCatalog.js
 *
 * Verified, prerequisite-ordered, level-calibrated curriculum tracks covering
 * every major software engineering stack. Used when candidates generate a
 * custom Learning Roadmap directly by role/stack/level (no prior analysis needed)
 * AND for calibrating difficulty across `fresher`, `intermediate`, `mid`, and `senior`.
 *
 * All documentation URLs point directly to official, canonical sources.
 * All YouTube links use targeted search queries (zero fabricated watch IDs).
 */

export const EXPERIENCE_LEVELS = {
  fresher: {
    key: "fresher",
    label: "Fresher (0–1 yr)",
    difficulty: "Beginner → Job-Ready",
    projectDifficulty: "Intermediate",
    tone: "Start from crystal-clear fundamentals, avoid skipping steps, and build 2 clean end-to-end projects you can explain line-by-line in interviews.",
  },
  intermediate: {
    key: "intermediate",
    label: "Intermediate (1–3 yrs)",
    difficulty: "Applied Production",
    projectDifficulty: "Intermediate",
    tone: "Move past tutorials into real APIs, auth, testing, debugging, and clean Git workflows — prove you can ship features independently.",
  },
  mid: {
    key: "mid",
    label: "Mid-Level (3–5 yrs)",
    difficulty: "Scalable Engineering",
    projectDifficulty: "Advanced",
    tone: "Focus on performance profiling, caching, automated CI/CD, security hardening, observability, and defending architectural trade-offs.",
  },
  senior: {
    key: "senior",
    label: "Senior (5+ yrs)",
    difficulty: "Architecture & Staff-Level",
    projectDifficulty: "Advanced",
    tone: "Prioritize failure modes, distributed trade-offs, reliability SLOs, multi-team design docs (ADRs), and mentoring judgment under pressure.",
  },
};

const yt = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
const gh = (q) => `https://github.com/search?q=${encodeURIComponent(q)}&type=repositories&s=stars&o=desc`;

/**
 * 15 curated, industry-verified learning tracks.
 * Skills are strictly ordered from prerequisites -> core -> production -> architecture.
 */
export const ROADMAP_TRACKS = [
  {
    key: "mern",
    label: "Full-Stack MERN Developer",
    defaultRole: "MERN Stack Developer",
    skills: ["JavaScript", "Git", "React", "Node.js", "Express.js", "MongoDB", "REST APIs", "TypeScript", "Redis", "Docker", "CI/CD", "Testing & QA"],
    capstone: {
      title: "Production Multi-Role SaaS Platform (MERN + Redis + Docker)",
      description: "Full-stack workspace app with JWT auth, RBAC, MongoDB compound indexes, Redis caching, Playwright E2E smoke tests, and Docker Compose.",
    },
  },
  {
    key: "react",
    label: "Frontend (React)",
    defaultRole: "Frontend React Engineer",
    skills: ["JavaScript", "HTML5/CSS3", "Git", "React", "TypeScript", "State Management (Redux/Zustand)", "Next.js", "Web Accessibility (a11y)", "Testing & QA", "Playwright", "CI/CD"],
    capstone: {
      title: "Accessible High-Performance React Analytics Dashboard",
      description: "Strictly typed React/Next.js dashboard with optimistic UI updates, AbortController fetching, keyboard navigation, and Playwright visual/E2E tests.",
    },
  },
  {
    key: "angular",
    label: "Frontend (Angular)",
    defaultRole: "Angular Frontend Engineer",
    skills: ["JavaScript", "HTML5/CSS3", "TypeScript", "Angular", "RxJS & Signals", "REST APIs", "Web Accessibility (a11y)", "Testing & QA", "Playwright", "CI/CD"],
    capstone: {
      title: "Enterprise Angular Portal with Signals, Standalone Components & Guards",
      description: "Modular Angular app featuring lazy-loaded routes, reactive forms, HTTP interceptors, RBAC route guards, and automated E2E tests.",
    },
  },
  {
    key: "vue",
    label: "Frontend (Vue.js)",
    defaultRole: "Vue.js Frontend Engineer",
    skills: ["JavaScript", "HTML5/CSS3", "TypeScript", "Vue.js", "REST APIs", "Web Accessibility (a11y)", "Testing & QA", "Playwright", "CI/CD"],
    capstone: {
      title: "Modern Vue 3 Composition API Kanban & Reporting App",
      description: "Responsive Vue 3 + Pinia app with typed API client, route guards, optimistic drag-and-drop, and automated test suite.",
    },
  },
  {
    key: "node_backend",
    label: "Backend (Node.js)",
    defaultRole: "Backend Node.js Engineer",
    skills: ["JavaScript", "Git", "Node.js", "Express.js", "REST APIs", "SQL", "PostgreSQL", "Security & Auth (OAuth/JWT)", "TypeScript", "Redis", "Docker", "Microservices", "CI/CD"],
    capstone: {
      title: "High-Throughput Production API Gateway & Billing Service",
      description: "Typed Node.js service with Zod contracts, PostgreSQL transactions, Redis rate limiting, graceful SIGTERM shutdown, and load benchmarks.",
    },
  },
  {
    key: "python_dev",
    label: "Python Developer",
    defaultRole: "Python Backend Developer",
    skills: ["Python", "Git", "SQL", "PostgreSQL", "FastAPI", "REST APIs", "Testing & QA", "Security & Auth (OAuth/JWT)", "Redis", "Docker", "CI/CD"],
    capstone: {
      title: "Async Typed FastAPI Microservice with Pytest & PostgreSQL",
      description: "Production Python service with Pydantic validation, SQLAlchemy migrations, Redis caching, pytest fixtures (>85% coverage), and Docker CI.",
    },
  },
  {
    key: "java_spring",
    label: "Java / Spring Boot",
    defaultRole: "Java Spring Boot Engineer",
    skills: ["Java", "Git", "SQL", "PostgreSQL", "Spring Boot", "REST APIs", "Security & Auth (OAuth/JWT)", "Testing & QA", "Microservices", "Kafka", "Redis", "Docker", "Kubernetes"],
    capstone: {
      title: "Event-Driven Order & Inventory Microservices (Spring Boot + Kafka)",
      description: "Multi-service Java platform with JPA transactions, Spring Security JWT, Kafka DLQ handling, Testcontainers integration tests, and Docker.",
    },
  },
  {
    key: "go_backend",
    label: "Go Backend Engineer",
    defaultRole: "Go Backend Engineer",
    skills: ["Go", "Git", "SQL", "PostgreSQL", "REST APIs", "Redis", "Microservices", "Kafka", "Docker", "Kubernetes", "Observability (Prometheus/Grafana)"],
    capstone: {
      title: "Concurrent Distributed Rate-Limiter & Webhook Service in Go",
      description: "Low-latency Go service featuring goroutine worker pools, context timeouts, Prometheus metrics, PostgreSQL store, and graceful shutdown.",
    },
  },
  {
    key: "ai_ml",
    label: "AI / ML Engineer",
    defaultRole: "Machine Learning Engineer",
    skills: ["Python", "SQL", "Git", "Machine Learning Fundamentals", "PyTorch & Deep Learning", "Model Evaluation & MLOps", "FastAPI", "Docker", "CI/CD", "AWS"],
    capstone: {
      title: "End-to-End Trained ML Model API with Drift Monitoring",
      description: "Reproducible data pipeline, cross-validated training, tracked experiments, FastAPI inference server, Docker container, and accuracy monitoring.",
    },
  },
  {
    key: "ai_agents",
    label: "AI Agents & LLM Engineer",
    defaultRole: "AI Agents Engineer",
    skills: ["Python", "REST APIs", "Prompt Engineering & Evals", "Vector Databases", "RAG", "AI Agents", "LangChain / LangGraph", "FastAPI", "Docker", "Testing & QA"],
    capstone: {
      title: "Cited Hybrid-RAG + Tool-Calling Agent with Golden Eval Suite",
      description: "Production agent with schema-validated tools, step limits, hybrid retrieval with source citations, injection guards, and 25-case eval report.",
    },
  },
  {
    key: "data_engineer",
    label: "Data / SQL Engineer",
    defaultRole: "Data Engineer",
    skills: ["SQL", "Python", "Git", "PostgreSQL", "Data Pipelines & ETL", "Kafka", "Docker", "AWS", "Testing & QA"],
    capstone: {
      title: "Idempotent Streaming & Batch Analytics Pipeline",
      description: "Automated ETL orchestrating ingestion, schema validation, star-schema modeling, query optimization with EXPLAIN ANALYZE, and data quality alerts.",
    },
  },
  {
    key: "cloud_devops",
    label: "Cloud & DevOps (AWS / K8s)",
    defaultRole: "Cloud DevOps Engineer",
    skills: ["Linux & Shell Scripting", "Git", "Docker", "CI/CD", "AWS", "Kubernetes", "Terraform", "Helm / GitOps", "Observability (Prometheus/Grafana)", "Security & Auth (OAuth/JWT)"],
    capstone: {
      title: "Zero-Downtime Kubernetes + Terraform Cloud Platform",
      description: "Infrastructure-as-code VPC/EKS blueprints, GitHub Actions CI/CD, Helm rollouts, HPA autoscaling, Prometheus/Grafana dashboards, and alerts.",
    },
  },
  {
    key: "qa_sdet",
    label: "QA / SDET Automation",
    defaultRole: "QA Automation Engineer (SDET)",
    skills: ["JavaScript", "TypeScript", "Git", "Testing & QA", "API Testing", "Playwright", "Selenium", "Performance Testing", "SQL", "CI/CD", "Docker"],
    capstone: {
      title: "Shift-Left Unified QA Suite (UI + API + k6 Load in CI)",
      description: "Flake-free Playwright POM suite, contract-tested API specs, k6 latency SLO thresholds, and parallel GitHub Actions runs uploading failure traces.",
    },
  },
  {
    key: "mobile",
    label: "Mobile (React Native / Flutter)",
    defaultRole: "Mobile App Developer",
    skills: ["JavaScript", "TypeScript", "Git", "React Native & Mobile UI", "REST APIs", "State Management (Redux/Zustand)", "Offline Storage & Sync", "Testing & QA", "CI/CD"],
    capstone: {
      title: "Offline-First Cross-Platform Task & Expense Mobile App",
      description: "Smooth 60fps mobile app with secure token storage, offline queue sync, push-ready architecture, and automated component/E2E tests.",
    },
  },
  {
    key: "cybersecurity",
    category: "Cloud, Data & QA",
    label: "Cybersecurity / AppSec",
    defaultRole: "Application Security Engineer",
    skills: ["Linux & Shell Scripting", "Git", "Security & Auth (OAuth/JWT)", "OWASP Top 10 & AppSec", "Network & Cloud Security", "Docker", "AWS", "CI/CD", "Python"],
    capstone: {
      title: "Automated DevSecOps Security Gate & Threat Model Lab",
      description: "Hardened sample API with threat model, SAST/DAST/secret-scanning CI pipeline, least-privilege IAM policies, and remediation report.",
    },
  },
  // ── Deep GenAI, RAG, LLM & Vector DB Specialization Tracks
  {
    key: "genai_engineer",
    category: "AI & GenAI",
    label: "Full GenAI Engineer",
    defaultRole: "Generative AI Engineer",
    skills: ["Python", "REST APIs", "Prompt Engineering & Evals", "Structured Outputs & Streaming", "Vector Databases", "RAG", "AI Agents", "Multimodal LLMs & Safety", "FastAPI", "Docker", "Observability (Prometheus/Grafana)"],
    capstone: {
      title: "Production Multi-Modal GenAI App with Guardrails, Caching & Evals",
      description: "End-to-end streaming GenAI product with Zod/Pydantic structured outputs, semantic caching, injection guardrails, cost/token telemetry, and automated evals.",
    },
  },
  {
    key: "rag_mastery",
    category: "AI & GenAI",
    label: "RAG & Retrieval Systems",
    defaultRole: "RAG Systems Engineer",
    skills: ["Python", "Embeddings & Semantic Chunking", "Vector Databases", "Hybrid Search & Reranking", "RAG", "Citation Grounding & Guardrails", "Prompt Engineering & Evals", "FastAPI", "Docker"],
    capstone: {
      title: "Enterprise Hybrid-RAG Engine with Reranking & Recall@K Dashboard",
      description: "Document ingestion pipeline comparing fixed vs semantic chunking, BM25 + dense vector hybrid retrieval, cross-encoder reranking, and strict source citations.",
    },
  },
  {
    key: "llm_finetuning",
    category: "AI & GenAI",
    label: "LLMs, Fine-Tuning & Inference",
    defaultRole: "LLM Engineer",
    skills: ["Python", "Machine Learning Fundamentals", "Transformer Internals & Attention", "Tokenization & Context Windows", "PyTorch & Deep Learning", "LoRA / QLoRA Fine-Tuning", "vLLM & Quantization", "Model Evaluation & MLOps", "Docker"],
    capstone: {
      title: "Domain-Adapted LoRA Model Served with Quantized High-Throughput Inference",
      description: "Curated instruction dataset, QLoRA fine-tuning run with tracked loss curves, before/after eval benchmark, and quantized inference API measuring tokens/sec.",
    },
  },
  {
    key: "vector_databases",
    category: "AI & GenAI",
    label: "Vector Databases & Search",
    defaultRole: "Search & Vector DB Engineer",
    skills: ["Python", "SQL", "PostgreSQL", "Embeddings & Semantic Chunking", "Similarity Metrics (Cosine/Dot/L2)", "HNSW & ANN Indexing", "pgvector & Qdrant / Pinecone", "Hybrid Search & Reranking", "Horizontal & Vertical Scaling"],
    capstone: {
      title: "Sharded Multi-Tenant Vector Search Service Benchmarked at 1M Vectors",
      description: "Benchmark comparing exact flat search vs HNSW index recall/latency trade-offs, metadata pre-filtering, tenant isolation, and horizontal shard scaling.",
    },
  },
  // ── System Design (HLD, LLD, Scaling & Distributed Systems)
  {
    key: "hld_system_design",
    category: "System Design",
    label: "High-Level Design (HLD) & Scaling",
    defaultRole: "System Design / Backend Architect",
    skills: ["Networking, DNS & HTTP", "Horizontal & Vertical Scaling", "Load Balancing & CDNs", "Caching & Redis", "Database Sharding & Replication", "Consistent Hashing & Rate Limiting", "Message Queues & Kafka", "CAP Theorem & Consistency", "System Design Case Studies"],
    capstone: {
      title: "Complete HLD Blueprint Suite (URL Shortener, Rate Limiter, Chat & Feed)",
      description: "Four architecture dossiers with traffic estimates (QPS/storage), vertical vs horizontal scaling plan, sequence diagrams, failure modes, and ADRs.",
    },
  },
  {
    key: "lld_ood",
    category: "System Design",
    label: "Low-Level Design (LLD) & OOP",
    defaultRole: "Software Engineer (LLD / OOD)",
    skills: ["OOP Principles & UML", "SOLID Principles", "Design Patterns (Creational/Structural/Behavioral)", "Schema & API Interface Design", "Concurrency & Thread Safety", "LLD Machine Coding (Parking Lot/LRU/Splitwise)", "Testing & QA"],
    capstone: {
      title: "Clean Machine-Coding Portfolio (Parking Lot, Rate Limiter, Splitwise, LRU)",
      description: "Four extensible, pattern-driven LLD implementations demonstrating SOLID boundaries, thread-safe edge cases, UML diagrams, and unit tests.",
    },
  },
  {
    key: "distributed_systems",
    category: "System Design",
    label: "Distributed Systems & Scale",
    defaultRole: "Distributed Systems Engineer",
    skills: ["Horizontal & Vertical Scaling", "CAP Theorem & Consistency", "Database Sharding & Replication", "Consistent Hashing & Rate Limiting", "Message Queues & Kafka", "Distributed Transactions & Sagas", "Idempotency & Distributed Locks", "Observability (Prometheus/Grafana)", "Kubernetes"],
    capstone: {
      title: "Fault-Tolerant Distributed Job Scheduler with Outbox & Idempotency",
      description: "Multi-worker scheduler supporting leader election, idempotent retries, transactional outbox messaging, chaos kill tests, and tracing dashboards.",
    },
  },
  {
    key: "sre_performance",
    category: "System Design",
    label: "SRE & Performance Engineering",
    defaultRole: "Site Reliability Engineer (SRE)",
    skills: ["Linux & Shell Scripting", "Horizontal & Vertical Scaling", "Load Balancing & CDNs", "SLIs, SLOs & Error Budgets", "Performance Testing", "Observability (Prometheus/Grafana)", "Docker", "Kubernetes", "Incident Response & Postmortems"],
    capstone: {
      title: "Production Reliability Lab (SLO Alerts + k6 Bottleneck Optimization)",
      description: "Instrumented API with p95/p99 latency dashboards, error-budget alerts, k6 stress scripts, documented bottleneck fix, and sample blameless postmortem.",
    },
  },
  {
    key: "api_architecture",
    category: "Backend",
    label: "API & Database Architecture",
    defaultRole: "API & Database Architect",
    skills: ["REST APIs", "GraphQL", "gRPC & Protocol Buffers", "SQL", "PostgreSQL", "Database Sharding & Replication", "Security & Auth (OAuth/JWT)", "Caching & Redis", "Testing & QA", "System Design"],
    capstone: {
      title: "Multi-Protocol API Platform with Zero-Downtime SQL Migrations",
      description: "Comparative REST/GraphQL/gRPC service demonstrating cursor pagination, idempotency keys, EXPLAIN ANALYZE index tuning, and expand-contract migrations.",
    },
  },
  {
    key: "dsa_mastery",
    category: "System Design",
    label: "DSA & Coding Interviews",
    defaultRole: "Software Engineer (DSA Track)",
    skills: ["Big-O Complexity Analysis", "Arrays, Hashing & Two Pointers", "Sliding Window & Binary Search", "Stacks, Queues & Linked Lists", "Trees, Tries & Heaps", "Graphs (BFS/DFS/Shortest Path)", "Backtracking & Greedy", "Dynamic Programming"],
    capstone: {
      title: "Pattern-Indexed 150-Problem Interview Playbook Repo",
      description: "Clean multi-pattern solution repository with complexity proofs, dry-run notes, edge-case unit tests, and spaced-repetition revision log.",
    },
  },
];

/**
 * Extra canonical docs URLs for the newly added track skills.
 */
export const EXTRA_TRACK_DOC_URLS = {
  "HTML5/CSS3": "https://developer.mozilla.org/en-US/docs/Learn_web_development",
  Angular: "https://angular.dev/overview",
  "RxJS & Signals": "https://angular.dev/guide/signals",
  "Vue.js": "https://vuejs.org/guide/introduction.html",
  "Machine Learning Fundamentals": "https://scikit-learn.org/stable/user_guide.html",
  "PyTorch & Deep Learning": "https://pytorch.org/tutorials/",
  "Model Evaluation & MLOps": "https://mlflow.org/docs/latest/index.html",
  "React Native & Mobile UI": "https://reactnative.dev/docs/getting-started",
  "Offline Storage & Sync": "https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API",
  "OWASP Top 10 & AppSec": "https://owasp.org/www-project-top-ten/",
  "Network & Cloud Security": "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html",
  // GenAI / RAG / LLM / Vector DBs
  "Structured Outputs & Streaming": "https://ai.google.dev/gemini-api/docs/structured-output",
  "Multimodal LLMs & Safety": "https://owasp.org/www-project-top-10-for-large-language-model-applications/",
  "Embeddings & Semantic Chunking": "https://platform.openai.com/docs/guides/embeddings",
  "Hybrid Search & Reranking": "https://docs.llamaindex.ai/en/stable/examples/retrievers/",
  "Citation Grounding & Guardrails": "https://www.anthropic.com/engineering/building-effective-agents",
  "Transformer Internals & Attention": "https://jalammar.github.io/illustrated-transformer/",
  "Tokenization & Context Windows": "https://huggingface.co/docs/transformers/tokenizer_summary",
  "LoRA / QLoRA Fine-Tuning": "https://huggingface.co/docs/peft/index",
  "vLLM & Quantization": "https://docs.vllm.ai/en/latest/",
  "Similarity Metrics (Cosine/Dot/L2)": "https://qdrant.tech/documentation/concepts/search/",
  "HNSW & ANN Indexing": "https://qdrant.tech/documentation/concepts/indexing/",
  "pgvector & Qdrant / Pinecone": "https://github.com/pgvector/pgvector",
  // HLD / LLD / Scaling / Distributed Systems / DSA
  "Networking, DNS & HTTP": "https://developer.mozilla.org/en-US/docs/Web/HTTP",
  "Horizontal & Vertical Scaling": "https://github.com/donnemartin/system-design-primer#scalability",
  "Load Balancing & CDNs": "https://github.com/donnemartin/system-design-primer#load-balancer",
  "Caching & Redis": "https://redis.io/docs/latest/develop/use/patterns/",
  "Database Sharding & Replication": "https://github.com/donnemartin/system-design-primer#database",
  "Consistent Hashing & Rate Limiting": "https://github.com/donnemartin/system-design-primer#consistent-hashing",
  "Message Queues & Kafka": "https://kafka.apache.org/documentation/",
  "CAP Theorem & Consistency": "https://github.com/donnemartin/system-design-primer#cap-theorem",
  "System Design Case Studies": "https://github.com/donnemartin/system-design-primer",
  "OOP Principles & UML": "https://refactoring.guru/design-patterns",
  "SOLID Principles": "https://en.wikipedia.org/wiki/SOLID",
  "Design Patterns (Creational/Structural/Behavioral)": "https://refactoring.guru/design-patterns/catalog",
  "Schema & API Interface Design": "https://swagger.io/specification/",
  "Concurrency & Thread Safety": "https://docs.oracle.com/javase/tutorial/essential/concurrency/",
  "LLD Machine Coding (Parking Lot/LRU/Splitwise)": "https://github.com/ashishps1/awesome-low-level-design",
  "Distributed Transactions & Sagas": "https://microservices.io/patterns/data/saga.html",
  "Idempotency & Distributed Locks": "https://redis.io/docs/latest/develop/use/patterns/distributed-locks/",
  "SLIs, SLOs & Error Budgets": "https://sre.google/sre-book/service-level-objectives/",
  "Incident Response & Postmortems": "https://sre.google/sre-book/postmortem-culture/",
  "gRPC & Protocol Buffers": "https://grpc.io/docs/what-is-grpc/introduction/",
  "Big-O Complexity Analysis": "https://www.bigocheatsheet.com/",
  "Arrays, Hashing & Two Pointers": "https://neetcode.io/roadmap",
  "Sliding Window & Binary Search": "https://neetcode.io/roadmap",
  "Stacks, Queues & Linked Lists": "https://neetcode.io/roadmap",
  "Trees, Tries & Heaps": "https://neetcode.io/roadmap",
  "Graphs (BFS/DFS/Shortest Path)": "https://neetcode.io/roadmap",
  "Backtracking & Greedy": "https://neetcode.io/roadmap",
  "Dynamic Programming": "https://neetcode.io/roadmap",
};

/**
 * Level-specific calibration helpers so Freshers NEVER get thrown into Staff
 * architecture questions and Seniors NEVER get stuck on "hello world" basics!
 */
export const buildLevelCalibratedDetails = (skillName, levelKey = "intermediate", targetRole = "Software Engineer") => {
  const level = EXPERIENCE_LEVELS[levelKey] ? levelKey : "intermediate";

  const byLevel = {
    fresher: {
      objectives: [
        `Understand the core mental model and everyday syntax of ${skillName} (no skipping fundamentals).`,
        `Build a small, working ${skillName} feature cleanly from scratch without blindly copy-pasting.`,
        `Learn how to read ${skillName} error messages and debug common beginner mistakes calmly.`,
      ],
      exercises: [
        `Create a focused mini-app practicing the 3 most-used ${skillName} features and push it to GitHub.`,
        `Write 3–5 basic automated checks covering happy path and invalid input edge cases.`,
      ],
      criteria: [
        `You can explain how your ${skillName} code works end-to-end without reading from notes.`,
        `Clean README committed explaining setup steps and what you learned.`,
      ],
      videoQuery: `${skillName} for beginners full course crash course hands on`,
      estimatedHours: 6,
    },
    intermediate: {
      objectives: [
        `Apply ${skillName} inside realistic ${targetRole} workflows with clean folder structure and validation.`,
        `Handle errors, loading/edge states, and data contracts reliably.`,
        `Write unit and integration tests proving your ${skillName} implementation actually works.`,
      ],
      exercises: [
        `Build a real feature module using ${skillName} with proper input validation and error handling.`,
        `Add automated tests verifying edge cases and wire them into a repeatable run script.`,
      ],
      criteria: [
        `Feature handles malformed inputs gracefully with clear errors and passing tests.`,
        `Code follows idiomatic ${skillName} best practices reviewed via linter/formatter.`,
      ],
      videoQuery: `${skillName} intermediate project best practices tutorial`,
      estimatedHours: 7,
    },
    mid: {
      objectives: [
        `Optimize ${skillName} performance, caching, and resource usage under realistic traffic.`,
        `Add structured logging, monitoring hooks, and CI/CD quality gates around ${skillName}.`,
        `Articulate when to use ${skillName} — and when a simpler alternative wins.`,
      ],
      exercises: [
        `Benchmark a slow ${skillName} path, apply targeted optimization, and record before/after latency.`,
        `Harden the module with security checks, automated CI tests, and clean documentation.`,
      ],
      criteria: [
        `Measurable before/after improvement documented in your project README.`,
        `CI runs tests and lint automatically with zero flaky failures.`,
      ],
      videoQuery: `${skillName} production best practices performance optimization tutorial`,
      estimatedHours: 8,
    },
    senior: {
      objectives: [
        `Evaluate ${skillName} failure modes, scaling limits, security boundaries, and operational cost.`,
        `Author a crisp Architecture Decision Record (ADR) comparing ${skillName} against 2 alternatives.`,
        `Establish team conventions, observability SLOs, and safe rollout/rollback strategies.`,
      ],
      exercises: [
        `Simulate a realistic failure (timeout, load spike, bad payload) against your ${skillName} setup and verify graceful recovery.`,
        `Write a 1-page ADR detailing trade-offs, bottlenecks, and migration/rollback strategy.`,
      ],
      criteria: [
        `Failure simulation recovers gracefully with alerts/logs capturing root cause.`,
        `ADR clearly justifies architecture decisions with concrete trade-off numbers.`,
      ],
      videoQuery: `${skillName} architecture deep dive scaling failure modes conference talk`,
      estimatedHours: 9,
    },
  };

  const chosen = byLevel[level];
  return {
    ...chosen,
    videoResource: {
      title: `YouTube: ${skillName} (${EXPERIENCE_LEVELS[level].label})`,
      type: "video",
      url: yt(chosen.videoQuery),
    },
    projectResource: {
      title: `GitHub Examples: ${skillName} (${level})`,
      type: "project",
      url: gh(`${skillName} ${level === "fresher" ? "starter project" : "production example"}`),
    },
  };
};

/**
 * Finds the best matching track from explicit track key OR free-text targetRole.
 */
export const resolveRoadmapTrack = ({ techTrack = "", targetRole = "" }) => {
  const keyClean = String(techTrack || "").trim().toLowerCase();
  if (keyClean) {
    const exact = ROADMAP_TRACKS.find((t) => t.key === keyClean);
    if (exact) return exact;
  }

  const roleLow = String(targetRole || "").toLowerCase();
  if (/\bvector\s*(?:db|database|search)|pgvector|qdrant|pinecone|hnsw\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "vector_databases");
  if (/\bfine[- ]?tun|lora|qlora|vllm|inference|transformer\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "llm_finetuning");
  if (/\brag\b|retrieval|chunking|rerank/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "rag_mastery");
  if (/\bgen\s?ai|generative\s+ai\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "genai_engineer");
  if (/\blld\b|low[- ]?level\s+design|machine\s+coding|design\s+patterns|ood\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "lld_ood");
  if (/\bhld\b|high[- ]?level\s+design|system\s+design|horizontal\s+scal|vertical\s+scal\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "hld_system_design");
  if (/\bdistributed\s+system|scalab|saga|consensus\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "distributed_systems");
  if (/\bdsa\b|data\s+structure|algorithm|leetcode|coding\s+interview\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "dsa_mastery");
  if (/\bperformance\s+eng|reliability|slo|sli\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "sre_performance");
  if (/\bapi\s+arch|database\s+arch|grpc|graphql\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "api_architecture");
  if (/\bangular\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "angular");
  if (/\bvue\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "vue");
  if (/\breact\s+native\b|\bflutter\b|\bmobile\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "mobile");
  if (/\bai\s+agent|\bagentic\b|\bllm\b|\brag\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "ai_agents");
  if (/\bai\b|\bml\b|machine\s+learning|deep\s+learning|data\s+scien/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "ai_ml");
  if (/\bdata\s+engineer|\betl\b|\bsql\b|analytics\s+engineer/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "data_engineer");
  if (/\bsdet\b|\bqa\b|test\s+automation|quality\s+assurance/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "qa_sdet");
  if (/\bcyber|\bappsec\b|\bsecurity\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "cybersecurity");
  if (/\bdevops\b|\bsre\b|\bcloud\b|\bkubernetes\b|\bk8s\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "cloud_devops");
  if (/\bgolang\b|\bgo\s+(?:developer|engineer|backend)\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "go_backend");
  if (/\bjava\b|\bspring\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "java_spring");
  if (/\bpython\b|\bfastapi\b|\bdjango\b/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "python_dev");
  if (/\bfront[- ]?end\b|\breact\b|\bui\s+engineer/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "react");
  if (/\bback[- ]?end\b|\bnode\b|\bapi\s+engineer/.test(roleLow)) return ROADMAP_TRACKS.find((t) => t.key === "node_backend");
  return ROADMAP_TRACKS.find((t) => t.key === "mern");
};

/**
 * Slices a track's prerequisite-ordered skills intelligently according to
 * `experienceLevel` and `targetWeeks` so Freshers don't get flooded with staff
 * topics and Seniors don't waste Week 1 on basic Git/HTML syntax!
 */
export const selectSkillsForLevel = (skills = [], levelKey = "intermediate") => {
  if (levelKey === "fresher") {
    // Keep fundamentals first, trim extreme late-stage distributed extras if list is huge
    return skills.slice(0, Math.min(skills.length, 9));
  }
  if (levelKey === "intermediate") {
    // Skip super-basic intro skills only if list is long
    const trimmed = skills.length >= 10
      ? skills.filter((s) => !["HTML5/CSS3"].includes(s))
      : skills;
    return trimmed.slice(0, Math.min(trimmed.length, 10));
  }
  if (levelKey === "mid") {
    // Focus past day-1 basics onto core -> scaling -> production
    const trimmed = skills.length >= 9
      ? skills.filter((s) => !["Git", "HTML5/CSS3"].includes(s))
      : skills;
    return trimmed;
  }
  // Senior: focus directly on depth, scaling, architecture, security & production reliability
  const seniorSkipped = new Set(["Git", "HTML5/CSS3", "JavaScript", "Python"]);
  const filtered = skills.filter((s) => !seniorSkipped.has(s));
  return filtered.length >= 4 ? filtered : skills;
};
