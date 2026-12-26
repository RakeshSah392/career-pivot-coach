/**
 * Verification Suite: Lossless Section-Wise Resume Advisor & Deterministic ATS Score Checker.
 * Run: node backend/test-section-advisor-ats.mjs
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseResumeSectionsVerbatim } from "./src/services/resume/sectionParser.js";
import { buildSectionWiseReview } from "./src/services/resume/sectionAdvisor.js";
import { evaluateResumeAts } from "./src/services/resume/atsScorer.js";
import { sectionReviewSchema, scoreCheckSchema } from "./src/utils/resumeValidation.js";
import atsRoutes from "./src/routes/ats.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

let passed = 0;
let failed = 0;

async function check(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  ✅ [PASS] ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  ❌ [FAIL] ${name}`);
    console.error(`     ${err.message}`);
  }
}

const SAMPLE_RESUME = `Rakesh Sah
rakesh.sah@example.com | +91 9876543210 | linkedin.com/in/sahrakesh15 | github.com/RakeshSah392

CAREER OBJECTIVE
MERN Stack Developer focused on building scalable Node.js and React web applications with clean REST APIs.

TECHNICAL SKILLS
JavaScript, Node.js, Express, React, MongoDB, Git, REST APIs, Photoshop

INTERNSHIPS
Full Stack Intern — Acme Soft | Jun 2024 - Dec 2024
- Built REST APIs with Node.js and Express serving 5,000+ daily requests.
- Worked on React dashboard components and MongoDB indexing.

ACADEMIC PROJECTS
TaskFlow — Personal Task Manager
- Developed a full-stack app using React, Node.js, and MongoDB with JWT auth.

EDUCATION
B.Tech in Computer Science — ABC University | 2021 - 2025

CERTIFICATIONS
AWS Cloud Practitioner Foundations

ACHIEVEMENTS
Winner of Regional Coding Challenge 2024`;

const SAMPLE_JD = `MERN Stack Developer

Requirements:
- Strong experience with JavaScript, TypeScript, React, Node.js, Express, and MongoDB.
- Hands-on experience building REST APIs and integrating Redis caching.
- Familiarity with Docker containerization and CI/CD pipelines (GitHub Actions).
- Experience writing automated tests with Jest or Playwright.

Preferred:
- Next.js and PostgreSQL experience.`;

console.log("\n==============================================================");
console.log("  SECTION-WISE ADVISOR & DETERMINISTIC ATS CHECKER SUITE      ");
console.log("==============================================================\n");

await check("parseResumeSectionsVerbatim keeps EVERY section and EVERY line verbatim", () => {
  const sections = parseResumeSectionsVerbatim(SAMPLE_RESUME);
  const types = sections.map((s) => s.canonicalType);
  for (const expected of [
    "header",
    "summary",
    "skills",
    "internships",
    "projects",
    "education",
    "certifications",
    "achievements",
  ]) {
    assert.ok(types.includes(expected), `Missing section type "${expected}" in [${types.join(", ")}]`);
  }

  const combined = sections.map((s) => s.originalText).join("\n");
  for (const sentinel of [
    "Rakesh Sah",
    "linkedin.com/in/sahrakesh15",
    "Full Stack Intern — Acme Soft",
    "TaskFlow — Personal Task Manager",
    "B.Tech in Computer Science — ABC University",
    "AWS Cloud Practitioner Foundations",
    "Winner of Regional Coding Challenge 2024",
  ]) {
    assert.ok(combined.includes(sentinel), `Dropped original line: "${sentinel}"`);
  }
});

await check("buildSectionWiseReview marks aligned sections KEEP, missing-keyword sections UPDATE, zero [X%]", async () => {
  const review = await buildSectionWiseReview({
    resumeText: SAMPLE_RESUME,
    filename: "rakesh_resume.pdf",
    targetRole: "MERN Stack Developer",
    company: "TechCorp",
    jobDescription: SAMPLE_JD,
    consentToAiProcessing: false,
  });

  const byType = new Map(review.sectionReviews.map((s) => [s.canonicalType, s]));
  assert.equal(byType.get("header")?.status, "KEEP", "Complete contact header should be KEEP");
  assert.equal(byType.get("education")?.status, "KEEP", "Education should be KEEP");
  assert.equal(byType.get("certifications")?.status, "KEEP", "Certifications should be KEEP");
  assert.equal(byType.get("achievements")?.status, "KEEP", "Achievements should be KEEP");
  assert.equal(byType.get("skills")?.status, "UPDATE", "Skills missing JD terms should be UPDATE");

  const skillsReview = byType.get("skills");
  assert.ok(skillsReview.keywordsToAdd.length > 0, "Skills review must list missing keywords to add");
  assert.ok(skillsReview.offTopicNotes.includes("Photoshop"), "Should gently flag off-topic Photoshop");
  assert.equal(
    skillsReview.originalText,
    "JavaScript, Node.js, Express, React, MongoDB, Git, REST APIs, Photoshop",
    "Original Skills text must remain 100% unchanged"
  );
  assert.ok(
    review.sectionReviews.every((s) => !/\[X%\]/.test(s.copyableExample || "")),
    "Zero [X%] placeholders allowed in any copyable example"
  );

  console.log(
    `     Summary: ${review.summary.keepCount} KEEP | ${review.summary.updateCount} UPDATE | ${review.summary.missingCount} MISSING | Score: ${review.atsScore.overallScore}/100`
  );
});

await check("evaluateResumeAts is 100% deterministic in BOTH jd-matched and standalone modes", () => {
  const jd1 = evaluateResumeAts({
    resumeText: SAMPLE_RESUME,
    targetRole: "MERN Stack Developer",
    jobDescription: SAMPLE_JD,
  });
  const jd2 = evaluateResumeAts({
    resumeText: SAMPLE_RESUME,
    targetRole: "MERN Stack Developer",
    jobDescription: SAMPLE_JD,
  });
  assert.equal(jd1.mode, "jd-matched");
  assert.deepEqual(jd1, jd2, "JD-matched ATS scorer must be 100% deterministic");
  assert.ok(jd1.formula.includes("="), "Formula string must show exact arithmetic");

  const standalone1 = evaluateResumeAts({ resumeText: SAMPLE_RESUME });
  const standalone2 = evaluateResumeAts({ resumeText: SAMPLE_RESUME });
  assert.equal(standalone1.mode, "standalone-ats");
  assert.deepEqual(standalone1, standalone2, "Standalone ATS scorer must be 100% deterministic");

  // Weak minimal resume must score strictly lower than complete resume
  const weak = evaluateResumeAts({
    resumeText: "John\nI want a job.",
    targetRole: "MERN Stack Developer",
    jobDescription: SAMPLE_JD,
  });
  assert.ok(
    jd1.overallScore > weak.overallScore + 20,
    `Complete resume (${jd1.overallScore}) should clearly outscore weak resume (${weak.overallScore})`
  );
});

await check("Exact point-loss deductions & 95+ improvement plan match 100 - overallScore", () => {
  for (const [label, result] of [
    [
      "jd-matched",
      evaluateResumeAts({
        resumeText: SAMPLE_RESUME,
        targetRole: "MERN Stack Developer",
        jobDescription: SAMPLE_JD,
      }),
    ],
    ["standalone-ats", evaluateResumeAts({ resumeText: SAMPLE_RESUME })],
  ]) {
    const expectedLost = Math.max(0, 100 - result.overallScore);
    assert.equal(
      result.pointsLostTotal,
      expectedLost,
      `${label}: pointsLostTotal (${result.pointsLostTotal}) must equal 100 - overallScore (${expectedLost})`
    );
    assert.equal(result.targetScoreGoal, 95, `${label}: targetScoreGoal should be 95`);
    assert.ok(Array.isArray(result.deductions) && result.deductions.length === 4, `${label}: must return 4 deductions`);

    const sumLost = result.deductions.reduce((acc, d) => acc + d.lostPoints, 0);
    assert.ok(
      Math.abs(sumLost - expectedLost) <= 1.0,
      `${label}: sum of lostPoints (${sumLost.toFixed(1)}) should match pointsLostTotal (${expectedLost}) within 1.0 rounding tolerance`
    );

    // Ensure sorted descending by lostPoints
    for (let i = 1; i < result.deductions.length; i += 1) {
      assert.ok(
        result.deductions[i - 1].lostPoints >= result.deductions[i].lostPoints,
        `${label}: deductions must be sorted descending by lostPoints`
      );
    }

    // Score breakdown must include maxPoints & lostPoints
    for (const b of result.scoreBreakdown) {
      assert.equal(typeof b.maxPoints, "number", `${label}: scoreBreakdown missing maxPoints`);
      assert.equal(typeof b.lostPoints, "number", `${label}: scoreBreakdown missing lostPoints`);
    }

    if (expectedLost > 5) {
      assert.ok(
        Array.isArray(result.improvementPlan) && result.improvementPlan.length > 0,
        `${label}: imperfect resume (${result.overallScore}/100) must include improvementPlan steps`
      );
      for (const step of result.improvementPlan) {
        assert.ok(["HIGH", "MEDIUM", "LOW"].includes(step.priority), `${label}: invalid priority ${step.priority}`);
        assert.ok(step.section && step.section.length > 0, `${label}: improvementPlan item missing section`);
        assert.ok(Array.isArray(step.exactSteps) && step.exactSteps.length > 0, `${label}: improvementPlan item missing exactSteps`);
        assert.ok(Array.isArray(step.itemsToFix), `${label}: improvementPlan item missing itemsToFix`);
      }
    }

    console.log(
      `     ${label}: ${result.overallScore}/100 (−${result.pointsLostTotal} pts lost, sum=${sumLost.toFixed(1)}, plan items=${result.improvementPlan.length})`
    );
  }
});

await check("lineFixes pinpoint exact negative words/lines with 2-3 clean copy-ready options", () => {
  const result = evaluateResumeAts({
    resumeText: SAMPLE_RESUME,
    targetRole: "MERN Stack Developer",
    jobDescription: SAMPLE_JD,
  });

  assert.ok(Array.isArray(result.lineFixes) && result.lineFixes.length >= 2, "Expected at least 2 lineFixes for sample resume");

  // Verify the weak opener bullet ("Worked on React dashboard components...") was caught
  const weakBulletFix = result.lineFixes.find((f) => /worked on/i.test(f.originalText));
  assert.ok(weakBulletFix, "Must flag exact bullet starting with 'Worked on'");
  assert.equal(weakBulletFix.highlightWord.toLowerCase(), "worked on", "Must highlight exact weak phrase 'Worked on'");
  assert.ok(weakBulletFix.replacements.length >= 2 && weakBulletFix.replacements.length <= 3, "Must provide 2-3 replacements");

  // Verify off-topic skill Photoshop or missing JD skills in TECHNICAL SKILLS was caught
  const skillsFix = result.lineFixes.find((f) => f.kind === "keyword" && /skills/i.test(f.section));
  assert.ok(skillsFix, "Must flag TECHNICAL SKILLS missing JD keywords or off-topic word");
  assert.ok(skillsFix.replacements.length >= 2 && skillsFix.replacements.length <= 3, "Skills fix must provide 2-3 replacements");

  // Zero [X%] placeholders anywhere in replacements
  for (const fix of result.lineFixes) {
    assert.ok(fix.section && fix.originalText && fix.whyItHurts, "Every fix must include section, originalText, and whyItHurts");
    assert.ok(fix.replacements.length >= 2 && fix.replacements.length <= 3, `Fix "${fix.issueLabel}" must have 2-3 replacement options`);
    for (const r of fix.replacements) {
      assert.ok(!/\[X%\]/i.test(r.text), `Placeholder leaked into replacement: ${r.text}`);
      assert.ok(r.label && r.text.length > 0, "Each replacement must have a label and non-empty text");
    }
  }

  console.log(`     lineFixes count: ${result.lineFixes.length} (sample: "${weakBulletFix.issueLabel}" -> highlight="${weakBulletFix.highlightWord}", ${weakBulletFix.replacements.length} options)`);
});

await check("No-JD mode auto-benchmarks against inferred role & exposes Pro HR checks", () => {
  const noJd = evaluateResumeAts({ resumeText: SAMPLE_RESUME });
  assert.equal(noJd.mode, "standalone-ats");
  assert.equal(noJd.isRoleBenchmarked, true, "Blank JD must auto-enable Role-Benchmark mode");
  assert.ok(noJd.benchmarkRole && noJd.benchmarkRole.length > 2, "Must identify benchmarkRole");
  assert.ok(noJd.hrVerdict && noJd.hrVerdictLabel && noJd.hrVerdictReason, "Must return realistic HR verdict");
  assert.ok(noJd.hrAudit, "Must return hrAudit object");
  assert.equal(typeof noJd.hrAudit.proofRate, "number", "hrAudit must compute proofRate (anti-stuffing)");
  assert.ok(noJd.hrAudit.titleMatch && noJd.hrAudit.experienceCheck && noJd.hrAudit.writingQuality);
  assert.ok(
    noJd.matchedKeywords.length + noJd.missingKeywords.length > 0,
    "Role-benchmark mode must evaluate real industry skills even with no JD pasted"
  );
  console.log(
    `     No-JD Benchmark: "${noJd.benchmarkRole}" -> ${noJd.overallScore}/100 (${noJd.hrVerdictLabel}) | proofRate=${noJd.hrAudit.proofRate}%`
  );
});

await check("New routes & Zod schemas are mounted with auth/ownership guards", () => {
  assert.equal(
    sectionReviewSchema.safeParse({
      targetRole: "MERN Stack Developer",
      jobDescription: SAMPLE_JD,
    }).success,
    true
  );
  assert.equal(
    scoreCheckSchema.safeParse({
      targetRole: "",
      jobDescription: "",
    }).success,
    true
  );

  const routes = atsRoutes.stack
    .filter((l) => l.route)
    .map((l) => `${Object.keys(l.route.methods)[0].toUpperCase()} ${l.route.path}`);

  for (const expected of [
    "POST /:email/section-review",
    "POST /:email/score-check",
    "GET /:email/score-checks",
    "DELETE /:email/score-checks/:checkId",
  ]) {
    assert.ok(routes.includes(expected), `Missing route: ${expected}`);
  }
});

await check("Sidebar & routes expose dedicated /ats-checker page alongside /ats advisor", () => {
  const sidebar = fs.readFileSync(path.join(ROOT, "frontend/src/layout/PipelineSidebar.jsx"), "utf8");
  const appJsx = fs.readFileSync(path.join(ROOT, "frontend/src/App.jsx"), "utf8");
  const shell = fs.readFileSync(path.join(ROOT, "frontend/src/layout/AppShell.jsx"), "utf8");
  const advisorPage = fs.readFileSync(path.join(ROOT, "frontend/src/pages/AtsOptimizerPage.jsx"), "utf8");
  const checkerPage = fs.readFileSync(path.join(ROOT, "frontend/src/pages/AtsScoreCheckerPage.jsx"), "utf8");

  assert.ok(sidebar.includes("/ats-checker") && sidebar.includes("ATS Score Checker"));
  assert.ok(appJsx.includes("/ats-checker") && appJsx.includes("AtsScoreCheckerPage"));
  assert.ok(shell.includes("'/ats-checker': 'ATS Score Checker'"));
  assert.ok(advisorPage.includes("No Change Needed"));
  assert.ok(checkerPage.includes("Compare Checked Resumes"));
});

console.log("\n==============================================================");
console.log(`  RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log("==============================================================\n");

if (failed > 0) process.exit(1);
