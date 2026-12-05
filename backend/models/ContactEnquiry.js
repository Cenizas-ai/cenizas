import mongoose from 'mongoose';
import { Schema, opts } from './_shared.js';

const ContactEnquirySchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: String,
    company: String,
    service: String,
    budget: String,
    message: { type: String, required: true },
    source: { type: String, enum: ['contact', 'product-demo', 'service-quote', 'support', 'zen'], default: 'contact', index: true },
    product: String,
    status: { type: String, enum: ['new', 'in-progress', 'responded', 'closed', 'spam'], default: 'new', index: true },
    notes: String,
  },
  opts
);
ContactEnquirySchema.index({ createdAt: -1 });

export default mongoose.model('ContactEnquiry', ContactEnquirySchema);
