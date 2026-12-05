import { Router } from 'express';
import { protect, requireRole } from '../middleware/auth.js';
import { mediaUpload } from '../middleware/upload.js';
import { contentResources, adminResources } from './resources.js';
import * as admin from '../controllers/adminController.js';
import * as auth from '../controllers/authController.js';
import * as zen from '../controllers/zenController.js';
import * as analytics from '../controllers/analyticsController.js';

const r = Router();
r.use(protect);

r.get('/dashboard', admin.dashboard);
r.get('/analytics', analytics.analytics);
r.get('/live', analytics.live);

// Generic CMS CRUD for content
for (const [name, crud] of Object.entries(contentResources)) {
  r.get(`/${name}`, crud.adminList);
  r.post(`/${name}`, crud.create);
  r.get(`/${name}/:id`, crud.adminGet);
  r.put(`/${name}/:id`, crud.update);
  r.patch(`/${name}/:id/publish`, crud.togglePublish);
  r.delete(`/${name}/:id`, crud.remove);
}

// Submissions
const { enquiries, appointments, applications, media, visitors, conversations } = adminResources;

// Visitors (accepted cookies) and Zen conversations
r.get('/visitors', visitors.adminList);
r.get('/visitors/:id', analytics.visitorDetail);
r.delete('/visitors/:id', analytics.deleteVisitor);
r.get('/conversations', conversations.adminList);
r.get('/conversations/:id', conversations.adminGet);
r.patch('/conversations/:id', analytics.updateConversation);
r.delete('/conversations/:id', conversations.remove);
r.get('/enquiries', enquiries.adminList);
r.get('/enquiries/:id', enquiries.adminGet);
r.patch('/enquiries/:id', admin.updateEnquiry);
r.delete('/enquiries/:id', enquiries.remove);

r.get('/appointments', appointments.adminList);
r.get('/appointments/:id', appointments.adminGet);
r.patch('/appointments/:id', admin.updateAppointment);
r.delete('/appointments/:id', requireRole('superadmin'), appointments.remove);

r.get('/applications', applications.adminList);
r.get('/applications/:id', applications.adminGet);
r.patch('/applications/:id', admin.updateApplication);
r.get('/applications/:id/resume', admin.downloadResume);
r.delete('/applications/:id', requireRole('superadmin'), applications.remove);

// Media library
r.get('/media', media.adminList);
r.post('/media', mediaUpload.array('files', 20), admin.uploadMedia);
r.patch('/media/:id', admin.updateMedia);
r.delete('/media/:id', admin.deleteMedia);

// Singletons
r.get('/settings', admin.getSettingsAdmin);
r.put('/settings', admin.updateSettings);
r.get('/company', admin.getProfileAdmin);
r.put('/company', admin.updateProfile);

// Zen test console (same pipeline visitors use)
r.post('/zen/test', zen.chat);

// Admin users
r.get('/admins', requireRole('superadmin'), auth.listAdmins);
r.post('/admins', requireRole('superadmin'), auth.createAdmin);
r.patch('/admins/:id', requireRole('superadmin'), auth.updateAdmin);

export default r;
