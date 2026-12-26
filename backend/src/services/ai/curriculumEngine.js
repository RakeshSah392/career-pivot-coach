/**
 * curriculumEngine.js
 *
 * Deterministic engine for generating personalized learning roadmaps and
 * tailored portfolio project recommendations from SkillGapAnalysis records.
 *
 * Adheres to:
 * - Curated official documentation and open-source learning resources.
 * - Priority-driven scheduling (HIGH priority gaps sequenced first).
 * - Experience-adapted exercises (junior vs senior candidates).
 * - Production-oriented, non-generic portfolio projects.
 */

import {
  getMentorGuidanceForSkill,
  matchJdResponsibility,
  buildMentorBriefing,
} from "./mentorPlaybook.js";
import {
  EXPERIENCE_LEVELS,
  EXTRA_TRACK_DOC_URLS,
  buildLevelCalibratedDetails,
  resolveRoadmapTrack,
  selectSkillsForLevel,
} from "./roadmapCatalog.js";
import { parseJobDescription } from "./jobParser.js";

// ─── Free Curated Knowledge Catalog ──────────────────────────────────────────

const SKILL_MODULES = {
  Docker: {
    title: "Containerization & Production Docker Workflows",
    category: "Cloud & DevOps",
    resources: [
      {
        title: "Docker Official Documentation & Guides",
        type: "documentation",
        url: "https://docs.docker.com/get-started/",
      },
      {
        title: "Dockerfile Best Practices Guide",
        type: "documentation",
        url: "https://docs.docker.com/develop/develop-images/dockerfile_best-practices/",
      },
    ],
    getObjectives: (isSenior) => [
      "Understand container runtime isolation, cgroups, and namespace concepts.",
      isSenior
        ? "Design optimized multi-stage builds with minimal attack surface and vulnerability scanning."
        : "Write clean Dockerfiles using standard multi-stage builds for frontend and backend.",
      "Manage multi-container compositions with networks, persistent volumes, and healthchecks.",
    ],
    getExercises: (isSenior) => [
      "Containerize an existing Express API and MongoDB instance using Docker Compose.",
      isSenior
        ? "Implement non-root user execution, read-only root filesystems, and health probe auto-restarts."
        : "Implement container layer caching and reduce final image size under 150MB.",
    ],
    getCriteria: () => [
      "Docker Compose boots entire multi-tier stack with a single command.",
      "Final production container image size is verified under 150MB with non-root user.",
      "Container healthchecks report healthy state under automated probe testing.",
    ],
  },

  Kubernetes: {
    title: "Kubernetes Cluster Architecture & Orchestration",
    category: "Cloud & DevOps",
    resources: [
      {
        title: "Kubernetes Official Interactive Basics",
        type: "tutorial",
        url: "https://kubernetes.io/docs/tutorials/kubernetes-basics/",
      },
      {
        title: "Kubernetes Core Concepts & API Reference",
        type: "documentation",
        url: "https://kubernetes.io/docs/concepts/",
      },
    ],
    getObjectives: (isSenior) => [
      "Master Deployments, ReplicaSets, Services (ClusterIP/NodePort), and Ingress controllers.",
      isSenior
        ? "Architect production rolling updates, resource quotas, horizontal pod autoscalers (HPA), and Secrets management."
        : "Deploy containerized applications to local Minikube or Kind clusters.",
    ],
    getExercises: (isSenior) => [
      "Write declarative YAML manifests for Deployments, ConfigMaps, Secrets, and ClusterIP Services.",
      isSenior
        ? "Configure Horizontal Pod Autoscaler (HPA) and test automated scaling under simulated traffic bursts."
        : "Deploy and verify pod self-healing by simulating pod termination.",
    ],
    getCriteria: () => [
      "Manifests successfully deploy to local Minikube/Kind cluster without errors.",
      "Service discovery routes ingress traffic seamlessly across pod replicas.",
      "Zero-downtime rolling update verified during application version upgrade.",
    ],
  },

  AWS: {
    title: "AWS Cloud Fundamentals & Cloud-Native Services",
    category: "Cloud & DevOps",
    resources: [
      {
        title: "AWS Free Tier Documentation & Architecture Center",
        type: "documentation",
        url: "https://aws.amazon.com/architecture/",
      },
      {
        title: "AWS Well-Architected Framework Guide",
        type: "documentation",
        url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html",
      },
    ],
    getObjectives: (isSenior) => [
      "Understand core AWS compute (EC2, ECS, Lambda) and storage (S3, EBS).",
      isSenior
        ? "Design resilient VPC networking with public/private subnets, NAT Gateways, IAM least-privilege roles, and CloudWatch alarms."
        : "Configure S3 bucket policies, IAM users, and deploy backend microservices.",
    ],
    getExercises: () => [
      "Architect a multi-tier infrastructure diagram separating public web tier from private database tier.",
      "Deploy an API using containerized AWS App Runner or local LocalStack cloud emulation.",
    ],
    getCriteria: (isSenior) => [
      isSenior
        ? "Architecture diagram adheres to AWS Well-Architected security principles with production multi-region redundancy and auto-scaling."
        : "Architecture diagram adheres to AWS Well-Architected least-privilege security principles.",
      "Functional deployment verified with automated healthcheck monitoring and structured logging.",
    ],
  },

  Kafka: {
    title: "Event-Driven Architecture & Apache Kafka Streams",
    category: "Databases & Messaging",
    resources: [
      {
        title: "Apache Kafka Quickstart Documentation",
        type: "documentation",
        url: "https://kafka.apache.org/quickstart",
      },
      {
        title: "Confluent Event-Driven Design Fundamentals",
        type: "tutorial",
        url: "https://developer.confluent.io/learn/event-driven-architecture/",
      },
    ],
    getObjectives: (isSenior) => [
      "Grasp distributed log architecture, topics, partitions, consumer groups, and offsets.",
      isSenior
        ? "Implement at-least-once vs exactly-once semantics, dead-letter queues (DLQ), and partition rebalancing strategies."
        : "Produce and consume structured JSON messages across independent services.",
    ],
    getExercises: () => [
      "Spin up Kafka and Zookeeper/KRaft locally via Docker Compose.",
      "Build a producer service that publishes order events and an asynchronous consumer that processes payments.",
    ],
    getCriteria: () => [
      "Message throughput verified across multiple consumer group members.",
      "Failed message consumer gracefully routes poison pills to a Dead Letter Queue without crashing.",
    ],
  },

  "CI/CD": {
    title: "Automated CI/CD Pipelines & Continuous Delivery",
    category: "Cloud & DevOps",
    resources: [
      {
        title: "GitHub Actions Official Workflow Documentation",
        type: "documentation",
        url: "https://docs.github.com/en/actions",
      },
    ],
    getObjectives: (isSenior) => [
      "Design automated test, lint, build, and deployment pipelines.",
      isSenior
        ? "Implement environment branch protection, automated semantic versioning, artifact caching, and security scanning."
        : "Write GitHub Actions workflows triggered on pull requests.",
    ],
    getExercises: () => [
      "Configure a GitHub Actions YAML workflow that runs linting, unit tests, and builds Docker images on pull requests.",
    ],
    getCriteria: () => [
      "Pipeline runs automatically on Git push and reports test status.",
      "Workflow fails and blocks merge when code quality or test thresholds are breached.",
    ],
  },

  TypeScript: {
    title: "Production TypeScript & Type-Safe Architecture",
    category: "Languages",
    resources: [
      {
        title: "TypeScript Handbook & Best Practices",
        type: "documentation",
        url: "https://www.typescriptlang.org/docs/handbook/intro.html",
      },
    ],
    getObjectives: (isSenior) => [
      "Master generics, mapped types, conditional types, and strict null checks.",
      isSenior
        ? "Design end-to-end type safety across API boundaries with Zod schema inference."
        : "Convert existing JavaScript models and controllers to strict TypeScript.",
    ],
    getExercises: () => [
      "Refactor a REST or Express endpoint to use strict request/response DTO interfaces with Zod validation.",
    ],
    getCriteria: () => [
      "Strict mode (`tsc --noImplicitAny`) compiles with zero type errors.",
      "Runtime validation guarantees input types match compile-time contracts.",
    ],
  },

  "Testing & QA": {
    title: "Comprehensive Test Automation & Quality Engineering",
    category: "Engineering Practices",
    resources: [
      {
        title: "Jest Framework Documentation",
        type: "documentation",
        url: "https://jestjs.io/docs/getting-started",
      },
    ],
    getObjectives: () => [
      "Master unit testing, integration testing, mocking, and coverage analysis.",
      "Implement Test-Driven Development (TDD) for critical business calculations.",
    ],
    getExercises: () => [
      "Write unit tests achieving >80% statement coverage on business logic.",
      "Write integration tests simulating real HTTP request-response cycles with in-memory DB.",
    ],
    getCriteria: () => [
      "Test suite executes in CI under 60 seconds with zero flakiness.",
      "Code coverage report verifies >=80% branch coverage on service layer.",
    ],
  },

  Microservices: {
    title: "Microservices Architecture & Distributed System Design",
    category: "Architecture",
    resources: [
      {
        title: "Microservices Architecture Patterns by Chris Richardson",
        type: "documentation",
        url: "https://microservices.io/patterns/index.html",
      },
    ],
    getObjectives: (isSenior) => [
      "Decompose monoliths using domain-driven design bounded contexts.",
      isSenior
        ? "Implement Saga distributed transactions, API Gateways, Circuit Breakers, and distributed tracing."
        : "Implement independent service communication via HTTP and messaging.",
    ],
    getExercises: () => [
      "Design and implement two decoupled services with an API gateway routing traffic between them.",
    ],
    getCriteria: () => [
      "Services deploy independently without shared database dependencies.",
      "Circuit breaker gracefully falls back when a downstream service is simulated offline.",
    ],
  },

  Redis: {
    title: "In-Memory Caching & Distributed Rate Limiting with Redis",
    category: "Databases",
    resources: [
      {
        title: "Redis Official Documentation & Data Structures",
        type: "documentation",
        url: "https://redis.io/docs/",
      },
    ],
    getObjectives: () => [
      "Understand in-memory caching patterns: Cache-Aside, Write-Through, and TTL expiration.",
      "Implement distributed rate limiting, pub/sub messaging, and session stores.",
    ],
    getExercises: () => [
      "Integrate Redis cache-aside caching on high-latency API queries with automated invalidation.",
      "Build a distributed sliding-window rate limiter using Redis atomic commands.",
    ],
    getCriteria: () => [
      "Cached query latency drops by >80% compared to cold database reads.",
      "Rate limiter blocks requests exceeding quota with standard HTTP 429.",
    ],
  },

  // ── AI Agents & LLM Engineering
  "AI Agents": {
    title: "Agentic Workflows, Tool Calling & MCP",
    category: "AI & Data",
    estimatedHours: 10,
    resources: [
      {
        title: "Model Context Protocol (MCP) Official Docs",
        type: "specification",
        url: "https://modelcontextprotocol.io/introduction",
      },
      {
        title: "Anthropic Building Effective Agents Guide",
        type: "documentation",
        url: "https://www.anthropic.com/engineering/building-effective-agents",
      },
    ],
    getObjectives: (isSenior) => [
      "Design tool-calling loops with structured JSON outputs and explicit stop conditions.",
      isSenior
        ? "Architect multi-agent handoffs, retry/circuit-breaker guardrails, token budgets, and observability traces."
        : "Build a single-agent workflow that invokes external APIs safely with schema validation.",
    ],
    getExercises: () => [
      "Build an agent with 3 typed tools (search, calculator, DB lookup) and Zod-validated tool arguments.",
      "Add step-limit guardrails, fallback error handling, and trace logging per tool call.",
    ],
    getCriteria: () => [
      "Agent reliably picks the right tool across 10 test prompts without infinite loops.",
      "Malformed tool outputs are caught, retried, or gracefully surfaced.",
    ],
  },

  RAG: {
    title: "Retrieval-Augmented Generation (RAG) Pipelines",
    category: "AI & Data",
    estimatedHours: 8,
    resources: [
      {
        title: "OpenAI Embeddings & Retrieval Guide",
        type: "documentation",
        url: "https://platform.openai.com/docs/guides/embeddings",
      },
      {
        title: "LlamaIndex Official Documentation",
        type: "documentation",
        url: "https://docs.llamaindex.ai/en/stable/",
      },
    ],
    getObjectives: (isSenior) => [
      "Implement chunking strategies, embeddings generation, and top-k semantic retrieval.",
      isSenior
        ? "Combine hybrid search (BM25 + dense), reranking, citation grounding, and hallucination checks."
        : "Build an end-to-end document Q&A pipeline with source citations.",
    ],
    getExercises: () => [
      "Ingest 20+ markdown/PDF docs with overlapping chunks and build a cited Q&A endpoint.",
      "Measure retrieval recall@5 against a 15-question golden evaluation set.",
    ],
    getCriteria: () => [
      "Every generated answer cites exact source chunks and refuses out-of-scope questions.",
      "Baseline recall@5 and latency metrics are documented in the repo README.",
    ],
  },

  "Vector Databases": {
    title: "Vector Databases & Hybrid Search Indexing",
    category: "AI & Data",
    estimatedHours: 6,
    resources: [
      {
        title: "pgvector Official Documentation",
        type: "documentation",
        url: "https://github.com/pgvector/pgvector",
      },
      {
        title: "Qdrant Documentation",
        type: "documentation",
        url: "https://qdrant.tech/documentation/",
      },
    ],
    getObjectives: () => [
      "Understand cosine similarity, HNSW vs. IVFFlat indexes, and metadata filtering.",
      "Design upsert/delete sync pipelines so vector indexes never go stale.",
    ],
    getExercises: () => [
      "Stand up pgvector or Qdrant via Docker Compose and index 1,000+ document chunks.",
      "Benchmark query latency with vs. without HNSW index and metadata pre-filtering.",
    ],
    getCriteria: () => [
      "Sub-50ms p95 nearest-neighbor retrieval verified on local benchmark.",
      "Metadata filters restrict results cleanly by tenant/document type.",
    ],
  },

  "LangChain / LangGraph": {
    title: "Stateful Orchestration with LangGraph & LangChain",
    category: "AI & Data",
    estimatedHours: 8,
    resources: [
      {
        title: "LangGraph Official Documentation",
        type: "documentation",
        url: "https://langchain-ai.github.io/langgraph/",
      },
    ],
    getObjectives: () => [
      "Model cyclic agent workflows as typed state graphs with conditional edges.",
      "Implement persistence checkpoints and human-in-the-loop approval nodes.",
    ],
    getExercises: () => [
      "Build a research → critique → revise state graph with max-iteration cap and memory checkpoints.",
    ],
    getCriteria: () => [
      "Graph executes end-to-end with resumable state from a checkpoint ID.",
    ],
  },

  "Prompt Engineering & Evals": {
    title: "Prompt Engineering, Guardrails & Automated LLM Evals",
    category: "AI & Data",
    estimatedHours: 6,
    resources: [
      {
        title: "Prompt Engineering Guide",
        type: "documentation",
        url: "https://www.promptingguide.ai/",
      },
    ],
    getObjectives: () => [
      "Apply few-shot prompting, structured JSON schemas, and prompt injection defenses.",
      "Build deterministic + LLM-as-a-judge eval suites to catch regressions.",
    ],
    getExercises: () => [
      "Create a 25-case golden eval dataset and run automated pass/fail scoring across two prompt versions.",
    ],
    getCriteria: () => [
      "Eval harness prints regression diff and blocks prompt changes below threshold.",
    ],
  },

  // ── QA / SDET / Test Automation
  Playwright: {
    title: "End-to-End Test Automation with Playwright",
    category: "QA & Automation",
    estimatedHours: 8,
    resources: [
      {
        title: "Playwright Official Documentation",
        type: "documentation",
        url: "https://playwright.dev/docs/intro",
      },
    ],
    getObjectives: (isSenior) => [
      "Master role-based locators, auto-waiting assertions, fixtures, and trace viewer.",
      isSenior
        ? "Architect Page Object Models, parallel sharding in CI, visual regression, and auth state reuse."
        : "Automate critical user journeys with reliable, flake-free Playwright specs.",
    ],
    getExercises: () => [
      "Write 10+ E2E specs covering login, CRUD, and error states with Page Object Model.",
      "Run Playwright in GitHub Actions with trace/screenshot artifacts uploaded on failure.",
    ],
    getCriteria: () => [
      "Suite passes 3 consecutive runs in headless CI with zero retries needed.",
      "Failure artifacts include full Playwright trace zip.",
    ],
  },

  Selenium: {
    title: "Web UI Automation with Selenium WebDriver",
    category: "QA & Automation",
    estimatedHours: 8,
    resources: [
      {
        title: "Selenium Official Documentation",
        type: "documentation",
        url: "https://www.selenium.dev/documentation/",
      },
    ],
    getObjectives: () => [
      "Use explicit waits, robust CSS/XPath selectors, and Page Object Model cleanly.",
      "Run cross-browser suites using Selenium Grid or Docker containers.",
    ],
    getExercises: () => [
      "Refactor a flaky sleep-based test into explicit WebDriverWait conditions with Page Objects.",
    ],
    getCriteria: () => [
      "Zero Thread.sleep/hard waits in test code; clean HTML report generated.",
    ],
  },

  "API Testing": {
    title: "Automated API & Contract Testing",
    category: "QA & Automation",
    estimatedHours: 6,
    resources: [
      {
        title: "Postman Learning Center",
        type: "tutorial",
        url: "https://learning.postman.com/docs/introduction/overview/",
      },
    ],
    getObjectives: () => [
      "Validate status codes, JSON schemas, auth/RBAC boundaries, and negative edge cases.",
      "Automate API test collections in CI pipelines.",
    ],
    getExercises: () => [
      "Build a REST API suite validating CRUD, invalid payloads (400), and unauthorized access (401/403).",
    ],
    getCriteria: () => [
      "All endpoints verified with schema assertions and CI pass/fail exit code.",
    ],
  },

  "Performance Testing": {
    title: "Load & Performance Testing with k6",
    category: "QA & Automation",
    estimatedHours: 6,
    resources: [
      {
        title: "Grafana k6 Official Documentation",
        type: "documentation",
        url: "https://grafana.com/docs/k6/latest/",
      },
    ],
    getObjectives: () => [
      "Model smoke, load, stress, and spike tests with p95/p99 latency thresholds.",
      "Correlate throughput bottlenecks with CPU, memory, and DB query latency.",
    ],
    getExercises: () => [
      "Write a k6 script ramping to 100 VUs with pass/fail thresholds (p95 < 300ms, error rate < 1%).",
    ],
    getCriteria: () => [
      "Threshold report clearly documents max sustainable RPS and first bottleneck.",
    ],
  },

  "Test Strategy & QA Processes": {
    title: "Shift-Left QA Strategy & Risk-Based Test Planning",
    category: "QA & Automation",
    estimatedHours: 5,
    resources: [
      {
        title: "Martin Fowler Testing Guide",
        type: "documentation",
        url: "https://martinfowler.com/testing/",
      },
    ],
    getObjectives: () => [
      "Design balanced test pyramids (unit/integration/E2E) aligned with release risk.",
      "Write crisp defect reports, entry/exit criteria, and CI quality gates.",
    ],
    getExercises: () => [
      "Draft a 1-page risk-based test strategy for a sample checkout or auth workflow.",
    ],
    getCriteria: () => [
      "Test matrix maps critical risks to automated unit, API, and E2E checks.",
    ],
  },

  // ── Cloud, DevOps & Observability
  Terraform: {
    title: "Infrastructure as Code (IaC) with Terraform",
    category: "Cloud & DevOps",
    estimatedHours: 8,
    resources: [
      {
        title: "Terraform Official Tutorials",
        type: "tutorial",
        url: "https://developer.hashicorp.com/terraform/tutorials",
      },
    ],
    getObjectives: () => [
      "Understand state management, modules, variables, outputs, and remote backends.",
      "Implement plan/apply workflows with drift detection and least-privilege IAM.",
    ],
    getExercises: () => [
      "Author reusable Terraform modules provisioning a VPC, security group, and app service.",
    ],
    getCriteria: () => [
      "`terraform validate`, `fmt`, and `plan` pass cleanly with zero hardcoded secrets.",
    ],
  },

  "Observability (Prometheus/Grafana)": {
    title: "Metrics, Logs & Tracing (Prometheus/Grafana/OTel)",
    category: "Cloud & DevOps",
    estimatedHours: 6,
    resources: [
      {
        title: "Prometheus Official Documentation",
        type: "documentation",
        url: "https://prometheus.io/docs/introduction/overview/",
      },
      {
        title: "OpenTelemetry Documentation",
        type: "documentation",
        url: "https://opentelemetry.io/docs/",
      },
    ],
    getObjectives: () => [
      "Instrument RED metrics (Rate, Errors, Duration) and structured JSON logs.",
      "Configure dashboards and actionable SLO-based alerting.",
    ],
    getExercises: () => [
      "Expose `/metrics` from an API, scrape with Prometheus, and plot p95 latency in Grafana.",
    ],
    getCriteria: () => [
      "Dashboard displays live request rate, error %, and latency histogram.",
    ],
  },

  // ── Modern Frontend
  React: {
    title: "Modern React Patterns & Performance",
    category: "Frontend",
    estimatedHours: 8,
    resources: [
      {
        title: "React Official Documentation",
        type: "documentation",
        url: "https://react.dev/learn",
      },
    ],
    getObjectives: () => [
      "Master hooks, controlled state, effect cleanup, and component composition.",
      "Diagnose unnecessary re-renders using React DevTools Profiler.",
    ],
    getExercises: () => [
      "Build a searchable, filterable dashboard with debounced input, error boundary, and loading skeletons.",
    ],
    getCriteria: () => [
      "Zero stale-closure bugs or memory leaks; clean keyboard navigation.",
    ],
  },

  "Web Accessibility (a11y)": {
    title: "WCAG 2.1 Accessibility & Semantic HTML",
    category: "Frontend",
    estimatedHours: 5,
    resources: [
      {
        title: "MDN Web Accessibility Guide",
        type: "documentation",
        url: "https://developer.mozilla.org/en-US/docs/Web/Accessibility",
      },
    ],
    getObjectives: () => [
      "Apply semantic landmarks, ARIA attributes, focus traps, and color contrast standards.",
      "Run automated axe/Lighthouse audits and manual keyboard-only testing.",
    ],
    getExercises: () => [
      "Audit an existing modal/form flow with keyboard only and fix all critical axe violations.",
    ],
    getCriteria: () => [
      "Lighthouse Accessibility score >=95 with full keyboard tab/Escape support.",
    ],
  },
};

