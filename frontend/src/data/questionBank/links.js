/**
 * Curated practice and YouTube learning links for every Question Bank entry.
 *
 * Design rules:
 * - Every DSA question maps to its exact canonical LeetCode problem slug.
 * - Non-DSA questions map to authoritative official docs, OWASP guides, or practice portals.
 * - Every YouTube URL uses a targeted search query instead of unverified watch?v= IDs,
 *   guaranteeing learners never hit a dead "Video unavailable" page.
 */

export const LEETCODE_SLUGS = {
  // Arrays, Strings, Two Pointers, Sliding Window & Stack (arr-01 .. arr-30)
  'arr-01': 'two-sum',
  'arr-02': 'best-time-to-buy-and-sell-stock',
  'arr-03': 'contains-duplicate',
  'arr-04': 'product-of-array-except-self',
  'arr-05': 'maximum-subarray',
  'arr-06': 'valid-anagram',
  'arr-07': 'valid-palindrome',
  'arr-08': 'group-anagrams',
  'arr-09': 'top-k-frequent-elements',
  'arr-10': 'longest-consecutive-sequence',
  'arr-11': '3sum',
  'arr-12': 'container-with-most-water',
  'arr-13': 'trapping-rain-water',
  'arr-14': 'longest-substring-without-repeating-characters',
  'arr-15': 'longest-repeating-character-replacement',
  'arr-16': 'minimum-window-substring',
  'arr-17': 'sliding-window-maximum',
  'arr-18': 'subarray-sum-equals-k',
  'arr-19': 'merge-intervals',
  'arr-20': 'move-zeroes',
  'arr-21': 'remove-duplicates-from-sorted-array',
  'arr-22': 'rotate-array',
  'arr-23': 'sort-colors',
  'arr-24': 'valid-parentheses',
  'arr-25': 'daily-temperatures',
  'arr-26': 'largest-rectangle-in-histogram',
  'arr-27': 'min-stack',
  'arr-28': 'permutation-in-string',
  'arr-29': 'majority-element',
  'arr-30': 'encode-and-decode-strings',

  // Trees, Graphs & Linked Lists (tg-01 .. tg-30)
  'tg-01': 'invert-binary-tree',
  'tg-02': 'maximum-depth-of-binary-tree',
  'tg-03': 'diameter-of-binary-tree',
  'tg-04': 'balanced-binary-tree',
  'tg-05': 'lowest-common-ancestor-of-a-binary-tree',
  'tg-06': 'binary-tree-level-order-traversal',
  'tg-07': 'binary-tree-right-side-view',
  'tg-08': 'validate-binary-search-tree',
  'tg-09': 'kth-smallest-element-in-a-bst',
  'tg-10': 'construct-binary-tree-from-preorder-and-inorder-traversal',
  'tg-11': 'binary-tree-maximum-path-sum',
  'tg-12': 'serialize-and-deserialize-binary-tree',
  'tg-13': 'implement-trie-prefix-tree',
  'tg-14': 'number-of-islands',
  'tg-15': 'max-area-of-island',
  'tg-16': 'rotting-oranges',
  'tg-17': 'clone-graph',
  'tg-18': 'course-schedule',
  'tg-19': 'course-schedule-ii',
  'tg-20': 'pacific-atlantic-water-flow',
  'tg-21': 'word-ladder',
  'tg-22': 'number-of-connected-components-in-an-undirected-graph',
  'tg-23': 'redundant-connection',
  'tg-24': 'network-delay-time',
  'tg-25': 'cheapest-flights-within-k-stops',
  'tg-26': 'reverse-linked-list',
  'tg-27': 'linked-list-cycle',
  'tg-28': 'lru-cache',
  'tg-29': 'merge-k-sorted-lists',
  'tg-30': 'find-median-from-data-stream',

  // Dynamic Programming, Greedy, Binary Search & Backtracking (dp-01 .. dp-25)
  'dp-01': 'climbing-stairs',
  'dp-02': 'house-robber',
  'dp-03': 'house-robber-ii',
  'dp-04': 'coin-change',
  'dp-05': 'coin-change-ii',
  'dp-06': 'longest-increasing-subsequence',
  'dp-07': 'word-break',
  'dp-08': 'partition-equal-subset-sum',
  'dp-09': 'longest-common-subsequence',
  'dp-10': 'edit-distance',
  'dp-11': 'unique-paths',
  'dp-12': 'maximum-product-subarray',
  'dp-13': 'jump-game',
  'dp-14': 'jump-game-ii',
  'dp-15': 'gas-station',
  'dp-16': 'non-overlapping-intervals',
  'dp-17': 'meeting-rooms-ii',
  'dp-18': 'binary-search',
  'dp-19': 'search-in-rotated-sorted-array',
  'dp-20': 'find-minimum-in-rotated-sorted-array',
  'dp-21': 'koko-eating-bananas',
  'dp-22': 'subsets',
  'dp-23': 'combination-sum',
  'dp-24': 'permutations',
  'dp-25': 'decode-ways',
};

