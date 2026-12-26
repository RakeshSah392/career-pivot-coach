/**
 * ragEngine.js
 *
 * Lightweight RAG (Retrieval-Augmented Generation) chunking & semantic retrieval engine.
 *
 * How it works:
 *  1. Splits resumes, job descriptions, or site docs into overlapping chunks (`chunkText`).
 *  2. Embeds query + chunks via Google Gemini `text-embedding-004` (`batchEmbedContents`)
 *     with SHA-256 hash caching via `aiCache` to avoid redundant API calls.
 *  3. Ranks chunks using cosine similarity.
 *  4. Automatically falls back to deterministic offline TF-IDF cosine similarity
 *     whenever Gemini is unconfigured, offline, rate-limited, or returns an error.
 *
 * Used by:
 *  - ATS Resume Keyword Matcher (semantic JD <-> resume chunk matching)
 *  - Site-Aware AI Assistant (retrieving docs & user context)
 */

import { aiCache } from "../cache.js";
import { isGeminiConfigured, maskKey } from "./geminiAdapter.js";

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";
const EMBEDDING_MODEL = "text-embedding-004";
const DEFAULT_TIMEOUT_MS = 10000;
const MAX_BATCH_SIZE = 64;

const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "have",
  "in", "is", "it", "its", "of", "on", "or", "that", "the", "to", "was", "were",
  "will", "with", "you", "your", "this", "these", "those", "we", "our", "not",
  "but", "can", "all", "any", "into", "about", "more", "also", "than", "then",
]);

// ─── 1. Text Chunking ─────────────────────────────────────────────────────────

/**
 * Splits text into readable, overlapping character chunks while trying to break
 * cleanly on paragraph/line/sentence boundaries.
 *
 * @param {string} text
 * @param {object} [options]
 * @param {number} [options.chunkSize=450] - Target chunk length in characters
 * @param {number} [options.overlap=80] - Overlap carried forward between adjacent chunks
 * @returns {string[]}
 */
