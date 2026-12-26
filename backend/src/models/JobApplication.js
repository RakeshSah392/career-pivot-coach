import mongoose from "mongoose";

export const APPLICATION_STAGES = [
  "saved",
  "applied",
  "interview",
  "offer",
  "rejected",
];

const JobApplicationSchema = new mongoose.Schema(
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
    company: {
      type: String,
      required: [true, "Company name is required."],
      trim: true,
      maxlength: 120,
    },
    role: {
      type: String,
      required: [true, "Job role title is required."],
      trim: true,
      maxlength: 150,
    },
    stage: {
      type: String,
      enum: APPLICATION_STAGES,
      default: "saved",
      index: true,
    },
    jobUrl: {
      type: String,
      trim: true,
      default: "",
      maxlength: 600,
    },
    salaryRange: {
      type: String,
      trim: true,
      default: "",
      maxlength: 80,
    },
    location: {
      type: String,
      trim: true,
      default: "",
      maxlength: 120,
    },
    jobDescription: {
      type: String,
      default: "",
      maxlength: 20000,
    },
    tailoredResumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TailoredResume",
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 3000,
    },
    appliedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

JobApplicationSchema.index({ candidateEmail: 1, createdAt: -1 });

const JobApplication = mongoose.model("JobApplication", JobApplicationSchema);

export default JobApplication;
