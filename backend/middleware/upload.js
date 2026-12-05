import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const MEDIA_TYPES = /^(image\/(jpeg|png|webp|avif|gif|svg\+xml)|video\/(mp4|webm|quicktime)|application\/pdf)$/;
const RESUME_TYPES = /^(application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document)$/;

const memory = multer.memoryStorage();

export const mediaUpload = multer({
  storage: memory,
  limits: { fileSize: env.storage.maxUploadMb * 1024 * 1024, files: 20 },
  fileFilter: (_req, file, cb) =>
    MEDIA_TYPES.test(file.mimetype) ? cb(null, true) : cb(ApiError.badRequest(`Unsupported file type: ${file.mimetype}`)),
});

export const resumeUpload = multer({
  storage: memory,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) =>
    RESUME_TYPES.test(file.mimetype) ? cb(null, true) : cb(ApiError.badRequest('Resume must be a PDF or Word document')),
});
