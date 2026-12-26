/**
 * speechService.js
 *
 * Reliable Speech-to-Text (STT) using Groq Whisper (`whisper-large-v3-turbo`).
 * Uses technical interview vocabulary prompting so terms like `useEffect`,
 * `PostgreSQL`, `Kubernetes`, `OOMKilled`, and `MVCC` transcribe accurately.
 * Falls back cleanly (`fallbackToBrowser: true`) if `GROQ_API_KEY` is unconfigured or offline.
 */

const GROQ_TRANSCRIBE_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
const DEFAULT_WHISPER_MODEL = "whisper-large-v3-turbo";

export const transcribeAudioWithGroq = async ({
  buffer,
  mimeType = "audio/webm",
  fileName = "interview-answer.webm",
  promptHint = "",
} = {}) => {
  const apiKey = (process.env.GROQ_API_KEY || "").trim();
  if (!apiKey) {
    return {
      text: "",
      provider: "browser-fallback",
      fallbackToBrowser: true,
      reason: "GROQ_API_KEY is not configured; using browser Web Speech API fallback.",
    };
  }

  if (!buffer || buffer.length === 0) {
    return {
      text: "",
      provider: "browser-fallback",
      fallbackToBrowser: true,
      reason: "Empty audio buffer received.",
    };
  }

  try {
    const cleanMime = String(mimeType || "audio/webm").split(";")[0].trim();
    const form = new FormData();
    const blob = new Blob([buffer], { type: cleanMime });
    form.append("file", blob, fileName || "answer.webm");
    form.append("model", process.env.GROQ_WHISPER_MODEL || DEFAULT_WHISPER_MODEL);
    form.append("response_format", "json");
    form.append("language", "en");
    form.append(
      "prompt",
      `Software engineering technical interview answer. Common terms: React, useEffect, useMemo, TypeScript, Node.js, Express, MongoDB, PostgreSQL, Redis, Kafka, Docker, Kubernetes, Playwright, CI/CD. ${String(promptHint || "").slice(0, 120)}`
    );

    const res = await fetch(GROQ_TRANSCRIBE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: form,
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const errSnippet = (await res.text().catch(() => "")).slice(0, 140);
      console.warn(`[Speech STT] Groq Whisper HTTP ${res.status}: ${errSnippet}`);
      return {
        text: "",
        provider: "browser-fallback",
        fallbackToBrowser: true,
        reason: `Groq Whisper returned HTTP ${res.status}.`,
      };
    }

    const data = await res.json();
    const text = String(data?.text || "").trim();
    return {
      text,
      provider: "groq-whisper",
      model: process.env.GROQ_WHISPER_MODEL || DEFAULT_WHISPER_MODEL,
      fallbackToBrowser: false,
    };
  } catch (err) {
    console.warn(`[Speech STT] Groq Whisper error: ${err.message}`);
    return {
      text: "",
      provider: "browser-fallback",
      fallbackToBrowser: true,
      reason: err.message || "Transcription network error.",
    };
  }
};

export default { transcribeAudioWithGroq };
