import mongoose from 'mongoose';
import { Schema, opts } from './_shared.js';

/** Approved facts Zen is allowed to use. Only `published` entries are ever sent to the model. */
const ZenKnowledgeSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    category: { type: String, default: 'General' },
    question: String,
    content: { type: String, required: true, maxlength: 6000 },
    keywords: [String],
    priority: { type: Number, default: 0 },
    published: { type: Boolean, default: true, index: true },
  },
  { ...opts, collection: 'zenknowledgebase' }
);
ZenKnowledgeSchema.index({ title: 'text', question: 'text', content: 'text', keywords: 'text' }, { weights: { title: 5, keywords: 6, question: 4, content: 1 } });

export default mongoose.model('ZenKnowledge', ZenKnowledgeSchema);
