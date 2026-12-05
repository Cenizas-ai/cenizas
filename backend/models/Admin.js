import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Schema } from './_shared.js';

const AdminSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 10, select: false },
    role: { type: String, enum: ['superadmin', 'editor'], default: 'editor' },
    avatar: String,
    active: { type: Boolean, default: true },
    tokenVersion: { type: Number, default: 0 },
    lastLoginAt: Date,
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

AdminSchema.pre('save', async function hash() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

AdminSchema.methods.comparePassword = function compare(candidate) {
  return bcrypt.compare(candidate, this.password);
};

AdminSchema.methods.createResetToken = function createReset() {
  const token = crypto.randomBytes(32).toString('hex');
  this.resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
  this.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);
  return token;
};

AdminSchema.set('toJSON', {
  transform: (_doc, ret) => { delete ret.password; delete ret.resetTokenHash; delete ret.resetTokenExpires; delete ret.tokenVersion; return ret; },
});

export default mongoose.model('Admin', AdminSchema);
