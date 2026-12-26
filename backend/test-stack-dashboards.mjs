/**
 * test-stack-dashboards.mjs
 *
 * Verifies all 12 dedicated Tech Stack Interview Dashboards:
 * - Each stack loads lazily via loadStackBank()
 * - Each stack has >= 500 UNIQUE questions (zero duplicate titles)
 * - Every stack populates all 7 required sections:
 *     common, pattern, predict_output, find_bug, fix_code, logical, theory
 * - Valid difficulties (Easy / Medium / Hard) and real answers
 * - Strict isolation (every item's `stack` equals the requested stackId)
 * - Multi-line code snippets present in code sections
 */

import assert from "node:assert/strict";
import {
  STACK_REGISTRY,
  STACK_SECTIONS,
  loadStackBank,
} from "../frontend/src/data/stackWorkspaces/index.js";

const REQUIRED_SECTIONS = STACK_SECTIONS.map((s) => s.id).filter((id) => id !== "all");
const VALID_DIFF = new Set(["Easy", "Medium", "Hard"]);

let passed = 0;
let failed = 0;

const test = async (name, fn) => {
  try {
    await fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL  ${name}\n        ${err.message}`);
  }
};

console.log("\n=== 12 Tech Stack Dashboards (500+ Qs Each) Verification ===\n");

let grandTotal = 0;

await test("Registry defines 12 distinct stacks and 7 required sections", () => {
  assert.equal(STACK_REGISTRY.length, 12);
  assert.deepEqual(REQUIRED_SECTIONS, [
    "common",
    "pattern",
    "predict_output",
    "find_bug",
    "fix_code",
    "logical",
    "theory",
  ]);
});

for (const meta of STACK_REGISTRY) {
  await test(`${meta.id} (${meta.label}) has >=500 unique Qs across all 7 sections`, async () => {
    const list = await loadStackBank(meta.id);
    assert.ok(list.length >= 500, `Expected >=500 questions, got ${list.length}`);
    grandTotal += list.length;

    const ids = new Set();
    const titles = new Set();
    const counts = Object.fromEntries(REQUIRED_SECTIONS.map((s) => [s, 0]));
    let codeCount = 0;

    for (const q of list) {
      assert.equal(q.stack, meta.id, `Cross-stack leakage detected: ${q.id} has stack=${q.stack}`);
      assert.ok(!ids.has(q.id), `Duplicate ID: ${q.id}`);
      ids.add(q.id);

      const normTitle = (q.title || "").toLowerCase().trim();
      assert.ok(normTitle.length >= 3, `Missing/short title on ${q.id}`);
      assert.ok(!titles.has(normTitle), `Duplicate title in ${meta.id}: "${q.title}"`);
      titles.add(normTitle);

      assert.ok(REQUIRED_SECTIONS.includes(q.section), `Invalid section "${q.section}" on ${q.id}`);
      counts[q.section]++;

      assert.ok(VALID_DIFF.has(q.difficulty), `Invalid difficulty "${q.difficulty}" on ${q.id}`);
      assert.ok(q.prompt && q.prompt.trim().split(/\s+/).length >= 6, `Short prompt (<6 words) on ${q.id}: "${q.prompt}"`);
      const minAnsLen = q.section === "predict_output" ? 1 : 12;
      assert.ok(q.answer && q.answer.trim().length >= minAnsLen, `Short/missing answer on ${q.id}`);
      if (q.section === "find_bug" && q.code) {
        assert.ok(q.fixCode && q.fixCode.trim().length >= 5, `find_bug missing fixCode on ${q.id}`);
      }
      if (q.section === "fix_code") {
        assert.ok(q.fixCode && q.fixCode.trim().length >= 5, `fix_code missing fixCode on ${q.id}`);
      }
      if (q.section === "predict_output") {
        assert.ok(q.explanation && q.explanation.trim().length >= 10, `predict_output missing explanation on ${q.id}`);
      }
      if (q.section === "theory" || q.section === "find_bug") {
        assert.ok(
          /in simple terms:/i.test(q.answer) && /technical detail:/i.test(q.answer),
          `${q.section} missing Beginner-First format on ${q.id}`
        );
      }
      if (q.code && q.code.includes("\n")) codeCount++;
    }

    for (const sec of REQUIRED_SECTIONS) {
      assert.ok(counts[sec] >= 60, `Section "${sec}" in ${meta.id} has only ${counts[sec]} items (need >=60)`);
    }
    assert.ok(codeCount >= 30, `${meta.id} should have >=30 multi-line code blocks, got ${codeCount}`);

    console.log(
      `        -> total=${list.length} | codeBlocks=${codeCount} | sections=${REQUIRED_SECTIONS.map((s) => `${s}:${counts[s]}`).join(" ")}`
    );
  });
}

console.log(`\nGrand Total Across All 12 Stacks: ${grandTotal} Unique Verified Questions`);
console.log(`Summary: ${passed} PASSED, ${failed} FAILED\n`);
if (failed > 0) process.exit(1);
