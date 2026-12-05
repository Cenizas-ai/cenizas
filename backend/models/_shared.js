import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

export const { Schema } = mongoose;

/** A media reference: URL + metadata (binaries live in storage, never in MongoDB). */
export const MediaRef = new Schema(
  { url: { type: String, trim: true }, alt: { type: String, trim: true, maxlength: 200 }, type: { type: String, enum: ['image', 'video'], default: 'image' } },
  { _id: false }
);

export const Seo = new Schema(
  { title: { type: String, maxlength: 120 }, description: { type: String, maxlength: 300 }, image: String },
  { _id: false }
);

/** Common CMS fields: publish flag, ordering, featured. */
export const cmsFields = {
  published: { type: Boolean, default: false, index: true },
  featured: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
  seo: { type: Seo, default: () => ({}) },
};

/** Auto-generate a unique slug from `from` field when missing. */
export function withSlug(schema, from = 'title') {
  schema.add({ slug: { type: String, unique: true, index: true, trim: true, lowercase: true } });
  schema.pre("validate", async function slugHook() {
    if (!this.slug && this[from]) this.slug = slugify(this[from]);
    else if (this.slug) this.slug = slugify(this.slug);
    if (!this.slug) return;
    const Model = this.constructor;
    let candidate = this.slug;
    let i = 1;
    // eslint-disable-next-line no-await-in-loop
    while (await Model.exists({ slug: candidate, _id: { $ne: this._id } })) candidate = `${this.slug}-${++i}`;
    this.slug = candidate;
  });
}

export const opts = { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } };
