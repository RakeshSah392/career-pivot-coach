/**
 * resumeParser.js
 *
 * Extracts plain text + performs real ATS structural layout detection from an
 * uploaded resume buffer (`PDF`, `DOCX`, or `TXT`).
 *
 * Design principles:
 *   - 100% local, zero network/AI calls, zero disk persistence.
 *   - Inspects PDF tables (`getTable()`), embedded images (`getImage()`), page count
 *     (`getInfo()`), repeated headers/footers, and multi-column reading heuristics.
 *   - Inspects DOCX OOXML directly for tables, text boxes, columns, headers/footers, and images.
 *   - Always cleans up parser resources via parser.destroy().
 */

import { PDFParse } from "pdf-parse";
import { parseDocxBuffer } from "./resume/docxParser.js";

const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const MIN_CONTENT_LENGTH = 20;

const detectPdfTextLayout = (rawText = "", pageTexts = []) => {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const wideGapLines = lines.filter((l) => /\S {5,}\S/.test(l)).length;
  const hasMultiColumn =
    lines.length >= 12 && wideGapLines >= Math.max(4, Math.floor(lines.length * 0.22));

  let hasHeaderFooterContent = false;
  if (pageTexts.length >= 2) {
    const firstLines = pageTexts.map(
      (p) => p.split(/\r?\n/).map((l) => l.trim()).find(Boolean) || ""
    );
    const lastLines = pageTexts.map((p) => {
      const arr = p.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      return arr[arr.length - 1] || "";
    });
    const dupFirst =
      firstLines[0] && firstLines.filter((l) => l === firstLines[0]).length >= 2;
    const dupLast =
      lastLines[0] && lastLines.filter((l) => l === lastLines[0]).length >= 2;
    hasHeaderFooterContent = Boolean(dupFirst || dupLast);
  }

  return { hasMultiColumn, hasHeaderFooterContent };
};

/**
 * @param {Buffer} buffer     Raw file buffer from multer memoryStorage
 * @param {string} mimeType   MIME type of the uploaded file
 * @returns {Promise<{ text: string, wordCount: number, charCount: number, extractedAt: Date, layoutAudit: object }>}
 */
export const extractTextFromBuffer = async (buffer, mimeType) => {
  let rawText = "";
  let layoutAudit = {
    format: "txt",
    pageCount: 1,
    hasMultiColumn: false,
    hasTables: false,
    hasTextBoxes: false,
    hasHeaderFooterContent: false,
    hasEmbeddedImages: false,
    layoutRisk: "low",
    warnings: [],
  };

  if (mimeType === "application/pdf") {
    const parser = new PDFParse({ data: buffer });
    let pageTexts = [];
    let pageCount = 1;
    let hasTables = false;
    let hasEmbeddedImages = false;

    try {
      const result = await parser.getText();
      rawText = result.text || "";
      if (Array.isArray(result.pages)) {
        pageTexts = result.pages.map((p) => p.text || "");
        pageCount = result.pages.length || 1;
      }

      try {
        const info = await parser.getInfo();
        if (info?.total && Number.isFinite(info.total)) pageCount = info.total;
      } catch {}

      try {
        const tblRes = await parser.getTable();
        const totalTables = (tblRes?.pages || []).reduce(
          (acc, p) => acc + (p.tables || []).length,
          0
        );
        hasTables = totalTables > 0;
      } catch {}

      try {
        const imgRes = await parser.getImage({ imageThreshold: 120 });
        const totalImgs = (imgRes?.pages || []).reduce(
          (acc, p) => acc + (p.images || []).length,
          0
        );
        hasEmbeddedImages = totalImgs > 0;
      } catch {}
    } finally {
      await parser.destroy();
    }

    const { hasMultiColumn, hasHeaderFooterContent } = detectPdfTextLayout(rawText, pageTexts);
    const warnings = [];
    if (hasMultiColumn) {
      warnings.push(
        "Possible multi-column layout detected — single-column PDFs parse far more reliably in Workday/Greenhouse."
      );
    }
    if (hasTables) {
      warnings.push(
        "Table structure detected inside PDF — avoid complex tables so bullets keep reading order."
      );
    }
    if (hasEmbeddedImages) {
      warnings.push(
        "Embedded image(s) detected (e.g. photo/skill-bar chart) — ATS cannot read text locked inside graphics."
      );
    }
    if (hasHeaderFooterContent) {
      warnings.push(
        "Repeated header/footer text detected across pages — keep contact info in the main document body."
      );
    }
    if (pageCount > 2) {
      warnings.push(
        `Resume spans ${pageCount} pages — most recruiters prefer 1–2 concise pages.`
      );
    }

    const riskPoints =
      (hasMultiColumn ? 2 : 0) +
      (hasTables ? 1 : 0) +
      (hasEmbeddedImages ? 1 : 0) +
      (hasHeaderFooterContent ? 1 : 0) +
      (pageCount > 2 ? 1 : 0);

    layoutAudit = {
      format: "pdf",
      pageCount,
      hasMultiColumn,
      hasTables,
      hasTextBoxes: false,
      hasHeaderFooterContent,
      hasEmbeddedImages,
      layoutRisk: riskPoints >= 3 ? "high" : riskPoints >= 1 ? "medium" : "low",
      warnings,
    };
  } else if (mimeType === DOCX_MIME) {
    const parsed = parseDocxBuffer(buffer);
    rawText = parsed.text;
    layoutAudit = parsed.layoutAudit;
  } else if (mimeType === "text/plain") {
    rawText = buffer.toString("utf-8");
  } else {
    throw new Error(
      `Unsupported file type: ${mimeType}. Upload a PDF, Word (.docx), or plain-text (.txt) file.`
    );
  }

  // Preserve line breaks so downstream section/bullet parsers keep structure intact.
  const text = rawText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (text.length < MIN_CONTENT_LENGTH) {
    throw new Error(
      "Resume appears to be empty or contains no extractable text (e.g. scanned image). " +
        "Please upload a text-based PDF, Word (.docx), or .txt file."
    );
  }

  const words = text.split(/\s+/).filter(Boolean);

  return {
    text,
    wordCount: words.length,
    charCount: text.length,
    extractedAt: new Date(),
    layoutAudit,
  };
};
