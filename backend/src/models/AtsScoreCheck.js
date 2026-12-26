import mongoose from "mongoose";

/**
 * Stores deterministic ATS Score Check runs so candidates can upload and compare
 * multiple resume versions side-by-side in the dedicated ATS Score Checker (`/ats-checker`).
 */
const AtsScoreCheckSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CandidateProfile",
      required: true,
      index: true,
    },
    candidateEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    filename: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    targetRole: {
      type: String,
      default: "",
      trim: true,
      maxlength: 150,
    },
    mode: {
      type: String,
      enum: ["jd-matched", "standalone-ats"],
      required: true,
    },
    hasJobDescription: {
      type: Boolean,
      default: false,
    },
    isRoleBenchmarked: {
      type: Boolean,
      default: false,
    },
    benchmarkRole: {
      type: String,
      default: "",
      trim: true,
    },
    hrVerdict: {
      type: String,
      default: "",
      trim: true,
    },
    hrVerdictLabel: {
      type: String,
      default: "",
      trim: true,
    },
    hrVerdictReason: {
      type: String,
      default: "",
      trim: true,
    },
    hrAudit: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    layoutAudit: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    knockoutChecks: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    jdPreview: {
      type: String,
      default: "",
      maxlength: 240,
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    grade: {
      type: String,
      default: "",
    },
    formula: {
      type: String,
      default: "",
    },
    factors: {
      exactKeywords: { type: Number, default: 0 },
      semanticCoverage: { type: Number, default: 0 },
      impactQuantification: { type: Number, default: 0 },
      formattingParseability: { type: Number, default: 0 },
      sectionCompleteness: { type: Number, default: 0 },
      contentQuality: { type: Number, default: 0 },
    },
    scoreBreakdown: {
      type: [
        new mongoose.Schema(
          {
            label: { type: String, required: true },
            score: { type: Number, required: true },
            weightPercent: { type: Number, required: true },
            weightedPoints: { type: Number, required: true },
            maxPoints: { type: Number, default: 0 },
            lostPoints: { type: Number, default: 0 },
            detail: { type: String, default: "" },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    pointsLostTotal: { type: Number, default: 0 },
    targetScoreGoal: { type: Number, default: 95 },
    deductions: {
      type: [
        new mongoose.Schema(
          {
            category: { type: String, required: true },
            section: { type: String, required: true },
            maxPoints: { type: Number, required: true },
            earnedPoints: { type: Number, required: true },
            lostPoints: { type: Number, required: true },
            whyLost: { type: String, default: "" },
            howToRecover: { type: String, default: "" },
            missingItems: { type: [String], default: [] },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    improvementPlan: {
      type: [
        new mongoose.Schema(
          {
            priority: { type: String, enum: ["HIGH", "MEDIUM", "LOW"], default: "MEDIUM" },
            section: { type: String, required: true },
            title: { type: String, required: true },
            pointsLost: { type: Number, default: 0 },
            potentialGain: { type: Number, default: 0 },
            details: { type: String, default: "" },
            itemsToFix: { type: [String], default: [] },
            exactSteps: { type: [String], default: [] },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    lineFixes: {
      type: [
        new mongoose.Schema(
          {
            id: { type: String, default: "" },
            kind: { type: String, enum: ["rewrite", "keyword", "quick_fix"], default: "rewrite" },
            section: { type: String, required: true },
            issueLabel: { type: String, default: "" },
            severity: { type: String, enum: ["high", "medium", "low"], default: "medium" },
            originalText: { type: String, required: true },
            highlightWord: { type: String, default: "" },
            whyItHurts: { type: String, default: "" },
            replacements: {
              type: [
                new mongoose.Schema(
                  {
                    label: { type: String, required: true },
                    text: { type: String, required: true },
                  },
                  { _id: false }
                ),
              ],
              default: [],
            },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    missingSemanticTerms: { type: [String], default: [] },
    matchedKeywords: { type: [String], default: [] },
    missingKeywords: { type: [String], default: [] },
    sectionInventory: { type: [String], default: [] },
    stats: {
      wordCount: { type: Number, default: 0 },
      bulletCount: { type: Number, default: 0 },
      quantifiedBulletCount: { type: Number, default: 0 },
      strongVerbCount: { type: Number, default: 0 },
      placeholderCount: { type: Number, default: 0 },
    },
    warnings: { type: [String], default: [] },
    checks: {
      type: [
        new mongoose.Schema(
          {
            label: { type: String, required: true },
            passed: { type: Boolean, required: true },
            detail: { type: String, default: "" },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

AtsScoreCheckSchema.index({ candidateEmail: 1, createdAt: -1 });

const AtsScoreCheck = mongoose.model("AtsScoreCheck", AtsScoreCheckSchema);

export default AtsScoreCheck;