// ─── Skill Prerequisite Dependency Graph ──────────────────────────────────────

const SKILL_DEPENDENCIES = {
  Kubernetes: ["Docker"],
  "Helm / GitOps": ["Docker", "Kubernetes"],
  "Observability (Prometheus/Grafana)": ["Docker"],
  Terraform: ["AWS", "GCP", "Azure"],
  RAG: ["Python", "Vector Databases"],
  "AI Agents": ["Python", "RAG", "Prompt Engineering & Evals"],
  "LangChain / LangGraph": ["Python", "AI Agents"],
  "Prompt Engineering & Evals": ["Python"],
  Playwright: ["JavaScript", "TypeScript", "API Testing"],
  "CI/CD": ["Git", "Testing & QA"],
  "Next.js": ["React"],
  "State Management (Redux/Zustand)": ["React"],
};

// ─── Portfolio Project Catalog ────────────────────────────────────────────────

const PROJECT_BLUEPRINTS = [
  {
    requiredMatchKeys: ["Docker", "Kubernetes", "AWS", "CI/CD"],
    blueprint: {
      title: "Cloud-Native Microservices Deployment & Observability Pipeline",
      description:
        "An enterprise-grade containerized service ecosystem orchestrated on Kubernetes with automated GitHub Actions CI/CD and production monitoring.",
      targetSkills: ["Docker", "Kubernetes", "CI/CD", "AWS"],
      difficulty: "Advanced",
      estimatedHours: 45,
      architectureOverview:
        "Multi-tier containerized architecture comprising an API Gateway, an authentication service, and a business microservice. Orchestrated with Helm/Kubernetes manifests, ingress routing, Prometheus metrics, and automated deployment pipelines.",
      suggestedFeatures: [
        "Multi-stage Dockerfiles achieving sub-100MB production images with non-root execution.",
        "Declarative Kubernetes manifests for Deployments, ClusterIP Services, Ingress, and Secrets.",
        "GitHub Actions CI/CD running automated tests, image vulnerability scans, and cluster rollouts.",
        "Horizontal Pod Autoscaler (HPA) configured to scale pods under simulated traffic loads.",
      ],
      deliverables: [
        "Public GitHub repository with comprehensive README and architectural diagrams.",
        "Fully working Docker Compose and Kubernetes manifest directory.",
        "Automated CI/CD workflow running live tests on pull requests.",
      ],
      completionCriteria: [
        "Zero-downtime rolling deployment verified during release test.",
        "HPA scales pods up from 2 to 6 replicas when load test is triggered.",
      ],
    },
  },
  {
    requiredMatchKeys: ["Kafka", "Redis", "Microservices"],
    blueprint: {
      title: "High-Throughput Event-Driven Transaction Processing Engine",
      description:
        "A distributed asynchronous event streaming platform processing high-volume transactions with decoupled order, payment, and inventory microservices.",
      targetSkills: ["Kafka", "Redis", "Microservices", "System Design"],
      difficulty: "Advanced",
      estimatedHours: 40,
      architectureOverview:
        "Producer services publish domain events to Apache Kafka topics. Consumer microservices asynchronously process events with idempotent writes, Redis cache-aside state management, and dead-letter queues for unprocessable messages.",
      suggestedFeatures: [
        "Distributed message streaming with Apache Kafka partitions and consumer groups.",
        "Redis distributed caching layer cutting database query loads by >70%.",
        "Dead Letter Queue (DLQ) automated retry mechanism for transient network failures.",
        "Distributed tracing and structured logging for complete request observability.",
      ],
      deliverables: [
        "GitHub repository with architecture documentation and Docker Compose setup.",
        "Load testing script (k6 or Artillery) demonstrating >1,000 requests/sec throughput.",
        "Comprehensive integration test suite covering partition rebalancing and DLQ handling.",
      ],
      completionCriteria: [
        "System maintains zero message loss when simulating worker failure.",
        "Redis cache hit ratio verified above 85% during sustained benchmarks.",
      ],
    },
  },
  {
    requiredMatchKeys: ["TypeScript", "Testing & QA", "Node.js"],
    blueprint: {
      title: "Enterprise Type-Safe Backend Platform with TDD & Domain-Driven Design",
      description:
        "A production-grade, strictly typed backend platform built with clean architecture, comprehensive test harnesses, and automated API contract enforcement.",
      targetSkills: ["TypeScript", "Testing & QA", "REST APIs", "Node.js"],
      difficulty: "Intermediate",
      estimatedHours: 30,
      architectureOverview:
        "Layered Hexagonal Architecture separating Domain Entities, Application Use Cases, and Infrastructure Adapters. Fully typed end-to-end with runtime schema inference.",
      suggestedFeatures: [
        "Strict TypeScript compilation (`noImplicitAny`, `strictNullChecks`) across all layers.",
        "Automated test harness with unit, integration, and contract tests exceeding 85% coverage.",
        "Zod validation middleware inferring compile-time types directly from runtime schemas.",
        "Standardized OpenAPI/Swagger documentation generated from TypeScript types.",
      ],
      deliverables: [
        "GitHub repository with continuous integration verifying tests and coverage badges.",
        "Interactive Swagger/OpenAPI documentation page.",
        "Detailed architecture decision records (ADRs) explaining domain design choices.",
      ],
      completionCriteria: [
        "Test suite executes in CI under 45 seconds with >=85% branch coverage.",
        "Zero TypeScript compilation warnings or any types in production source code.",
      ],
    },
  },
  {
    requiredMatchKeys: ["AI Agents", "RAG", "Vector Databases", "LangChain / LangGraph", "Prompt Engineering & Evals"],
    blueprint: {
      title: "Cited RAG + Tool-Calling AI Agent with Automated Evals",
      description:
        "A production-style agentic assistant that retrieves grounded knowledge from a vector store, invokes typed tools with Zod validation, and tracks accuracy via an automated eval suite.",
      targetSkills: ["AI Agents", "RAG", "Vector Databases", "Prompt Engineering & Evals"],
      difficulty: "Advanced",
      estimatedHours: 40,
      architectureOverview:
        "Ingestion pipeline chunks and embeds docs into pgvector/Qdrant. An agent orchestrator enforces max-step limits, structured JSON tool calls, citation grounding, and logs token usage & eval metrics.",
      suggestedFeatures: [
        "Hybrid retrieval (keyword + vector similarity) with verbatim source citations.",
        "Typed tool-calling loop with schema validation and graceful fallback on errors.",
        "25-case golden evaluation dataset measuring recall@5 and answer faithfulness.",
        "Token usage, latency, and cost-per-query logging dashboard.",
      ],
      deliverables: [
        "GitHub repository with ingestion script, agent API, and Docker Compose setup.",
        "Eval benchmark report comparing prompt v1 vs. prompt v2.",
        "Short architecture diagram and prompt-injection guardrail tests.",
      ],
      completionCriteria: [
        "Agent passes >=85% of golden eval cases with zero fabricated citations.",
        "Refuses out-of-scope or prompt-injection test cases reliably.",
      ],
    },
  },
  {
    requiredMatchKeys: ["Playwright", "Selenium", "API Testing", "Performance Testing", "Test Strategy & QA Processes"],
    blueprint: {
      title: "Unified Shift-Left QA Automation Suite (UI + API + Load in CI)",
      description:
        "A resilient multi-layer quality automation framework combining Playwright E2E tests, schema-validated API tests, and k6 load benchmarks wired into GitHub Actions.",
      targetSkills: ["Playwright", "API Testing", "Performance Testing", "CI/CD"],
      difficulty: "Intermediate",
      estimatedHours: 32,
      architectureOverview:
        "Page Object Model UI layer paired with fast API contract checks and k6 smoke/load thresholds. CI runs tests in parallel with trace zip artifacts uploaded automatically on failure.",
      suggestedFeatures: [
        "Flake-free Playwright specs with role-based locators and reusable auth fixtures.",
        "API integration suite verifying positive, negative (400), and RBAC (401/403) cases.",
        "k6 performance script asserting p95 latency and error-rate SLO thresholds.",
        "Automated GitHub Actions pipeline publishing HTML reports & failure traces.",
      ],
      deliverables: [
        "Public GitHub repo with sample app, test pyramid matrix, and CI workflow.",
        "1-page Risk-Based Test Strategy README documenting coverage decisions.",
      ],
      completionCriteria: [
        "3 consecutive green CI runs with zero retries required.",
        "k6 report documents sustainable RPS and bottleneck analysis.",
      ],
    },
  },
];

