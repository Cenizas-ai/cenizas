import mongoose from 'mongoose';
import { Schema, opts } from './_shared.js';

export const GALLERY_CATEGORIES = ['Company Events', 'Team', 'Office Activities', 'Workshops', 'Product Demonstrations', 'Behind the Scenes'];

const GalleryItemSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    caption: { type: String, maxlength: 400 },
    url: { type: String, required: true },
    thumbnail: String,
    type: { type: String, enum: ['image', 'video'], default: 'image' },
    width: Number,
    height: Number,
    category: { type: String, enum: GALLERY_CATEGORIES, required: true },
    event: { type: Schema.Types.ObjectId, ref: 'Event' },
    published: { type: Boolean, default: true, index: true },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    demo: { type: Boolean, default: false }, // sample item added by scripts/demoEvents.js
  },
  opts
);

export default mongoose.model('GalleryItem', GalleryItemSchema);
