/**
 * deepDiveLinks.js
 *
 * Generates Official Documentation links + pre-filled AI Deep-Dive URLs
 * (ChatGPT, Perplexity, and copyable prompt) for EVERY question across
 * all 12 Tech Stack Dashboards (6,177 Qs), Tiered DSA Lab (1,150 Qs),
 * and Core 250 Q&A Bank.
 */

const OFFICIAL_DOCS_BY_STACK = {
  mern_fullstack: {
    label: 'MDN & React Docs',
    buildUrl: (query) => `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(query)}`,
  },
  react_frontend: {
    label: 'React / MDN Docs',
    buildUrl: (query) => `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(query)}`,
  },
  node_backend: {
    label: 'Node.js Docs',
    buildUrl: (query) => `https://www.google.com/search?q=${encodeURIComponent(`site:nodejs.org/api ${query}`)}`,
  },
  java: {
    label: 'Oracle / Spring Docs',
    buildUrl: (query) => `https://www.google.com/search?q=${encodeURIComponent(`site:docs.oracle.com OR site:docs.spring.io ${query}`)}`,
  },
  python: {
    label: 'Python Official Docs',
    buildUrl: (query) => `https://docs.python.org/3/search.html?q=${encodeURIComponent(query)}`,
  },
  go: {
    label: 'Go Official Docs',
    buildUrl: (query) => `https://pkg.go.dev/search?q=${encodeURIComponent(query)}`,
  },
  sql_db: {
    label: 'PostgreSQL Docs',
    buildUrl: (query) => `https://www.postgresql.org/search/?q=${encodeURIComponent(query)}`,
  },
  ai_ml: {
    label: 'PyTorch / HF Docs',
    buildUrl: (query) => `https://www.google.com/search?q=${encodeURIComponent(`site:pytorch.org/docs OR site:huggingface.co/docs ${query}`)}`,
  },
  angular_vue: {
    label: 'Angular / Vue Docs',
    buildUrl: (query) => `https://www.google.com/search?q=${encodeURIComponent(`site:angular.dev OR site:vuejs.org ${query}`)}`,
  },
  cloud_devops: {
    label: 'K8s / AWS / Docker Docs',
    buildUrl: (query) => `https://www.google.com/search?q=${encodeURIComponent(`site:kubernetes.io/docs OR site:docs.docker.com OR site:docs.aws.amazon.com ${query}`)}`,
  },
  qa_sdet: {
    label: 'Playwright Docs',
    buildUrl: (query) => `https://www.google.com/search?q=${encodeURIComponent(`site:playwright.dev/docs ${query}`)}`,
  },
  system_design: {
    label: 'System Design Ref',
    buildUrl: (query) => `https://www.google.com/search?q=${encodeURIComponent(`site:learn.microsoft.com/en-us/azure/architecture OR site:aws.amazon.com/architecture ${query}`)}`,
  },
  dsa: {
    label: 'CP-Algorithms / Ref',
    buildUrl: (query) => `https://www.google.com/search?q=${encodeURIComponent(`site:cp-algorithms.com OR site:developer.mozilla.org ${query}`)}`,
  },
};

const resolveDocsEntry = (stack = '') => {
  if (!stack) return OFFICIAL_DOCS_BY_STACK.dsa;
  if (stack.startsWith('dsa')) return OFFICIAL_DOCS_BY_STACK.dsa;
  if (stack.startsWith('fe') || stack === 'frontend') return OFFICIAL_DOCS_BY_STACK.react_frontend;
  if (stack.startsWith('be') || stack === 'backend') return OFFICIAL_DOCS_BY_STACK.node_backend;
  if (stack.startsWith('sql')) return OFFICIAL_DOCS_BY_STACK.sql_db;
  if (stack.startsWith('cloud')) return OFFICIAL_DOCS_BY_STACK.cloud_devops;
  if (stack.startsWith('sys')) return OFFICIAL_DOCS_BY_STACK.system_design;
  if (stack.startsWith('qa')) return OFFICIAL_DOCS_BY_STACK.qa_sdet;
  if (stack.startsWith('ai')) return OFFICIAL_DOCS_BY_STACK.ai_ml;
  return OFFICIAL_DOCS_BY_STACK[stack] || OFFICIAL_DOCS_BY_STACK.dsa;
};

/**
 * Builds a clean, URL-safe, beginner-first + deep-technical prompt for external AI tools.
 */
export const buildDeepDivePrompt = (question = {}, stackLabel = '') => {
  const title = question.title || 'this interview question';
  const prompt = question.prompt || '';
  const code = question.code ? `\n\nCode:\n${String(question.code).slice(0, 600)}` : '';
  const topicPrefix = stackLabel ? `[${stackLabel}] ` : '';

  return (
    `Explain ${topicPrefix}"${title}" clearly for an interview:\n` +
    `1) Simple beginner-friendly explanation with a real-life analogy\n` +
    `2) Detailed technical explanation + how it works under the hood\n` +
    `3) Edge cases, common mistakes, and production best practices` +
    (question.section === 'find_bug' || question.section === 'fix_code'
      ? `\n4) Complete corrected code with line-by-line reasoning`
      : '') +
    (prompt ? `\n\nQuestion: ${prompt}` : '') +
    code
  ).slice(0, 1400);
};

/**
 * Returns Official Reference Docs + pre-filled ChatGPT & Perplexity URLs for ANY question.
 */
export const getDeepDiveLinks = (question = {}, stackLabel = '') => {
  const stackKey = question.stack || question.section || 'dsa';
  const docs = resolveDocsEntry(stackKey);
  const searchTopic = `${question.title || ''} ${question.pattern || ''}`.trim();
  const promptText = buildDeepDivePrompt(question, stackLabel);

  return {
    officialDocsLabel: docs.label,
    officialDocsUrl: docs.buildUrl(searchTopic),
    chatgptUrl: `https://chatgpt.com/?q=${encodeURIComponent(promptText)}`,
    perplexityUrl: `https://www.perplexity.ai/search?q=${encodeURIComponent(promptText)}`,
    promptText,
  };
};