/** Targeted official documentation / interactive practice links for non-DSA items. */
const SPECIFIC_PRACTICE_URLS = {
  // Frontend highlights
  'fe-01': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model',
  'fe-02': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures',
  'fe-04': 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone',
  'fe-05': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise',
  'fe-06': 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController',
  'fe-07': 'https://react.dev/learn/rendering-lists',
  'fe-08': 'https://react.dev/learn/sharing-state-between-components',
  'fe-09': 'https://react.dev/reference/react/memo',
  'fe-10': 'https://react.dev/learn/you-might-not-need-an-effect',
  'fe-11': 'https://tanstack.com/query/latest/docs/framework/react/overview',
  'fe-12': 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary',
  'fe-14': 'https://web.dev/articles/vitals',
  'fe-15': 'https://react.dev/reference/react/lazy',
  'fe-17': 'https://developer.mozilla.org/en-US/docs/Web/Accessibility',
  'fe-18': 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_positioned_layout/Stacking_context',
  'fe-19': 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling',
  'fe-20': 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html',
  'fe-21': 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html',
  'fe-22': 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS',
  'fe-23': 'https://www.typescriptlang.org/docs/handbook/2/functions.html#unknown',
  'fe-24': 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions',
  'fe-26': 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API',
  'fe-27': 'https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API',
  'fe-29': 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API',
  'fe-30': 'https://testing-library.com/docs/react-testing-library/intro/',

  // Backend highlights
  'be-01': 'https://developer.mozilla.org/en-US/docs/Glossary/Idempotent',
  'be-02': 'https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html',
  'be-03': 'https://datatracker.ietf.org/doc/html/rfc7519',
  'be-09': 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop',
  'be-11': 'https://expressjs.com/en/advanced/healthcheck-graceful-shutdown.html',
  'be-14': 'https://zod.dev/',
  'be-15': 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
  'be-16': 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html',
  'be-25': 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html',
  'be-26': 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/',

  // SQL & Databases
  'sql-01': 'https://leetcode.com/problems/second-highest-salary/',
  'sql-02': 'https://www.postgresql.org/docs/current/tutorial-window.html',
  'sql-03': 'https://www.postgresql.org/docs/current/queries-with.html',
  'sql-04': 'https://www.postgresql.org/docs/current/tutorial-join.html',
  'sql-05': 'https://www.postgresql.org/docs/current/indexes-multicolumn.html',
  'sql-06': 'https://www.postgresql.org/docs/current/indexes-expressional.html',
  'sql-07': 'https://www.postgresql.org/docs/current/indexes-index-only-scans.html',
  'sql-09': 'https://www.postgresql.org/docs/current/transaction-iso.html',
  'sql-11': 'https://www.postgresql.org/docs/current/mvcc.html',
  'sql-13': 'https://www.postgresql.org/docs/current/using-explain.html',
  'sql-16': 'https://leetcode.com/problems/duplicate-emails/',
  'sql-17': 'https://www.mongodb.com/docs/manual/tutorial/equality-sort-range-guideline/',
  'sql-18': 'https://www.mongodb.com/docs/manual/data-modeling/',

  // Cloud & DevOps
  'cd-01': 'https://docs.docker.com/build/building/multi-stage/',
  'cd-02': 'https://docs.docker.com/build/cache/',
  'cd-04': 'https://docs.docker.com/engine/storage/',
  'cd-05': 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/',
  'cd-06': 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/',
  'cd-07': 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#rolling-update-deployment',
  'cd-08': 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/',
  'cd-09': 'https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/',
  'cd-10': 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/',
  'cd-11': 'https://docs.aws.amazon.com/vpc/latest/userguide/how-it-works.html',
  'cd-12': 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html',
  'cd-13': 'https://developer.hashicorp.com/terraform/language/backend',
  'cd-14': 'https://developer.hashicorp.com/terraform/tutorials/state/resource-drift',
  'cd-17': 'https://argo-cd.readthedocs.io/en/stable/',
  'cd-18': 'https://sre.google/sre-book/service-level-objectives/',
  'cd-19': 'https://sre.google/sre-book/monitoring-distributed-systems/',
  'cd-20': 'https://opentelemetry.io/docs/concepts/signals/',

  // QA / SDET
  'qa-02': 'https://playwright.dev/docs/best-practices',
  'qa-03': 'https://playwright.dev/docs/pom',
  'qa-04': 'https://playwright.dev/docs/auth',
  'qa-06': 'https://docs.pact.io/',
  'qa-11': 'https://grafana.com/docs/k6/latest/testing-guides/test-types/',
  'qa-12': 'https://playwright.dev/docs/mock',
  'qa-14': 'https://playwright.dev/docs/test-sharding',
  'qa-15': 'https://playwright.dev/docs/test-snapshots',
  'qa-18': 'https://owasp.org/www-project-top-ten/',

  // AI Agents & RAG
  'ai-05': 'https://www.pinecone.io/learn/series/faiss/hnsw/',
  'ai-07': 'https://zod.dev/',
  'ai-08': 'https://genai.owasp.org/llmrisk/llm01-prompt-injection/',
  'ai-14': 'https://modelcontextprotocol.io/introduction',
};

