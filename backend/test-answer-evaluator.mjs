/**
 * test-answer-evaluator.mjs
 *
 * Verifies the client-side deterministic answer evaluator used inside
 * every Tech Stack Dashboard (6,177 Qs) and Tiered DSA Lab (1,150 Qs) card.
 */

import assert from "node:assert/strict";
import { evaluateUserAnswer } from "../frontend/src/utils/answerEvaluator.js";
import { getDeepDiveLinks } from "../frontend/src/utils/deepDiveLinks.js";

let passed = 0;
let failed = 0;

const test = (name, fn) => {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL  ${name}\n        ${err.message}`);
  }
};

console.log("\n=== Answer Evaluator Verification ===\n");

test("Empty answer returns 0% and EMPTY verdict", () => {
  const res = evaluateUserAnswer({
    question: { section: "theory", answer: "Node.js runs single-threaded event loop." },
    userAnswer: "   ",
  });
  assert.equal(res.score, 0);
  assert.equal(res.verdict, "EMPTY");
});

test("predict_output: exact match scores 100%, wrong output scores low", () => {
  const q = { section: "predict_output", answer: "true false", explanation: "Integer cache [-128, 127]" };
  const exact = evaluateUserAnswer({ question: q, userAnswer: "true false" });
  assert.equal(exact.score, 100);
  assert.equal(exact.isExactOutputMatch, true);

  const partial = evaluateUserAnswer({ question: q, userAnswer: "true true" });
  assert.ok(partial.score > 0 && partial.score < 80, `Expected partial score, got ${partial.score}`);

  const wrong = evaluateUserAnswer({ question: q, userAnswer: "error null" });
  assert.equal(wrong.score, 0);
});

test("predict_output: exact output inside a short sentence scores 95%", () => {
  const q = { section: "predict_output", answer: "210" };
  const res = evaluateUserAnswer({ question: q, userAnswer: "It prints 210 because defer is LIFO" });
  assert.equal(res.score, 95);
});

test("find_bug: catching real bug concepts scores high; vague wrong guess scores low", () => {
  const q = {
    section: "find_bug",
    code: "const user = User.findById(id);\nif (!user) res.status(404).json({});\nres.json(user);",
    answer: "Missing await before User.findById and missing return inside if (!user), causing ERR_HTTP_HEADERS_SENT crash.",
    fixCode: "const user = await User.findById(id);\nif (!user) return res.status(404).json({});\nreturn res.json(user);",
  };

  const good = evaluateUserAnswer({
    question: q,
    userAnswer: "You forgot await on User.findById and you need to return after res.status(404) to prevent ERR_HTTP_HEADERS_SENT double response crash.",
  });
  assert.ok(good.score >= 85, `Expected >=85, got ${good.score}`);

  const vague = evaluateUserAnswer({ question: q, userAnswer: "looks fine maybe semicolon" });
  assert.ok(vague.score < 40, `Expected <40, got ${vague.score}`);
  assert.ok(vague.missingConcepts.length > 0, "Should list missing concepts to improve");
});

test("fix_code: exact fix scores 100%; partial fix gives concrete missing tokens", () => {
  const q = {
    section: "fix_code",
    code: "const a = fetch(url);",
    fixCode: "const controller = new AbortController();\nfetch(url, { signal: controller.signal });",
    answer: "Cancel stale requests with AbortController and pass signal option.",
  };

  const exact = evaluateUserAnswer({ question: q, userAnswer: q.fixCode });
  assert.equal(exact.score, 100);

  const partial = evaluateUserAnswer({ question: q, userAnswer: "fetch(url, { method: 'GET' })" });
  assert.ok(partial.score < 60, `Expected <60, got ${partial.score}`);
  assert.ok(partial.missingConcepts.length > 0);
});

test("theory: synonym-aware scoring rewards accurate explanation & caps 2-word guesses", () => {
  const q = {
    section: "theory",
    answer: "Node.js uses an asynchronous non-blocking event loop backed by libuv to handle concurrent I/O without blocking the main thread.",
  };

  const strong = evaluateUserAnswer({
    question: q,
    userAnswer: "Node.js relies on libuv and a non-blocking async event loop so concurrent I/O requests execute without blocking the main thread.",
  });
  assert.ok(strong.score >= 85, `Expected >=85, got ${strong.score}`);

  const twoWords = evaluateUserAnswer({ question: q, userAnswer: "event loop" });
  assert.ok(twoWords.score <= 35, `Expected <=35 for 2-word guess, got ${twoWords.score}`);
});

test("deepDiveLinks builds valid official docs, ChatGPT & Perplexity URLs for all stacks", () => {
  const stacks = [
    "mern_fullstack", "react_frontend", "node_backend", "java", "python",
    "go", "sql_db", "ai_ml", "angular_vue", "cloud_devops", "qa_sdet", "system_design", "dsa",
  ];
  for (const stack of stacks) {
    const links = getDeepDiveLinks(
      { stack, title: "Test Topic", prompt: "Explain Test Topic.", section: "theory" },
      stack
    );
    assert.ok(links.officialDocsUrl.startsWith("https://"), `Invalid docs URL for ${stack}`);
    assert.ok(links.chatgptUrl.startsWith("https://chatgpt.com/?q="), `Invalid ChatGPT URL for ${stack}`);
    assert.ok(links.perplexityUrl.startsWith("https://www.perplexity.ai/search?q="), `Invalid Perplexity URL for ${stack}`);
    assert.ok(links.promptText.includes("Test Topic"));
  }
});

console.log(`\nSummary: ${passed} PASSED, ${failed} FAILED\n`);
if (failed > 0) process.exit(1);
