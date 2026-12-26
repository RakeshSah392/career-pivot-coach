/**
 * stackTaxonomy.js
 *
 * Canonical Topic / Subtopic taxonomy and stack-specific evaluation rubrics
 * across all 12 tech stacks so sessions pick distinct subtopics (preventing
 * semantic duplicates) and grade with domain-accurate engineering criteria.
 */

const SUBTOPIC_RULES = [
  // React / Frontend
  { topic: "react", subtopic: "react:hooks:useEffect", pattern: /\b(useeffect|cleanup|dependency array|stale closure|infinite loop)\b/i },
  { topic: "react", subtopic: "react:rendering:memoization", pattern: /\b(usememo|usecallback|react\.memo|re-render|reconciliation|virtual dom|fiber)\b/i },
  { topic: "react", subtopic: "react:state:management", pattern: /\b(usestate|usereducer|context api|redux|zustand|prop drilling|state management)\b/i },
  { topic: "react", subtopic: "react:routing:nextjs-ssr", pattern: /\b(next\.js|ssr|ssg|hydration|server component|rsc|react router)\b/i },
  { topic: "frontend", subtopic: "frontend:css:layout", pattern: /\b(flexbox|css grid|specificity|z-index|box model|responsive|tailwind)\b/i },
  { topic: "frontend", subtopic: "frontend:perf:bundle", pattern: /\b(code splitting|lazy loading|lcp|cls|tree shaking|bundle size|core web vitals|debounce|throttle)\b/i },
  { topic: "frontend", subtopic: "frontend:dom:events", pattern: /\b(event delegation|bubbling|capturing|cors|localstorage|xss|accessibility|aria)\b/i },

  // Node.js / Express
  { topic: "node", subtopic: "node:event-loop", pattern: /\b(event loop|microtask|nexttick|setimmediate|libuv|call stack|blocking)\b/i },
  { topic: "node", subtopic: "node:streams-buffers", pattern: /\b(stream|buffer|backpressure|pipe|readable|writable)\b/i },
  { topic: "node", subtopic: "node:express:middleware", pattern: /\b(middleware|express|router|error handler|rate limit|helmet|cors)\b/i },
  { topic: "node", subtopic: "node:auth-security", pattern: /\b(jwt|cookie|oauth|bcrypt|csrf|xss|nosql injection|session|rbac)\b/i },
  { topic: "node", subtopic: "node:concurrency-cluster", pattern: /\b(cluster|worker thread|child_process|race condition|idempotency)\b/i },

  // SQL / MongoDB / Databases
  { topic: "sql", subtopic: "sql:indexing", pattern: /\b(index|b-tree|btree|explain|composite index|esr|covering index|query plan)\b/i },
  { topic: "sql", subtopic: "sql:transactions-acid", pattern: /\b(acid|transaction|isolation|mvcc|deadlock|phantom read|dirty read|lock)\b/i },
  { topic: "sql", subtopic: "sql:joins-aggregations", pattern: /\b(join|group by|having|window function|cte|subquery|normalization|n\+1)\b/i },
  { topic: "mongodb", subtopic: "mongodb:aggregation-schema", pattern: /\b(mongodb|aggregation|\$lookup|\$match|\$group|replica set|sharding|mongoose)\b/i },

  // Python
  { topic: "python", subtopic: "python:async-gil", pattern: /\b(gil|asyncio|async\/await|coroutine|multiprocessing|threading)\b/i },
  { topic: "python", subtopic: "python:core-data-model", pattern: /\b(decorator|generator|yield|metaclass|comprehension|mutable|deepcopy)\b/i },
  { topic: "python", subtopic: "python:web-frameworks", pattern: /\b(fastapi|django|flask|pydantic|orm|asgi|wsgi)\b/i },

  // Java
  { topic: "java", subtopic: "java:concurrency", pattern: /\b(thread|executorservice|completablefuture|volatile|synchronized|lock|concurrenthashmap)\b/i },
  { topic: "java", subtopic: "java:jvm-gc", pattern: /\b(jvm|garbage collect|heap|metaspace|classloader|outofmemory)\b/i },
  { topic: "java", subtopic: "java:spring-boot", pattern: /\b(spring|bean|autowired|jpa|hibernate|dependency injection|aop)\b/i },

  // Go
  { topic: "go", subtopic: "go:goroutines-channels", pattern: /\b(goroutine|channel|select|waitgroup|mutex|context\.with|race detector)\b/i },
  { topic: "go", subtopic: "go:interfaces-errors", pattern: /\b(interface|defer|panic|recover|slice|map|struct embedding)\b/i },

  // Cloud / DevOps
  { topic: "cloud", subtopic: "cloud:k8s:orchestration", pattern: /\b(kubernetes|k8s|pod|readiness|liveness|oomkilled|deployment|ingress|helm)\b/i },
  { topic: "cloud", subtopic: "cloud:docker:containers", pattern: /\b(docker|dockerfile|multi-stage|container|layer cache|image)\b/i },
  { topic: "cloud", subtopic: "cloud:aws-iac", pattern: /\b(aws|vpc|iam|ec2|s3|lambda|terraform|ci\/cd|github actions)\b/i },

  // QA / SDET
  { topic: "qa", subtopic: "qa:playwright-automation", pattern: /\b(playwright|selenium|cypress|locator|flaky|auto-wait|page object|e2e)\b/i },
  { topic: "qa", subtopic: "qa:strategy-contracts", pattern: /\b(test pyramid|regression|smoke|contract test|mocking|api testing|coverage)\b/i },

  // AI / ML / RAG
  { topic: "ai", subtopic: "ai:rag-retrieval", pattern: /\b(rag|embedding|vector|bm25|chunk|rerank|hybrid search|cosine)\b/i },
  { topic: "ai", subtopic: "ai:llm-agents", pattern: /\b(llm|prompt|hallucination|fine-tun|token|temperature|tool call|agent|eval)\b/i },

  // System Design
  { topic: "sysdesign", subtopic: "sysdesign:caching", pattern: /\b(redis|cache|ttl|eviction|write-through|cache-aside|cdn|thundering herd)\b/i },
  { topic: "sysdesign", subtopic: "sysdesign:messaging-queues", pattern: /\b(kafka|rabbitmq|queue|partition|consumer group|dead letter|pub\/sub)\b/i },
  { topic: "sysdesign", subtopic: "sysdesign:scaling-resilience", pattern: /\b(load balancer|sharding|rate limit|circuit breaker|cap theorem|consistent hashing)\b/i },
];

