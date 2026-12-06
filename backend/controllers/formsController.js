import crypto from 'crypto';
import ContactEnquiry from '../models/ContactEnquiry.js';
import Appointment from '../models/Appointment.js';
import JobApplication from '../models/JobApplication.js';
import Career from '../models/Career.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { validate } from '../utils/validators.js';
import { notifyTeam, sendMail, layout } from '../services/email.js';
import { availabilityFor, assertSlotAvailable } from '../services/booking.js';
import { storePrivate } from '../services/storage.js';
import { env } from '../config/env.js';
import { attachContact, validId } from '../services/visitors.js';

/** Honeypot: bots fill the hidden "website" field. Pretend success, store nothing. */
const isBot = (body) => body && typeof body.website === 'string' && body.website.trim() !== '';

const ENQUIRY_SCHEMA = {
  fullName: { required: true, max: 100, label: 'Full name', min: 2 },
  email: { required: true, type: 'email', max: 160 },
  phone: { type: 'phone', max: 20 },
  company: { max: 120 },
  service: { max: 120 },
  budget: { max: 60 },
  message: { required: true, max: 4000, min: 10, label: 'Message' },
  source: { type: 'enum', values: ['contact', 'product-demo', 'service-quote', 'support'] },
  product: { max: 80 },
};

export const createEnquiry = asyncHandler(async (req, res) => {
  if (isBot(req.body)) return res.status(201).json({ ok: true });
  const data = validate(req.body, ENQUIRY_SCHEMA);
  const enquiry = await ContactEnquiry.create(data);
  attachContact(validId(req.get('x-visitor-id')), { name: data.fullName, email: data.email, phone: data.phone }).catch(() => {});
  notifyTeam(
    `New ${data.source === 'product-demo' ? 'demo request' : 'enquiry'} from ${data.fullName}`,
    layout({
      heading: 'New website enquiry',
      rows: [['Name', data.fullName], ['Email', data.email], ['Phone', data.phone], ['Company', data.company], ['Service', data.service], ['Product', data.product], ['Budget', data.budget], ['Source', data.source || 'contact'], ['Message', data.message]],
      footer: `View in the admin dashboard: ${env.clientUrl}/admin/enquiries`,
    }),
    data.email
  );
  res.status(201).json({ ok: true, id: enquiry._id });
});

export const availability = asyncHandler(async (req, res) => {
  res.json(await availabilityFor(String(req.query.date || '')));
});

const BOOKING_SCHEMA = {
  fullName: { required: true, max: 100, min: 2, label: 'Full name' },
  email: { required: true, type: 'email', max: 160, label: 'Business email' },
  phone: { required: true, type: 'phone', label: 'Phone number' },
  company: { max: 120 },
  purpose: { required: true, max: 120, label: 'Meeting purpose' },
  interest: { max: 120 },
  date: { required: true, max: 10, label: 'Preferred date' },
  time: { required: true, max: 5, label: 'Preferred time' },
  notes: { max: 2000 },
};

const bookingRows = (a) => [['Reference', a.reference], ['Name', a.fullName], ['Email', a.email], ['Phone', a.phone], ['Company', a.company], ['Purpose', a.purpose], ['Interested in', a.interest], ['Requested slot', `${a.date} at ${a.time} (IST)`], ['Status', a.status], ['Notes', a.notes]];

export const createAppointment = asyncHandler(async (req, res) => {
  if (isBot(req.body)) return res.status(201).json({ ok: true });
  const data = validate(req.body, BOOKING_SCHEMA);
  const problem = await assertSlotAvailable(data.date, data.time);
  if (problem) throw ApiError.conflict(problem);
  const manageToken = crypto.randomBytes(24).toString('hex');
  let appt;
  try {
    appt = await Appointment.create({ ...data, manageToken, history: [{ action: 'requested', by: 'visitor' }] });
    attachContact(validId(req.get('x-visitor-id')), { name: data.fullName, email: data.email, phone: data.phone }).catch(() => {});
  } catch (err) {
    if (err?.code === 11000) throw ApiError.conflict('That slot was just taken. Please choose another time.');
    throw err;
  }
  const manageLink = `${env.clientUrl}/book-a-demo/manage?ref=${appt.reference}&token=${manageToken}`;
  sendMail({
    to: appt.email,
    subject: `We received your meeting request (${appt.reference})`,
    html: layout({
      heading: 'Meeting request received',
      intro: `Thank you, ${appt.fullName.split(' ')[0]}. Your requested slot is held while our team reviews it — we'll email you to confirm. You can view or cancel your request here: <a style="color:#FF6A00" href="${manageLink}">Manage booking</a>.`,
      rows: bookingRows(appt),
    }),
  });
  notifyTeam(`Meeting request ${appt.reference} — ${appt.fullName}`, layout({ heading: 'New meeting request', rows: bookingRows(appt), footer: `Review: ${env.clientUrl}/admin/appointments` }), appt.email);
  res.status(201).json({ ok: true, reference: appt.reference, status: appt.status, date: appt.date, time: appt.time, manageToken });
});

