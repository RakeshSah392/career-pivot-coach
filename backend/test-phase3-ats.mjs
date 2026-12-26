/**
 * test-phase3-ats.mjs
 *
 * Verification suite for Phase 3 of upgrade_roadmap_v3.md:
 *  - Step 1 (`auditResumeForJd`): RAG retrieval, baseline score breakdown,
 *    categorized missingKeywords, formattingWarnings, separate metricSuggestions.
 *  - Step 2 (`optimizeResumeForJd`):
 *      * Locks Contact, Education, Certifications, Headings, Job Titles, Dates verbatim
 *      * Weaves ONLY `approvedKeywords` (never unapproved JD skills!)
 *      * Contains ZERO `[X%]` or bracketed placeholders in `tailoredText`
 *      * Fixes broken casing (e.g. `"SMern stack developer"` -> `"MERN stack developer"`)
 *      * Computes positive verified ATS `scoreDelta`
 *  - Exporter (`generateAtsPdfBuffer`, `generateAtsDocxBuffer`):
 *      * Valid `%PDF-1.4` parsed back via `pdf-parse`
 *      * Valid `PK` OOXML `.docx` containing `word/document.xml`
 *      * Zero long un-wrapped lines exceeding right-edge safety margins
 *      * Clean wrapping of long contact lines containing `|` and GitHub/LinkedIn URLs
 *
 * Usage: node backend/test-phase3-ats.mjs
 */

import assert from "node:assert/strict";
import zlib from "node:zlib";
import app from "./src/app.js";
import {
  auditResumeForJd,
  optimizeResumeForJd,
  sanitizeCleanText,
} from "./src/services/resume/rewriter.js";
import {
  generateAtsPdfBuffer,
  generateAtsDocxBuffer,
} from "./src/services/resume/exporter.js";
import { extractTextFromBuffer } from "./src/services/resumeParser.js";
import {
  auditResumeSchema,
  optimizeResumeSchema,
} from "./src/utils/resumeValidation.js";

let passed = 0;
let failed = 0;

const test = async (name, fn) => {
  try {
    await fn();
    passed++;
    console.log(`  ✅ [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  ❌ [FAIL] ${name} -> ${err.message}`);
  }
};

const sampleResume = `Jordan Vance
jordan.vance@example.com | +1 555-812-9043 | Austin, TX | https://linkedin.com/in/jordan-vance-engineering | https://github.com/jordan-vance-dev

EXPERIENCE
Senior Software Developer | Northstar Systems | 2021 - Present
- worked on SMern stack developer tools building Node.js and Express.js REST APIs for internal reporting workflows
- responsible for building React dashboards and MongoDB indexing strategies serving 25,000 monthly active users

PROJECTS
Service Status Monitor
- Built an uptime monitor tracking 40 HTTP endpoints with webhook alerts

EDUCATION
B.S. Computer Science, University of Texas, 2019`;

const sampleJd = `Senior Fullstack Platform Engineer
Requirements:
- Strong proficiency in Node.js, Express.js, React, MongoDB, and REST APIs
- Production experience with TypeScript, Docker, and CI/CD pipelines
- Experience orchestrating Kubernetes clusters and Terraform IaC
Preferred:
- Redis caching and Kafka event streaming`;

const candidate = {
  _id: "000000000000000000000001",
  email: "jordan.vance@example.com",
  fullName: "Jordan Vance",
  currentTitle: "Senior Software Developer",
  yearsOfExperience: 5,
  skills: ["Node.js", "React", "MongoDB"],
  resume: { extractedText: sampleResume },
};

console.log("\n========================================================");
console.log("  PHASE 3 VERIFICATION: 2-STEP ATS & CLEAN EXPORTERS   ");
console.log("========================================================\n");

