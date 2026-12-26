/**
 * docxParser.js
 *
 * Pure Node.js OOXML (.docx) text extractor & ATS layout inspector.
 * Uses only built-in `zlib` — ZERO external dependencies, 100% in-memory.
 *
 * Inspects:
 *  - word/document.xml    (paragraphs, line breaks, tables, text boxes, columns)
 *  - word/header*.xml     (header content often skipped by legacy ATS parsers)
 *  - word/footer*.xml     (footer content often skipped by legacy ATS parsers)
 */

import zlib from "node:zlib";

const MAX_ENTRY_UNCOMPRESSED_BYTES = 10 * 1024 * 1024; // 10 MB safety cap (zip-bomb guard)

const decodeXmlEntities = (s = "") =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, h) => String.fromCharCode(parseInt(h, 16)));

/**
 * Extracts readable plain text from an OOXML WordprocessingML string while
 * preserving paragraph and line breaks cleanly.
 */
const xmlToText = (xml = "") => {
  const withBreaks = xml
    .replace(/<w:tab[^>]*\/>/g, "\t")
    .replace(/<w:br[^>]*\/>/g, "\n")
    .replace(/<\/w:tc>/g, " | ")
    .replace(/<\/w:tr>/g, "\n")
    .replace(/<\/w:p>/g, "\n");

  const stripped = withBreaks.replace(/<[^>]+>/g, "");
  return decodeXmlEntities(stripped)
    .replace(/[ \t]+\|/g, " |")
    .replace(/\|\s*\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};

/**
 * Minimal ZIP reader using the End of Central Directory (EOCD) record so
 * data-descriptor ZIPs created by Microsoft Word, Google Docs, and LibreOffice
 * all extract reliably.
 */
const readZipEntries = (buffer) => {
  const entries = new Map();
  // Scan backwards for EOCD signature 0x06054b50
  const minOffset = Math.max(0, buffer.length - 65557);
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= minOffset; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error("Invalid .docx file: missing ZIP central directory.");
  }

  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
  const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
  let cursor = cdOffset;

  for (let idx = 0; idx < totalEntries; idx++) {
    if (cursor + 46 > buffer.length || buffer.readUInt32LE(cursor) !== 0x02014b50) break;

    const method = buffer.readUInt16LE(cursor + 10);
    const compressedSize = buffer.readUInt32LE(cursor + 20);
    const uncompressedSize = buffer.readUInt32LE(cursor + 24);
    const nameLen = buffer.readUInt16LE(cursor + 28);
    const extraLen = buffer.readUInt16LE(cursor + 30);
    const commentLen = buffer.readUInt16LE(cursor + 32);
    const localHeaderOffset = buffer.readUInt32LE(cursor + 42);
    const name = buffer.toString("utf-8", cursor + 46, cursor + 46 + nameLen);
    cursor += 46 + nameLen + extraLen + commentLen;

    const isRelevant =
      name === "word/document.xml" ||
      /^word\/(?:header|footer)\d*\.xml$/i.test(name);
    if (!isRelevant) continue;
    if (uncompressedSize > MAX_ENTRY_UNCOMPRESSED_BYTES) {
      throw new Error("DOCX XML entry exceeds safe extraction limit.");
    }

    if (localHeaderOffset + 30 > buffer.length) continue;
    if (buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) continue;
    const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const dataEnd = dataStart + compressedSize;
    if (dataEnd > buffer.length) continue;

    const rawSlice = buffer.subarray(dataStart, dataEnd);
    let contentBuf;
    if (method === 0) {
      contentBuf = rawSlice;
    } else if (method === 8) {
      contentBuf = zlib.inflateRawSync(rawSlice, {
        maxOutputLength: MAX_ENTRY_UNCOMPRESSED_BYTES,
      });
    } else {
      continue;
    }
    entries.set(name, contentBuf.toString("utf-8"));
  }

  return entries;
};

/**
 * Extracts text and ATS layout audit flags directly from a `.docx` Buffer.
 *
 * @param {Buffer} buffer
 * @returns {{ text: string, layoutAudit: object }}
 */
export const parseDocxBuffer = (buffer) => {
  const entries = readZipEntries(buffer);
  const docXml = entries.get("word/document.xml");
  if (!docXml) {
    throw new Error("Invalid .docx archive: missing word/document.xml.");
  }

  const bodyText = xmlToText(docXml);

  // Extract header/footer text (so recruiters/users know if contact info sits there)
  const hfTexts = [];
  for (const [name, xml] of entries.entries()) {
    if (/^word\/(?:header|footer)\d*\.xml$/i.test(name)) {
      const txt = xmlToText(xml);
      if (txt) hfTexts.push(txt);
    }
  }

  const combinedText = [...hfTexts, bodyText].filter(Boolean).join("\n\n").trim();

  // Real XML structural layout checks
  const hasTables = /<w:tbl\b/.test(docXml);
  const hasTextBoxes = /<w:txbxContent\b/.test(docXml);
  const hasEmbeddedImages = /<w:drawing\b|<w:pict\b/.test(docXml);
  const colMatch = docXml.match(/<w:cols[^>]*w:num="(\d+)"/);
  const hasMultiColumn = Boolean(colMatch && parseInt(colMatch[1], 10) >= 2);
  const hasHeaderFooterContent = hfTexts.some((t) => t.trim().length > 0);

  const warnings = [];
  if (hasMultiColumn) {
    warnings.push("Multi-column Word layout detected — switch to single-column for safest ATS parsing.");
  }
  if (hasTables) {
    warnings.push("Table layout detected inside DOCX — some legacy ATS parsers scramble table cells.");
  }
  if (hasTextBoxes) {
    warnings.push("Text box(es) detected — older ATS scanners frequently skip text inside Word text boxes.");
  }
  if (hasHeaderFooterContent) {
    warnings.push("Header/footer text detected — keep email/phone in the main body, not inside Word headers.");
  }
  if (hasEmbeddedImages) {
    warnings.push("Embedded image(s)/graphic(s) detected — ATS cannot read text locked inside images.");
  }

  const riskPoints =
    (hasMultiColumn ? 2 : 0) +
    (hasTables ? 1 : 0) +
    (hasTextBoxes ? 2 : 0) +
    (hasHeaderFooterContent ? 1 : 0) +
    (hasEmbeddedImages ? 1 : 0);

  return {
    text: combinedText,
    layoutAudit: {
      format: "docx",
      pageCount: 1,
      hasMultiColumn,
      hasTables,
      hasTextBoxes,
      hasHeaderFooterContent,
      hasEmbeddedImages,
      layoutRisk: riskPoints >= 3 ? "high" : riskPoints >= 1 ? "medium" : "low",
      warnings,
    },
  };
};
