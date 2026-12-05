import mongoose from 'mongoose';
import { Schema } from './_shared.js';

const StorySection = new Schema({ heading: String, body: String, image: String }, { _id: false });

/** Singleton document holding company-level copy. Fields left empty are hidden on the public site. */
const CompanyProfileSchema = new Schema(
  {
    legalName: { type: String, default: 'CENIZAS AI Technology Pvt. Ltd.' },
    brandName: { type: String, default: 'CENIZAS' },
    tagline: String,
    shortDescription: String,
    story: String,
    storyVerified: { type: Boolean, default: false },
    mission: String,
    vision: String,
    coreValues: [{ title: String, description: String }],
    whyChooseUs: [{ title: String, description: String }],
    founderMessage: String,
    brandStory: {
      intro: String,
      sections: [StorySection],
      sourceUrl: String,
      published: { type: Boolean, default: false },
    },
    cultureText: String,
    whyWorkWithUs: [{ title: String, description: String }],
    applicationProcess: [{ title: String, description: String }],
  },
  { timestamps: true }
);

export default mongoose.model('CompanyProfile', CompanyProfileSchema);
