/**
 * practiceService.js
 *
 * Manages Question Bank progress (solved/revisit/bookmarks/spaced-repetition queue),
 * Brain-Break Mini-Game high scores, and optional AI Code Review & Dry-Run.
 */

import { z } from "zod";
import DsaProgress from "../models/DsaProgress.js";
import GameStats from "../models/GameStats.js";
import { getProfileByEmail } from "./candidateService.js";
import {
  isAnyAiProviderConfigured,
  generateStructuredJson,
} from "./ai/provider.js";

export const GAME_IDS = [
  "pattern_match",
  "complexity_sprint",
  "bug_hunt",
  "tech_memory",
  "code_snake",
];

const NEXT_INTERVAL = (current, status) => {
  if (status === "revisit") return 1; // Day 1
  if (current < 3) return 3; // Day 3
  return 7; // Day 7
};

const todayIso = () => new Date().toISOString().slice(0, 10);

export const getPracticeProgress = async (email) => {
  const candidate = await getProfileByEmail(email);
  let doc = await DsaProgress.findOne({ candidateEmail: email.toLowerCase() });
  if (!doc) {
    doc = await DsaProgress.create({
      candidateId: candidate._id,
      candidateEmail: candidate.email,
      items: [],
    });
  }
  return doc;
};

export const upsertQuestionProgress = async (email, questionId, input) => {
  const candidate = await getProfileByEmail(email);
  let doc = await DsaProgress.findOne({ candidateEmail: email.toLowerCase() });
  if (!doc) {
    doc = await DsaProgress.create({
      candidateId: candidate._id,
      candidateEmail: candidate.email,
      items: [],
    });
  }

  let item = doc.items.find((i) => i.questionId === questionId);
  if (!item) {
    doc.items.push({
      questionId,
      sectionId: input.sectionId || "",
      status: "unseen",
      bookmarked: false,
      notes: "",
      attempts: 0,
      correctCount: 0,
      intervalDays: 1,
      nextReviewAt: null,
      lastPracticedAt: new Date(),
    });
    item = doc.items[doc.items.length - 1];
  }

  if (input.sectionId) item.sectionId = input.sectionId;
  if (input.bookmarked !== undefined) item.bookmarked = input.bookmarked;
  if (input.notes !== undefined) item.notes = input.notes;

  if (input.status !== undefined) {
    item.status = input.status;
    item.attempts += 1;
    item.lastPracticedAt = new Date();
    if (input.status === "solved") {
      item.correctCount += 1;
      item.intervalDays = NEXT_INTERVAL(item.intervalDays, "solved");
      item.nextReviewAt = new Date(Date.now() + item.intervalDays * 86400000);
    } else if (input.status === "revisit") {
      item.intervalDays = 1;
      item.nextReviewAt = new Date(Date.now() + 86400000);
    } else {
      item.nextReviewAt = null;
    }

    // Update daily streak
    const today = todayIso();
    if (doc.lastStudyDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      doc.currentStreakDays =
        doc.lastStudyDate === yesterday ? doc.currentStreakDays + 1 : 1;
      doc.lastStudyDate = today;
    }
  }

  doc.solvedCount = doc.items.filter((i) => i.status === "solved").length;
  doc.revisitCount = doc.items.filter((i) => i.status === "revisit").length;
  doc.bookmarkCount = doc.items.filter((i) => i.bookmarked).length;
  await doc.save();
  return doc;
};

export const getGameStats = async (email) => {
  const candidate = await getProfileByEmail(email);
  let doc = await GameStats.findOne({ candidateEmail: email.toLowerCase() });
  if (!doc) {
    doc = await GameStats.create({
      candidateId: candidate._id,
      candidateEmail: candidate.email,
      games: [],
      totalPlays: 0,
    });
  }
  return doc;
};

export const recordGameScore = async (email, gameId, { score, streak = 0 }) => {
  const candidate = await getProfileByEmail(email);
  let doc = await GameStats.findOne({ candidateEmail: email.toLowerCase() });
  if (!doc) {
    doc = await GameStats.create({
      candidateId: candidate._id,
      candidateEmail: candidate.email,
      games: [],
      totalPlays: 0,
    });
  }

  let g = doc.games.find((x) => x.gameId === gameId);
  if (!g) {
    doc.games.push({
      gameId,
      highScore: 0,
      bestStreak: 0,
      plays: 0,
      lastScore: 0,
      lastPlayedAt: null,
    });
    g = doc.games[doc.games.length - 1];
  }

  g.plays += 1;
  g.lastScore = score;
  g.lastPlayedAt = new Date();
  if (score > g.highScore) g.highScore = score;
  if (streak > g.bestStreak) g.bestStreak = streak;
  doc.totalPlays = doc.games.reduce((acc, item) => acc + item.plays, 0);

  await doc.save();
  return doc;
};

