import mongoose from 'mongoose';
import multer from 'multer';
import { env } from '../config/env.js';

export const notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong';
  let details = err.details;

  if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = 'Validation failed';
    details = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400; message = `Invalid ${err.path}`;
  } else if (err?.code === 11000) {
    status = 409; message = `A record with this ${Object.keys(err.keyValue || {}).join(', ')} already exists`;
  } else if (err instanceof multer.MulterError) {
    status = 400; message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large' : err.message;
  } else if (err?.type === 'entity.too.large') {
    status = 413; message = 'Request body too large';
  }

  if (status >= 500) {
    console.error('[error]', err);
    if (env.isProd && !err.expose) message = 'Internal server error';
  }
  res.status(status).json({ message, ...(details ? { details } : {}) });
}