/**
 * Fallback official-docs resolver for arbitrary skills (no broken guesses).
 */
const VERIFIED_DOC_URLS = {
  Python: "https://docs.python.org/3/",
  JavaScript: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
  Java: "https://docs.oracle.com/en/java/",
  Go: "https://go.dev/doc/",
  Rust: "https://doc.rust-lang.org/book/",
  SQL: "https://www.postgresql.org/docs/current/tutorial.html",
  PostgreSQL: "https://www.postgresql.org/docs/",
  MongoDB: "https://www.mongodb.com/docs/",
  MySQL: "https://dev.mysql.com/doc/",
  "Node.js": "https://nodejs.org/docs/latest/api/",
  "Express.js": "https://expressjs.com/",
  FastAPI: "https://fastapi.tiangolo.com/",
  Django: "https://docs.djangoproject.com/",
  "Spring Boot": "https://spring.io/projects/spring-boot",
  GraphQL: "https://graphql.org/learn/",
  "Next.js": "https://nextjs.org/docs",
  "Vue.js": "https://vuejs.org/guide/introduction.html",
  Angular: "https://angular.dev/overview",
  Git: "https://git-scm.com/doc",
  GCP: "https://cloud.google.com/docs",
  Azure: "https://learn.microsoft.com/en-us/azure/",
  "Helm / GitOps": "https://helm.sh/docs/",
  "Linux & Shell Scripting": "https://www.gnu.org/software/bash/manual/",
  "Security & Auth (OAuth/JWT)": "https://owasp.org/www-project-top-ten/",
  "Data Pipelines & ETL": "https://airflow.apache.org/docs/",
  "System Design": "https://github.com/donnemartin/system-design-primer",
  "State Management (Redux/Zustand)": "https://redux-toolkit.js.org/introduction/getting-started",
  "Build Tools (Vite/Webpack)": "https://vite.dev/guide/",
  "Mobile Testing (Appium)": "https://appium.io/docs/en/latest/",
  ...EXTRA_TRACK_DOC_URLS,
};

