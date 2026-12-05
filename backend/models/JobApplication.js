import mongoose from 'mongoose';
import { Schema, opts } from './_shared.js';

const JobApplicationSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, required: true },
    position: { type: String, required: true },
    career: { type: Schema.Types.ObjectId, ref: 'Career' },
    experience: String,
    linkedinUrl: String,
    portfolioUrl: String,
    message: String,
    // Resume is stored privately; only admins can download it through an authenticated route.
    resume: { storageKey: String, originalName: String, mimeType: String, size: Number, driver: String },
    status: { type: String, enum: ['new', 'reviewing', 'shortlisted', 'interview', 'rejected', 'hired'], default: 'new', index: true },
    notes: String,
  },
  opts
);

export default mongoose.model('JobApplication', JobApplicationSchema);
