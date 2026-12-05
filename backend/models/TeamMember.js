import mongoose from 'mongoose';
import { Schema, opts } from './_shared.js';

const TeamMemberSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    designation: { type: String, required: true, trim: true },
    domain: { type: String, trim: true, maxlength: 80, index: true }, // area of expertise, e.g. "AI & Machine Learning"
    skills: [{ type: String, trim: true, maxlength: 40 }],
    photo: String,
    bio: String,
    linkedinUrl: String,
    isFounder: { type: Boolean, default: false },
    leadershipMessage: String,
    published: { type: Boolean, default: false, index: true },
    demo: { type: Boolean, default: false }, // placeholder added by scripts/demoTeam.js
    order: { type: Number, default: 0 },
  },
  opts
);

export default mongoose.model('TeamMember', TeamMemberSchema);