const createDynamicModule = (skillName, category, isSenior) => {
  const verifiedUrl = VERIFIED_DOC_URLS[skillName];
  return {
    title: `${skillName} Practical Mastery & Application`,
    category: category || "Specialized Technology",
    estimatedHours: 6,
    resources: [
      {
        title: `${skillName} Official Documentation & Guides`,
        type: "documentation",
        url:
          verifiedUrl ||
          `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(skillName)}`,
      },
    ],
    getObjectives: () => [
      `Master fundamental syntax, patterns, and architectural conventions of ${skillName}.`,
      isSenior
        ? `Evaluate ${skillName} trade-offs, performance characteristics, and production deployment considerations.`
        : `Apply ${skillName} in hands-on code modules solving practical business problems.`,
    ],
    getExercises: () => [
      `Build an isolated prototype demonstrating core ${skillName} capabilities.`,
      `Write automated tests verifying correct edge-case handling with ${skillName}.`,
    ],
    getCriteria: (seniorFlag) => [
      seniorFlag
        ? `Production deployment checklist and automated test harness verify ${skillName} stability at scale.`
        : `Working code implementation of ${skillName} committed to version control.`,
      `Test harness verifies stability and expected behavior across edge scenarios.`,
    ],
  };
};

/**
 * Dependency-aware ordering: keeps HIGH priority gaps early while placing
 * prerequisites before dependent skills whenever both appear in the gap list.
 */
