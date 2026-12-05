import mongoose from 'mongoose';
import { Schema, MediaRef, cmsFields, withSlug, opts } from './_shared.js';

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: String,
    tagline: String,
    headline: String,
    description: String,
    problemStatement: String,
    solutionOverview: String,
    features: [String],
    additionalCapabilities: [String],
    benefits: [String],
    workflow: [{ title: String, description: String }],
    targetAudience: [String],
    logo: String,
    heroImage: String,
    screenshots: [MediaRef],
    accentColor: { type: String, default: '#FF6A00' },
    websiteUrl: String,
    ctaLabel: String,
    ...cmsFields,
  },
  opts
);
withSlug(ProductSchema, 'name');
ProductSchema.index({ name: 'text', description: 'text', category: 'text' });

export default mongoose.model('Product', ProductSchema);