export const chunkText = (text = "", { chunkSize = 450, overlap = 80 } = {}) => {
  const cleaned = String(text || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .trim();
  if (!cleaned) return [];
  if (cleaned.length <= chunkSize) return [cleaned];

  const safeOverlap = Math.max(0, Math.min(overlap, Math.floor(chunkSize / 2)));
  const chunks = [];
  let start = 0;

  while (start < cleaned.length) {
    let end = Math.min(cleaned.length, start + chunkSize);

    if (end < cleaned.length) {
      // Prefer breaking cleanly on paragraph, newline, sentence, or space boundary
      const window = cleaned.slice(start, end);
      const breakCandidates = [
        window.lastIndexOf("\n\n"),
        window.lastIndexOf("\n"),
        window.lastIndexOf(". "),
        window.lastIndexOf(" "),
      ];
      const bestBreak = breakCandidates.find((idx) => idx >= Math.floor(chunkSize * 0.45));
      if (bestBreak !== undefined) {
        end = start + bestBreak + 1;
      }
    }

    const slice = cleaned.slice(start, end).trim();
    if (slice) chunks.push(slice);
    if (end >= cleaned.length) break;

    const nextStart = end - safeOverlap;
    start = nextStart > start ? nextStart : end;
  }

  return chunks;
};

// ─── 2. Math Helper ───────────────────────────────────────────────────────────

/**
 * Computes cosine similarity in [-1, 1] (returns 0 for empty or zero-norm vectors).
 */
export const cosineSimilarity = (vecA = [], vecB = []) => {
  if (!Array.isArray(vecA) || !Array.isArray(vecB)) return 0;
  const len = Math.min(vecA.length, vecB.length);
  if (len === 0) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    const a = vecA[i];
    const b = vecB[i];
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
};

// ─── 3. Gemini Embeddings (`text-embedding-004`) ──────────────────────────────

/**
 * Calls Gemini `batchEmbedContents` for an array of strings, caching each string's
 * embedding vector by SHA-256 hash inside `aiCache`.
 * Returns `null` cleanly if unconfigured, offline, or the API fails.
 *
 * @param {string[]} texts
 * @param {object} [options]
 * @param {number} [options.timeoutMs=10000]
 * @param {boolean} [options.useCache=true]
 * @returns {Promise<number[][] | null>}
 */
export const getGeminiEmbeddings = async (
  texts = [],
  { timeoutMs = DEFAULT_TIMEOUT_MS, useCache = true } = {}
) => {
  if (!Array.isArray(texts) || texts.length === 0) return [];
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!isGeminiConfigured() || !apiKey) return null;

  const model = (process.env.GEMINI_EMBEDDING_MODEL || EMBEDDING_MODEL).replace(
    /^models\//,
    ""
  );

  const results = new Array(texts.length).fill(null);
  const missingIndices = [];

  for (let i = 0; i < texts.length; i++) {
    const normalized = String(texts[i] || "").slice(0, 4000);
    if (useCache) {
      const cached = aiCache.get("embed", { model, text: normalized });
      if (Array.isArray(cached)) {
        results[i] = cached;
        continue;
      }
    }
    missingIndices.push(i);
  }

  if (missingIndices.length === 0) {
    return results;
  }

  const endpoint = `${GEMINI_API_BASE}/models/${model}:batchEmbedContents?key=${encodeURIComponent(
    apiKey
  )}`;

  try {
    for (let offset = 0; offset < missingIndices.length; offset += MAX_BATCH_SIZE) {
      const batchIndices = missingIndices.slice(offset, offset + MAX_BATCH_SIZE);
      const requests = batchIndices.map((idx) => ({
        model: `models/${model}`,
        content: {
          parts: [{ text: String(texts[idx] || "").slice(0, 4000) }],
        },
      }));

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requests }),
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (!res.ok) {
        const errSnippet = (await res.text().catch(() => "")).slice(0, 150);
        console.warn(
          `[RAG Engine] Gemini embedding HTTP ${res.status} (${maskKey(apiKey)}): ${errSnippet}`
        );
        return null;
      }

      const data = await res.json();
      const embeddings = data.embeddings || [];
      if (embeddings.length !== batchIndices.length) {
        console.warn("[RAG Engine] Gemini embedding count mismatch. Falling back to TF-IDF.");
        return null;
      }

      for (let j = 0; j < batchIndices.length; j++) {
        const idx = batchIndices[j];
        const values = embeddings[j]?.values;
        if (!Array.isArray(values) || values.length === 0) {
          return null;
        }
        results[idx] = values;
        if (useCache) {
          aiCache.set(
            "embed",
            { model, text: String(texts[idx] || "").slice(0, 4000) },
            values
          );
        }
      }
    }

    return results;
  } catch (err) {
    console.warn(`[RAG Engine] Gemini embeddings unavailable (${err.message}). Using TF-IDF fallback.`);
    return null;
  }
};

// ─── 4. Deterministic Offline TF-IDF & BM25 Lexical Scoring ───────────────────

const tokenizeForTfIdf = (text = "") =>
  String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s/-]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[./-]+|[./-]+$/g, ""))
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));

/**
 * Computes Okapi BM25 lexical relevance scores for `query` across `docs`.
 * Excels at exact technical acronyms, error codes, and framework names
 * (e.g., `ESR`, `MVCC`, `OOMKilled`, `useMemo`, `CI/CD`) that dense embeddings can blur.
 */
export const computeBm25Scores = (
  query = "",
  docs = [],
  { k1 = 1.5, b = 0.75 } = {}
) => {
  const queryTerms = tokenizeForTfIdf(query);
  if (queryTerms.length === 0 || !Array.isArray(docs) || docs.length === 0) {
    return docs.map(() => 0);
  }

  const tokenizedDocs = docs.map(tokenizeForTfIdf);
  const docCount = tokenizedDocs.length;
  const avgDocLen =
    tokenizedDocs.reduce((sum, tokens) => sum + tokens.length, 0) / Math.max(1, docCount);

  const df = new Map();
  for (const tokens of tokenizedDocs) {
    const unique = new Set(tokens);
    for (const term of unique) {
      df.set(term, (df.get(term) || 0) + 1);
    }
  }

  return tokenizedDocs.map((tokens) => {
    if (tokens.length === 0) return 0;
    const tf = new Map();
    for (const term of tokens) {
      tf.set(term, (tf.get(term) || 0) + 1);
    }

    let score = 0;
    const docLenNorm = 1 - b + b * (tokens.length / Math.max(1, avgDocLen));
    for (const qTerm of queryTerms) {
      const freq = tf.get(qTerm) || 0;
      if (freq === 0) continue;
      const docFreq = df.get(qTerm) || 0;
      const idf = Math.log((docCount - docFreq + 0.5) / (docFreq + 0.5) + 1);
      score += idf * ((freq * (k1 + 1)) / (freq + k1 * docLenNorm));
    }
    return score;
  });
};