const orderGapsWithDependencies = (gapEvaluations = []) => {
  const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  const byName = new Map(gapEvaluations.map((g) => [g.skill, g]));
  const baseSorted = [...gapEvaluations].sort(
    (a, b) => (priorityOrder[a.gapPriority] ?? 2) - (priorityOrder[b.gapPriority] ?? 2)
  );

  const visited = new Set();
  const visiting = new Set();
  const result = [];

  const visit = (gap) => {
    if (visited.has(gap.skill) || visiting.has(gap.skill)) return;
    visiting.add(gap.skill);
    const deps = SKILL_DEPENDENCIES[gap.skill] || [];
    for (const depName of deps) {
      const depGap = byName.get(depName);
      if (depGap) visit(depGap);
    }
    visiting.delete(gap.skill);
    visited.add(gap.skill);
    result.push(gap);
  };

  for (const gap of baseSorted) {
    visit(gap);
  }
  return result;
};

/**
 * Generates a full LearningRoadmap payload from candidate profile and skill gap analysis.
 *
 * @param {object} params
 * @param {object} params.candidate - CandidateProfile Mongoose document
 * @param {object} params.analysis - SkillGapAnalysis Mongoose document
 * @param {number} [params.targetWeeks] - Optional desired duration (1–16 weeks)
 * @param {number} [params.hoursPerWeek=8] - Study budget per week (2–40 hours)
 * @returns {object} Structured roadmap ready for persistence
 */
