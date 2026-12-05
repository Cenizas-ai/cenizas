import mongoose from 'mongoose';
import { Schema, MediaRef, cmsFields, withSlug, opts } from './_shared.js';

export const CASE_CATEGORIES = ['SaaS Products', 'Healthcare', 'Fitness & Wellness', 'Food & Hospitality', 'Business Automation', 'Custom Software'];

const CaseStudySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    businessCategory: String,
    categories: [{ type: String, enum: CASE_CATEGORIES }],
    summary: { type: String, maxlength: 600 },
    description: String,
    capabilities: [String],
    // Only list technologies that have been verified with the delivery team.
    techStack: [String],
    coverImage: String,
    gallery: [MediaRef],
    websiteUrl: String,
    client: { type: Schema.Types.ObjectId, ref: 'Client' },
    product: { type: Schema.Types.ObjectId, ref: 'Product' },
    ...cmsFields,
  },
  opts
);
withSlug(CaseStudySchema, 'name');
CaseStudySchema.index({ name: 'text', title: 'text', summary: 'text' });

export default mongoose.model('CaseStudy', CaseStudySchema);
