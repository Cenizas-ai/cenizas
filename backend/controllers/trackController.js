import { asyncHandler } from '../utils/asyncHandler.js';
import Visitor from '../models/Visitor.js';
import PageView from '../models/PageView.js';
import { anonymiseIp, parseUA, str, validId } from '../services/visitors.js';

/**
 * In-memory presence map for "active users right now" (sessionId → last ping).
 * Fine for a single API instance; use Redis if the API is scaled horizontally.
 */
const presence = new Map();
const ACTIVE_MS = 2 * 60 * 1000;
export function activeNow() {
  const cutoff = Date.now() - ACTIVE_MS;
  const pages = {};
  let total = 0;
  for (const [id, p] of presence) {
    if (p.at < cutoff) { presence.delete(id); continue; }
    total += 1;
    pages[p.path] = (pages[p.path] || 0) + 1;
  }
  return { total, pages: Object.entries(pages).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 8) };
}

const cleanPath = (p) => (str(p, 300) || '/').split('?')[0];
const isAdminPath = (p) => p.startsWith('/admin');

/** POST /api/track/consent — the cookie banner choice. Only "all" creates a visitor record. */
export const consent = asyncHandler(async (req, res) => {
  const { consent: choice, visitorId: rawId, details = {} } = req.body || {};
  const visitorId = validId(rawId);
  if (choice !== 'all' || !visitorId) return res.json({ ok: true, stored: false });
  const ua = req.get('user-agent') || '';
  const { device, browser, os } = parseUA(ua);
  const utm = details.utm && typeof details.utm === 'object' ? { source: str(details.utm.source, 80), medium: str(details.utm.medium, 80), campaign: str(details.utm.campaign, 120) } : undefined;
  await Visitor.updateOne(
    { visitorId },
    {
      $set: { consent: 'all', consentAt: new Date(), lastSeen: new Date(), device, browser, os, userAgent: ua.slice(0, 300), ip: anonymiseIp(req.ip), screen: str(details.screen, 20), language: str(details.language, 20), timezone: str(details.timezone, 60) },
      $setOnInsert: { firstSeen: new Date(), referrer: str(details.referrer, 300), landingPage: cleanPath(details.landingPage), utm },
    },
    { upsert: true }
  );
  res.json({ ok: true, stored: true });
});

/** POST /api/track/view — one page view (anonymous unless the visitor accepted cookies). */
export const view = asyncHandler(async (req, res) => {
  const sessionId = validId(req.body?.sessionId);
  const visitorId = validId(req.body?.visitorId);
  const path = cleanPath(req.body?.path);
  if (!sessionId || isAdminPath(path)) return res.status(204).end();
  const { device, browser, os } = parseUA(req.get('user-agent'));
  presence.set(sessionId, { at: Date.now(), path });
  await PageView.create({ sessionId, visitorId: visitorId || undefined, path, title: str(req.body.title, 200), referrer: str(req.body.referrer, 300), device, browser, os });
  if (visitorId) {
    const v = await Visitor.findOne({ visitorId }).select('lastSeen');
    if (v) {
      const newSession = v.lastSeen < new Date(Date.now() - 30 * 60 * 1000);
      await Visitor.updateOne({ visitorId }, { $set: { lastSeen: new Date(), lastPage: path }, $inc: { pageViews: 1, sessions: newSession ? 1 : 0 } });
    }
  }
  res.status(204).end();
});

/** POST /api/track/ping — keeps a visitor "active" while the tab is open. */
export const ping = asyncHandler(async (req, res) => {
  const sessionId = validId(req.body?.sessionId);
  const path = cleanPath(req.body?.path);
  if (sessionId && !isAdminPath(path)) presence.set(sessionId, { at: Date.now(), path });
  if (req.body?.leave && sessionId) presence.delete(sessionId);
  res.status(204).end();
});