export const generateRoadmapFromAnalysis = ({
  candidate,
  analysis,
  targetWeeks,
  hoursPerWeek = 8,
}) => {
  const isSenior = (candidate.yearsOfExperience || 0) >= 5;
  const evaluations = analysis.skillEvaluations || [];

  // 1. Identify gap skills and sort with real dependency ordering
  const gapEvaluations = evaluations.filter((e) => e.gapPriority !== "NONE");
  const sortedGaps = orderGapsWithDependencies(gapEvaluations);

  // Determine how many skills fit comfortably per week based on hoursPerWeek
  const skillsPerWeek =
    hoursPerWeek >= 18 ? 3 : hoursPerWeek >= 10 ? 2 : 1;
  const maxWeeks = targetWeeks
    ? Math.max(1, Math.min(16, targetWeeks))
    : 12;

  const milestones = [];

  const responsibilities = analysis.jobRequirements?.responsibilities || [];
  const demonstratedSkills = evaluations
    .filter((e) => e.status === "demonstrated")
    .map((e) => e.skill);
  const { mentorOpeningLetter, executionPlaybook } = buildMentorBriefing({
    targetRole: analysis.targetRole,
    targetCompany: analysis.targetCompany || "",
    matchScore: analysis.summary?.matchScore || 0,
    demonstratedSkills,
    missingSkills: sortedGaps.map((g) => g.skill),
    responsibilities,
    yearsOfExperience: candidate.yearsOfExperience || 0,
  });

  if (sortedGaps.length === 0) {
    const sysMentor = getMentorGuidanceForSkill("System Design", analysis.targetRole);
    milestones.push({
      weekNumber: 1,
      title: "Advanced System Scalability & Production Architecture",
      focusSkills: ["System Design", "Architecture"],
      dependencies: [],
      estimatedHours: Math.min(hoursPerWeek, 10),
      priority: "HIGH",
      jdAlignment: responsibilities[0]
        ? `Matches JD requirement: "${responsibilities[0].slice(0, 140)}"`
        : `Depth track for ${analysis.targetRole}`,
      mentorNote: sysMentor.mentorNote,
      productionTraps: sysMentor.productionTraps,
      interviewQuestions: sysMentor.interviewQuestions,
      exampleProject: sysMentor.exampleProject,
      learningObjectives: [
        "Review production latency profiling, distributed tracing, and disaster recovery.",
        "Perform architectural audit of existing systems to optimize bottlenecks.",
      ],
      practicalExercises: [
        "Conduct load testing and benchmark 99th-percentile response times under stress.",
        "Document an Architecture Decision Record (ADR) for multi-region failover.",
      ],
      freeResources: [
        {
          title: "System Design Primer by Donne Martin",
          type: "documentation",
          url: "https://github.com/donnemartin/system-design-primer",
        },
        sysMentor.videoResource,
        sysMentor.projectResource,
      ],
      completionCriteria: [
        "Published comprehensive ADR documenting scalability optimizations.",
      ],
      status: "pending",
      proofLink: "",
      proofNotes: "",
      proofSubmittedAt: null,
      completedAt: null,
    });
  } else {
    let currentWeek = 1;

    for (let i = 0; i < sortedGaps.length; i += skillsPerWeek) {
      if (currentWeek > maxWeeks) break;

      const batch = sortedGaps.slice(i, i + skillsPerWeek);
      const primaryGap = batch[0];
      const skillsInWeek = batch.map((g) => g.skill);

      const modules = batch.map(
        (g) =>
          SKILL_MODULES[g.skill] ||
          createDynamicModule(g.skill, g.category, isSenior)
      );

      const primaryMentor = getMentorGuidanceForSkill(primaryGap.skill, analysis.targetRole);
      const jdAlignment = matchJdResponsibility(skillsInWeek, responsibilities);

      const title =
        skillsInWeek.length > 1
          ? `Week ${currentWeek}: ${skillsInWeek.join(" & ")}`
          : `Week ${currentWeek}: ${modules[0].title}`;

      const objectives = modules.flatMap((m, idx) =>
        m.getObjectives(isSenior).slice(0, idx === 0 ? 3 : 2)
      );
      const exercises = modules.flatMap((m, idx) =>
        m.getExercises(isSenior).slice(0, idx === 0 ? 2 : 1)
      );
      const criteria = modules.flatMap((m, idx) =>
        m.getCriteria(isSenior).slice(0, idx === 0 ? 2 : 1)
      );
      const docResources = modules.flatMap((m, idx) =>
        m.resources.slice(0, idx === 0 ? 2 : 1)
      );
      // Always include targeted YouTube video + GitHub example project alongside official docs
      const resources = [
        ...docResources,
        primaryMentor.videoResource,
        primaryMentor.projectResource,
      ];

      const deps = Array.from(
        new Set(
          skillsInWeek.flatMap((s) => SKILL_DEPENDENCIES[s] || [])
        )
      ).filter((d) => !skillsInWeek.includes(d) && sortedGaps.some((g) => g.skill === d));

      const estimatedHours = Math.max(
        4,
        Math.min(
          hoursPerWeek + 2,
          modules.reduce((acc, m) => acc + (m.estimatedHours || 6), 0)
        )
      );

      milestones.push({
        weekNumber: currentWeek,
        title,
        focusSkills: skillsInWeek,
        dependencies: deps,
        estimatedHours,
        priority: primaryGap.gapPriority,
        jdAlignment,
        mentorNote: primaryMentor.mentorNote,
        productionTraps: primaryMentor.productionTraps,
        interviewQuestions: primaryMentor.interviewQuestions,
        exampleProject: primaryMentor.exampleProject,
        learningObjectives: objectives,
        practicalExercises: exercises,
        freeResources: resources,
        completionCriteria: criteria,
        status: "pending",
        proofLink: "",
        proofNotes: "",
        proofSubmittedAt: null,
        completedAt: null,
      });

      currentWeek++;
    }
  }

  // 2. Select / Synthesize Portfolio Projects (ranked by overlap count with gap skills)
  const gapSkillNames = sortedGaps.map((g) => g.skill);
  const gapSkillSet = new Set(gapSkillNames.map((g) => g.toLowerCase()));
  const highSkillSet = new Set(
    sortedGaps.filter((g) => g.gapPriority === "HIGH").map((g) => g.skill.toLowerCase())
  );

  const scoredBlueprints = PROJECT_BLUEPRINTS.map((bp) => {
    let score = 0;
    let matches = 0;
    for (const key of bp.requiredMatchKeys) {
      const k = key.toLowerCase();
      if (gapSkillSet.has(k)) {
        matches++;
        score += highSkillSet.has(k) ? 3 : 1;
      }
    }
    return { bp, matches, score };
  })
    .filter((item) => item.matches > 0)
    .sort((a, b) => b.score - a.score || b.matches - a.matches);

  const makeProjectResources = (title, targetSkills = []) => {
    const skillsStr = targetSkills.slice(0, 3).join(" ");
    return [
      {
        title: `YouTube Build Guide: ${skillsStr || title}`,
        type: "video",
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${skillsStr} full project tutorial production architecture`)}`,
      },
      {
        title: `GitHub Reference Projects: ${skillsStr || title}`,
        type: "project",
        url: `https://github.com/search?q=${encodeURIComponent(`${skillsStr} production boilerplate`)}&type=repositories&s=stars&o=desc`,
      },
    ];
  };

  const matchedProjects = scoredBlueprints.slice(0, 2).map(({ bp }) => ({
    ...bp.blueprint,
    resources: makeProjectResources(bp.blueprint.title, bp.blueprint.targetSkills),
    proofLink: "",
    proofNotes: "",
    proofSubmittedAt: null,
  }));

  if (matchedProjects.length === 0) {
    const primarySkills = gapSkillNames.slice(0, 3);
    matchedProjects.push({
      title: `${analysis.targetRole} Showcase Portfolio Project`,
      description: `A production-ready application specifically designed to demonstrate hands-on competence in ${primarySkills.join(", ")}.`,
      targetSkills: primarySkills.length > 0 ? primarySkills : ["Software Architecture"],
      difficulty: isSenior ? "Advanced" : "Intermediate",
      estimatedHours: isSenior ? 35 : 25,
      architectureOverview: `Modular architecture highlighting clear separation of concerns, containerization, and structured testing around ${primarySkills.join(" and ")}.`,
      suggestedFeatures: [
        `Core business logic demonstrating ${primarySkills[0] || "core patterns"}.`,
        "Robust input validation, structured logging, and automated error handling.",
        "Containerized development environment with automated test suites.",
      ],
      deliverables: [
        "GitHub repository with architecture documentation and runnable demo instructions.",
        "Test report demonstrating solid coverage over key business paths.",
      ],
      completionCriteria: [
        "Project runs locally with a single setup command.",
        "Automated tests verify core functionality with zero manual configuration.",
      ],
      resources: makeProjectResources(analysis.targetRole, primarySkills),
      proofLink: "",
      proofNotes: "",
      proofSubmittedAt: null,
    });
  }

  return {
    candidateId: candidate._id,
    candidateEmail: candidate.email,
    analysisId: analysis._id,
    generationMode: "analysis",
    experienceLevel: isSenior ? "senior" : (candidate.yearsOfExperience || 0) >= 3 ? "mid" : (candidate.yearsOfExperience || 0) >= 1 ? "intermediate" : "fresher",
    techTrack: analysis.roleDomain || "fullstack",
    targetRole: analysis.targetRole,
    targetCompany: analysis.targetCompany || "",
    roleDomain: analysis.roleDomain || "fullstack",
    durationWeeks: milestones.length,
    hoursPerWeek,
    totalMilestones: milestones.length,
    completedMilestones: 0,
    progressPercentage: 0,
    status: "active",
    mentorOpeningLetter,
    executionPlaybook,
    milestones,
    portfolioProjects: matchedProjects,
    metadata: {
      engine: "master-engineer-curriculum-engine-v4",
      isAiGenerated: false,
      transparencyNotice: `Tailored strictly to ${analysis.targetRole} & your pasted JD with prerequisite ordering, 30+ yr engineering mentor notes, YouTube study links, and hands-on example projects.`,
      generatedAt: new Date(),
    },
  };
};

