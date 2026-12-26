import mongoose from "mongoose";

// ─── Sub-schemas ─────────────────────────────────────────────────────────────

const ResumeSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true, trim: true },
    mimeType:     { type: String, required: true },
    sizeBytes:    { type: Number, required: true },
    // Extracted plain-text content from the resume (PDF or TXT).
    // Stored in MongoDB; files are NOT persisted to disk in production.
    extractedText: { type: String, default: "" },
    // Lightweight metadata derived from the text (filled by service layer).
    parsedMeta: {
      wordCount:      { type: Number, default: 0 },
      charCount:      { type: Number, default: 0 },
      extractedAt:    { type: Date },
    },
  },
  { _id: true, timestamps: true }
);

const SocialLinksSchema = new mongoose.Schema(
  {
    linkedin: { type: String, trim: true, default: "" },
    github:   { type: String, trim: true, default: "" },
    portfolio:{ type: String, trim: true, default: "" },
  },
  { _id: false }
);

const PivotTargetSchema = new mongoose.Schema(
  {
    label:          { type: String, required: true, trim: true, maxlength: 80 },
    targetRole:     { type: String, required: true, trim: true, maxlength: 120 },
    targetIndustry: { type: String, trim: true, default: "", maxlength: 120 },
    hoursPerWeek:   { type: Number, min: 2, max: 40, default: 8 },
    targetWeeks:    { type: Number, min: 1, max: 16, default: 8 },
  },
  { _id: true, timestamps: true }
);

// ─── Root schema ─────────────────────────────────────────────────────────────

const CandidateProfileSchema = new mongoose.Schema(
  {
    // Canonical Firebase User Identity anchor
    firebaseUid: {
      type:     String,
      unique:   true,
      sparse:   true, // Sparse unique index allows safe migration of existing records
      trim:     true,
      index:    true,
    },
    email: {
      type:     String,
      required: [true, "Email is required."],
      unique:   true,
      lowercase: true,
      trim:     true,
      match:    [/^\S+@\S+\.\S+$/, "Invalid email format."],
    },
    fullName: {
      type:     String,
      required: [true, "Full name is required."],
      trim:     true,
      maxlength: [120, "Name may not exceed 120 characters."],
    },
    currentTitle:   { type: String, trim: true, default: "" },
    currentIndustry:{ type: String, trim: true, default: "" },
    targetRole:     { type: String, trim: true, default: "" },
    targetIndustry: { type: String, trim: true, default: "" },
    yearsOfExperience: { type: Number, min: 0, max: 60, default: 0 },
    skills: {
      type:    [String],
      default: [],
      // Limit array noise — front-end should send de-duped, trimmed strings.
    },
    socialLinks: { type: SocialLinksSchema, default: () => ({}) },

    // Multi-target switcher: track multiple pivot goals cleanly without overwriting history.
    pivotTargets: { type: [PivotTargetSchema], default: [] },
    activeTargetId: { type: String, default: null, trim: true },

    // A candidate may upload one resume at a time; replace-on-upload semantics.
    resume: { type: ResumeSchema, default: null },
  },
  {
    timestamps: true,    // createdAt, updatedAt
    versionKey: false,
  }
);

// ─── Virtual ─────────────────────────────────────────────────────────────────
CandidateProfileSchema.virtual("hasResume").get(function () {
  return !!this.resume?.extractedText;
});

const CandidateProfile = mongoose.model("CandidateProfile", CandidateProfileSchema);

export default CandidateProfile;