const slugify = (val = "") =>
  String(val || "general")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "general";

/**
 * Classifies a question into a canonical `{ topic, subtopic }` pair.
 */
export const inferTopicAndSubtopic = ({
  stackId = "",
  stackLabel = "",
  questionText = "",
  title = "",
  section = "common",
} = {}) => {
  const combined = `${title} ${questionText}`;
  for (const rule of SUBTOPIC_RULES) {
    if (rule.pattern.test(combined)) {
      return { topic: rule.topic, subtopic: rule.subtopic };
    }
  }
  const baseTopic = slugify(stackId || stackLabel || "general");
  const secSlug = slugify(section || "core");
  return {
    topic: baseTopic,
    subtopic: `${baseTopic}:${secSlug}`,
  };
};

/**
 * Returns stack-specific engineering evaluation criteria so Frontend, Backend,
 * SQL, Cloud, QA, AI, and System Design interviews are judged on real-world criteria.
 */
export const getStackEvaluationCriteria = ({ targetRole = "", techStacks = [] } = {}) => {
  const blob = `${targetRole} ${techStacks.join(" ")}`.toLowerCase();
  const criteria = [];

  if (/\b(react|next\.?js|angular|vue|front[\s-]?end|html|css|ui)\b/.test(blob)) {
    criteria.push(
      "Frontend Criteria: re-render prevention, hook/state lifecycle safety, DOM/CSS layout correctness, accessibility (ARIA), and bundle/Core Web Vitals performance."
    );
  }
  if (/\b(node|express|python|fastapi|django|java|spring|go|back[\s-]?end|mern)\b/.test(blob)) {
    criteria.push(
      "Backend Criteria: race conditions, API idempotency, authentication/input validation, error handling, caching, and database query/connection efficiency."
    );
  }
  if (/\b(sql|postgres|mysql|mongodb|database|dba)\b/.test(blob)) {
    criteria.push(
      "Database Criteria: index design (B-Tree/ESR), N+1 query elimination, ACID isolation/locking trade-offs, and schema/aggregation efficiency."
    );
  }
  if (/\b(aws|docker|kubernetes|k8s|devops|cloud|terraform)\b/.test(blob)) {
    criteria.push(
      "Cloud/DevOps Criteria: container/probe behavior (readiness vs liveness), least-privilege IAM, zero-downtime rollouts, and observability/alerting."
    );
  }
  if (/\b(qa|sdet|playwright|selenium|cypress|testing)\b/.test(blob)) {
    criteria.push(
      "QA/SDET Criteria: deterministic locator/auto-wait patterns (no hardcoded sleeps), test pyramid balance, API contract checks, and CI flakiness reduction."
    );
  }
  if (/\b(ai|ml|llm|genai|rag|agent)\b/.test(blob)) {
    criteria.push(
      "AI/RAG Criteria: retrieval grounding/chunking, latency & token cost trade-offs, schema validation, hallucination mitigation, and offline evals."
    );
  }
  if (/\b(system design|architect|hld|lld|kafka|redis)\b/.test(blob)) {
    criteria.push(
      "System Design Criteria: throughput/latency bottlenecks, partitioning/sharding keys, backpressure, caching invalidation, and failure-mode resilience."
    );
  }

  if (criteria.length === 0) {
    criteria.push(
      "Core Engineering Criteria: mechanism accuracy, concrete production trade-offs, edge-case handling, and clear communication."
    );
  }

  return criteria.join("\n- ");
};

export default {
  inferTopicAndSubtopic,
  getStackEvaluationCriteria,
};