const codeReviewSchema = z.object({
  estimatedTime: z.string().trim(),
  estimatedSpace: z.string().trim(),
  verdict: z.enum(["SOLID", "NEEDS_OPTIMIZATION", "BUG_FOUND"]),
  strengths: z.array(z.string().trim()).max(4).default([]),
  issues: z.array(z.string().trim()).max(4).default([]),
  dryRunTrace: z.string().trim().max(1200).default(""),
});

export const reviewSubmittedCode = async ({
  questionTitle,
  language = "javascript",
  code = "",
  consentToAiProcessing = false,
}) => {
  if (consentToAiProcessing && isAnyAiProviderConfigured()) {
    const aiRes = await generateStructuredJson({
      task: "dsa_code_review",
      systemInstruction:
        "You are a concise Principal Engineer doing a DSA code review and short dry-run trace. Return strictly valid JSON.",
      userPrompt: `PROBLEM: ${questionTitle}\nLANGUAGE: ${language}\nCODE:\n${code.slice(0, 4000)}\n\nReturn JSON: { "estimatedTime": "O(...)", "estimatedSpace": "O(...)", "verdict": "SOLID|NEEDS_OPTIMIZATION|BUG_FOUND", "strengths": [], "issues": [], "dryRunTrace": "Brief 2-4 line trace on a small input" }`,
      schema: codeReviewSchema,
      temperature: 0.2,
    });
    if (aiRes?.data) {
      return {
        ...aiRes.data,
        engine: `${aiRes.model}`,
        isAiGenerated: true,
      };
    }
  }

  // Deterministic static complexity & edge-case review fallback
  const loopMatches = (code.match(/\b(for|while)\s*\(/g) || []).length;
  const hasNestedLoop = /\b(for|while)\b[\s\S]{0,180}\b(for|while)\b/.test(code);
  const hasSort = /\.sort\s*\(|sorted\s*\(/.test(code);
  const hasMapOrSet = /\b(new Map|new Set|dict\(|set\(|\{\}|HashMap|HashSet)\b/.test(code);
  const hasEmptyCheck = /\blength\s*(===|==|<=|<)\s*0|if\s*\(\s*!|len\([^)]+\)\s*==\s*0/.test(code);
  const hasReturn = /\breturn\b/.test(code);

  const estimatedTime = hasNestedLoop
    ? "O(n²)"
    : hasSort
    ? "O(n log n)"
    : loopMatches > 0
    ? "O(n)"
    : "O(1)";
  const estimatedSpace = hasMapOrSet ? "O(n)" : "O(1)";

  const strengths = [];
  const issues = [];
  if (hasMapOrSet) strengths.push("Uses hash/set lookup to trade memory for faster access.");
  if (hasEmptyCheck) strengths.push("Includes an empty/boundary guard check.");
  if (!hasReturn) issues.push("No explicit `return` statement detected — verify function output.");
  if (hasNestedLoop) issues.push("Nested loops detected (likely O(n²)) — check if a HashMap, Two Pointers, or Sliding Window cuts it to O(n).");
  if (!hasEmptyCheck) issues.push("Consider guarding against empty/null input before indexing.");
  if (strengths.length === 0) strengths.push("Clean starting implementation — trace edge cases to confirm correctness.");

  return {
    estimatedTime,
    estimatedSpace,
    verdict: !hasReturn ? "BUG_FOUND" : hasNestedLoop ? "NEEDS_OPTIMIZATION" : "SOLID",
    strengths,
    issues,
    dryRunTrace: `Static check (${language}): ${loopMatches} loop(s), nested=${hasNestedLoop}, sort=${hasSort}, hash/set=${hasMapOrSet}, emptyGuard=${hasEmptyCheck}. Walk through input [], single-element [x], and duplicate values manually.`,
    engine: "static-code-analyzer",
    isAiGenerated: false,
  };
};

// ─── Dynamic AI Brain-Break Game Round Generator (Fast Tier) ──────────────────

const patternMatchRoundSchema = z.object({
  items: z
    .array(
      z.object({
        clue: z.string().trim().min(10).max(200),
        answer: z.string().trim().min(2).max(80),
        options: z.array(z.string().trim().min(1).max(80)).length(4),
      })
    )
    .min(3)
    .max(10),
});

const complexityRoundSchema = z.object({
  items: z
    .array(
      z.object({
        task: z.string().trim().min(6).max(120),
        answer: z.string().trim().min(2).max(30),
        options: z.array(z.string().trim().min(2).max(30)).length(4),
      })
    )
    .min(3)
    .max(12),
});

const bugHuntRoundSchema = z.object({
  items: z
    .array(
      z.object({
        title: z.string().trim().min(4).max(80),
        code: z.string().trim().min(10).max(600),
        answer: z.string().trim().min(5).max(140),
        options: z.array(z.string().trim().min(4).max(140)).length(4),
      })
    )
    .min(3)
    .max(8),
});

const techMemoryRoundSchema = z.object({
  items: z
    .array(
      z.object({
        term: z.string().trim().min(2).max(40),
        definition: z.string().trim().min(5).max(60),
      })
    )
    .min(4)
    .max(8),
});

const ROUND_CONFIGS = {
  pattern_match: {
    schema: patternMatchRoundSchema,
    defaultCount: 6,
    prompt: (count, topic) =>
      `Generate ${count} crisp engineering/DSA pattern-recognition multiple-choice quiz items${topic ? ` focused on ${topic}` : ""}.
Each item MUST include the exact "answer" string inside its 4-element "options" array.
Return JSON: { "items": [{ "clue": "...", "answer": "...", "options": ["...", "...", "...", "..."] }] }`,
  },
  complexity_sprint: {
    schema: complexityRoundSchema,
    defaultCount: 8,
    prompt: (count, topic) =>
      `Generate ${count} fast Big-O time complexity quiz questions${topic ? ` around ${topic}` : ""}.
Each item MUST include the exact "answer" string inside its 4-element "options" array.
Return JSON: { "items": [{ "task": "...", "answer": "O(...)", "options": ["O(...)", "O(...)", "O(...)", "O(...)"] }] }`,
  },
  bug_hunt: {
    schema: bugHuntRoundSchema,
    defaultCount: 5,
    prompt: (count, topic) =>
      `Generate ${count} realistic short production bug-spotting snippets (JS/SQL/Node/React/K8s/Playwright)${topic ? ` focused on ${topic}` : ""}.
Each code snippet should be 2-5 lines using real newlines. "answer" MUST exactly match one of the 4 "options".
Return JSON: { "items": [{ "title": "...", "code": "...", "answer": "...", "options": ["...", "...", "...", "..."] }] }`,
  },
  tech_memory: {
    schema: techMemoryRoundSchema,
    defaultCount: 6,
    prompt: (count, topic) =>
      `Generate ${count} short unique software engineering concept-to-definition memory matching pairs${topic ? ` around ${topic}` : ""}.
Keep term <= 20 chars and definition <= 32 chars so cards stay compact.
Return JSON: { "items": [{ "term": "...", "definition": "..." }] }`,
  },
};

/**
 * Generates a fresh dynamic round for a quiz mini-game using the Phase 1 `fast` AI tier.
 * Falls back cleanly with `isAiGenerated: false` when offline, unconsented, or unconfigured.
 */
export const generateFreshGameRound = async ({
  gameId,
  count,
  topic = "",
  consentToAiProcessing = false,
}) => {
  const cfg = ROUND_CONFIGS[gameId];
  if (!cfg) {
    return {
      gameId,
      items: [],
      isAiGenerated: false,
      engine: "local-arcade",
      message: "This game runs locally offline without AI question rounds.",
    };
  }

  const desiredCount = Math.max(3, Math.min(10, Number(count) || cfg.defaultCount));

  if (consentToAiProcessing && isAnyAiProviderConfigured()) {
    const aiRes = await generateStructuredJson({
      task: "game_round",
      tier: "fast",
      systemInstruction:
        "You create fun, accurate, non-repetitive software engineering mini-game rounds. Return strictly valid JSON with NO markdown wrapper.",
      userPrompt: cfg.prompt(desiredCount, topic.trim()),
      schema: cfg.schema,
      temperature: 0.75,
    });

    if (aiRes?.data?.items?.length) {
      // Normalize IDs & ensure the exact answer always exists in options for MCQ games.
      const items = aiRes.data.items.map((item, idx) => {
        const id = `ai-${gameId}-${Date.now()}-${idx}`;
        if (gameId === "tech_memory") {
          return { id, term: item.term, def: item.definition };
        }
        const opts = item.options.includes(item.answer)
          ? item.options
          : [item.answer, ...item.options.slice(0, 3)];
        return { ...item, id, options: opts };
      });

      return {
        gameId,
        items,
        isAiGenerated: true,
        engine: `${aiRes.provider}:${aiRes.model}`,
      };
    }
  }

  return {
    gameId,
    items: [],
    isAiGenerated: false,
    engine: "local-shuffled-pool",
    message: "Using expanded local Fisher-Yates shuffled pool.",
  };
};
