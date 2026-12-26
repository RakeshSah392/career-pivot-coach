import mongoose from "mongoose";

const FactorScoreSchema = new mongoose.Schema(
  {
    exactKeywords: { type: Number, default: 0, min: 0, max: 100 },
    semanticCoverage: { type: Number, default: 0, min: 0, max: 100 },
    impactQuantification: { type: Number, default: 0, min: 0, max: 100 },
    formattingParseability: { type: Number, default: 0, min: 0, max: 100 },
  },
  { _id: false }
);

const AtsScoreSnapshotSchema = new mongoose.Schema(
  {
    overallScore: { type: Number, required: true, min: 0, max: 100 },
    factors: { type: FactorScoreSchema, default: () => ({}) },
    matchedKeywords: { type: [String], default: [] },
    missingKeywords: { type: [String], default: [] },
    quantifiedBulletCount: { type: Number, default: 0 },
    totalBulletCount: { type: Number, default: 0 },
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
  { _id: false }
);

const DiffItemSchema = new mongoose.Schema(
  {
    section: { type: String, required: true, trim: true },
    label: { type: String, default: "", trim: true },
    before: { type: String, default: "" },
    after: { type: String, default: "" },
    reason: { type: String, default: "", trim: true },
    hasPlaceholder: { type: Boolean, default: false },
  },
  { _id: false }
);

const StructuredResumeSchema = new mongoose.Schema(
  {
    contact: {
      name: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      location: { type: String, default: "" },
      links: { type: [String], default: [] },
    },
    summary: { type: String, default: "" },
    skills: { type: [String], default: [] },
    experience: {
      type: [
        new mongoose.Schema(
          {
            heading: { type: String, default: "" },
            bullets: { type: [String], default: [] },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    projects: {
      type: [
        new mongoose.Schema(
          {
            heading: { type: String, default: "" },
            bullets: { type: [String], default: [] },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    education: { type: [String], default: [] },
    certifications: { type: [String], default: [] },
  },
  { _id: false }
);

const TailoredResumeSchema = new mongoose.Schema(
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
    targetRole: {
      type: String,
      required: true,
      trim: true,
    },
    targetCompany: {
      type: String,
      default: "",
      trim: true,
    },
    jobDescriptionRaw: {
      type: String,
      required: true,
    },
    baselineText: {
      type: String,
      required: true,
    },
    tailoredText: {
      type: String,
      required: true,
    },
    structuredBaseline: {
      type: StructuredResumeSchema,
      default: () => ({}),
    },
    structuredTailored: {
      type: StructuredResumeSchema,
      default: () => ({}),
    },
    baselineScore: {
      type: AtsScoreSnapshotSchema,
      required: true,
    },
    tailoredScore: {
      type: AtsScoreSnapshotSchema,
      required: true,
    },
    scoreDelta: {
      type: Number,
      default: 0,
    },
    diffs: {
      type: [DiffItemSchema],
      default: [],
    },
    approvedKeywords: {
      type: [String],
      default: [],
    },
    addedKeywords: {
      type: [String],
      default: [],
    },
    removedSkills: {
      type: [String],
      default: [],
    },
    metricSuggestions: {
      type: [String],
      default: [],
    },
    placeholdersToFill: {
      type: [String],
      default: [],
    },
    unverifiedJdSkills: {
      type: [String],
      default: [],
    },
    ragMode: {
      type: String,
      default: "tfidf-fallback",
    },
    metadata: {
      engine: { type: String, default: "enterprise-ats-optimizer-v3" },
      isAiGenerated: { type: Boolean, default: false },
      transparencyNotice: {
        type: String,
        default:
          "Tailored strictly from verified resume content and user-approved keywords. Zero placeholders injected and zero unapproved skills added.",
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

TailoredResumeSchema.index({ candidateEmail: 1, createdAt: -1 });

const TailoredResume = mongoose.model("TailoredResume", TailoredResumeSchema);

export default TailoredResume;
