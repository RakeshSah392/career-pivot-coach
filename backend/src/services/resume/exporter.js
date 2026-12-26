/**
 * exporter.js
 *
 * Zero-dependency, standards-compliant ATS-safe single-column exporters:
 *  - generateAtsPdfBuffer(resumeText, title?)  -> Real selectable-text PDF 1.4
 *  - generateAtsDocxBuffer(resumeText, title?) -> Valid OOXML .docx ZIP archive
 */

import zlib from "node:zlib";

// ─── Text Sanitization Helpers ────────────────────────────────────────────────

const normalizeToSafeText = (text = "") =>
  text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2022\u2023\u25E6\u2043\u2219•·]/g, "-")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x09\x0A\x20-\x7E]/g, "");

const escapePdfString = (s = "") =>
  s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");

const escapeXml = (s = "") =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const isSectionHeader = (line = "") => {
  const t = line.trim();
  return (
    t.length >= 3 &&
    t.length <= 36 &&
    /^[A-Z][A-Z0-9\s&/-]+$/.test(t) &&
    !/\d{3}/.test(t)
  );
};

/**
 * Wraps long lines safely so no token ever exceeds `maxChars` (hard-splits
 * extra-long URLs without spaces so nothing can clip past the right margin).
 */
const wrapLine = (text = "", maxChars = 76) => {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const lines = [];
  let current = "";
  for (const w of words) {
    if (w.length > maxChars) {
      if (current) {
        lines.push(current);
        current = "";
      }
      for (let i = 0; i < w.length; i += maxChars) {
        lines.push(w.slice(i, i + maxChars));
      }
      continue;
    }
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ` ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
};

/**
 * Wraps contact lines cleanly on `|` segment boundaries so URLs like
 * `linkedin.com/in/...` and `github.com/...` never split awkwardly or clip.
 */
const wrapContactLine = (text = "", maxChars = 78) => {
  if (!text.includes("|")) return wrapLine(text, maxChars);
  const parts = text.split("|").map((p) => p.trim()).filter(Boolean);
  const lines = [];
  let current = "";
  for (const part of parts) {
    if (part.length > maxChars) {
      if (current) {
        lines.push(current);
        current = "";
      }
      lines.push(...wrapLine(part, maxChars));
      continue;
    }
    const candidate = current ? `${current} | ${part}` : part;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = part;
    }
  }
  if (current) lines.push(current);
  return lines;
};

// ─── 1. Single-Column Selectable-Text PDF 1.4 Generator ───────────────────────

/**
 * Generates a clean single-column, multi-page, selectable-text PDF 1.4 Buffer.
 * Uses standard Type1 Helvetica / Helvetica-Bold fonts (no external font files needed).
 */
export const generateAtsPdfBuffer = (resumeText = "", title = "ATS Tailored Resume") => {
  const safeText = normalizeToSafeText(resumeText);
  const rawLines = safeText.split("\n");

  const PAGE_W = 612; // US Letter width (pt)
  const PAGE_H = 792; // US Letter height (pt)
  const MARGIN_X = 48;
  const TOP_Y = PAGE_H - 52;
  const BOTTOM_Y = 48;

  const pageStreams = [];
  let ops = [];
  let y = TOP_Y;

  const startNewPage = () => {
    if (ops.length > 0) pageStreams.push(ops.join("\n"));
    ops = [];
    y = TOP_Y;
  };

  const ensureSpace = (neededPt) => {
    if (y - neededPt < BOTTOM_Y) {
      startNewPage();
    }
  };

  const drawText = (text, { font = "F1", size = 10, x = MARGIN_X, color = "0.1 0.1 0.12" } = {}) => {
    ops.push(`${color} rg`);
    ops.push(`BT /${font} ${size} Tf 1 0 0 1 ${x} ${y.toFixed(1)} Tm (${escapePdfString(text)}) Tj ET`);
  };

  const drawRule = (yPos) => {
    ops.push(`0.75 0.78 0.82 RG 0.6 w ${MARGIN_X} ${yPos.toFixed(1)} m ${PAGE_W - MARGIN_X} ${yPos.toFixed(1)} l S`);
  };

  let nonEmptyIndex = 0;
  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      y -= 6;
      continue;
    }

    // First non-empty line = candidate name header
    if (nonEmptyIndex === 0) {
      ensureSpace(24);
      for (const wrapped of wrapLine(trimmed, 46)) {
        drawText(wrapped, { font: "F2", size: 17, x: MARGIN_X, color: "0.06 0.09 0.16" });
        y -= 20;
      }
      nonEmptyIndex++;
      continue;
    }

    // Second non-empty line if contact metadata (pipe-aware URL wrapping)
    if (nonEmptyIndex === 1 && (trimmed.includes("@") || trimmed.includes("|"))) {
      for (const wrapped of wrapContactLine(trimmed, 78)) {
        ensureSpace(13);
        drawText(wrapped, { font: "F1", size: 9, x: MARGIN_X, color: "0.3 0.34 0.4" });
        y -= 13;
      }
      y -= 4;
      drawRule(y + 2);
      y -= 10;
      nonEmptyIndex++;
      continue;
    }

    // Uppercase Section Heading
    if (isSectionHeader(trimmed)) {
      y -= 6;
      ensureSpace(24);
      drawText(trimmed, { font: "F2", size: 10.5, x: MARGIN_X, color: "0.15 0.22 0.45" });
      drawRule(y - 3.5);
      y -= 15;
      nonEmptyIndex++;
      continue;
    }

    // Bullet item (indented 16pt from MARGIN_X -> safe ceiling 72 chars)
    if (/^[-*]\s+/.test(trimmed)) {
      const content = trimmed.replace(/^[-*]\s+/, "");
      const wrapped = wrapLine(content, 72);
      wrapped.forEach((wl, idx) => {
        ensureSpace(13);
        if (idx === 0) {
          drawText("-", { font: "F2", size: 9.5, x: MARGIN_X + 6 });
        }
        drawText(wl, { font: "F1", size: 9.5, x: MARGIN_X + 16 });
        y -= 13;
      });
      y -= 1;
      nonEmptyIndex++;
      continue;
    }

    // Role heading / date line / normal paragraph (safe wrap: 70 bold, 76 regular)
    const isRoleLine =
      trimmed.length <= 105 &&
      (/\b(20\d{2}|19\d{2}|present|current)\b/i.test(trimmed) || trimmed.includes(" | "));

    const wrapped = wrapLine(trimmed, isRoleLine ? 70 : 76);
    for (const wl of wrapped) {
      ensureSpace(13.5);
      drawText(wl, {
        font: isRoleLine ? "F2" : "F1",
        size: isRoleLine ? 10 : 9.5,
        x: MARGIN_X,
      });
      y -= 13.5;
    }
    nonEmptyIndex++;
  }

  if (ops.length > 0 || pageStreams.length === 0) {
    pageStreams.push(ops.join("\n"));
  }

  // Build PDF objects
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  const catalogId = addObj(""); // placeholder (1)
  const pagesId = addObj(""); // placeholder (2)
  const fontRegId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const fontBoldId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const infoId = addObj(
    `<< /Title (${escapePdfString(normalizeToSafeText(title))}) /Creator (Career Pivot Coach v2) >>`
  );

  const pageIds = [];
  for (const stream of pageStreams) {
    const streamBuf = Buffer.from(stream, "ascii");
    const contentId = addObj(
      `<< /Length ${streamBuf.length} >>\nstream\n${stream}\nendstream`
    );
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${fontRegId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;

  // Assemble PDF with exact byte-offset xref table
  const chunks = [];
  const offsets = [0];
  let bytePos = 0;

  const push = (str) => {
    const buf = Buffer.from(str, "ascii");
    chunks.push(buf);
    bytePos += buf.length;
  };

  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n".replace(/[^\x00-\x7F]/g, " "));
  for (let i = 0; i < objects.length; i++) {
    offsets.push(bytePos);
    push(`${i + 1} 0 obj\n${objects[i]}\nendobj\n`);
  }

  const xrefOffset = bytePos;
  push(`xref\n0 ${objects.length + 1}\n`);
  push("0000000000 65535 f \n");
  for (let i = 1; i < offsets.length; i++) {
    push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }

  push(
    `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R /Info ${infoId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  return Buffer.concat(chunks);
};

// ─── 2. Minimal Pure-Node ZIP Builder for Valid OOXML .docx ───────────────────

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

const crc32 = (buf) => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
};

const createZipBuffer = (files = []) => {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, content } of files) {
    const nameBuf = Buffer.from(name, "utf-8");
    const rawBuf = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf-8");
    const compBuf = zlib.deflateRawSync(rawBuf);
    const crc = crc32(rawBuf);

    // Local file header
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4); // version needed
    localHeader.writeUInt16LE(0, 6); // flags
    localHeader.writeUInt16LE(8, 8); // deflate
    localHeader.writeUInt16LE(0, 10); // mod time
    localHeader.writeUInt16LE(0, 12); // mod date
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compBuf.length, 18);
    localHeader.writeUInt32LE(rawBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, compBuf);

    // Central directory header
    const cdHeader = Buffer.alloc(46);
    cdHeader.writeUInt32LE(0x02014b50, 0);
    cdHeader.writeUInt16LE(20, 4); // version made by
    cdHeader.writeUInt16LE(20, 6); // version needed
    cdHeader.writeUInt16LE(0, 8);
    cdHeader.writeUInt16LE(8, 10); // deflate
    cdHeader.writeUInt16LE(0, 12);
    cdHeader.writeUInt16LE(0, 14);
    cdHeader.writeUInt32LE(crc, 16);
    cdHeader.writeUInt32LE(compBuf.length, 20);
    cdHeader.writeUInt32LE(rawBuf.length, 24);
    cdHeader.writeUInt16LE(nameBuf.length, 28);
    cdHeader.writeUInt16LE(0, 30);
    cdHeader.writeUInt16LE(0, 32);
    cdHeader.writeUInt16LE(0, 34);
    cdHeader.writeUInt16LE(0, 36);
    cdHeader.writeUInt32LE(0, 38);
    cdHeader.writeUInt32LE(offset, 42);

    centralParts.push(cdHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compBuf.length;
  }

  const cdSize = centralParts.reduce((acc, b) => acc + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(cdSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, eocd]);
};

