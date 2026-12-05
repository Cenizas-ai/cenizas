import mongoose from 'mongoose';
import { Schema, cmsFields, withSlug, opts } from './_shared.js';

export const INSIGHT_CATEGORIES = ['Artificial Intelligence', 'Software Development', 'Cloud Computing', 'Automation', 'Business Technology', 'SaaS Innovation'];

const InsightSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    excerpt: { type: String, maxlength: 400 },
    content: { type: String, default: '' }, // Markdown
    featuredImage: String,
    category: { type: String, enum: INSIGHT_CATEGORIES, required: true },
    tags: [String],
    // Author must be a real, consenting person (team member) or the company itself.
    author: { type: Schema.Types.ObjectId, ref: 'TeamMember' },
    authorName: { type: String, default: 'CENIZAS Team' },
    publishedAt: Date,
    readingMinutes: Number,
    demo: { type: Boolean, default: false }, // sample article added by scripts/demoInsights.js
    ...cmsFields,
  },
  opts
);
withSlug(InsightSchema);
InsightSchema.index({ title: 'text', excerpt: 'text', content: 'text' });
InsightSchema.pre('save', function pre() {
  if (this.isModified('content')) this.readingMinutes = Math.max(1, Math.round((this.content || '').split(/\s+/).length / 220));
  if (this.published && !this.publishedAt) this.publishedAt = new Date();
});

export default mongoose.model('Insight', InsightSchema);