await test("sanitizeCleanText fixes SMern casing and strips bracketed placeholders", async () => {
  assert.equal(sanitizeCleanText("SMern stack developer"), "MERN stack developer");
  assert.equal(
    sanitizeCleanText("Built APIs, improving [X% / metric, e.g., latency]."),
    "Built APIs."
  );
  assert(!sanitizeCleanText("Scaled service [N users] by [X%]").includes("["));
});

await test("Step 1 auditResumeForJd returns baseline breakdown, missingKeywords, and separate metricSuggestions", async () => {
  const audit = await auditResumeForJd({
    candidate,
    targetRole: "Senior Fullstack Platform Engineer",
    company: "CloudScale",
    jobDescription: sampleJd,
    consentToAiProcessing: false,
  });

  assert(audit.baselineScore.overallScore >= 0 && audit.baselineScore.overallScore <= 100);
  assert.equal(audit.baselineScore.breakdown.keywordMatch, audit.baselineScore.factors.exactKeywords);
  assert.equal(audit.baselineScore.breakdown.semanticRelevance, audit.baselineScore.factors.semanticCoverage);
  assert.equal(audit.baselineScore.breakdown.impactMetrics, audit.baselineScore.factors.impactQuantification);
  assert.equal(audit.baselineScore.breakdown.formattingCompliance, audit.baselineScore.factors.formattingParseability);
  assert(audit.missingKeywords.length >= 3, "expected missing JD keywords");
  assert(audit.missingKeywords.some((m) => m.keyword === "Docker"));
  assert(audit.missingKeywords.every((m) => m.category && m.importance && m.whyItMatters));
  assert(Array.isArray(audit.formattingWarnings));
  assert(Array.isArray(audit.metricSuggestions) && audit.metricSuggestions.length >= 1);
  assert.equal(audit.ragMode, "tfidf-fallback");
});

await test("Step 2 optimizeResumeForJd locks untouched sections, uses ONLY approvedKeywords, zero [X%], and lifts score", async () => {
  const result = await optimizeResumeForJd({
    candidate,
    targetRole: "Senior Fullstack Platform Engineer",
    company: "CloudScale",
    jobDescription: sampleJd,
    approvedKeywords: ["Docker", "CI/CD"], // Intentionally did NOT approve Kubernetes, Terraform, Kafka, Redis!
    consentToAiProcessing: false,
  });

  // Zero placeholders anywhere!
  assert(!result.tailoredText.includes("[X%"), "tailoredText must NOT contain [X%]");
  assert(!/\[(?:X%|N\s+users?|your\s+metric|metric)[^\]]*\]/i.test(result.tailoredText), "tailoredText must have zero metric placeholders");

  // Fixed SMern casing bug!
  assert(!result.tailoredText.includes("SMern"), "must fix SMern casing bug");
  assert(result.tailoredText.includes("MERN"), "must normalize MERN acronym");

  // Approved keywords woven in; unapproved keywords strictly excluded!
  assert(result.tailoredText.includes("Docker"), "approved keyword Docker must appear");
  assert(result.tailoredText.includes("CI/CD"), "approved keyword CI/CD must appear");
  assert(!result.tailoredText.toLowerCase().includes("kubernetes"), "unapproved Kubernetes must NOT appear");
  assert(!result.tailoredText.toLowerCase().includes("terraform"), "unapproved Terraform must NOT appear");
  assert(!result.tailoredText.toLowerCase().includes("kafka"), "unapproved Kafka must NOT appear");

  // Locked sections preserved verbatim!
  assert.deepEqual(result.structuredTailored.contact, result.structuredBaseline.contact);
  assert.deepEqual(result.structuredTailored.education, result.structuredBaseline.education);
  assert.deepEqual(result.structuredTailored.certifications, result.structuredBaseline.certifications);
  assert.deepEqual(result.structuredTailored.projects, result.structuredBaseline.projects);
  assert.equal(
    result.structuredTailored.experience[0].heading,
    result.structuredBaseline.experience[0].heading
  );

  // Metric suggestions stay separate in UI panel
  assert(Array.isArray(result.metricSuggestions) && result.metricSuggestions.length >= 1);
  assert.equal(result.placeholdersToFill.length, 0);

  // Positive verified ATS score lift
  assert(result.scoreDelta > 0, `expected positive lift, got ${result.baselineScore.overallScore} -> ${result.tailoredScore.overallScore}`);
  console.log(`     Score Lift: ${result.baselineScore.overallScore} -> ${result.tailoredScore.overallScore} (+${result.scoreDelta} pts)`);
});