const docxParagraph = (text, { bold = false, sizeHalfPt = 20, color = "1F2937", spaceAfter = 80, spaceBefore = 0, borderBottom = false, indentLeft = 0 } = {}) => {
  const pBdr = borderBottom
    ? `<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="CBD5E1"/></w:pBdr>`
    : "";
  const ind = indentLeft ? `<w:ind w:left="${indentLeft}"/>` : "";
  return `<w:p>
    <w:pPr><w:spacing w:before="${spaceBefore}" w:after="${spaceAfter}"/>${pBdr}${ind}</w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
        ${bold ? "<w:b/>" : ""}
        <w:color w:val="${color}"/>
        <w:sz w:val="${sizeHalfPt}"/>
        <w:szCs w:val="${sizeHalfPt}"/>
      </w:rPr>
      <w:t xml:space="preserve">${escapeXml(text)}</w:t>
    </w:r>
  </w:p>`;
};

/**
 * Generates a valid, single-column ATS-safe OOXML .docx Buffer.
 */
export const generateAtsDocxBuffer = (resumeText = "", title = "ATS Tailored Resume") => {
  const safeLines = normalizeToSafeText(resumeText).split("\n");
  const paragraphs = [];

  let nonEmptyIndex = 0;
  for (const rawLine of safeLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      continue;
    }

    if (nonEmptyIndex === 0) {
      paragraphs.push(
        docxParagraph(trimmed, { bold: true, sizeHalfPt: 34, color: "0F172A", spaceAfter: 60 })
      );
    } else if (nonEmptyIndex === 1 && (trimmed.includes("@") || trimmed.includes("|"))) {
      const contactLines = wrapContactLine(trimmed, 78);
      contactLines.forEach((cl, idx) => {
        paragraphs.push(
          docxParagraph(cl, {
            sizeHalfPt: 18,
            color: "475569",
            spaceAfter: idx === contactLines.length - 1 ? 140 : 20,
            borderBottom: idx === contactLines.length - 1,
          })
        );
      });
    } else if (isSectionHeader(trimmed)) {
      paragraphs.push(
        docxParagraph(trimmed, {
          bold: true,
          sizeHalfPt: 22,
          color: "253873",
          spaceBefore: 160,
          spaceAfter: 60,
          borderBottom: true,
        })
      );
    } else if (/^[-*]\s+/.test(trimmed)) {
      const content = trimmed.replace(/^[-*]\s+/, "");
      paragraphs.push(
        docxParagraph(`- ${content}`, { sizeHalfPt: 20, color: "1F2937", spaceAfter: 40, indentLeft: 280 })
      );
    } else {
      const isRoleLine =
        trimmed.length <= 105 &&
        (/\b(20\d{2}|19\d{2}|present|current)\b/i.test(trimmed) || trimmed.includes(" | "));
      paragraphs.push(
        docxParagraph(trimmed, {
          bold: isRoleLine,
          sizeHalfPt: isRoleLine ? 21 : 20,
          color: "111827",
          spaceBefore: isRoleLine ? 80 : 0,
          spaceAfter: 50,
        })
      );
    }
    nonEmptyIndex++;
  }

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`;

  const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>`;

  const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>`;

  const coreXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>${escapeXml(normalizeToSafeText(title))}</dc:title>
  <dc:creator>Career Pivot Coach v2</dc:creator>
</cp:coreProperties>`;

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${paragraphs.join("\n    ")}
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  return createZipBuffer([
    { name: "[Content_Types].xml", content: contentTypesXml },
    { name: "_rels/.rels", content: relsXml },
    { name: "docProps/core.xml", content: coreXml },
    { name: "word/_rels/document.xml.rels", content: docRelsXml },
    { name: "word/document.xml", content: documentXml },
  ]);
};
