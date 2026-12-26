import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";
import { getAiProviderStatus, getAiTelemetrySnapshot } from "./services/ai/provider.js";
import { getRedisStatus } from "./config/redis.js";
import { createHybridRateLimitStore } from "./middleware/redisRateLimitStore.js";

const app = express();

// ─── Security Headers & HTTP Compression ─────────────────────────────────────
app.use(helmet());
// Compress JSON/API payloads (gzip) while never buffering SSE streams.
app.use(
  compression({
    filter: (req, res) => {
      if (req.path.endsWith("/stream") || req.headers.accept === "text/event-stream") {
        return false;
      }
      return compression.filter(req, res);
    },
  })
);

// ─── CORS ────────────────────────────────────────────────────────────────────
// Origin is injected via environment variable (CLIENT_ORIGIN or FRONTEND_URL); no hard-coded URLs.
const allowedOrigins = (process.env.CLIENT_ORIGIN || process.env.FRONTEND_URL || "http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. curl, health check monitors, mobile clients)
      if (!origin) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin) || allowedOrigins.includes("*")) {
        return callback(null, true);
      }
      // Allow local development on localhost, 127.0.0.1, or private LAN IPs (phones/other laptops)
      if (
        process.env.NODE_ENV !== "production" &&
        /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|[a-z0-9-]+\.local)(:\d+)?$/i.test(
          origin
        )
      ) {
        return callback(null, true);
      }
      callback(new Error(`CORS: origin '${origin}' not allowed.`));
    },
    credentials: true,
  })
);

// ─── Rate Limiting ───────────────────────────────────────────────────────────
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const limiter = rateLimit({
  windowMs: RATE_WINDOW_MS,
  max: process.env.NODE_ENV === "production" ? 100 : 1000, // 100 in prod, relaxed in development/testing
  store: createHybridRateLimitStore(RATE_WINDOW_MS),
  standardHeaders: true,     // Return rate-limit info in `RateLimit-*` headers
  legacyHeaders: false,
  // Never rate-limit the health check endpoint so status polling stays reliable.
  skip: (req) => req.path === "/health",
  message: {
    success: false,
    message: "Too many requests — please try again later.",
  },
});

app.use("/api", limiter);

// ─── Body Parsing ────────────────────────────────────────────────────────────
// Allow up to 2mb so long job descriptions (up to 25k chars) and structured
// resume payloads are never rejected prematurely with HTTP 413.
app.use(
  express.json({
    limit: "2mb",
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// ─── Health Check ────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  const dbState = mongoose.connection.readyState;
  // Mongoose readyState: 0=disconnected 1=connected 2=connecting 3=disconnecting
  const dbStateMap = { 0: "disconnected", 1: "connected", 2: "connecting", 3: "disconnecting" };

  const isHealthy = dbState === 1;

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    message: isHealthy ? "Career Pivot Coach API is healthy" : "API degraded — database not connected",
    api: "online",
    database: {
      status: dbStateMap[dbState] ?? "unknown",
    },
    aiProviders: getAiProviderStatus(),
    aiTelemetry: getAiTelemetrySnapshot(),
    cacheStore: getRedisStatus(),
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});

// ─── API Routes ──────────────────────────────────────────────────────────────
import authRoutes from "./routes/auth.routes.js";
import candidateRoutes from "./routes/candidate.routes.js";
import analysisRoutes from "./routes/analysis.routes.js";
import roadmapRoutes from "./routes/roadmap.routes.js";
import interviewRoutes from "./routes/interview.routes.js";
import atsRoutes from "./routes/ats.routes.js";
import practiceRoutes from "./routes/practice.routes.js";
import trackerRoutes from "./routes/tracker.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import paymentRoutes from "./routes/payment.routes.js";

app.use("/api/auth", authRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/analysis", analysisRoutes);
app.use("/api/roadmaps", roadmapRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/ats", atsRoutes);
app.use("/api/practice", practiceRoutes);
app.use("/api/tracker", trackerRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/payments", paymentRoutes);

// ─── Error Handling ──────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

export default app;