/**
 * Generates a level-calibrated (`fresher` | `intermediate` | `mid` | `senior`)
 * Learning Roadmap for ANY role/stack directly — no prior Skill Gap Analysis required!
 *
 * Strictly verifies prerequisites, skips overly basic topics for Seniors, skips
 * premature staff architecture for Freshers, and optionally incorporates skills
 * extracted from a pasted Job Description.
 */
export const generateCustomRoadmap = ({
  candidate,
  targetRole = "",
  techTrack = "",
  experienceLevel = "intermediate",
  jobDescription = "",
  customSkills = [],
  targetWeeks,
  hoursPerWeek = 10,
}) => {
  const levelKey = EXPERIENCE_LEVELS[experienceLevel] ? experienceLevel : "intermediate";
  const levelMeta = EXPERIENCE_LEVELS[levelKey];
  const isSenior = levelKey === "senior" || levelKey === "mid";
  const track = resolveRoadmapTrack({ techTrack, targetRole });
  const effectiveRole = String(targetRole || "").trim() || track.defaultRole;

  let jdResponsibilities = [];
  let jdSkills = [];
  if (String(jobDescription || "").trim().length >= 25) {
    const parsedJd = parseJobDescription(effectiveRole, jobDescription);
    jdResponsibilities = parsedJd.responsibilities || [];
    jdSkills = [...new Set([...(parsedJd.requiredSkills || []), ...(parsedJd.preferredSkills || [])])];
  }

  // Merge user-requested / JD skills on top of the verified track order (zero duplicates)
  const rawSkills = customSkills.length > 0
    ? customSkills
    : jdSkills.length >= 3
    ? [...new Set([...selectSkillsForLevel(track.skills, levelKey).slice(0, 4), ...jdSkills])]
    : selectSkillsForLevel(track.skills, levelKey);

  const orderedSkills = [];
  const seen = new Set();
  for (const s of rawSkills) {
    const k = String(s || "").trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    orderedSkills.push(String(s).trim());
  }

  const maxWeeks = targetWeeks ? Math.max(1, Math.min(16, targetWeeks)) : 12;
  const skillsPerWeek = hoursPerWeek >= 18 ? 2 : 1;
  const milestones = [];
  let weekNum = 1;

  for (let i = 0; i < orderedSkills.length && weekNum <= maxWeeks; i += skillsPerWeek) {
    const batch = orderedSkills.slice(i, i + skillsPerWeek);
    const primarySkill = batch[0];
    const moduleDef = SKILL_MODULES[primarySkill] || createDynamicModule(primarySkill, track.label, isSenior);
    const levelDetails = buildLevelCalibratedDetails(primarySkill, levelKey, effectiveRole);
    const mentor = getMentorGuidanceForSkill(primarySkill, effectiveRole);
    const jdAlignment = jdResponsibilities.length > 0
      ? matchJdResponsibility(batch, jdResponsibilities)
      : `${levelMeta.label} track · ${track.label}`;

    const docUrl = VERIFIED_DOC_URLS[primarySkill];
    const baseDocs = moduleDef.resources && moduleDef.resources.length > 0
      ? moduleDef.resources.slice(0, 1)
      : [
          {
            title: `${primarySkill} Official Documentation`,
            type: "documentation",
            url: docUrl || `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(primarySkill)}`,
          },
        ];

    milestones.push({
      weekNumber: weekNum,
      title: batch.length > 1
        ? `Week ${weekNum}: ${batch.join(" & ")}`
        : `Week ${weekNum}: ${primarySkill} (${levelMeta.difficulty})`,
      focusSkills: batch,
      dependencies: (SKILL_DEPENDENCIES[primarySkill] || []).filter((d) => orderedSkills.includes(d)),
      estimatedHours: Math.max(4, Math.min(hoursPerWeek + 2, levelDetails.estimatedHours * batch.length)),
      priority: weekNum <= 3 ? "HIGH" : weekNum <= 6 ? "MEDIUM" : "LOW",
      jdAlignment,
      mentorNote: mentor.mentorNote,
      productionTraps: mentor.productionTraps,
      interviewQuestions: mentor.interviewQuestions,
      exampleProject: mentor.exampleProject,
      learningObjectives: levelDetails.objectives,
      practicalExercises: levelDetails.exercises,
      freeResources: [...baseDocs, levelDetails.videoResource, levelDetails.projectResource],
      completionCriteria: levelDetails.criteria,
      status: "pending",
      proofLink: "",
      proofNotes: "",
      proofSubmittedAt: null,
      completedAt: null,
    });
    weekNum++;
  }

  const { mentorOpeningLetter, executionPlaybook } = buildMentorBriefing({
    targetRole: `${effectiveRole} (${levelMeta.label})`,
    targetCompany: "",
    matchScore: 0,
    demonstratedSkills: candidate?.skills?.slice(0, 4) || [],
    missingSkills: orderedSkills.slice(0, 6),
    responsibilities: jdResponsibilities,
    yearsOfExperience: levelKey === "senior" ? 6 : levelKey === "mid" ? 4 : levelKey === "intermediate" ? 2 : 0,
  });

  const capstoneSkills = orderedSkills.slice(0, 4);
  const portfolioProjects = [
    {
      title: track.capstone.title,
      description: `${track.capstone.description} Calibrated for ${levelMeta.label} (${levelMeta.tone})`,
      targetSkills: capstoneSkills,
      difficulty: levelMeta.projectDifficulty,
      estimatedHours: levelKey === "fresher" ? 24 : levelKey === "senior" ? 45 : 32,
      architectureOverview: `Prerequisite-ordered ${track.label} architecture applying ${capstoneSkills.join(", ")} with clean separation of concerns, automated tests, and a crisp README.`,
      suggestedFeatures: [
        `Clean end-to-end feature flow demonstrating ${capstoneSkills.slice(0, 2).join(" & ")}.`,
        levelKey === "fresher"
          ? "Clear validation, helpful error states, and responsive UI."
          : "Automated testing, structured logging, and reproducible Docker/CI setup.",
        "Well-documented README explaining decisions, trade-offs, and how to run locally.",
      ],
      deliverables: [
        "Public GitHub repository with architecture notes and setup guide.",
        levelKey === "senior"
          ? "1-page Architecture Decision Record (ADR) covering bottlenecks and failure modes."
          : "Working demo or test-report screenshot verified with zero manual setup hacks.",
      ],
      completionCriteria: [
        "Runs cleanly from scratch using README instructions.",
        "Core paths verified by automated tests.",
      ],
      resources: [
        {
          title: `YouTube Build Guide: ${track.label}`,
          type: "video",
          url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${track.label} ${levelKey} full project tutorial`)}`,
        },
        {
          title: `GitHub Reference Repos: ${track.label}`,
          type: "project",
          url: `https://github.com/search?q=${encodeURIComponent(`${track.defaultRole} starter project`)}&type=repositories&s=stars&o=desc`,
        },
      ],
      proofLink: "",
      proofNotes: "",
      proofSubmittedAt: null,
    },
  ];

  return {
    candidateId: candidate._id,
    candidateEmail: candidate.email,
    analysisId: null,
    generationMode: "custom",
    experienceLevel: levelKey,
    techTrack: track.key,
    targetRole: effectiveRole,
    targetCompany: "",
    roleDomain: track.key,
    durationWeeks: milestones.length,
    hoursPerWeek,
    totalMilestones: milestones.length,
    completedMilestones: 0,
    progressPercentage: 0,
    status: "active",
    mentorOpeningLetter: `${levelMeta.tone} ${mentorOpeningLetter}`,
    executionPlaybook,
    milestones,
    portfolioProjects,
    metadata: {
      engine: "master-engineer-curriculum-engine-v4",
      isAiGenerated: false,
      transparencyNotice: `Custom ${levelMeta.label} roadmap for ${effectiveRole} (${track.label}) with official documentation, level-matched YouTube videos, and hands-on GitHub example projects.`,
      generatedAt: new Date(),
    },
  };
};
