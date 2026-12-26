import mongoose from "mongoose";

const EvaluationRubricSchema = new mongoose.Schema(
  {
    correctness: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    clarity: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    relevance: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    practicalUnderstanding: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    overallQuestionScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    strengths: {
      type: [String],
      default: [],
    },
    improvements: {
      type: [String],
      default: [],
    },
    redFlagsDetected: {
      type: [String],
      default: [],
    },
    gradingMode: {
      type: String,
      enum: ["semantic-llm", "deterministic-rubric"],
      default: "deterministic-rubric",
    },
    evaluationNotes: {
      type: String,
      default: "",
      trim: true,
    },
    rubric5D: {
      technicalDepth: { type: Number, min: 0, max: 100, default: 0 },
      problemSolving: { type: Number, min: 0, max: 100, default: 0 },
      codeQuality: { type: Number, min: 0, max: 100, default: 0 },
      edgeCases: { type: Number, min: 0, max: 100, default: 0 },
      communication: { type: Number, min: 0, max: 100, default: 0 },
    },
    deliveryMetrics: {
      wordCount: { type: Number, default: 0 },
      fillerCount: { type: Number, default: 0 },
      fillerWordsFound: { type: [String], default: [] },
      starCheck: {
        isBehavioral: { type: Boolean, default: false },
        matchedComponents: { type: [String], default: [] },
        passed: { type: Boolean, default: false },
      },
    },
    evaluatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const FollowUpSchema = new mongoose.Schema(
  {
    questionText: { type: String, required: true, trim: true },
    focusArea: { type: String, default: "", trim: true },
    reason: { type: String, default: "", trim: true },
    userAnswer: { type: String, default: null, trim: true },
    answeredAt: { type: Date, default: null },
    score: { type: Number, default: null, min: 0, max: 100 },
    feedback: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const InterviewQuestionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: true,
      trim: true,
    },
    questionType: {
      type: String,
      enum: ["technical", "behavioral", "system_design", "debugging", "qa_strategy"],
      required: true,
    },
    targetSkill: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ["entry", "intermediate", "advanced"],
      default: "intermediate",
    },
    expectedKeyConcepts: {
      type: [String],
      default: [],
    },
    sampleAnswerOutline: {
      type: String,
      default: "",
    },
    code: {
      type: String,
      default: "",
    },
    sectionCategory: {
      type: String,
      default: "",
    },
    topic: {
      type: String,
      default: "",
      trim: true,
    },
    subtopic: {
      type: String,
      default: "",
      trim: true,
    },
    userAnswer: {
      type: String,
      default: null,
      trim: true,
    },
    answeredAt: {
      type: Date,
      default: null,
    },
    evaluation: {
      type: EvaluationRubricSchema,
      default: null,
    },
    followUp: {
      type: FollowUpSchema,
      default: null,
    },
    followUpHistory: {
      type: [FollowUpSchema],
      default: [],
    },
    hintsUsed: {
      type: Number,
      default: 0,
      min: 0,
    },
    hints: {
      type: [String],
      default: [],
    },
  },
  { _id: true, timestamps: true }
);

const InterviewSessionSchema = new mongoose.Schema(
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
    roleDomain: {
      type: String,
      default: "fullstack",
      trim: true,
    },
    interviewType: {
      type: String,
      enum: ["technical", "behavioral", "system_design", "debugging", "qa_strategy", "mixed"],
      default: "technical",
    },
    techStacks: {
      type: [String],
      default: [],
    },
    seniority: {
      type: String,
      enum: ["junior", "mid", "senior", "staff"],
      default: "mid",
    },
    consentToAiProcessing: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["in_progress", "completed", "abandoned"],
      default: "in_progress",
      index: true,
    },
    totalQuestions: {
      type: Number,
      required: true,
      default: 0,
    },
    answeredQuestions: {
      type: Number,
      required: true,
      default: 0,
    },
    overallScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    readinessAssessment: {
      type: String,
      enum: ["NEEDS_PRACTICE", "COMPETITIVE", "INTERVIEW_READY", "NOT_ASSESSED"],
      default: "NOT_ASSESSED",
    },
    hireVerdict: {
      type: String,
      enum: ["Strong Hire", "Hire", "Lean Hire", "Lean No Hire", "No Hire", "Pending"],
      default: "Pending",
    },
    summaryFeedback: {
      keyStrengths: { type: [String], default: [] },
      criticalGaps: { type: [String], default: [] },
      weakSkills: { type: [String], default: [] },
      weakSubtopics: { type: [String], default: [] },
      strongSkills: { type: [String], default: [] },
      rubric5DAverages: {
        technicalDepth: { type: Number, default: 0 },
        problemSolving: { type: Number, default: 0 },
        codeQuality: { type: Number, default: 0 },
        edgeCases: { type: Number, default: 0 },
        communication: { type: Number, default: 0 },
      },
      deliverySummary: {
        totalWords: { type: Number, default: 0 },
        avgWordsPerAnswer: { type: Number, default: 0 },
        totalFillers: { type: Number, default: 0 },
        starPassedCount: { type: Number, default: 0 },
        starTotalCount: { type: Number, default: 0 },
      },
      recommendedPractice: {
        type: [
          {
            label: { type: String, default: "" },
            reason: { type: String, default: "" },
            path: { type: String, default: "/dsa" },
          },
        ],
        default: [],
      },
      overallNotes: { type: String, default: "" },
    },
    questions: {
      type: [InterviewQuestionSchema],
      default: [],
    },
    metadata: {
      engine: {
        type: String,
        default: "deterministic-rubric-evaluator",
      },
      isAiGenerated: {
        type: Boolean,
        default: false,
      },
      transparencyNotice: {
        type: String,
        default:
          "Evaluated using deterministic rubric-based semantic analysis. No remote LLM was invoked.",
      },
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

InterviewSessionSchema.index({ candidateEmail: 1, createdAt: -1 });

const InterviewSession = mongoose.model(
  "InterviewSession",
  InterviewSessionSchema
);

export default InterviewSession;

