/** Compact builder for modular question bank entries. */
export const q = (
  id,
  section,
  title,
  difficulty,
  pattern,
  prompt,
  hint,
  approach,
  complexity,
  solution
) => ({
  id,
  section,
  title,
  difficulty,
  pattern,
  prompt,
  hint,
  approach,
  complexity,
  solution,
});
