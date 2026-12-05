import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';

const r = Router();
r.post('/login', authLimiter, auth.login);
r.post('/forgot-password', authLimiter, auth.forgotPassword);
r.post('/reset-password', authLimiter, auth.resetPassword);
r.get('/me', protect, auth.me);
r.post('/logout', protect, auth.logout);
r.patch('/profile', protect, auth.updateProfile);
r.post('/change-password', protect, auth.changePassword);
export default r;
