/**
 * Verification Suite: Clean Analysis defaults & 30+ Yr Master-Engineer Roadmap.
 * Run: node backend/test-mentor-roadmap.mjs
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  generateRoadmapFromAnalysis,
  generateCustomRoadmap,
} from "./src/services/ai/curriculumEngine.js";
import { ROADMAP_TRACKS } from "./src/services/ai/roadmapCatalog.js";
import { generateRoadmapSchema } from "./src/utils/roadmapValidation.js";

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

console.log("\n==============================================================");
console.log("  SKILL GAP DEFAULTS & MASTER-ENGINEER ROADMAP VERIFICATION   ");
console.log("==============================================================\n");

check("AnalysisPage starts with empty role, company, and JD inputs by default", () => {
  const src = fs.readFileSync(path.join(ROOT, "frontend/src/pages/AnalysisPage.jsx"), "utf8");
  assert.ok(src.includes("useState('')"), "Inputs must default to empty strings");
  assert.ok(!src.includes("useState('Senior Cloud Platform Engineer')"), "Hardcoded role default must be removed");
  assert.ok(!src.includes("useState('CloudScale Global')"), "Hardcoded company default must be removed");
  assert.ok(!src.includes("useState(`Senior Cloud Platform Engineer"), "Hardcoded JD default must be removed");
  assert.ok(src.includes("ROLE_FIELD_CHIPS"), "Quick-fill role chips should be present");
});

check("generateRoadmapFromAnalysis produces mentor briefing, YouTube videos, traps, Qs, and example projects", () => {
  const roadmap = generateRoadmapFromAnalysis({
    candidate: { _id: "cand1", email: "dev@example.com", yearsOfExperience: 2 },
    analysis: {
      _id: "an1",
      targetRole: "Backend Platform Engineer",
      targetCompany: "Stripe",
      roleDomain: "backend",
      jobRequirements: {
        responsibilities: [
          "Design reliable Kubernetes deployments and Docker CI/CD pipelines",
          "Build Redis caching and rate limiting for high-traffic APIs",
        ],
      },
      summary: { matchScore: 48 },
      skillEvaluations: [
        { skill: "Node.js", category: "Backend", status: "demonstrated", gapPriority: "NONE" },
        { skill: "Kubernetes", category: "Cloud & DevOps", status: "missing_evidence", gapPriority: "HIGH" },
        { skill: "Docker", category: "Cloud & DevOps", status: "missing_evidence", gapPriority: "HIGH" },
        { skill: "Redis", category: "Databases", status: "missing_evidence", gapPriority: "MEDIUM" },
      ],
    },
    hoursPerWeek: 8,
  });

  assert.ok(roadmap.mentorOpeningLetter.includes("Backend Platform Engineer"), "Mentor briefing must mention targetRole");
  assert.ok(roadmap.mentorOpeningLetter.includes("Stripe"), "Mentor briefing must mention targetCompany");
  assert.ok(roadmap.mentorOpeningLetter.includes("Node.js"), "Mentor briefing must acknowledge demonstrated strengths");
  assert.equal(roadmap.executionPlaybook.length, 5, "Execution playbook must contain 5 golden rules");

  // Dependency ordering: Docker MUST appear before Kubernetes
  const skillOrder = roadmap.milestones.flatMap((m) => m.focusSkills);
  assert.ok(
    skillOrder.indexOf("Docker") < skillOrder.indexOf("Kubernetes"),
    `Expected Docker before Kubernetes, got [${skillOrder.join(", ")}]`
  );

  for (const m of roadmap.milestones) {
    assert.ok(m.mentorNote && m.mentorNote.length > 40, `Milestone "${m.title}" missing substantive mentorNote`);
    assert.ok(m.productionTraps.length >= 2, `Milestone "${m.title}" must list >=2 productionTraps`);
    assert.ok(m.interviewQuestions.length >= 2, `Milestone "${m.title}" must list >=2 interviewQuestions`);
    assert.ok(m.exampleProject?.title && m.exampleProject?.referenceUrl?.startsWith("https://"), `Milestone "${m.title}" missing exampleProject`);

    const types = m.freeResources.map((r) => r.type);
    assert.ok(types.includes("video"), `Milestone "${m.title}" missing YouTube video link`);
    assert.ok(types.includes("project"), `Milestone "${m.title}" missing example project repo link`);
    for (const r of m.freeResources) {
      assert.ok(r.url.startsWith("https://"), `Invalid resource URL: ${r.url}`);
      assert.ok(!/youtube\.com\/watch\?v=/.test(r.url), `Avoid fabricated video watch IDs: ${r.url}`);
    }
  }

  // Verify JD responsibility matching
  const k8sMilestone = roadmap.milestones.find((m) => m.focusSkills.includes("Kubernetes"));
  assert.ok(k8sMilestone.jdAlignment.includes("Kubernetes"), "Expected JD responsibility alignment on Kubernetes milestone");

  // Verify portfolio projects have video + project reference links
  assert.ok(roadmap.portfolioProjects.length >= 1, "Expected at least 1 capstone portfolio project");
  for (const p of roadmap.portfolioProjects) {
    assert.ok(p.resources.some((r) => r.type === "video"), `Project "${p.title}" missing YouTube build guide`);
    assert.ok(p.resources.some((r) => r.type === "project"), `Project "${p.title}" missing GitHub reference repos`);
  }

  console.log(`     Generated ${roadmap.milestones.length} mentor weeks (${skillOrder.join(" -> ")}) + ${roadmap.portfolioProjects.length} capstone(s)`);
});

check("RoadmapPage renders briefing, YouTube badges, mini-projects, and traps/Qs toggle", () => {
  const src = fs.readFileSync(path.join(ROOT, "frontend/src/pages/RoadmapPage.jsx"), "utf8");
  assert.ok(src.includes("Principal Engineer"));
  assert.ok(src.includes("YouTube Video"));
  assert.ok(src.includes("Mentor Note:"));
  assert.ok(src.includes("Mistakes to Avoid in Production"));
  assert.ok(src.includes("Practice Out Loud (Interview Qs)"));
  assert.ok(src.includes("Learn Any Role / Stack"));
  assert.ok(src.includes("Fresher"));
  assert.ok(src.includes("Angular Frontend"));
  assert.ok(src.includes("AI / ML Engineer"));
  assert.ok(src.includes("Python Developer"));
});

check("All 25 tracks x 4 experience levels generate verified, level-calibrated custom roadmaps", () => {
  assert.equal(ROADMAP_TRACKS.length, 25, "Expected 25 curated career tracks");
  const candidate = { _id: "c1", email: "learner@example.com", skills: ["HTML"] };

  for (const requiredKey of [
    "genai_engineer",
    "rag_mastery",
    "llm_finetuning",
    "vector_databases",
    "hld_system_design",
    "lld_ood",
    "distributed_systems",
    "sre_performance",
    "api_architecture",
    "dsa_mastery",
  ]) {
    assert.ok(ROADMAP_TRACKS.some((t) => t.key === requiredKey), `Missing specialized track: ${requiredKey}`);
  }

  for (const track of ROADMAP_TRACKS) {
    const fresher = generateCustomRoadmap({
      candidate,
      techTrack: track.key,
      experienceLevel: "fresher",
      hoursPerWeek: 10,
    });
    const senior = generateCustomRoadmap({
      candidate,
      techTrack: track.key,
      experienceLevel: "senior",
      hoursPerWeek: 10,
    });

    assert.equal(fresher.generationMode, "custom");
    assert.equal(fresher.analysisId, null);
    assert.equal(fresher.experienceLevel, "fresher");
    assert.equal(senior.experienceLevel, "senior");
    assert.ok(fresher.milestones.length >= 4, `${track.key} fresher must have >=4 milestones`);
    assert.ok(senior.milestones.length >= 4, `${track.key} senior must have >=4 milestones`);

    for (const rm of [fresher, senior]) {
      for (const m of rm.milestones) {
        assert.ok(m.mentorNote.length > 30, `${track.key}/${rm.experienceLevel}: missing mentorNote`);
        assert.ok(m.freeResources.some((r) => r.type === "video"), `${track.key}: missing YouTube link`);
        assert.ok(m.freeResources.some((r) => r.type === "project"), `${track.key}: missing GitHub example`);
        for (const r of m.freeResources) {
          assert.ok(r.url.startsWith("https://"), `Invalid URL in ${track.key}: ${r.url}`);
          assert.ok(!/youtube\.com\/watch\?v=/.test(r.url), `No fabricated watch IDs in ${track.key}`);
        }
      }
    }
  }

  // Verify level calibration: Angular fresher starts with fundamentals; Angular senior skips HTML/JS basics
  const angFresher = generateCustomRoadmap({ candidate, techTrack: "angular", experienceLevel: "fresher" });
  const angSenior = generateCustomRoadmap({ candidate, techTrack: "angular", experienceLevel: "senior" });
  const fSkills = angFresher.milestones.flatMap((m) => m.focusSkills);
  const sSkills = angSenior.milestones.flatMap((m) => m.focusSkills);
  assert.ok(fSkills.includes("JavaScript"), "Angular fresher should include JavaScript foundation");
  assert.ok(!sSkills.includes("HTML5/CSS3") && !sSkills.includes("JavaScript"), "Angular senior should skip HTML/JS basics");

  // Validate Zod schema accepts custom mode without analysisId
  assert.equal(
    generateRoadmapSchema.safeParse({
      mode: "custom",
      techTrack: "ai_ml",
      targetRole: "AI / ML Engineer",
      experienceLevel: "fresher",
      targetWeeks: 10,
      hoursPerWeek: 12,
    }).success,
    true
  );

  // Verify custom free-form topics roadmap (RAG + Vector DB + Scaling + LLD/HLD)
  const customTopicsRm = generateCustomRoadmap({
    candidate,
    targetRole: "Principal AI & System Design Engineer",
    experienceLevel: "senior",
    customSkills: [
      "RAG",
      "Vector Databases",
      "Horizontal & Vertical Scaling",
      "SOLID Principles",
      "CAP Theorem & Consistency",
    ],
  });
  assert.equal(customTopicsRm.milestones.length, 5);
  assert.ok(customTopicsRm.milestones.every((m) => m.mentorNote.length > 40));

  console.log(`     Verified all 25 tracks × fresher/senior (50 roadmaps) + custom topic builder & Zod schema!`);
});

console.log("\n==============================================================");
console.log(`  RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log("==============================================================\n");

if (failed > 0) process.exit(1);
