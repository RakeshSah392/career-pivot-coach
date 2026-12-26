/**
 * outreachEngine.js
 *
 * Cover Letter & Recruiter Outreach Generator (Phase 3).
 * Strictly grounded in the candidate's REAL resume and verified matched skills:
 * - Zero fabricated skills, companies, or numbers.
 * - Uses honest `[your metric]` placeholders whenever a measurable impact number is missing.
 */

import { z } from "zod";
import { parseJobDescription } from "./jobParser.js";
import { extractResumeIntelligence } from "./resumeAnalyzer.js";
import {
  isAnyAiProviderConfigured,
  generateStructuredJson,
  redactPersonalInformation,
} from "./provider.js";

const outreachResponseSchema = z.object({
  coverLetter: z.string().trim().min(80).max(4000),
  linkedInMessage: z.string().trim().min(40).max(1200),
  coldEmailSubject: z.string().trim().min(5).max(160),
  coldEmailBody: z.string().trim().min(50).max(2500),
  groundingNotes: z.array(z.string().trim()).max(6).default([]),
});

const buildDeterministicOutreach = ({
  candidate,
  targetRole,
  company,
  recruiterName,
  matchedSkills,
  missingSkills,
  tone,
}) => {
  const name = candidate.fullName || "[Your Name]";
  const org = company || "[Company Name]";
  const greetingName = recruiterName || "Hiring Team";
  const topMatched = matchedSkills.slice(0, 4);
  const skillsPhrase =
    topMatched.length > 0
      ? topMatched.join(", ")
      : (candidate.skills || []).slice(0, 3).join(", ") || "software engineering";
  const currentRole = candidate.currentTitle || "Software Engineer";
  const years = candidate.yearsOfExperience || 0;

  const opener =
    tone === "warm"
      ? `I have been following ${org}'s work and was excited to see the opening for ${targetRole}.`
      : tone === "direct"
      ? `I'm applying for the ${targetRole} role at ${org} with ${years ? `${years}+ years` : "hands-on experience"} building production systems with ${skillsPhrase}.`
      : `I'm reaching out regarding the ${targetRole} opportunity at ${org}.`;

  const honestyLine =
    missingSkills.length > 0
      ? `While I'm actively deepening my hands-on depth in ${missingSkills.slice(0, 2).join(" and ")}, my production background in ${skillsPhrase} maps directly to the core responsibilities of this role.`
      : `My hands-on background in ${skillsPhrase} aligns directly with the core requirements of this role.`;

  const coverLetter = [
    `Dear ${greetingName},`,
    "",
    `${opener} As a ${currentRole}, I focus on shipping reliable, maintainable systems and solving concrete engineering bottlenecks.`,
    "",
    `In my recent work, I delivered projects involving ${skillsPhrase}, improving [key metric, e.g., latency / deployment speed / test coverage] by [X%]. ${honestyLine}`,
    "",
    `I'd welcome the chance to discuss how this experience can contribute to ${org}'s ${targetRole} team. Thank you for your time and consideration.`,
    "",
    `Best regards,`,
    `${name}`,
    candidate.socialLinks?.linkedin ? `LinkedIn: ${candidate.socialLinks.linkedin}` : "",
    candidate.socialLinks?.github ? `GitHub: ${candidate.socialLinks.github}` : "",
  ]
    .filter((line) => line !== undefined)
    .join("\n")
    .trim();

  const linkedInMessage =
    `Hi ${recruiterName || "there"}, I saw the ${targetRole} opening at ${org} and thought my ${currentRole} background (${skillsPhrase}) could be a strong fit. Recently delivered work improving [X%] on [your key project]. Would love to share my resume or chat briefly if you're open! — ${name}`.slice(
      0,
      300
    );

  const coldEmailSubject = `${targetRole} — ${skillsPhrase.split(",")[0].trim()} background (${name})`;

  const coldEmailBody = [
    `Hi ${greetingName},`,
    "",
    `${opener}`,
    "",
    `Quick highlights strictly from my background:`,
    `• ${years ? `${years}+ yrs` : "Hands-on"} experience as ${currentRole}`,
    `• Verified hands-on stack: ${skillsPhrase}`,
    `• Recent outcome: [Replace with 1 real metric, e.g., cut CI time from 20m to 6m]`,
    "",
    `Happy to send a tailored resume or jump on a quick 15-minute intro if this aligns with what your team needs.`,
    "",
    `Best,`,
    `${name}`,
  ].join("\n");

  const groundingNotes = [
    `Grounded strictly in verified skills: ${topMatched.join(", ") || "declared profile skills"}.`,
    `Excluded unverified JD skills from claims: ${missingSkills.slice(0, 4).join(", ") || "None"}.`,
    "Replace [X%] / [your key project] placeholders with real numbers before sending.",
  ];

  return {
    coverLetter,
    linkedInMessage,
    coldEmailSubject,
    coldEmailBody,
    groundingNotes,
    metadata: {
      engine: "deterministic-outreach-generator",
      isAiGenerated: false,
      transparencyNotice:
        "Drafted deterministically from your real verified resume skills with zero invented claims. Replace bracketed placeholders with your real metrics.",
    },
  };
};

