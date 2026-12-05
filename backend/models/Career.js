import mongoose from 'mongoose';
import { Schema, withSlug, opts } from './_shared.js';

const CareerSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    department: { type: String, required: true },
    employmentType: { type: String, enum: ['Full-time', 'Part-time', 'Contract', 'Internship'], default: 'Full-time' },
    location: { type: String, required: true },
    experience: String,
    description: String,
    responsibilities: [String],
    skills: [String],
    deadline: Date,
    published: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0 },
  },
  opts
);
withSlug(CareerSchema);
CareerSchema.virtual('isOpen').get(function isOpen() {
  return this.published && (!this.deadline || this.deadline >= new Date(new Date().toDateString()));
});

export default mongoose.model('Career', CareerSchema);
