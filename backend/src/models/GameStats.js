import mongoose from "mongoose";

const SingleGameStatSchema = new mongoose.Schema(
  {
    gameId: {
      type: String,
      enum: ["pattern_match", "complexity_sprint", "bug_hunt", "tech_memory", "code_snake"],
      required: true,
    },
    highScore: { type: Number, default: 0, min: 0 },
    bestStreak: { type: Number, default: 0, min: 0 },
    plays: { type: Number, default: 0, min: 0 },
    lastScore: { type: Number, default: 0, min: 0 },
    lastPlayedAt: { type: Date, default: null },
  },
  { _id: false }
);

const GameStatsSchema = new mongoose.Schema(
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
    games: { type: [SingleGameStatSchema], default: [] },
    totalPlays: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const GameStats = mongoose.model("GameStats", GameStatsSchema);

export default GameStats;
