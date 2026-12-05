import mongoose from 'mongoose';
import { Schema, cmsFields, withSlug, opts } from './_shared.js';

const ServiceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    icon: { type: String, default: 'Code2' },
    tagline: String,
    shortDescription: { type: String, maxlength: 400 },
    introduction: String,
    offerings: [String],
    problemsSolved: [String],
    features: [String],
    benefits: [String],
    process: [{ title: String, description: String }],
    relatedCaseStudies: [{ type: Schema.Types.ObjectId, ref: 'CaseStudy' }],
    image: String,
    ...cmsFields,
  },
  opts
);
withSlug(ServiceSchema);
ServiceSchema.index({ title: 'text', shortDescription: 'text', offerings: 'text' });

export default mongoose.model('Service', ServiceSchema);
