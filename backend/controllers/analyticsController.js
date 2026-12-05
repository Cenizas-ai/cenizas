import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import PageView from '../models/PageView.js';
import Visitor from '../models/Visitor.js';
import ZenConversation from '../models/ZenConversation.js';
import Appointment from '../models/Appointment.js';
import ContactEnquiry from '../models/ContactEnquiry.js';
import { activeNow } from './trackController.js';

const TZ = 'Asia/Kolkata';
const dayKey = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const breakdown = (field, match, limit = 6) => PageView.aggregate([
  { $match: { ...match, [field]: { $nin: [null, ''] } } },
  { $group: { _id: `$${field}`, count: { $sum: 1 } } },
  { $sort: { count: -1 } },
  { $limit: limit },
]).then((rows) => rows.map((r) => ({ label: r._id, value: r.count })));

/** GET /api/admin/analytics?days=30 */
export const analytics = asyncHandler(async (req, res) => {
  const days = [7, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
  const since = new Date(Date.now() - (days - 1) * 86400000);
  since.setHours(0, 0, 0, 0);
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  const range = { createdAt: { $gte: since } };

  const [
    views, sessions, viewsToday, sessionsToday, visitorsActive, visitorsNew, visitorsTotal, conversations, chatMessages, bookings,
    daily, topPages, devices, browsers, os, referrers, recentVisitors, recentConversations, recentBookings, newEnquiries,
  ] = await Promise.all([
    PageView.countDocuments(range),
    PageView.distinct('sessionId', range).then((r) => r.length),
    PageView.countDocuments({ createdAt: { $gte: todayStart } }),
    PageView.distinct('sessionId', { createdAt: { $gte: todayStart } }).then((r) => r.length),
    Visitor.countDocuments({ lastSeen: { $gte: since } }),
    Visitor.countDocuments({ firstSeen: { $gte: since } }),
    Visitor.countDocuments(),
    ZenConversation.countDocuments({ createdAt: { $gte: since } }),
    ZenConversation.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: null, n: { $sum: '$messageCount' } } }]).then((r) => r[0]?.n || 0),
    Appointment.countDocuments(range),
    PageView.aggregate([
      { $match: range },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: TZ } }, views: { $sum: 1 }, sessions: { $addToSet: '$sessionId' } } },
      { $project: { views: 1, sessions: { $size: '$sessions' } } },
    ]),
    breakdown('path', range, 8),
    breakdown('device', range),
    breakdown('browser', range),
    breakdown('os', range),
    breakdown('referrer', range, 30),
    Visitor.find().sort('-lastSeen').limit(6).select('visitorId name email device browser os lastSeen pageViews lastPage chats'),
    ZenConversation.find().sort('-lastMessageAt').limit(6).select('name email visitorId messageCount lastMessageAt status messages'),
    Appointment.find().sort('-createdAt').limit(6).select('reference fullName email company date time status purpose createdAt'),
    ContactEnquiry.countDocuments({ status: 'new' }),
  ]);

  const byDay = Object.fromEntries(daily.map((d) => [d._id, d]));
  const labels = [];
  for (let i = 0; i < days; i += 1) labels.push(dayKey(new Date(since.getTime() + i * 86400000 + 12 * 3600000)));

  res.json({
    days,
    live: activeNow(),
    cards: {
      views, sessions, viewsToday, sessionsToday, visitorsActive, visitorsNew, visitorsTotal, conversations, chatMessages, bookings, newEnquiries,
      pagesPerSession: sessions ? +(views / sessions).toFixed(1) : 0,
    },
    series: { labels, views: labels.map((k) => byDay[k]?.views || 0), sessions: labels.map((k) => byDay[k]?.sessions || 0) },
    topPages, devices, browsers, os,
    referrers: Object.entries(referrers.reduce((acc, r) => {
      let host = r.label;
      try { host = new URL(r.label).hostname.replace(/^www\./, ''); } catch { /* keep raw */ }
      acc[host] = (acc[host] || 0) + r.value;
      return acc;
    }, {})).map(([label, value]) => ({ label, value })).sort((x, y) => y.value - x.value),
    recentVisitors,
    recentConversations: recentConversations.map((c) => {
      const { messages, ...rest } = c.toJSON();
      return { ...rest, preview: messages.find((m) => m.role === 'user')?.content?.slice(0, 120) };
    }),
    recentBookings,
  });
});

/** GET /api/admin/live: lightweight poll for the "active now" widget. */
export const live = (_req, res) => res.json(activeNow());

/** GET /api/admin/visitors/:id: a visitor with their page views, Zen conversations, bookings and enquiries. */
export const visitorDetail = asyncHandler(async (req, res) => {
  const or = [{ visitorId: req.params.id }];
  if (/^[a-f0-9]{24}$/.test(req.params.id)) or.push({ _id: req.params.id });
  const visitor = await Visitor.findOne({ $or: or });
  if (!visitor) throw ApiError.notFound('Visitor not found');
  const [views, conversations, bookings, enquiries] = await Promise.all([
    PageView.find({ visitorId: visitor.visitorId }).sort('-createdAt').limit(100).select('path title createdAt referrer'),
    ZenConversation.find({ visitorId: visitor.visitorId }).sort('-lastMessageAt').select('messageCount lastMessageAt status messages name email'),
    visitor.email ? Appointment.find({ email: visitor.email }).sort('-createdAt').limit(10).select('reference date time status purpose') : [],
    visitor.email ? ContactEnquiry.find({ email: visitor.email }).sort('-createdAt').limit(10).select('source service status createdAt') : [],
  ]);
  res.json({ visitor, views, conversations, bookings, enquiries });
});

/** DELETE /api/admin/visitors/:id: erase a visitor and their chats (privacy requests). Page views stay as anonymous counts. */
export const deleteVisitor = asyncHandler(async (req, res) => {
  const visitor = await Visitor.findById(req.params.id);
  if (!visitor) throw ApiError.notFound();
  await Promise.all([
    PageView.updateMany({ visitorId: visitor.visitorId }, { $set: { visitorId: null } }),
    ZenConversation.deleteMany({ visitorId: visitor.visitorId }),
    visitor.deleteOne(),
  ]);
  res.json({ ok: true });
});

/** PATCH /api/admin/conversations/:id: status / notes. */
export const updateConversation = asyncHandler(async (req, res) => {
  const c = await ZenConversation.findById(req.params.id);
  if (!c) throw ApiError.notFound();
  if (req.body.status) c.status = req.body.status;
  if (req.body.notes !== undefined) c.notes = String(req.body.notes).slice(0, 4000);
  await c.save();
  res.json(c);
});
