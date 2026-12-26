/**
 * dsaTiers/index.js
 *
 * Exports Tiered DSA Lab metadata, Prerequisites & Approaches guide,
 * and lazy dynamic loaders so Beginner (250), Intermediate (400),
 * and Senior (500) problem banks stay code-split and blazing fast.
 */

export {
  BIG_O_TABLE,
  CONSTRAINT_GUIDE,
  SPACE_COMPLEXITY_TIPS,
  SOLVING_PATTERNS,
} from './prerequisites.js';

export const DSA_TIERS = [
  {
    key: 'beginner',
    label: 'Beginner',
    subtitle: 'Foundations & Core Patterns',
    targetCount: 250,
    badge: 'Easy + Core Medium',
    description:
      'Start here after reading Prerequisites & Approaches. Builds muscle memory across arrays, hashing, two pointers, sliding window, stacks, linked lists, trees, binary search, and starter DP.',
    accent: 'emerald',
  },
  {
    key: 'intermediate',
    label: 'Intermediate',
    subtitle: 'Interview-Ready Medium + Intro Hard',
    targetCount: 400,
    badge: 'Full Medium + Intro Hard',
    description:
      'Covers the exact problem depth asked in product-company SDE-1 / SDE-2 rounds: monotonic stacks, graphs, union-find, heaps, intervals, backtracking, tries, and 2D DP.',
    accent: 'indigo',
  },
  {
    key: 'senior',
    label: 'Senior / Staff',
    subtitle: 'Deep Hard, Advanced Graphs & System DS',
    targetCount: 500,
    badge: 'High-Signal Medium + Deep Hard',
    description:
      'Designed for Senior, Staff, and competitive coding interviews: Tarjan/SCC, MST, Segment Trees, Fenwick/BIT, KMP/Rolling Hash, Bitmask DP, Concurrency, and System Data Structures.',
    accent: 'purple',
  },
];

const slugifyLeetCode = (title = '') =>
  title
    .replace(/\([^)]*\)/g, '') // strip helper qualifiers like "(Floyd Cycle)"
    .trim()
    .toLowerCase()
    .replace(/['"`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const buildProblemRecord = (tuple, tierKey, index) => {
  const [title, difficulty, pattern, timeComplexity, spaceComplexity, keyIdea] = tuple;
  const cleanSearch = title.replace(/\([^)]*\)/g, '').trim();
  const slug = slugifyLeetCode(title);
  // Safe search-backed LeetCode URL guarantees zero 404s for custom/design classics
  // while opening the exact matching LeetCode problem at the very top result.
  const isCustomSystem =
    /tarjan cut vertices|kosaraju|kuhn|consistent hashing|token bucket|sliding window log|thread-safe|leaky bucket|skiplist|bounded rate limiter/i.test(
      title
    );
  const practiceUrl = isCustomSystem
    ? `https://www.google.com/search?q=${encodeURIComponent(`${cleanSearch} algorithm implementation`)}`
    : `https://leetcode.com/problemset/?search=${encodeURIComponent(cleanSearch)}`;
  const videoUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${cleanSearch} ${pattern} leetcode explanation tutorial`
  )}`;

  return {
    id: `dsa_tier_${tierKey}_${String(index + 1).padStart(3, '0')}_${slug.slice(0, 28)}`,
    tier: tierKey,
    number: index + 1,
    title,
    difficulty,
    pattern,
    timeComplexity,
    spaceComplexity,
    keyIdea,
    practiceUrl,
    practiceLabel: isCustomSystem ? 'Study Guide' : 'Solve on LeetCode',
    practiceType: isCustomSystem ? 'guide' : 'leetcode',
    videoUrl,
  };
};

const tierCache = new Map();

/**
 * Lazy-loads and expands a DSA tier array, caching the expanded objects in memory.
 */
export const loadDsaTier = async (tierKey) => {
  if (tierCache.has(tierKey)) return tierCache.get(tierKey);

  let rawTuples = [];
  if (tierKey === 'beginner') {
    const mod = await import('./beginner.js');
    rawTuples = mod.BEGINNER_PROBLEMS || [];
  } else if (tierKey === 'intermediate') {
    const mod = await import('./intermediate.js');
    rawTuples = mod.INTERMEDIATE_PROBLEMS || [];
  } else if (tierKey === 'senior') {
    const [modA, modB] = await Promise.all([import('./seniorA.js'), import('./seniorB.js')]);
    rawTuples = [...(modA.SENIOR_PROBLEMS_A || []), ...(modB.SENIOR_PROBLEMS_B || [])];
  }

  const expanded = rawTuples.map((tuple, idx) => buildProblemRecord(tuple, tierKey, idx));
  tierCache.set(tierKey, expanded);
  return expanded;
};
