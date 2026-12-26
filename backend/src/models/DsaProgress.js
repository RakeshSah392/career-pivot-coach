import mongoose from "mongoose";

const QuestionProgressItemSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true, trim: true },
    sectionId: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["unseen", "solved", "revisit"],
      default: "unseen",
    },
    bookmarked: { type: Boolean, default: false },
    notes: { type: String, default: "", trim: true, maxlength: 2000 },
    attempts: { type: Number, default: 0, min: 0 },
    correctCount: { type: Number, default: 0, min: 0 },
    // Spaced-Repetition schedule: Day 1 -> Day 3 -> Day 7
    intervalDays: { type: Number, default: 1, min: 1 },
    nextReviewAt: { type: Date, default: null },
    lastPracticedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const DsaProgressSchema = new mongoose.Schema(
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
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    items: { type: [QuestionProgressItemSchema], default: [] },
    solvedCount: { type: Number, default: 0 },
    revisitCount: { type: Number, default: 0 },
    bookmarkCount: { type: Number, default: 0 },
    currentStreakDays: { type: Number, default: 0 },
    lastStudyDate: { type: String, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const DsaProgress = mongoose.model("DsaProgress", DsaProgressSchema);

export default DsaProgress;