/**
 * Reciprocal Rank Fusion (RRF): combines dense/semantic rankings with BM25 lexical rankings.
 * Standard formula: RRF(d) = w_dense / (k + rank_dense(d)) + w_bm25 / (k + rank_bm25(d)).
 */
export const fuseRankingsRrf = ({
  chunks = [],
  primaryScores = [],
  bm25Scores = [],
  k = 60,
  primaryWeight = 1.0,
  bm25Weight = 1.0,
}) => {
  const n = chunks.length;
  if (n === 0) return [];

  const primaryOrder = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => (primaryScores[b] || 0) - (primaryScores[a] || 0)
  );
  const bm25Order = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => (bm25Scores[b] || 0) - (bm25Scores[a] || 0)
  );

  const primaryRank = new Array(n);
  const bm25Rank = new Array(n);
  primaryOrder.forEach((idx, rank) => {
    primaryRank[idx] = rank + 1;
  });
  bm25Order.forEach((idx, rank) => {
    bm25Rank[idx] = rank + 1;
  });

  return chunks.map((chunk, i) => {
    const pScore = Number(primaryScores[i] || 0);
    const lScore = Number(bm25Scores[i] || 0);
    const pTerm = pScore > 0 ? primaryWeight / (k + primaryRank[i]) : 0;
    const lTerm = lScore > 0 ? bm25Weight / (k + bm25Rank[i]) : 0;
    const rrfScore = pTerm + lTerm;

    return {
      ...chunk,
      score: Number(rrfScore.toFixed(6)),
      denseScore: Number(pScore.toFixed(4)),
      bm25Score: Number(lScore.toFixed(4)),
    };
  });
};

/**
 * Builds sparse TF-IDF vectors (Maps of term -> weight) for an array of documents
 * where document[0] is typically the query.
 */
export const buildTfIdfVectors = (docs = []) => {
  const tokenized = docs.map(tokenizeForTfIdf);
  const docCount = docs.length || 1;
  const df = new Map();

  for (const tokens of tokenized) {
    const unique = new Set(tokens);
    for (const term of unique) {
      df.set(term, (df.get(term) || 0) + 1);
    }
  }

  return tokenized.map((tokens) => {
    const tf = new Map();
    for (const term of tokens) {
      tf.set(term, (tf.get(term) || 0) + 1);
    }
    const vec = new Map();
    const len = tokens.length || 1;
    for (const [term, count] of tf.entries()) {
      const idf = Math.log((docCount + 1) / ((df.get(term) || 0) + 1)) + 1;
      vec.set(term, (count / len) * idf);
    }
    return vec;
  });
};

