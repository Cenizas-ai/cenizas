import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import Admin from '../models/Admin.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const signToken = (admin) =>
  jwt.sign({ sub: admin._id.toString(), tv: admin.tokenVersion }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

/** Protect admin routes: Bearer token, admin must exist, be active and token not revoked. */
export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw ApiError.unauthorized('Please sign in');
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw ApiError.unauthorized('Session expired. Please sign in again');
  }
  const admin = await Admin.findById(payload.sub);
  if (!admin || !admin.active || admin.tokenVersion !== payload.tv) throw ApiError.unauthorized('Session is no longer valid');
  req.admin = admin;
  next();
});

export const requireRole = (...roles) => (req, _res, next) =>
  roles.includes(req.admin?.role) ? next() : next(ApiError.forbidden('You do not have permission for this action'));
