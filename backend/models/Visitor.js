import mongoose from 'mongoose';
import { Schema, opts } from './_shared.js';

/**
 * A visitor who accepted cookies on the consent banner. Visitors who choose "Essential only"
 * are never stored here: their page views are counted anonymously.
 */
const VisitorSchema = new Schema(
  {
    visitorId: { type: String, required: true, unique: true, index: true },
    consent: { type: String, enum: ['all', 'essential'], default: 'all' },
    consentAt: Date,
    // Contact details (only when the visitor gives them to Zen or a form)
    name: { type: String, trim: true, maxlength: 100 },
    email: { type: String, trim: true, lowercase: true, maxlength: 200 },
    phone: { type: String, trim: true, maxlength: 40 },
    // Device / browser
    device: String,
    browser: String,
    os: String,
    screen: String,
    language: String,
    timezone: String,
    ip: String, // anonymised (last block removed)
    userAgent: String,
    // Acquisition
    referrer: String,
    landingPage: String,
    utm: { source: String, medium: String, campaign: String },
    // Activity
    firstSeen: { type: Date, default: Date.now },
    lastSeen: { type: Date, default: Date.now, index: true },
    sessions: { type: Number, default: 1 },
    pageViews: { type: Number, default: 0 },
    lastPage: String,
    chats: { type: Number, default: 0 },
  },
  opts
);

export default mongoose.model('Visitor', VisitorSchema);
