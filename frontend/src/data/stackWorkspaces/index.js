/**
 * stackWorkspaces/index.js
 *
 * Registry & lazy dynamic loader for 12 dedicated Tech Stack Interview Dashboards.
 * Each tech stack loads its own code-split chunk containing 500+ unique,
 * strictly stack-scoped interview questions across all 7 required sections:
 *   common | pattern | predict_output | find_bug | fix_code | logical | theory
 */

export const STACK_SECTIONS = [
  { id: 'all', label: 'All Sections', shortLabel: 'All' },
  { id: 'common', label: 'Common Interview Questions', shortLabel: 'Common' },
  { id: 'pattern', label: 'Pattern-Based Questions', shortLabel: 'Patterns' },
  { id: 'predict_output', label: 'Guess the Output', shortLabel: 'Output' },
  { id: 'find_bug', label: 'Find the Bug', shortLabel: 'Find Bug' },
  { id: 'fix_code', label: 'Fix the Code', shortLabel: 'Fix Code' },
  { id: 'logical', label: 'Logical & Scenarios', shortLabel: 'Logical' },
  { id: 'theory', label: 'Theoretical & Concepts', shortLabel: 'Theory' },
];

export const STACK_REGISTRY = [
  {
    id: 'mern_fullstack',
    label: 'Full-Stack / MERN',
    tagline: 'MongoDB, Express, React, Node.js, REST APIs, Auth & Performance',
    targetCount: 500,
    accent: 'indigo',
  },
  {
    id: 'java',
    label: 'Java / Spring Boot',
    tagline: 'Core Java, JVM, Collections, Concurrency, Spring Boot, JPA & Testing',
    targetCount: 500,
    accent: 'amber',
  },
  {
    id: 'python',
    label: 'Python / FastAPI / Django',
    tagline: 'Core Python, Asyncio, GIL, FastAPI, Django ORM, Typing & Performance',
    targetCount: 500,
    accent: 'emerald',
  },
  {
    id: 'ai_ml',
    label: 'AI / ML / GenAI / RAG',
    tagline: 'ML Fundamentals, Deep Learning, LLMs, RAG, Embeddings, Agents & Evals',
    targetCount: 500,
    accent: 'purple',
  },
  {
    id: 'react_frontend',
    label: 'React / Frontend (JS & TS)',
    tagline: 'JavaScript, TypeScript, React Hooks, Rendering, CSS, A11y & Web Perf',
    targetCount: 500,
    accent: 'cyan',
  },
  {
    id: 'node_backend',
    label: 'Node.js / Express & APIs',
    tagline: 'Event Loop, Streams, Async Patterns, Express, Security & API Design',
    targetCount: 500,
    accent: 'emerald',
  },
  {
    id: 'sql_db',
    label: 'SQL / PostgreSQL / MongoDB',
    tagline: 'Joins, Window Functions, Indexing, MVCC, Transactions & NoSQL Modeling',
    targetCount: 500,
    accent: 'blue',
  },
  {
    id: 'go',
    label: 'Go / Concurrency & Services',
    tagline: 'Goroutines, Channels, Context, Interfaces, Memory, HTTP & Testing',
    targetCount: 500,
    accent: 'cyan',
  },
  {
    id: 'angular_vue',
    label: 'Angular / Vue / RxJS',
    tagline: 'Signals, RxJS Operators, Change Detection, Vue Reactivity & State',
    targetCount: 500,
    accent: 'rose',
  },
  {
    id: 'cloud_devops',
    label: 'Cloud / AWS / Docker / K8s',
    tagline: 'AWS Architecture, Docker, Kubernetes, CI/CD, IaC & Observability',
    targetCount: 500,
    accent: 'amber',
  },
  {
    id: 'qa_sdet',
    label: 'QA / SDET / Playwright',
    tagline: 'Playwright, API Testing, Automation Architecture, Perf & Test Strategy',
    targetCount: 500,
    accent: 'purple',
  },
  {
    id: 'system_design',
    label: 'System Design (HLD & LLD)',
    tagline: 'Scaling, Caching, Queues, Sharding, Distributed Systems & OOP LLD',
    targetCount: 500,
    accent: 'indigo',
  },
];

const normalizeEntry = (entry, stackId, index) => {
  if (Array.isArray(entry)) {
    const [section, difficulty, title, prompt, answer, code = '', fixCode = '', explanation = ''] = entry;
    return {
      id: `sw_${stackId}_${String(index + 1).padStart(3, '0')}`,
      stack: stackId,
      section,
      difficulty,
      title,
      prompt,
      answer,
      code: code || '',
      fixCode: fixCode || '',
      explanation: explanation || '',
    };
  }
  return {
    id: `sw_${stackId}_${String(index + 1).padStart(3, '0')}`,
    stack: stackId,
    section: entry.section,
    difficulty: entry.difficulty || 'Medium',
    title: entry.title,
    prompt: entry.prompt,
    answer: entry.answer,
    code: entry.code || '',
    fixCode: entry.fixCode || '',
    explanation: entry.explanation || '',
  };
};

const stackCache = new Map();

/**
 * Lazy-loads ONLY the chosen tech stack's 500+ question bank chunk.
 */
export const loadStackBank = async (stackId) => {
  if (!stackId) return [];
  if (stackCache.has(stackId)) return stackCache.get(stackId);

  let mod;
  switch (stackId) {
    case 'mern_fullstack':
      mod = await import('./stacks/mern_fullstack.js');
      break;
    case 'java':
      mod = await import('./stacks/java.js');
      break;
    case 'python':
      mod = await import('./stacks/python.js');
      break;
    case 'ai_ml':
      mod = await import('./stacks/ai_ml.js');
      break;
    case 'react_frontend':
      mod = await import('./stacks/react_frontend.js');
      break;
    case 'node_backend':
      mod = await import('./stacks/node_backend.js');
      break;
    case 'sql_db':
      mod = await import('./stacks/sql_db.js');
      break;
    case 'go':
      mod = await import('./stacks/go.js');
      break;
    case 'angular_vue':
      mod = await import('./stacks/angular_vue.js');
      break;
    case 'cloud_devops':
      mod = await import('./stacks/cloud_devops.js');
      break;
    case 'qa_sdet':
      mod = await import('./stacks/qa_sdet.js');
      break;
    case 'system_design':
      mod = await import('./stacks/system_design.js');
      break;
    default:
      return [];
  }

  const raw = mod.STACK_QUESTIONS || [];
  const normalized = raw.map((item, idx) => normalizeEntry(item, stackId, idx));
  stackCache.set(stackId, normalized);
  return normalized;
};
