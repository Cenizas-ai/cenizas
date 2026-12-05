import mongoose from 'mongoose';
import { Schema, opts } from './_shared.js';

/** Client organisations. Logos/descriptions should only be published after the client approves them. */
const ClientSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    logo: String,
    description: String,
    industry: String,
    websiteUrl: String,
    assetsApproved: { type: Boolean, default: false },
    published: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0 },
  },
  opts
);

export default mongoose.model('Client', ClientSchema);
