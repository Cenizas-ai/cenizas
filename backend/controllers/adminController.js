import ContactEnquiry from '../models/ContactEnquiry.js';
import Appointment from '../models/Appointment.js';
import JobApplication from '../models/JobApplication.js';
import CaseStudy from '../models/CaseStudy.js';
import Product from '../models/Product.js';
import Career from '../models/Career.js';
import Media from '../models/Media.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import CompanyProfile from '../models/CompanyProfile.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { getSettings, getProfile } from '../services/settings.js';
import { assertSlotAvailable } from '../services/booking.js';
import { storePublic, removeStored, kindOf, privateFile } from '../services/storage.js';
import { sendMail, layout } from '../services/email.js';
import { emailError, phoneError } from '../utils/contact.js';

// ---------------- Dashboard ----------------
export const dashboard = asyncHandler(async (_req, res) => {
  const since = new Date();
  since.setMonth(since.getMonth() - 11, 1);
  since.setHours(0, 0, 0, 0);
  const monthly = (Model) => Model.aggregate([
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const [
    totalEnquiries, newEnquiries, totalAppointments, pendingAppointments, totalProjects, totalProducts, careers, totalApplications,
    enqMonthly, apptMonthly, appMonthly, sources, services, apptStatus, recentEnquiries, upcoming,
  ] = await Promise.all([
    ContactEnquiry.countDocuments({ status: { $ne: 'spam' } }),
    ContactEnquiry.countDocuments({ status: 'new' }),
    Appointment.countDocuments(),
    Appointment.countDocuments({ status: 'requested' }),
    CaseStudy.countDocuments(),
    Product.countDocuments(),
    Career.find({ published: true }).select('deadline published'),
    JobApplication.countDocuments(),
    monthly(ContactEnquiry), monthly(Appointment), monthly(JobApplication),
    ContactEnquiry.aggregate([{ $group: { _id: '$source', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    ContactEnquiry.aggregate([{ $match: { service: { $nin: [null, ''] } } }, { $group: { _id: '$service', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 8 }]),
    Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ContactEnquiry.find().sort('-createdAt').limit(5).select('fullName email service status createdAt source'),
    Appointment.find({ date: { $gte: today }, status: { $in: ['requested', 'confirmed', 'rescheduled'] } }).sort('date time').limit(5).select('reference fullName date time status purpose'),
  ]);

  const months = [];
  for (let i = 0; i < 12; i += 1) {
    const d = new Date(since); d.setMonth(since.getMonth() + i);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  const series = (rows) => { const m = Object.fromEntries(rows.map((r) => [r._id, r.count])); return months.map((k) => m[k] || 0); };

  res.json({
    cards: {
      totalEnquiries, newEnquiries, totalAppointments, pendingAppointments, totalProjects, totalProducts,
      activeJobs: careers.filter((c) => c.isOpen).length,
      totalApplications,
    },
    charts: {
      months,
      enquiries: series(enqMonthly),
      appointments: series(apptMonthly),
      applications: series(appMonthly),
      sources: sources.map((s) => ({ label: s._id || 'contact', value: s.count })),
      services: services.map((s) => ({ label: s._id, value: s.count })),
      appointmentStatus: apptStatus.map((s) => ({ label: s._id, value: s.count })),
    },
    recentEnquiries,
    upcoming,
  });
});

// ---------------- Enquiries ----------------
export const updateEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await ContactEnquiry.findById(req.params.id);
  if (!enquiry) throw ApiError.notFound();
  if (req.body.status) enquiry.status = req.body.status;
  if (req.body.notes !== undefined) enquiry.notes = String(req.body.notes).slice(0, 4000);
  await enquiry.save();
  res.json(enquiry);
});

// ---------------- Appointments ----------------
const statusCopy = {
  confirmed: (a) => `Your meeting on <b>${a.date} at ${a.time} (IST)</b> is confirmed.${a.meetingLink ? ` Join link: <a style="color:#FF6A00" href="${a.meetingLink}">${a.meetingLink}</a>` : ' We will share the meeting details shortly.'}`,
  rescheduled: (a) => `Your meeting has been rescheduled to <b>${a.date} at ${a.time} (IST)</b>.${a.meetingLink ? ` Join link: <a style="color:#FF6A00" href="${a.meetingLink}">${a.meetingLink}</a>` : ''}`,
  cancelled: () => 'Your meeting request has been cancelled. If this is unexpected, simply reply to this email or book a new time on our website.',
};

export const updateAppointment = asyncHandler(async (req, res) => {
  const appt = await Appointment.findById(req.params.id);
  if (!appt) throw ApiError.notFound();
  const { status, date, time, meetingLink, adminNotes, notifyVisitor = true } = req.body || {};
  const before = `${appt.date} ${appt.time} [${appt.status}]`;

  if ((date && date !== appt.date) || (time && time !== appt.time)) {
    const problem = await assertSlotAvailable(date || appt.date, time || appt.time, appt._id);
    if (problem && !req.body.force) throw ApiError.conflict(`${problem} (send force=true to override availability rules)`);
    appt.date = date || appt.date;
    appt.time = time || appt.time;
    appt.status = 'rescheduled';
  }
  if (status) appt.status = status;
  if (meetingLink !== undefined) appt.meetingLink = meetingLink;
  if (adminNotes !== undefined) appt.adminNotes = adminNotes;
  appt.history.push({ action: 'updated', by: req.admin.email, note: `${before} → ${appt.date} ${appt.time} [${appt.status}]` });
  try {
    await appt.save();
  } catch (err) {
    if (err?.code === 11000) throw ApiError.conflict('Another active booking already uses that slot');
    throw err;
  }
  if (notifyVisitor && statusCopy[appt.status]) {
    sendMail({ to: appt.email, subject: `Your CENIZAS meeting ${appt.reference} — ${appt.status}`, html: layout({ heading: `Meeting ${appt.status}`, intro: statusCopy[appt.status](appt) }) });
  }
  res.json(appt);
});

// ---------------- Applications ----------------
export const updateApplication = asyncHandler(async (req, res) => {
  const app = await JobApplication.findById(req.params.id);
  if (!app) throw ApiError.notFound();
  if (req.body.status) app.status = req.body.status;
  if (req.body.notes !== undefined) app.notes = String(req.body.notes).slice(0, 4000);
  await app.save();
  res.json(app);
});

// Sends the resume with its original file name and type. ?inline=1 lets the dashboard preview PDFs.
export const downloadResume = asyncHandler(async (req, res) => {
  const app = await JobApplication.findById(req.params.id);
  if (!app?.resume?.storageKey) throw ApiError.notFound('Resume not found');
  const file = await privateFile(app.resume).catch((err) => { console.warn('[resume]', err.message); return null; });
  if (!file) throw ApiError.notFound('Resume not found');
  const name = app.resume.originalName || 'resume';
  res.type(app.resume.mimeType || file.grid?.contentType || 'application/octet-stream');
  res.attachment(name);
  if (req.query.inline) res.setHeader('Content-Disposition', res.getHeader('Content-Disposition').replace(/^attachment/, 'inline'));
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (file.buffer) return res.send(file.buffer);
  if (file.grid) return file.grid.stream().on('error', () => res.destroy()).pipe(res);
  res.sendFile(file.path);
});

// ---------------- Media library ----------------
export const uploadMedia = asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (!files.length) throw ApiError.badRequest('No files uploaded');
  const folder = String(req.body.folder || 'general');
  const created = [];
  for (const file of files) {
    // eslint-disable-next-line no-await-in-loop
    const stored = await storePublic(file, folder);
    // eslint-disable-next-line no-await-in-loop
    created.push(await Media.create({
      ...stored, type: kindOf(file.mimetype), originalName: file.originalname.slice(0, 200), mimeType: file.mimetype,
      size: file.size, alt: req.body.alt || '', folder, uploadedBy: req.admin._id,
    }));
  }
  res.status(201).json({ items: created });
});

export const updateMedia = asyncHandler(async (req, res) => {
  const media = await Media.findByIdAndUpdate(req.params.id, { alt: req.body.alt, folder: req.body.folder }, { new: true, runValidators: true });
  if (!media) throw ApiError.notFound();
  res.json(media);
});

export const deleteMedia = asyncHandler(async (req, res) => {
  const media = await Media.findById(req.params.id);
  if (!media) throw ApiError.notFound();
  await removeStored(media);
  await media.deleteOne();
  res.json({ ok: true });
});

// ---------------- Singletons ----------------
const strip = (body) => { const b = { ...body }; delete b._id; delete b.createdAt; delete b.updatedAt; delete b.__v; return b; };

export const getSettingsAdmin = asyncHandler(async (_req, res) => res.json(await getSettings()));
export const updateSettings = asyncHandler(async (req, res) => {
  const c = req.body?.contact || {};
  for (const [key, label, check] of [['phone', 'Phone', phoneError], ['generalEmail', 'General email', emailError], ['contactEmail', 'Contact email', emailError], ['supportEmail', 'Support email', emailError]]) {
    const problem = String(c[key] ?? '').trim() && check(c[key]);
    if (problem) throw ApiError.badRequest(`${label}: ${problem}`);
  }
  await getSettings();
  const doc = await WebsiteSettings.findOneAndUpdate({}, strip(req.body), { new: true, runValidators: true });
  res.json(doc);
});
export const getProfileAdmin = asyncHandler(async (_req, res) => res.json(await getProfile()));
export const updateProfile = asyncHandler(async (req, res) => {
  await getProfile();
  const doc = await CompanyProfile.findOneAndUpdate({}, strip(req.body), { new: true, runValidators: true });
  res.json(doc);
});
