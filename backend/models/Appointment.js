import mongoose from 'mongoose';
import crypto from 'crypto';
import { Schema, opts } from './_shared.js';

export const ACTIVE_STATUSES = ['requested', 'confirmed', 'rescheduled'];

const AppointmentSchema = new Schema(
  {
    reference: { type: String, unique: true, index: true },
    manageToken: { type: String, select: false },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true },
    company: String,
    purpose: { type: String, required: true },
    interest: String,
    date: { type: String, required: true, index: true }, // YYYY-MM-DD (business timezone)
    time: { type: String, required: true }, // HH:mm
    notes: String,
    status: { type: String, enum: ['requested', 'confirmed', 'rescheduled', 'cancelled', 'completed', 'no-show'], default: 'requested', index: true },
    meetingLink: String,
    adminNotes: String,
    history: [{ at: { type: Date, default: Date.now }, action: String, by: String, note: String }],
  },
  opts
);

AppointmentSchema.pre('validate', function pre() {
  if (!this.reference) this.reference = `CZ-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
});
// One active booking per slot.
AppointmentSchema.index({ date: 1, time: 1 }, { unique: true, partialFilterExpression: { status: { $in: ACTIVE_STATUSES } } });

export default mongoose.model('Appointment', AppointmentSchema);
