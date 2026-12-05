import mongoose from 'mongoose';
import { Schema, opts } from './_shared.js';

/**
 * A Zen chat transcript. Stored when the visitor accepted cookies or shared their details in the chat
 * (and ZEN_STORE_CONVERSATIONS is not "false"). Auto-expires after ZEN_RETENTION_DAYS (default 180).
 */
const ZenConversationSchema = new Schema(
  {
    sessionId: { type: String, required: true, index: true },
    visitorId: { type: String, index: true },
    name: { type: String, trim: true, maxlength: 100 },
    email: { type: String, trim: true, lowercase: true, maxlength: 200 },
    phone: { type: String, trim: true, maxlength: 40 },
    messages: [{ role: { type: String, enum: ['user', 'assistant'] }, content: String, at: { type: Date, default: Date.now } }],
    messageCount: { type: Number, default: 0 },
    mode: String,
    page: String,
    device: String,
    browser: String,
    status: { type: String, enum: ['new', 'reviewed', 'follow-up', 'closed'], default: 'new', index: true },
    notes: String,
    lastMessageAt: { type: Date, default: Date.now, index: true },
    expiresAt: Date,
  },
  opts
);
ZenConversationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('ZenConversation', ZenConversationSchema);
