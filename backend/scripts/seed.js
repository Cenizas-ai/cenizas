/**
 * Seed approved content. Safe to re-run: records are matched by slug/title and only
 * created when missing (use --force to overwrite existing seeded records with the defaults).
 *   npm run seed            # create anything missing
 *   npm run seed -- --force # reset seeded records to defaults
 */
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import CompanyProfile from '../models/CompanyProfile.js';
import Service from '../models/Service.js';
import Product from '../models/Product.js';
import CaseStudy from '../models/CaseStudy.js';
import Client from '../models/Client.js';
import ZenKnowledge from '../models/ZenKnowledge.js';
import * as content from './content.js';
import { ensureAdmin } from './createAdmin.js';

const force = process.argv.includes('--force');

async function upsert(Model, key, docs, extra = {}) {
  let created = 0;
  let updated = 0;
  for (const data of docs) {
    // eslint-disable-next-line no-await-in-loop
    const existing = await Model.findOne({ [key]: data[key] });
    if (existing && !force) continue;
    if (existing) { existing.set({ ...extra, ...data }); await existing.save(); updated += 1; } // eslint-disable-line no-await-in-loop
    else { await Model.create({ ...extra, ...data }); created += 1; } // eslint-disable-line no-await-in-loop
  }
  console.log(`  ${Model.modelName.padEnd(14)} created ${created}, updated ${updated}`);
}

async function singleton(Model, data) {
  const existing = await Model.findOne();
  if (!existing) { await Model.create(data); console.log(`  ${Model.modelName.padEnd(14)} created`); return; }
  if (force) { existing.set(data); await existing.save(); console.log(`  ${Model.modelName.padEnd(14)} reset`); return; }
  console.log(`  ${Model.modelName.padEnd(14)} exists (kept)`);
}

async function run() {
  await connectDB();
  console.log(`[seed] ${force ? 'force mode' : 'create-missing mode'}`);
  await singleton(WebsiteSettings, content.settings);
  await singleton(CompanyProfile, content.profile);
  await upsert(Service, 'slug', content.services, { published: true });
  await upsert(Product, 'slug', content.products, { published: true });
  await upsert(CaseStudy, 'slug', content.caseStudies, { published: true });
  await upsert(Client, 'name', content.clients);
  await upsert(ZenKnowledge, 'title', content.knowledge, { published: true });

  // Link services to relevant case studies.
  const cs = Object.fromEntries((await CaseStudy.find().select('slug')).map((c) => [c.slug, c._id]));
  const links = {
    'custom-software-development': ['easy-edge', 'ezhil-global-healthcare'],
    'saas-product-development': ['rep-stack', 'ceniva-elai-kitchen'],
    'crm-erp-hrms': ['rep-stack', 'ezhil-global-healthcare'],
    'ai-automation': ['fenyr-healthcare'],
    'web-mobile-applications': ['rep-stack', 'ceniva-elai-kitchen'],
    'cloud-support': [],
  };
  for (const [slug, cases] of Object.entries(links)) {
    // eslint-disable-next-line no-await-in-loop
    const svc = await Service.findOne({ slug });
    if (svc && (force || !svc.relatedCaseStudies?.length)) {
      svc.relatedCaseStudies = cases.map((c) => cs[c]).filter(Boolean);
      await svc.save(); // eslint-disable-line no-await-in-loop
    }
  }

  await ensureAdmin();
  console.log('[seed] done');
}

run()
  .catch((e) => { console.error('[seed] failed:', e); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
