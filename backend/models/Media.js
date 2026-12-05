import mongoose from 'mongoose';
import { Schema, opts } from './_shared.js';

const MediaSchema = new Schema(
  {
    url: { type: String, required: true },
    storageKey: { type: String, required: true },
    driver: { type: String, enum: ['local', 'cloudinary'], required: true },
    type: { type: String, enum: ['image', 'video', 'document'], required: true, index: true },
    originalName: String,
    mimeType: String,
    size: Number,
    width: Number,
    height: Number,
    alt: String,
    folder: { type: String, default: 'general', index: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
  },
  opts
);
MediaSchema.index({ originalName: 'text', alt: 'text' });

export default mongoose.model('Media', MediaSchema);
