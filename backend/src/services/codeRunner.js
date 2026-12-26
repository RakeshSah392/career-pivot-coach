/**
 * codeRunner.js
 *
 * Sandboxed remote code execution proxy (Piston API) for non-JS interview languages
 * (`python`, `java`, `cpp`, `go`, `typescript`, `javascript`).
 * Browser JS runs directly inside an isolated Web Worker on the frontend.
 */

import { z } from "zod";

const PISTON_URL = process.env.PISTON_API_URL || "https://emkc.org/api/v2/piston/execute";

const LANGUAGE_MAP = {
  python: { language: "python", version: "3.10.0", file: "main.py" },
  java: { language: "java", version: "15.0.2", file: "Main.java" },
  cpp: { language: "c++", version: "10.2.0", file: "main.cpp" },
  go: { language: "go", version: "1.16.2", file: "main.go" },
  typescript: { language: "typescript", version: "5.0.3", file: "main.ts" },
  javascript: { language: "javascript", version: "18.15.0", file: "main.js" },
};

export const executeCodeSchema = z.object({
  language: z.enum(["python", "java", "cpp", "go", "typescript", "javascript"]),
  code: z.string().trim().min(1, "Code cannot be empty.").max(15000, "Code cannot exceed 15,000 chars."),
});

export const executeCodeRemote = async ({ language, code }) => {
  const cfg = LANGUAGE_MAP[language];
  if (!cfg) {
    return {
      stdout: "",
      stderr: `Unsupported language "${language}".`,
      exitCode: 1,
      engine: "piston",
    };
  }

  try {
    const res = await fetch(PISTON_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language: cfg.language,
        version: cfg.version,
        files: [{ name: cfg.file, content: code }],
        run_timeout: 3000,
      }),
      signal: AbortSignal.timeout(9000),
    });

    if (!res.ok) {
      const errText = (await res.text().catch(() => "")).slice(0, 140);
      return {
        stdout: "",
        stderr: `Code runner HTTP ${res.status}: ${errText || "Remote runner unavailable."}`,
        exitCode: 1,
        engine: "piston",
        unavailable: true,
      };
    }

    const data = await res.json();
    const compileErr = data?.compile?.stderr || "";
    const stdout = String(data?.run?.stdout || "").trim();
    const stderr = String(compileErr || data?.run?.stderr || "").trim();
    const exitCode = Number(data?.run?.code ?? (stderr ? 1 : 0));

    return {
      stdout,
      stderr,
      exitCode,
      language,
      engine: "piston",
    };
  } catch (err) {
    return {
      stdout: "",
      stderr: `Remote code runner unreachable (${err.message}). JavaScript runs 100% locally in-browser.`,
      exitCode: 1,
      engine: "piston",
      unavailable: true,
    };
  }
};

export default { executeCodeSchema, executeCodeRemote };
