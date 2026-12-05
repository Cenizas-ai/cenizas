import mongoose from 'mongoose';
import { Schema } from './_shared.js';

/** One page view. visitorId is only set for visitors who accepted cookies. Kept for 13 months. */
const PageViewSchema = new Schema({
  sessionId: { type: String, index: true },
  visitorId: { type: String, index: true },
  path: { type: String, index: true },
  title: String,
  referrer: String,
  device: String,
  browser: String,
  os: String,
  createdAt: { type: Date, default: Date.now }, // indexed below (TTL)
});
PageViewSchema.index({ createdAt: 1 }, { expireAfterSeconds: 400 * 24 * 3600 });

export default mongoose.model('PageView', PageViewSchema);
