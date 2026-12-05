import crypto from 'crypto';
import Admin from '../models/Admin.js';
import { signToken } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../utils/validators.js';
import { sendMail, layout } from '../services/email.js';
import { env } from '../config/env.js';

const strongPassword = (p) => typeof p === 'string' && p.length >= 10 && /[A-Za-z]/.test(p) && /\d/.test(p);

export const login = asyncHandler(async (req, res) => {
  const { email, password } = validate(req.body, { email: { required: true, type: 'email' }, password: { required: true, max: 200 } });
  const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+password');
  if (!admin || !admin.active || !(await admin.comparePassword(password))) throw ApiError.unauthorized('Invalid email or password');
  admin.lastLoginAt = new Date();
  await admin.save();
  res.json({ token: signToken(admin), admin });
});

export const me = asyncHandler(async (req, res) => res.json({ admin: req.admin }));

/** Logout everywhere by bumping tokenVersion (invalidates all issued JWTs). */
export const logout = asyncHandler(async (req, res) => {
  req.admin.tokenVersion += 1;
  await req.admin.save();
  res.json({ ok: true });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = validate(req.body, { email: { required: true, type: 'email' } });
  const admin = await Admin.findOne({ email: email.toLowerCase(), active: true });
  if (admin) {
    const token = admin.createResetToken();
    await admin.save();
    const link = `${env.clientUrl}/admin/reset-password?token=${token}&email=${encodeURIComponent(admin.email)}`;
    await sendMail({
      to: admin.email,
      subject: 'Reset your CENIZAS admin password',
      html: layout({ heading: 'Password reset requested', intro: `Use the link below within 30 minutes to set a new password. If you didn't request this, ignore this email.<br><br><a href="${link}" style="color:#FF6A00">Reset password</a>` }),
    });
    if (!env.isProd) console.log(`[auth:dev] reset link for ${admin.email}: ${link}`);
  }
  // Same response either way to avoid account enumeration.
  res.json({ message: 'If an account exists for that email, a reset link has been sent.' });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, email, password } = req.body || {};
  if (!token || !email) throw ApiError.badRequest('Invalid reset link');
  if (!strongPassword(password)) throw ApiError.badRequest('Password must be at least 10 characters and include letters and numbers');
  const hash = crypto.createHash('sha256').update(String(token)).digest('hex');
  const admin = await Admin.findOne({ email: String(email).toLowerCase(), resetTokenHash: hash, resetTokenExpires: { $gt: new Date() } }).select('+resetTokenHash +resetTokenExpires');
  if (!admin) throw ApiError.badRequest('This reset link is invalid or has expired');
  admin.password = password;
  admin.resetTokenHash = undefined;
  admin.resetTokenExpires = undefined;
  admin.tokenVersion += 1;
  await admin.save();
  res.json({ message: 'Password updated. You can now sign in.' });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, avatar } = req.body || {};
  if (name) req.admin.name = String(name).slice(0, 80);
  if (avatar !== undefined) req.admin.avatar = avatar;
  await req.admin.save();
  res.json({ admin: req.admin });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const admin = await Admin.findById(req.admin._id).select('+password');
  if (!(await admin.comparePassword(String(currentPassword || '')))) throw ApiError.badRequest('Current password is incorrect');
  if (!strongPassword(newPassword)) throw ApiError.badRequest('Password must be at least 10 characters and include letters and numbers');
  admin.password = newPassword;
  admin.tokenVersion += 1;
  await admin.save();
  res.json({ token: signToken(admin), message: 'Password changed' });
});

// ---- Admin user management (superadmin only) ----
export const listAdmins = asyncHandler(async (_req, res) => res.json({ items: await Admin.find().sort('createdAt') }));
export const createAdmin = asyncHandler(async (req, res) => {
  const data = validate(req.body, { name: { required: true, max: 80 }, email: { required: true, type: 'email' }, role: { type: 'enum', values: ['superadmin', 'editor'] } });
  if (!strongPassword(req.body.password)) throw ApiError.badRequest('Password must be at least 10 characters and include letters and numbers');
  const admin = await Admin.create({ ...data, password: req.body.password });
  res.status(201).json(admin);
});
export const updateAdmin = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.params.id);
  if (!admin) throw ApiError.notFound();
  if (admin._id.equals(req.admin._id) && req.body.active === false) throw ApiError.badRequest('You cannot deactivate yourself');
  if (req.body.role) admin.role = req.body.role;
  if (req.body.active !== undefined) { admin.active = !!req.body.active; admin.tokenVersion += 1; }
  await admin.save();
  res.json(admin);
});
