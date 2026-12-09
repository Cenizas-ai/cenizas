import { asyncHandler } from '../utils/asyncHandler.js';
import { getSettings, getProfile } from '../services/settings.js';
import TeamMember from '../models/TeamMember.js';
import Product from '../models/Product.js';
import Service from '../models/Service.js';
import CaseStudy from '../models/CaseStudy.js';
import Insight from '../models/Insight.js';
import Event from '../models/Event.js';
import Career from '../models/Career.js';
import { env } from '../config/env.js';

// Browsers keep public content for 1 min; Vercel's CDN serves it instantly and refreshes it in the background,
// so visitors never wait for a cold server. Admin edits show up within about a minute.
export const PUBLIC_CACHE = 'public, max-age=60, s-maxage=60, stale-while-revalidate=86400';

/** Public site configuration (never includes private/admin-only data). */
export const siteConfig = asyncHandler(async (_req, res) => {
  const s = await getSettings();
  const o = s.toObject();
  delete o.maintenanceMode;
  res.set('Cache-Control', PUBLIC_CACHE);
  res.json(o);
});

export const companyProfile = asyncHandler(async (_req, res) => {
  const [p, founders] = await Promise.all([
    getProfile(),
    TeamMember.find({ published: true, isFounder: true }).sort('order').lean(),
  ]);
  const o = p.toObject();
  if (!o.brandStory?.published) o.brandStory = { published: false };
  res.set('Cache-Control', PUBLIC_CACHE);
  res.json({ ...o, founders });
});

export const sitemap = asyncHandler(async (_req, res) => {
  const settings = await getSettings();
  const base = (settings.seo?.siteUrl || env.clientUrl).replace(/\/$/, '');
  const statics = ['', '/about', '/meet-zen', '/brand-story', '/services', '/products', '/case-studies', '/insights', '/events', '/gallery', '/careers', '/contact', '/book-a-demo', '/support', '/privacy-policy', '/terms'];
  const [products, cases, insights, events, careers, services] = await Promise.all([
    Product.find({ published: true }).select('slug updatedAt').lean(),
    CaseStudy.find({ published: true }).select('slug updatedAt').lean(),
    Insight.find({ published: true }).select('slug updatedAt').lean(),
    Event.find({ published: true }).select('slug updatedAt').lean(),
    Career.find({ published: true }).select('slug updatedAt').lean(),
    Service.find({ published: true }).select('slug updatedAt').lean(),
  ]);
  const url = (loc, lastmod, priority = '0.7') => `<url><loc>${base}${loc}</loc>${lastmod ? `<lastmod>${new Date(lastmod).toISOString().slice(0, 10)}</lastmod>` : ''}<priority>${priority}</priority></url>`;
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...statics.map((p) => url(p || '/', null, p === '' ? '1.0' : '0.8')),
    ...services.map((d) => url(`/services/${d.slug}`, d.updatedAt)),
    ...products.map((d) => url(`/products/${d.slug}`, d.updatedAt, '0.9')),
    ...cases.map((d) => url(`/case-studies/${d.slug}`, d.updatedAt)),
    ...insights.map((d) => url(`/insights/${d.slug}`, d.updatedAt, '0.6')),
    ...events.map((d) => url(`/events/${d.slug}`, d.updatedAt, '0.5')),
    ...careers.map((d) => url(`/careers/${d.slug}`, d.updatedAt, '0.5')),
    '</urlset>',
  ].join('\n');
  res.type('application/xml').send(xml);
});