const sparseCosineSimilarity = (mapA, mapB) => {
  if (!mapA || !mapB || mapA.size === 0 || mapB.size === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (const [term, a] of mapA.entries()) {
    normA += a * a;
    if (mapB.has(term)) dot += a * mapB.get(term);
  }
  for (const b of mapB.values()) {
    normB += b * b;
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
};

// ─── 5. High-Level Semantic Ranking & Retrieval ───────────────────────────────

/**
 * Ranks pre-chunked items semantically against a query using Gemini embeddings
 * + cosine similarity, falling back transparently to offline TF-IDF.
 *
 * @param {object} params
 * @param {string} params.query
 * @param {Array<{ id?: string, text: string, source?: string, metadata?: object }>} params.chunks
 * @param {number} [params.topK=5]
 * @param {boolean} [params.useEmbeddings=true]
 * @param {number} [params.timeoutMs=10000]
 * @returns {Promise<{ mode: "gemini-embeddings"|"tfidf-fallback", results: Array<object> }>}
 */
export const rankChunksByQuery = async ({
  query,
  chunks = [],
  topK = 5,
  useEmbeddings = true,
  hybrid = true,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}) => {
  const cleanQuery = String(query || "").trim();
  if (!cleanQuery || !Array.isArray(chunks) || chunks.length === 0) {
    return { mode: "tfidf-fallback", retrievalStrategy: "hybrid-tfidf-bm25", results: [] };
  }

  const normalizedChunks = chunks
    .filter((c) => c && typeof c.text === "string" && c.text.trim().length > 0)
    .map((c, idx) => ({
      id: c.id ?? `chunk-${idx}`,
      text: c.text.trim(),
      source: c.source ?? "",
      metadata: c.metadata ?? {},
    }));

  if (normalizedChunks.length === 0) {
    return { mode: "tfidf-fallback", retrievalStrategy: "hybrid-tfidf-bm25", results: [] };
  }

  const chunkTexts = normalizedChunks.map((c) => c.text);
  const bm25Scores = hybrid ? computeBm25Scores(cleanQuery, chunkTexts) : chunkTexts.map(() => 0);

  // Primary: Gemini `text-embedding-004` + dense cosine similarity (fused with BM25 via RRF)
  if (useEmbeddings && isGeminiConfigured()) {
    const allTexts = [cleanQuery, ...chunkTexts];
    const vectors = await getGeminiEmbeddings(allTexts, { timeoutMs });
    if (vectors && vectors.length === allTexts.length) {
      const queryVec = vectors[0];
      const denseScores = normalizedChunks.map((_, i) =>
        cosineSimilarity(queryVec, vectors[i + 1])
      );

      const scored = hybrid
        ? fuseRankingsRrf({
            chunks: normalizedChunks,
            primaryScores: denseScores,
            bm25Scores,
          })
        : normalizedChunks.map((chunk, i) => ({
            ...chunk,
            score: Number(denseScores[i].toFixed(4)),
            denseScore: Number(denseScores[i].toFixed(4)),
            bm25Score: 0,
          }));

      const ranked = scored
        .sort((a, b) => b.score - a.score || b.denseScore - a.denseScore)
        .slice(0, Math.max(1, topK));

      return {
        mode: "gemini-embeddings",
        retrievalStrategy: hybrid ? "hybrid-rrf" : "dense-only",
        results: ranked,
      };
    }
  }

  // Fallback: deterministic offline TF-IDF cosine similarity + BM25 fused via RRF
  const tfIdfVectors = buildTfIdfVectors([cleanQuery, ...chunkTexts]);
  const queryVec = tfIdfVectors[0];
  const tfIdfScores = normalizedChunks.map((_, i) =>
    sparseCosineSimilarity(queryVec, tfIdfVectors[i + 1])
  );

  const scored = hybrid
    ? fuseRankingsRrf({
        chunks: normalizedChunks,
        primaryScores: tfIdfScores,
        bm25Scores,
      })
    : normalizedChunks.map((chunk, i) => ({
        ...chunk,
        score: Number(tfIdfScores[i].toFixed(4)),
        denseScore: Number(tfIdfScores[i].toFixed(4)),
        bm25Score: 0,
      }));

  const ranked = scored
    .sort((a, b) => b.score - a.score || b.bm25Score - a.bm25Score)
    .slice(0, Math.max(1, topK));

  return {
    mode: "tfidf-fallback",
    retrievalStrategy: hybrid ? "hybrid-tfidf-bm25" : "tfidf-only",
    results: ranked,
  };
};

/**
 * Convenience helper: chunks an array of documents (`[{ id, text, source, metadata }]`)
 * and retrieves the top-K most relevant chunks for `query`.
 */
export const retrieveRelevantContext = async ({
  query,
  documents = [],
  chunkSize = 450,
  overlap = 80,
  topK = 5,
  useEmbeddings = true,
  hybrid = true,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}) => {
  const allChunks = [];
  for (const doc of documents) {
    if (!doc || !doc.text) continue;
    const parts = chunkText(doc.text, { chunkSize, overlap });
    parts.forEach((part, idx) => {
      allChunks.push({
        id: `${doc.id || doc.source || "doc"}-${idx}`,
        text: part,
        source: doc.source || doc.id || "",
        metadata: doc.metadata || {},
      });
    });
  }

  return rankChunksByQuery({
    query,
    chunks: allChunks,
    topK,
    useEmbeddings,
    hybrid,
    timeoutMs,
  });
};

export default {
  chunkText,
  cosineSimilarity,
  getGeminiEmbeddings,
  buildTfIdfVectors,
  computeBm25Scores,
  fuseRankingsRrf,
  rankChunksByQuery,
  retrieveRelevantContext,
};
