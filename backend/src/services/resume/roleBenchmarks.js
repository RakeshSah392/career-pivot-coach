/**
 * roleBenchmarks.js
 *
 * Curated industry hiring benchmarks used automatically when a candidate runs
 * the ATS Score Checker WITHOUT pasting a specific Job Description.
 *
 * Each role separates:
 *  - `required`: must-have core skills (weighted 2x)
 *  - `preferred`: nice-to-have skills (weighted 1x)
 *  - `responsibilities`: typical expectations for semantic coverage
 */

const ROLE_BENCHMARKS = [
  {
    key: "mern_fullstack",
    label: "MERN / Full-Stack Developer",
    matchTitle: /\b(mern|full[- ]?stack|mean|web\s+developer)\b/i,
    matchResume: /\b(mongodb|express|react|node\.?js|next\.?js|mern)\b/gi,
    required: ["JavaScript", "React", "Node.js", "Express.js", "MongoDB", "REST APIs", "Git"],
    preferred: ["TypeScript", "Next.js", "PostgreSQL", "Redis", "Docker", "CI/CD", "Testing & QA"],
    responsibilities: [
      "Build responsive frontend interfaces and reusable UI components with React.",
      "Design and implement secure REST APIs and backend services with Node.js and Express.",
      "Model collections, indexes, and queries efficiently in MongoDB.",
      "Write automated tests, use Git workflows, and deploy containerized web applications.",
    ],
  },
  {
    key: "frontend",
    label: "Frontend React Engineer",
    matchTitle: /\b(front[- ]?end|ui\s+engineer|react\s+developer|vue|angular)\b/i,
    matchResume: /\b(react|next\.?js|tailwind|redux|zustand|css|html|vite|webpack|vue|angular)\b/gi,
    required: ["JavaScript", "TypeScript", "React", "HTML/CSS", "REST APIs", "Git"],
    preferred: ["Next.js", "State Management (Redux/Zustand)", "Accessibility", "Testing & QA", "Playwright", "CI/CD"],
    responsibilities: [
      "Architect accessible, responsive, high-performance web applications.",
      "Manage client state, API integration, and rendering performance cleanly.",
      "Ensure cross-browser quality with automated component and E2E testing.",
    ],
  },
  {
    key: "backend_node",
    label: "Backend Node.js Engineer",
    matchTitle: /\b(back[- ]?end|api\s+engineer|node\.?js\s+developer)\b/i,
    matchResume: /\b(node\.?js|express|nestjs|fastify|rest\s+api|graphql|redis|postgres|mongodb|kafka)\b/gi,
    required: ["JavaScript", "Node.js", "REST APIs", "SQL", "Security & Auth (OAuth/JWT)", "Git"],
    preferred: ["TypeScript", "PostgreSQL", "MongoDB", "Redis", "Docker", "CI/CD", "Microservices", "Testing & QA"],
    responsibilities: [
      "Engineer reliable, low-latency APIs, authentication, and background jobs.",
      "Optimize database schemas, indexes, caching, and transactional integrity.",
      "Ship tested, observable services with graceful error handling and CI/CD.",
    ],
  },
  {
    key: "java_backend",
    label: "Java / Spring Boot Engineer",
    matchTitle: /\b(java|spring\s*boot|j2ee)\b/i,
    matchResume: /\b(java|spring\s*boot|hibernate|maven|gradle|jpa|microservices)\b/gi,
    required: ["Java", "Spring Boot", "REST APIs", "SQL", "Git", "Testing & QA"],
    preferred: ["PostgreSQL", "Microservices", "Kafka", "Redis", "Docker", "Kubernetes", "CI/CD"],
    responsibilities: [
      "Design maintainable enterprise microservices with Java and Spring Boot.",
      "Build transactional SQL persistence layers and RESTful API contracts.",
      "Automate unit/integration testing, container builds, and cloud deployments.",
    ],
  },
  {
    key: "go_backend",
    label: "Go Backend Engineer",
    matchTitle: /\b(golang|go\s+developer|go\s+engineer|go\s+backend)\b/i,
    matchResume: /\b(golang|gin|fiber|grpc|goroutine|protobuf)\b/gi,
    required: ["Go", "REST APIs", "SQL", "Docker", "Git", "Microservices"],
    preferred: ["PostgreSQL", "Redis", "Kafka", "Kubernetes", "AWS", "CI/CD", "Observability (Prometheus/Grafana)"],
    responsibilities: [
      "Build high-concurrency, memory-efficient distributed services in Go.",
      "Instrument metrics, structured logs, and reliable graceful shutdowns.",
      "Deploy containerized microservices with automated CI/CD and load testing.",
    ],
  },
  {
    key: "cloud_devops",
    label: "Cloud / DevOps Engineer",
    matchTitle: /\b(devops|sre|platform\s+engineer|cloud\s+engineer|infrastructure|site\s+reliability)\b/i,
    matchResume: /\b(kubernetes|k8s|terraform|helm|jenkins|prometheus|grafana|ansible|vpc|iam|eks|ecs)\b/gi,
    required: ["Docker", "Kubernetes", "AWS", "CI/CD", "Linux & Shell Scripting", "Git"],
    preferred: ["Terraform", "Helm / GitOps", "Observability (Prometheus/Grafana)", "Security & Auth (OAuth/JWT)", "Python"],
    responsibilities: [
      "Automate infrastructure as code, container orchestration, and zero-downtime deployments.",
      "Manage cloud networking, least-privilege IAM, monitoring, and alerting SLOs.",
      "Eliminate manual operational toil through reliable CI/CD pipelines.",
    ],
  },
  {
    key: "ai_agents",
    label: "Python / AI Agents Engineer",
    matchTitle: /\b(ai\s+engineer|ai\s+agent|agentic|llm|genai|machine\s+learning|ml\s+engineer|rag)\b/i,
    matchResume: /\b(langchain|langgraph|rag|pinecone|qdrant|pgvector|openai|gemini|llm|pytorch|vector\s+database|embeddings)\b/gi,
    required: ["Python", "AI Agents", "RAG", "Prompt Engineering & Evals", "REST APIs", "Git"],
    preferred: ["FastAPI", "Vector Databases", "LangChain / LangGraph", "Docker", "SQL", "Testing & QA"],
    responsibilities: [
      "Build reliable tool-calling AI agents and grounded RAG retrieval pipelines.",
      "Design automated evaluation datasets measuring accuracy, latency, and safety.",
      "Serve production model workflows behind typed, observable APIs.",
    ],
  },
  {
    key: "data_engineer",
    label: "Data / SQL Engineer",
    matchTitle: /\b(data\s+engineer|analytics\s+engineer|etl|bi\s+engineer|data\s+analyst)\b/i,
    matchResume: /\b(airflow|spark|snowflake|bigquery|dbt|etl|warehouse|pandas|pyspark|kafka)\b/gi,
    required: ["SQL", "Python", "Data Pipelines & ETL", "PostgreSQL", "Git"],
    preferred: ["AWS", "Docker", "Kafka", "CI/CD", "Testing & QA"],
    responsibilities: [
      "Build reliable, idempotent ETL pipelines and analytics-ready data models.",
      "Optimize SQL query performance, data quality checks, and warehouse costs.",
      "Partner with product and engineering teams to deliver trustworthy metrics.",
    ],
  },
  {
    key: "qa_sdet",
    label: "QA / SDET Automation Engineer",
    matchTitle: /\b(sdet|qa|quality\s+assurance|test\s+automation|tester|testing\s+engineer)\b/i,
    matchResume: /\b(playwright|selenium|cypress|postman|restassured|k6|jmeter|appium|sdet|qa\s+automation)\b/gi,
    required: ["Testing & QA", "Playwright", "API Testing", "CI/CD", "Git", "SQL"],
    preferred: ["TypeScript", "Selenium", "Performance Testing", "Test Strategy & QA Processes", "Docker"],
    responsibilities: [
      "Design reliable, flake-free automated UI, API, and integration test suites.",
      "Shift testing left inside CI/CD pipelines with clear failure artifacts.",
      "Validate latency, error rates, security boundaries, and release readiness.",
    ],
  },
];

