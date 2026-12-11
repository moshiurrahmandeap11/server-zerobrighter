import multer from "multer";
import AppError from "../errorHelpers/AppError.js";
import status from "http-status";

const ALLOWED_MIME_TYPES = new Set([
  // Images
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  // Videos
  "video/mp4",
  "video/webm",
  "video/quicktime",
  // Documents / Files
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
]);

export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 4 * 1024 * 1024, // 4 MB max (safe under Vercel 4.5 MB limit)
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new AppError(
          status.UNSUPPORTED_MEDIA_TYPE,
          `File type not allowed: ${file.mimetype}`
        )
      );
    }
    cb(null, true);
  },
});
