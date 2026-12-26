/**
 * Verification Suite: Native DOCX Parsing, PDF/DOCX Layout Audits & Employer Knockout Rules.
 * Run: node backend/test-docx-layout-knockouts.mjs
 */

import assert from "node:assert/strict";
import zlib from "node:zlib";
import { extractTextFromBuffer } from "./src/services/resumeParser.js";
import { parseDocxBuffer } from "./src/services/resume/docxParser.js";
import { generateAtsDocxBuffer, generateAtsPdfBuffer } from "./src/services/resume/exporter.js";
import { evaluateResumeAts } from "./src/services/resume/atsScorer.js";

const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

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

/** Tiny valid ZIP builder (store method=0) for synthetic DOCX layout-hazard tests. */
function makeZip(files) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const nameBuf = Buffer.from(name, "utf-8");
    const dataBuf = zlib.deflateRawSync(Buffer.from(content, "utf-8"));
    const uncompSize = Buffer.byteLength(content, "utf-8");
    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(8, 8);
    local.writeUInt32LE(dataBuf.length, 18);
    local.writeUInt32LE(uncompSize, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    nameBuf.copy(local, 30);
    locals.push(local, dataBuf);

    const central = Buffer.alloc(46 + nameBuf.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(8, 10);
    central.writeUInt32LE(dataBuf.length, 20);
    central.writeUInt32LE(uncompSize, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt32LE(offset, 42);
    nameBuf.copy(central, 46);
    centrals.push(central);
    offset += local.length + dataBuf.length;
  }
  const cdBuf = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(centrals.length, 8);
  eocd.writeUInt16LE(centrals.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cdBuf, eocd]);
}

const SAMPLE_TEXT = `Rakesh Sah
rakesh@example.com | +91 9876543210 | github.com/RakeshSah392

SUMMARY
Full-Stack MERN Developer with 2 years of experience building React and Node.js applications.

SKILLS
JavaScript, React, Node.js, Express, MongoDB, Docker, Git

EXPERIENCE
Software Developer — Acme | 2024 - Present
- Built REST APIs serving 10,000+ daily requests with Node.js and MongoDB.
- Developed React dashboards improving speed by 30%.

EDUCATION
B.Tech Computer Science — ABC University | 2020 - 2024`;

console.log("\n==============================================================");
console.log("  DOCX PARSER, LAYOUT AUDIT & EMPLOYER KNOCKOUT SUITE         ");
console.log("==============================================================\n");

await check("Real .docx export -> extractTextFromBuffer round-trip preserves content & reports low layoutRisk", async () => {
  const docxBuf = generateAtsDocxBuffer(SAMPLE_TEXT, "Test Resume");
  const res = await extractTextFromBuffer(docxBuf, DOCX_MIME);
  assert.ok(res.text.includes("Rakesh Sah"), "Extracted DOCX text missing candidate name");
  assert.ok(res.text.includes("MongoDB"), "Extracted DOCX text missing skills");
  assert.equal(res.layoutAudit.format, "docx");
  assert.equal(res.layoutAudit.layoutRisk, "low");
  assert.equal(res.layoutAudit.hasMultiColumn, false);
  assert.equal(res.layoutAudit.hasTables, false);
});

await check("Synthetic hazardous .docx flags multi-column, tables, text boxes, and header/footer", () => {
  const riskyDocx = makeZip({
    "word/header1.xml": `<w:hdr><w:p><w:r><w:t>hidden@example.com</w:t></w:r></w:p></w:hdr>`,
    "word/document.xml": `<w:document><w:body><w:sectPr><w:cols w:num="2"/></w:sectPr><w:tbl><w:tr><w:tc><w:p><w:r><w:t>Skills Matrix JavaScript Node.js React</w:t></w:r></w:p></w:tc></w:tr></w:tbl><w:txbxContent><w:p><w:r><w:t>Floating text box summary</w:t></w:r></w:p></w:txbxContent></w:body></w:document>`,
  });
  const parsed = parseDocxBuffer(riskyDocx);
  assert.ok(parsed.text.includes("hidden@example.com"), "Should extract header text too");
  assert.ok(parsed.layoutAudit.hasMultiColumn, "Must flag 2-column DOCX");
  assert.ok(parsed.layoutAudit.hasTables, "Must flag table in DOCX");
  assert.ok(parsed.layoutAudit.hasTextBoxes, "Must flag text box in DOCX");
  assert.ok(parsed.layoutAudit.hasHeaderFooterContent, "Must flag header/footer text");
  assert.equal(parsed.layoutAudit.layoutRisk, "high");
  assert.ok(parsed.layoutAudit.warnings.length >= 4);
});

await check("Real PDF export -> extractTextFromBuffer returns layoutAudit cleanly", async () => {
  const pdfBuf = generateAtsPdfBuffer(SAMPLE_TEXT, "Test PDF");
  const res = await extractTextFromBuffer(pdfBuf, "application/pdf");
  assert.ok(res.text.includes("Rakesh Sah"), "PDF extraction missing name");
  assert.equal(res.layoutAudit.format, "pdf");
  assert.equal(res.layoutAudit.pageCount, 1);
  assert.equal(res.layoutAudit.layoutRisk, "low");
});

await check("evaluateResumeAts computes Employer Knockout Gates (years, degree, skills, cert, work auth)", () => {
  const strictJd = `Senior Cloud Engineer
Requirements:
- 5+ years of experience with AWS, Kubernetes, Terraform, and Docker.
- Bachelor's degree in Computer Science required.
- AWS Certified Solutions Architect preferred.
- Must be US Citizen; no sponsorship available.`;

  const report = evaluateResumeAts({
    resumeText: SAMPLE_TEXT,
    targetRole: "Senior Cloud Engineer",
    jobDescription: strictJd,
  });

  assert.ok(Array.isArray(report.knockoutChecks) && report.knockoutChecks.length >= 4);
  const byLabel = new Map(report.knockoutChecks.map((k) => [k.label, k]));
  assert.equal(byLabel.get("Minimum Experience Years")?.status, "RISK", "2 yrs vs 5+ yrs must be RISK");
  assert.equal(byLabel.get("Education / Degree Gate")?.status, "PASS", "B.Tech must pass Bachelor's gate");
  assert.equal(byLabel.get("Must-Have Skills Cutoff")?.status, "RISK", "Missing AWS/K8s/Terraform must be RISK");
  assert.equal(byLabel.get("Work Auth / Location Gate")?.status, "WARN", "No sponsorship must warn");
  assert.equal(byLabel.get("Certification Gate")?.status, "WARN", "Missing AWS Certified must warn");
});

console.log("\n==============================================================");
console.log(`  RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log("==============================================================\n");

if (failed > 0) process.exit(1);
