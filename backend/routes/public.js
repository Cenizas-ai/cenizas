import express, { Router } from 'express';
import { contentResources } from './resources.js';
import * as forms from '../controllers/formsController.js';
import * as pub from '../controllers/publicController.js';
import * as zen from '../controllers/zenController.js';
import * as track from '../controllers/trackController.js';
import { formLimiter, zenLimiter, zenDailyLimiter } from '../middleware/rateLimit.js';
import { resumeUpload } from '../middleware/upload.js';

const r = Router();
const cachePublic = (_req, res, next) => { res.set('Cache-Control', pub.PUBLIC_CACHE); next(); };

r.get('/site', pub.siteConfig);
r.get('/company', pub.companyProfile);

// Published content (knowledge base stays private: it is only used server-side by Zen)
for (const [name, crud] of Object.entries(contentResources)) {
  if (name === 'knowledge') continue;
  r.get(`/${name}`, cachePublic, crud.publicList);
  r.get(`/${name}/:id`, cachePublic, crud.publicGet);
}

// Forms
r.post('/enquiries', formLimiter, forms.createEnquiry);
r.get('/appointments/availability', forms.availability);
r.post('/appointments', formLimiter, forms.createAppointment);
r.get('/appointments/manage', forms.getManagedAppointment);
r.post('/appointments/manage/cancel', formLimiter, forms.cancelManagedAppointment);
r.post('/appointments/manage/reschedule', formLimiter, forms.rescheduleManagedAppointment);
r.post('/applications', formLimiter, resumeUpload.single('resume'), forms.createApplication);

// Analytics: cookie consent, page views, presence. The ping may arrive via sendBeacon as text/plain.
const beaconJson = [express.text({ type: 'text/plain', limit: '4kb' }), (req, _res, next) => {
  if (typeof req.body === 'string') { try { req.body = JSON.parse(req.body); } catch { req.body = {}; } }
  next();
}];
r.post('/track/consent', track.consent);
r.post('/track/view', beaconJson, track.view);
r.post('/track/ping', beaconJson, track.ping);

// Zen
r.get('/zen/status', zen.status);
r.post('/zen/chat', zenDailyLimiter, zenLimiter, zen.chat);

export default r;
