import mongoose from 'mongoose';
import { Schema } from './_shared.js';

/** Singleton: global site settings editable from the admin dashboard. */
const WebsiteSettingsSchema = new Schema(
  {
    siteName: { type: String, default: 'CENIZAS' },
    legalName: { type: String, default: 'CENIZAS AI Technology Pvt. Ltd.' },
    logoUrl: String, // official logo supplied by the client
    logoLightUrl: String,
    faviconUrl: String,
    zenImageUrl: String, // approved Zen character artwork (falls back to built-in illustration)
    contact: {
      phone: String,
      generalEmail: String,
      contactEmail: String,
      supportEmail: String,
      address: String, // populate only after verification
      mapEmbedUrl: String,
      businessHours: String,
    },
    social: { linkedin: String, instagram: String, facebook: String, x: String, youtube: String, github: String },
    hero: { videoUrl: String, posterUrl: String },
    aboutHero: { videoUrl: String, posterUrl: String },
    brandBannerUrl: String,
    seo: { defaultTitle: String, defaultDescription: String, ogImage: String, siteUrl: String, twitterHandle: String },
    booking: {
      enabled: { type: Boolean, default: true },
      timezone: { type: String, default: 'Asia/Kolkata' },
      workingDays: { type: [Number], default: [1, 2, 3, 4, 5] }, // 0 = Sunday
      slots: { type: [String], default: ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'] },
      slotMinutes: { type: Number, default: 45 },
      minNoticeHours: { type: Number, default: 24 },
      maxDaysAhead: { type: Number, default: 45 },
      blockedDates: [String],
    },
    zen: {
      enabled: { type: Boolean, default: true },
      welcomeMessage: { type: String, default: "Hi, I'm Zen — CENIZAS's digital assistant. Ask me about our services, products, projects or how to reach our team." },
      suggestedQuestions: [String],
      fallbackMessage: String,
    },
    announcement: { enabled: { type: Boolean, default: false }, text: String, link: String },
    maintenanceMode: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('WebsiteSettings', WebsiteSettingsSchema);