/** Reliable section-level official docs / practice guides as fallbacks for non-DSA items. */
const SECTION_PRACTICE_FALLBACKS = {
  frontend: 'https://developer.mozilla.org/en-US/docs/Web',
  backend: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs',
  sql_db: 'https://sqlbolt.com/',
  cloud_devops: 'https://kubernetes.io/docs/home/',
  system_design: 'https://roadmap.sh/system-design',
  qa_sdet: 'https://playwright.dev/docs/intro',
  ai_agents: 'https://modelcontextprotocol.io/introduction',
};

const YOUTUBE_CHANNEL_HINTS = {
  dsa_arrays: 'NeetCode leetcode explanation',
  dsa_trees_graphs: 'NeetCode leetcode explanation',
  dsa_dp_greedy: 'NeetCode leetcode explanation',
  frontend: 'frontend interview tutorial',
  backend: 'backend engineering explained',
  sql_db: 'PostgreSQL SQL tutorial explained',
  cloud_devops: 'DevOps Kubernetes explained',
  system_design: 'system design interview explained',
  qa_sdet: 'Playwright QA automation tutorial',
  ai_agents: 'AI engineering RAG agents tutorial',
};

/** Build a clean, dead-link-free YouTube tutorial search URL for a question. */
export const buildVideoUrl = (question) => {
  const hint = YOUTUBE_CHANNEL_HINTS[question.section] || 'software engineering tutorial';
  const cleanTitle = question.title.replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
  const query = encodeURIComponent(`${cleanTitle} ${hint}`);
  return `https://www.youtube.com/results?search_query=${query}`;
};

/** Resolve direct practice link (LeetCode problem URL for DSA, official docs otherwise). */
export const resolvePracticeLink = (question) => {
  const slug = LEETCODE_SLUGS[question.id];
  if (slug) {
    return {
      practiceUrl: `https://leetcode.com/problems/${slug}/`,
      practiceLabel: 'Solve on LeetCode',
      practiceType: 'leetcode',
    };
  }

  const specificUrl = SPECIFIC_PRACTICE_URLS[question.id];
  if (specificUrl) {
    const isLeetCode = specificUrl.startsWith('https://leetcode.com/problems/');
    return {
      practiceUrl: specificUrl,
      practiceLabel: isLeetCode ? 'Solve on LeetCode' : 'Open Practice / Docs',
      practiceType: isLeetCode ? 'leetcode' : 'docs',
    };
  }

  return {
    practiceUrl: SECTION_PRACTICE_FALLBACKS[question.section] || 'https://roadmap.sh/',
    practiceLabel: 'Open Practice / Docs',
    practiceType: 'docs',
  };
};

/** Attach practiceUrl, practiceLabel, practiceType, and videoUrl to a question record. */
export const enrichQuestionWithLinks = (question) => {
  const practice = resolvePracticeLink(question);
  return {
    ...question,
    practiceUrl: question.practiceUrl || practice.practiceUrl,
    practiceLabel: question.practiceLabel || practice.practiceLabel,
    practiceType: question.practiceType || practice.practiceType,
    videoUrl: question.videoUrl || buildVideoUrl(question),
  };
};
