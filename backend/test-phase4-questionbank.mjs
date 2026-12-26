/**
 * Phase 4 Verification Suite: Question Bank Formatted Code, LeetCode & YouTube Links.
 * Run: node backend/test-phase4-questionbank.mjs
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  QUESTION_BANK,
  QUESTIONS_BY_SECTION,
  SECTIONS,
} from '../frontend/src/data/questionBank/index.js';
import { LEETCODE_SLUGS } from '../frontend/src/data/questionBank/links.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

let passed = 0;
let failed = 0;

function check(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ✅ [PASS] ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  ❌ [FAIL] ${name}`);
    console.error(`     ${err.message}`);
  }
}

console.log('\n========================================================');
console.log('  PHASE 4 VERIFICATION: QUESTION BANK CODE & LINKS      ');
console.log('========================================================\n');

const dsaQuestions = QUESTION_BANK.filter((q) => q.section.startsWith('dsa_'));
const nonDsaQuestions = QUESTION_BANK.filter((q) => !q.section.startsWith('dsa_'));

check('Imports load cleanly with 250 questions and matching section counts', () => {
  assert.ok(QUESTION_BANK.length >= 250, `Expected >=250 questions, got ${QUESTION_BANK.length}`);
  let sum = 0;
  for (const s of SECTIONS) {
    const actual = QUESTIONS_BY_SECTION[s.id]?.length || 0;
    assert.equal(actual, s.count, `Section ${s.id} count mismatch`);
    sum += actual;
  }
  assert.equal(sum, QUESTION_BANK.length, 'Sum of section counts must equal QUESTION_BANK.length');
});

check('Zero duplicate question IDs and all required fields present', () => {
  const seen = new Set();
  const required = ['id', 'section', 'title', 'difficulty', 'pattern', 'prompt', 'hint', 'approach', 'complexity', 'solution', 'practiceUrl', 'videoUrl'];
  for (const q of QUESTION_BANK) {
    assert.ok(!seen.has(q.id), `Duplicate ID: ${q.id}`);
    seen.add(q.id);
    for (const field of required) {
      assert.equal(typeof q[field], 'string', `Missing/non-string field "${field}" on ${q.id}`);
      assert.ok(q[field].trim().length > 0, `Empty field "${field}" on ${q.id}`);
    }
  }
});

check('All 85 DSA solutions are multi-line formatted JavaScript (zero squished 1-liners)', () => {
  assert.equal(dsaQuestions.length, 85, `Expected 85 DSA questions, got ${dsaQuestions.length}`);
  for (const q of dsaQuestions) {
    const lines = q.solution.split('\n');
    assert.ok(lines.length >= 4, `${q.id} (${q.title}) should have >=4 lines, got ${lines.length}`);
    assert.ok(
      lines.some((line) => line.startsWith('  ')),
      `${q.id} (${q.title}) is missing 2-space indentation`
    );
    assert.ok(
      /^(function |class )/.test(q.solution.trim()),
      `${q.id} (${q.title}) should start with a function or class declaration`
    );
    // Ensure no squished multiple statements on a single line inside solutions
    for (const line of lines) {
      const semiCount = (line.match(/;/g) || []).length;
      const isForLoopHeader = /^\s*for\s*\(/.test(line);
      assert.ok(
        isForLoopHeader || semiCount <= 1,
        `${q.id} has squished multi-statement line: "${line.trim()}"`
      );
    }
    // Verify the formatted JavaScript solution parses cleanly with zero syntax errors
    assert.doesNotThrow(
      () => new Function(q.solution),
      `${q.id} (${q.title}) has invalid JavaScript syntax`
    );
  }
});

check('Non-DSA code/SQL snippets are formatted multi-line (fe-06 and SQL queries)', () => {
  const codePattern = /(useEffect\s*\(|^\s*SELECT\b|^\s*CREATE INDEX\b|^\s*WITH\b)/im;
  const codeItems = nonDsaQuestions.filter((q) => codePattern.test(q.solution));
  assert.ok(codeItems.length >= 6, `Expected >=6 non-DSA code/SQL snippets, got ${codeItems.length}`);
  for (const q of codeItems) {
    const lines = q.solution.split('\n');
    assert.ok(lines.length >= 3, `Non-DSA snippet ${q.id} should be multi-line, got ${lines.length}`);
  }
});

check('Every DSA question resolves a valid direct LeetCode problem URL', () => {
  const lcRegex = /^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/;
  for (const q of dsaQuestions) {
    assert.ok(LEETCODE_SLUGS[q.id], `Missing LeetCode slug mapping for ${q.id}`);
    assert.match(q.practiceUrl, lcRegex, `Invalid LeetCode URL on ${q.id}: ${q.practiceUrl}`);
    assert.equal(q.practiceType, 'leetcode', `${q.id} must have practiceType="leetcode"`);
  }
});

check('Every question has valid https:// practiceUrl and non-fabricated YouTube videoUrl', () => {
  for (const q of QUESTION_BANK) {
    assert.ok(q.practiceUrl.startsWith('https://'), `Invalid practiceUrl on ${q.id}: ${q.practiceUrl}`);
    assert.doesNotThrow(() => new URL(q.practiceUrl), `Unparseable practiceUrl on ${q.id}`);

    assert.ok(
      q.videoUrl.startsWith('https://www.youtube.com/results?search_query='),
      `Expected targeted YouTube search link on ${q.id}, got: ${q.videoUrl}`
    );
    assert.ok(!q.videoUrl.includes('watch?v='), `Unverified watch?v= ID found on ${q.id}`);
    const parsedVideo = new URL(q.videoUrl);
    assert.ok(
      (parsedVideo.searchParams.get('search_query') || '').length >= 10,
      `YouTube search_query too short on ${q.id}`
    );
  }
});

check('QuestionBankPage and SolutionCodeBlock implement Copy Code, pre formatting, and link actions', () => {
  const pageSrc = fs.readFileSync(
    path.join(ROOT, 'frontend/src/pages/QuestionBankPage.jsx'),
    'utf8'
  );
  const blockSrc = fs.readFileSync(
    path.join(ROOT, 'frontend/src/components/questions/SolutionCodeBlock.jsx'),
    'utf8'
  );

  assert.ok(blockSrc.includes('whitespace-pre overflow-x-auto font-mono'), 'Missing pre formatting classes');
  assert.ok(blockSrc.includes('Copy Code') && blockSrc.includes('Copied!'), 'Missing Copy Code / Copied! UI');
  assert.ok(pageSrc.includes('Solve on LeetCode'), 'Missing Solve on LeetCode action');
  assert.ok(pageSrc.includes('Open Practice'), 'Missing Open Practice action');
  assert.ok(pageSrc.includes('Watch Explanation (YouTube)'), 'Missing YouTube explanation action');
  assert.ok(pageSrc.includes('rel="noopener noreferrer"'), 'Missing safe rel attribute on external links');
});

console.log('\n========================================================');
console.log(`  PHASE 4 RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log('========================================================\n');

if (failed > 0) process.exit(1);