await test("PDF 1.4 wraps long contact URLs & bullets safely with zero right-edge clipping", async () => {
  const result = await optimizeResumeForJd({
    candidate,
    targetRole: "Senior Fullstack Platform Engineer",
    jobDescription: sampleJd,
    approvedKeywords: ["Docker"],
    consentToAiProcessing: false,
  });
  const pdfBuf = generateAtsPdfBuffer(result.tailoredText, "Jordan Vance - ATS Resume");
  assert(pdfBuf.subarray(0, 8).toString("ascii").startsWith("%PDF-1.4"));

  // Check every drawn text literal in raw PDF stream stays <= 79 chars (zero margin clipping!)
  const pdfAscii = pdfBuf.toString("ascii");
  const drawnMatches = [...pdfAscii.matchAll(/\(([^)]*)\)\s*Tj/g)].map((m) => m[1]);
  assert(drawnMatches.length >= 10);
  for (const line of drawnMatches) {
    assert(line.length <= 79, `PDF line too wide (${line.length} chars, risk of clipping): ${line}`);
  }

  // Confirm selectable text extracts cleanly via pdf-parse with zero [X%]
  const parsed = await extractTextFromBuffer(pdfBuf, "application/pdf");
  assert(parsed.text.includes("Jordan Vance"));
  assert(parsed.text.includes("github.com/jordan-vance-dev"));
  assert(parsed.text.includes("University of Texas"));
  assert(!parsed.text.includes("[X%"));
});

await test("DOCX export is valid OOXML PK zip with clean wrapped contact & zero [X%]", async () => {
  const result = await optimizeResumeForJd({
    candidate,
    targetRole: "Senior Fullstack Platform Engineer",
    jobDescription: sampleJd,
    approvedKeywords: ["Docker"],
    consentToAiProcessing: false,
  });
  const docxBuf = generateAtsDocxBuffer(result.tailoredText, "Jordan Vance - ATS Resume");
  assert.equal(docxBuf[0], 0x50);
  assert.equal(docxBuf[1], 0x4b);

  let pos = 0;
  let xml = "";
  while (pos < docxBuf.length - 30 && docxBuf.readUInt32LE(pos) === 0x04034b50) {
    const csz = docxBuf.readUInt32LE(pos + 18);
    const nlen = docxBuf.readUInt16LE(pos + 26);
    const elen = docxBuf.readUInt16LE(pos + 28);
    const name = docxBuf.subarray(pos + 30, pos + 30 + nlen).toString("utf-8");
    const start = pos + 30 + nlen + elen;
    if (name === "word/document.xml") {
      xml = zlib.inflateRawSync(docxBuf.subarray(start, start + csz)).toString("utf-8");
    }
    pos = start + csz;
  }

  assert(xml.includes("Jordan Vance"));
  assert(xml.includes("github.com/jordan-vance-dev"));
  assert(xml.includes("University of Texas"));
  assert(!xml.includes("[X%"));
});

