/**
 * Verification Suite: Resume Upload & ATS Readability Diagnostics (`/resume`).
 * Run: node backend/test-resume-parse-health.mjs
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeParsedResume } from "./src/services/resume/parseHealth.js";
import candidateRoutes from "./src/routes/candidate.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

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

const CLEAN_RESUME = `Jordan Vance
jordan.vance@example.com | +1 555-234-5678 | linkedin.com/in/jordanvance | github.com/jordanvance

SUMMARY
Full-Stack Software Engineer with 4 years of experience building scalable React, Node.js, and MongoDB applications.

SKILLS
JavaScript, TypeScript, React, Node.js, Express, MongoDB, Docker, Git, REST APIs

EXPERIENCE
Software Engineer — Acme Labs | 2022 - Present
- Built REST APIs with Node.js and Express serving 12,000+ daily requests.
- Developed accessible React dashboards reducing task completion time by 28%.
- Automated Docker container builds in GitHub Actions CI pipelines.

PROJECTS
PulseTrack — Real-time Monitoring Dashboard
- Engineered MongoDB aggregation pipelines cutting query time from 480ms to 95ms.

EDUCATION
B.Tech in Computer Science — State University | 2018 - 2022`;

console.log("\n==============================================================");
console.log("  RESUME UPLOAD & ATS READABILITY DIAGNOSTICS SUITE           ");
console.log("==============================================================\n");

check("analyzeParsedResume parses clean resume with high readability, contact, sections, and skills", () => {
  const report = analyzeParsedResume(CLEAN_RESUME);
  assert.ok(report.readabilityScore >= 85, `Expected ATS-Ready score >=85, got ${report.readabilityScore}`);
  assert.equal(report.readabilityGrade, "ATS-Ready");
  assert.equal(report.contact.email, "jordan.vance@example.com");
  assert.ok(report.contact.linkedin.includes("linkedin.com"));
  assert.ok(report.contact.github.includes("github.com"));

  const sectionTypes = report.sections.map((s) => s.canonicalType);
  for (const expected of ["summary", "skills", "experience", "projects", "education"]) {
    assert.ok(sectionTypes.includes(expected), `Missing detected section: ${expected}`);
  }

  for (const skill of ["JavaScript", "TypeScript", "React", "Node.js", "MongoDB", "Docker"]) {
    assert.ok(report.detectedSkills.includes(skill), `Expected skill "${skill}" in [${report.detectedSkills.join(", ")}]`);
  }
  assert.ok(!report.detectedSkills.includes("Go"), "Should NOT falsely detect 'Go' from ordinary English text");

  console.log(`     Score: ${report.readabilityScore}% (${report.readabilityGrade}) | Sections: ${report.sections.length} | Skills: ${report.detectedSkills.length}`);
});

check("analyzeParsedResume catches placeholders, bad Unicode symbols, and missing contact/headings", () => {
  const broken = `Alex\n■ Hardworking dev who wants to go far [X% improvement].`;
  const report = analyzeParsedResume(broken);
  assert.ok(report.readabilityScore < 50, `Expected low readability score for broken resume, got ${report.readabilityScore}`);
  assert.ok(report.stats.placeholderCount >= 1, "Must detect unfilled [X%] placeholder");
  assert.ok(report.warnings.some((w) => /placeholder/i.test(w)), "Must warn about placeholder");
  assert.ok(report.warnings.some((w) => /icon|symbol|characters/i.test(w)), "Must warn about decorative Unicode symbol");
  assert.ok(report.warnings.some((w) => /email/i.test(w)), "Must warn about missing email");
  assert.ok(!report.detectedSkills.includes("Go"), "Plain word 'go' must NOT trigger Golang detection");
});

check("DELETE /api/candidates/:email/resume route is mounted cleanly", () => {
  const routes = candidateRoutes.stack
    .filter((l) => l.route)
    .map((l) => `${Object.keys(l.route.methods)[0].toUpperCase()} ${l.route.path}`);
  assert.ok(routes.includes("POST /:email/resume"), "Missing POST /:email/resume");
  assert.ok(routes.includes("GET /:email/resume"), "Missing GET /:email/resume");
  assert.ok(routes.includes("DELETE /:email/resume"), "Missing DELETE /:email/resume");
});

check("ResumeUploadPage removes dev jargon and includes readability, sync, copy, and remove UI", () => {
  const src = fs.readFileSync(path.join(ROOT, "frontend/src/pages/ResumeUploadPage.jsx"), "utf8");
  assert.ok(!src.includes("Active Resume Document in MongoDB"), "MongoDB jargon should be removed");
  assert.ok(!src.includes("Multer MemoryStorage"), "Multer jargon should be removed");
  assert.ok(src.includes("ATS Readability Checklist"));
  assert.ok(src.includes("Contact Info Detected"));
  assert.ok(src.includes("handleSyncSkills"));
  assert.ok(src.includes("handleDeleteResume"));
  assert.ok(src.includes("handleCopyText"));
  assert.ok(src.includes("/ats-checker") && src.includes("/ats") && src.includes("/analysis"));
});

console.log("\n==============================================================");
console.log(`  RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log("==============================================================\n");

if (failed > 0) process.exit(1);