const GENERAL_FALLBACK = {
  key: "software_engineer",
  label: "Software Engineer",
  required: ["Git", "REST APIs", "SQL", "Testing & QA", "System Design"],
  preferred: ["JavaScript", "Python", "TypeScript", "Docker", "CI/CD"],
  responsibilities: [
    "Write clean, tested, maintainable production software solving user problems.",
    "Design reliable APIs, data models, and collaborative engineering workflows.",
    "Communicate technical trade-offs clearly and ship continuously with CI/CD.",
  ],
};

/**
 * Resolves the closest industry hiring benchmark when no JD is pasted.
 * 1. Explicit `targetRole` title match (highest trust)
 * 2. Best keyword-signal match directly from `resumeText`
 * 3. Safe general `Software Engineer` fallback
 */
export const resolveRoleBenchmark = ({ targetRole = "", resumeText = "" }) => {
  const cleanTitle = String(targetRole || "").trim();
  if (cleanTitle) {
    for (const b of ROLE_BENCHMARKS) {
      if (b.matchTitle.test(cleanTitle)) {
        return {
          key: b.key,
          label: b.label,
          source: "target_role",
          required: b.required,
          preferred: b.preferred,
          responsibilities: b.responsibilities,
        };
      }
    }
  }

  const text = String(resumeText || "");
  let best = null;
  let bestHits = 0;
  for (const b of ROLE_BENCHMARKS) {
    const matches = text.match(b.matchResume) || [];
    const uniqueHits = new Set(matches.map((m) => m.toLowerCase())).size;
    if (uniqueHits > bestHits) {
      bestHits = uniqueHits;
      best = b;
    }
  }

  if (best && bestHits >= 2) {
    return {
      key: best.key,
      label: best.label,
      source: "inferred_from_resume",
      required: best.required,
      preferred: best.preferred,
      responsibilities: best.responsibilities,
    };
  }

  return {
    key: GENERAL_FALLBACK.key,
    label: cleanTitle || GENERAL_FALLBACK.label,
    source: "general_fallback",
    required: GENERAL_FALLBACK.required,
    preferred: GENERAL_FALLBACK.preferred,
    responsibilities: GENERAL_FALLBACK.responsibilities,
  };
};