async function findManaged(ref, token) {
  if (!ref || !token) throw ApiError.badRequest('Missing booking reference');
  const appt = await Appointment.findOne({ reference: String(ref) }).select('+manageToken');
  const ok = appt?.manageToken && crypto.timingSafeEqual(Buffer.from(appt.manageToken), Buffer.from(String(token).padEnd(appt.manageToken.length).slice(0, appt.manageToken.length)));
  if (!ok) throw ApiError.notFound('Booking not found');
  return appt;
}
const publicAppt = (a) => ({ reference: a.reference, fullName: a.fullName, date: a.date, time: a.time, status: a.status, purpose: a.purpose, interest: a.interest, meetingLink: a.status === 'confirmed' || a.status === 'rescheduled' ? a.meetingLink : undefined });

export const getManagedAppointment = asyncHandler(async (req, res) => {
  res.json(publicAppt(await findManaged(req.query.ref, req.query.token)));
});

export const cancelManagedAppointment = asyncHandler(async (req, res) => {
  const appt = await findManaged(req.body.ref, req.body.token);
  if (['cancelled', 'completed'].includes(appt.status)) throw ApiError.badRequest(`This booking is already ${appt.status}`);
  appt.status = 'cancelled';
  appt.history.push({ action: 'cancelled', by: 'visitor', note: String(req.body.reason || '').slice(0, 300) });
  await appt.save();
  notifyTeam(`Booking ${appt.reference} cancelled by visitor`, layout({ heading: 'Booking cancelled by visitor', rows: bookingRows(appt) }));
  res.json(publicAppt(appt));
});

export const rescheduleManagedAppointment = asyncHandler(async (req, res) => {
  const appt = await findManaged(req.body.ref, req.body.token);
  if (['cancelled', 'completed', 'no-show'].includes(appt.status)) throw ApiError.badRequest(`This booking is ${appt.status} and cannot be changed`);
  const { date, time } = validate(req.body, { date: { required: true, max: 10 }, time: { required: true, max: 5 } });
  const problem = await assertSlotAvailable(date, time, appt._id);
  if (problem) throw ApiError.conflict(problem);
  appt.history.push({ action: 'reschedule-requested', by: 'visitor', note: `${appt.date} ${appt.time} → ${date} ${time}` });
  appt.date = date; appt.time = time; appt.status = 'requested';
  await appt.save();
  notifyTeam(`Booking ${appt.reference} reschedule request`, layout({ heading: 'Visitor requested a new time', rows: bookingRows(appt), footer: 'The booking is back to "requested" and needs confirmation.' }));
  res.json(publicAppt(appt));
});

const APPLICATION_SCHEMA = {
  fullName: { required: true, max: 100, min: 2, label: 'Full name' },
  email: { required: true, type: 'email', max: 160 },
  phone: { required: true, type: 'phone' },
  position: { required: true, max: 140 },
  career: { max: 40 },
  experience: { max: 60 },
  linkedinUrl: { type: 'url', max: 300 },
  portfolioUrl: { type: 'url', max: 300 },
  message: { max: 3000 },
};

export const createApplication = asyncHandler(async (req, res) => {
  if (isBot(req.body)) return res.status(201).json({ ok: true });
  const data = validate(req.body, APPLICATION_SCHEMA);
  if (!req.file) throw ApiError.badRequest('Please correct the highlighted fields', { resume: 'Please attach your resume (PDF or Word, max 4 MB)' });
  if (data.career) {
    const job = await Career.findById(data.career).catch(() => null);
    if (!job || !job.isOpen) delete data.career;
  }
  const stored = await storePrivate(req.file, 'resumes');
  const application = await JobApplication.create({
    ...data,
    resume: { ...stored, originalName: req.file.originalname.slice(0, 200), mimeType: req.file.mimetype, size: req.file.size },
  });
  notifyTeam(`New application: ${data.position} — ${data.fullName}`, layout({
    heading: 'New career application',
    rows: [['Name', data.fullName], ['Email', data.email], ['Phone', data.phone], ['Position', data.position], ['Experience', data.experience], ['LinkedIn', data.linkedinUrl], ['Portfolio', data.portfolioUrl], ['Message', data.message]],
    footer: `Resume available in the admin dashboard: ${env.clientUrl}/admin/applications`,
  }), data.email);
  sendMail({ to: data.email, subject: 'We received your application — CENIZAS', html: layout({ heading: 'Application received', intro: `Thank you for applying for <b>${data.position.replace(/[<>&]/g, '')}</b>. Our team will review your profile and get in touch if there's a match.` }) });
  res.status(201).json({ ok: true, id: application._id });
});
