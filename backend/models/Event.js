import mongoose from 'mongoose';
import { Schema, MediaRef, cmsFields, withSlug, opts } from './_shared.js';

export const EVENT_CATEGORIES = ['Company Event', 'Workshop', 'Technical Session', 'Team Activity', 'Product Launch', 'Conference', 'Celebration'];

const EventSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    date: { type: Date, required: true, index: true },
    endDate: Date,
    location: String,
    category: { type: String, enum: EVENT_CATEGORIES, required: true },
    summary: { type: String, maxlength: 400 },
    description: String,
    coverImage: String,
    images: [MediaRef],
    videos: [MediaRef],
    demo: { type: Boolean, default: false }, // sample event added by scripts/demoEvents.js
    ...cmsFields,
  },
  opts
);
withSlug(EventSchema);
EventSchema.index({ title: 'text', summary: 'text', location: 'text' });

export default mongoose.model('Event', EventSchema);
