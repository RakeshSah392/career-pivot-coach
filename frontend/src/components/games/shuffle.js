/**
 * Fisher-Yates shuffle and non-repeating round picker for Brain-Break mini-games.
 * Keeps consecutive sessions fresh without relying on remote AI calls.
 */

export const shuffleArray = (input = []) => {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/**
 * Picks `count` items using Fisher-Yates shuffle while prioritizing items
 * NOT in `recentIds`. When the pool wraps around, remaining slots are filled
 * from shuffled recently-seen items so a full round is always returned.
 */
export const pickNonRepeatingItems = (
  pool = [],
  count = 6,
  recentIds = [],
  getId = (item) => item.id
) => {
  const recentSet = new Set(recentIds);
  const fresh = shuffleArray(pool.filter((item) => !recentSet.has(getId(item))));
  const recycled = shuffleArray(pool.filter((item) => recentSet.has(getId(item))));

  const selected = [...fresh, ...recycled].slice(0, Math.min(count, pool.length));
  const selectedIds = selected.map(getId);

  // Keep recentIds bounded so the pool cycles naturally once exhausted.
  const maxRemembered = Math.max(0, pool.length - count);
  const nextRecentIds = [...recentIds, ...selectedIds].slice(-maxRemembered);

  return { items: selected, nextRecentIds };
};

/** Shuffles the answer options of a multiple-choice item without mutating source data. */
export const shuffleOptions = (item) => ({
  ...item,
  options: shuffleArray(item.options || []),
});