await test("Zod schemas and /api/ats/:email/audit route are mounted cleanly", async () => {
  assert(auditResumeSchema.safeParse({ targetRole: "Dev", jobDescription: "A".repeat(40) }).success);
  const opt = optimizeResumeSchema.safeParse({
    targetRole: "Dev",
    jobDescription: "A".repeat(40),
    approvedKeywords: ["Docker"],
    autoRefine: true,
    pruneIrrelevantSkills: true,
  });
  assert(opt.success);
  assert.equal(opt.data.autoRefine, true);
  assert.equal(opt.data.pruneIrrelevantSkills, true);

  const routes = [];
  const collect = (stack) => {
    for (const layer of stack || []) {
      if (layer.route) routes.push(`${Object.keys(layer.route.methods).join(",").toUpperCase()} ${layer.route.path}`);
      else if (layer.handle?.stack) collect(layer.handle.stack);
    }
  };
  collect(app.router?.stack || app._router?.stack || []);
  const joined = routes.join("\n");
  assert(joined.includes("/audit"), "missing /audit route");
  assert(joined.includes("/optimize"), "missing /optimize route");
});

await test("1-click autoRefine adds missing JD keywords, removes off-topic skills, preserves core & locked sections", async () => {
  const noisyCandidate = {
    ...candidate,
    skills: ["Node.js", "Express", "MongoDB", "Git", "Photoshop", "Cash Handling", "Tally"],
    resume: {
      extractedText: [
        "Jordan Vance",
        "jordan.vance@example.com | 555-234-5678 | github.com/jordan-vance-dev",
        "",
        "SUMMARY",
        "Full-stack engineer building web APIs.",
        "",
        "SKILLS",
        "Node.js, Express, MongoDB, Git, Photoshop, Cash Handling, Tally",
        "",
        "EXPERIENCE",
        "Software Engineer — Acme Labs | 2021 - Present",
        "- Built REST APIs with Node.js and Express.",
        "",
        "EDUCATION",
        "University of Texas — B.S. Computer Science | 2017 - 2021",
      ].join("\n"),
    },
  };

  const refined = await optimizeResumeForJd({
    candidate: noisyCandidate,
    targetRole: "Senior Fullstack Platform Engineer",
    jobDescription: sampleJd,
    autoRefine: true,
    pruneIrrelevantSkills: true,
    consentToAiProcessing: false,
  });

  console.log(`     Auto-Refine Score Lift: ${refined.baselineScore.overallScore} -> ${refined.tailoredScore.overallScore} (+${refined.scoreDelta} pts)`);
  console.log(`     Added: [${refined.addedKeywords.join(", ")}] | Removed: [${refined.removedSkills.join(", ")}]`);

  assert(refined.addedKeywords.length > 0, "autoRefine must add missing JD keywords");
  assert(!refined.addedKeywords.includes("Senior"), "Must NOT dump seniority adjective 'Senior' into Skills");
  assert(!refined.addedKeywords.includes("Fullstack"), "Must NOT dump role word 'Fullstack' into Skills");
  assert(!refined.addedKeywords.includes("Platform"), "Must NOT dump role word 'Platform' into Skills");
  assert(refined.removedSkills.includes("Photoshop"), "Should prune off-topic skill Photoshop");
  assert(refined.removedSkills.includes("Cash Handling"), "Should prune off-topic skill Cash Handling");
  assert(refined.removedSkills.includes("Tally"), "Should prune off-topic skill Tally");
  assert(refined.tailoredText.includes("Git"), "Must keep core engineering skill Git");
  assert(refined.tailoredText.includes("Node.js"), "Must keep matched skill Node.js");
  assert(refined.tailoredText.includes("University of Texas"), "Must preserve Education verbatim");
  assert(refined.tailoredText.includes("Software Engineer — Acme Labs | 2021 - Present"), "Must preserve title/employer/dates verbatim");
  assert(!/\[X%/.test(refined.tailoredText), "Must contain zero [X%] placeholders");
  assert(
    refined.tailoredScore.overallScore > refined.baselineScore.overallScore,
    `Expected score lift, got ${refined.baselineScore.overallScore} -> ${refined.tailoredScore.overallScore}`
  );
});

console.log("\n========================================================");
console.log(`  PHASE 3 RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log("========================================================\n");

if (failed > 0) process.exit(1);
