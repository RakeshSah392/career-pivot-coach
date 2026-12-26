/**
 * upload.js — Multer configuration for resume uploads.
 *
 * Security decisions:
 *  - memoryStorage: files are held in RAM as a Buffer; never written to disk.
 *    The Buffer is parsed immediately and the extracted text is stored in MongoDB.
 *    This eliminates directory-traversal and unrestricted file-serve risks.
 *  - Strict MIME allowlist: only PDF and plain-text accepted.
 *  - 5 MB hard ceiling — sufficient for any realistic resume.
 *  - Single-file-only (`upload.single`): prevents multi-file flooding.
 */

import multer from "multer";

const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "text/plain",
  DOCX_MIME,
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  const nameLower = String(file.originalname || "").toLowerCase();
  const isDocxExt = nameLower.endsWith(".docx");
  const isPdfExt = nameLower.endsWith(".pdf");
  const isTxtExt = nameLower.endsWith(".txt");

  // Some browsers send generic octet-stream for .docx; allow safely by extension match
  if (
    ALLOWED_MIME_TYPES.has(file.mimetype) ||
    (file.mimetype === "application/octet-stream" && (isDocxExt || isPdfExt || isTxtExt))
  ) {
    if (isDocxExt && file.mimetype === "application/octet-stream") {
      file.mimetype = DOCX_MIME;
    }
    cb(null, true);
  } else {
    const error = new Error(
      `Invalid file type "${file.mimetype}". Only PDF, Word (.docx), and plain-text (.txt) files are accepted.`
    );
    error.statusCode = 400;
    cb(error, false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
});

const ALLOWED_AUDIO_MIMES = new Set([
  "audio/webm",
  "video/webm",
  "audio/ogg",
  "audio/wav",
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/x-m4a",
]);

export const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max audio clip
  fileFilter: (_req, file, cb) => {
    const baseMime = String(file.mimetype || "").split(";")[0].trim().toLowerCase();
    if (ALLOWED_AUDIO_MIMES.has(baseMime) || baseMime.startsWith("audio/")) {
      cb(null, true);
    } else {
      const err = new Error(`Unsupported audio format "${file.mimetype}".`);
      err.statusCode = 400;
      cb(err, false);
    }
  },
});

export default upload;