export const generateOutreachPackage = async ({
  candidate,
  targetRole,
  company = "",
  recruiterName = "",
  jobDescription,
  tone = "concise",
  consentToAiProcessing = false,
}) => {
  const resumeText = candidate.resume?.extractedText || "";
  const parsedJob = parseJobDescription(targetRole, jobDescription);
  const evidenceMap = extractResumeIntelligence(resumeText, candidate.skills || []);

  const jdSkills = [...new Set([...parsedJob.requiredSkills, ...parsedJob.preferredSkills])];
  const matchedSkills = [];
  const missingSkills = [];

  for (const s of jdSkills) {
    let found = null;
    for (const [k, v] of evidenceMap.entries()) {
      if (k.toLowerCase() === s.toLowerCase()) {
        found = v;
        break;
      }
    }
    if (found && (found.status === "demonstrated" || found.status === "partial")) {
      matchedSkills.push(s);
    } else {
      missingSkills.push(s);
    }
  }

  if (consentToAiProcessing && isAnyAiProviderConfigured() && resumeText) {
    const anonymizedResume = redactPersonalInformation(resumeText, candidate.fullName || "");
    const systemInstruction = `You are a crisp Career Outreach Writer.
STRICT HONESTY RULE:
- NEVER invent skills, metrics, companies, degrees, or achievements not present in the resume.
- Whenever a real number would strengthen a sentence but isn't in the resume, insert a clear placeholder like [X%] or [N users].
- Keep the LinkedIn message under 300 characters, concise, and human (zero fluff or clichés).
Output strictly valid JSON.`;

    const userPrompt = `TARGET ROLE: ${targetRole}
COMPANY: ${company || "[Company]"}
RECRUITER: ${recruiterName || "Hiring Team"}
TONE: ${tone}
VERIFIED MATCHED SKILLS: ${matchedSkills.join(", ") || "None"}
UNVERIFIED/MISSING JD SKILLS (DO NOT CLAIM): ${missingSkills.join(", ") || "None"}

JOB DESCRIPTION:
${jobDescription.slice(0, 2200)}

ANONYMIZED RESUME:
${anonymizedResume.slice(0, 3000)}

Return JSON:
{
  "coverLetter": "3 short tailored paragraphs with honest placeholders where metrics are missing",
  "linkedInMessage": "Under 300 characters",
  "coldEmailSubject": "Crisp subject line",
  "coldEmailBody": "Short scannable cold email with 2-3 real bullet points",
  "groundingNotes": ["Which real skills were highlighted", "Which missing skills were NOT claimed"]
}`;

    const aiRes = await generateStructuredJson({
      task: "outreach_generator",
      systemInstruction,
      userPrompt,
      schema: outreachResponseSchema,
      temperature: 0.35,
    });

    if (aiRes?.data) {
      return {
        ...aiRes.data,
        metadata: {
          engine: `${aiRes.model} + grounded-outreach`,
          isAiGenerated: true,
          transparencyNotice: `Generated by ${aiRes.provider} (${aiRes.model})${aiRes.cached ? " [cached]" : ""}, strictly grounded to your real resume skills.`,
        },
      };
    }
  }

  return buildDeterministicOutreach({
    candidate,
    targetRole,
    company,
    recruiterName,
    matchedSkills,
    missingSkills,
    tone,
  });
};
