import rateLimit from 'express-rate-limit';

const make = (windowMs, limit, message) =>
  rateLimit({ windowMs, limit, standardHeaders: 'draft-7', legacyHeaders: false, message: { message } });

export const apiLimiter = make(15 * 60 * 1000, 600, 'Too many requests, please slow down.');
export const formLimiter = make(60 * 60 * 1000, 20, 'Too many submissions from this network. Please try again later.');
export const authLimiter = make(15 * 60 * 1000, 10, 'Too many login attempts. Please wait 15 minutes and try again.');
export const zenLimiter = make(60 * 1000, 12, 'Zen needs a short breather — please wait a moment before asking again.');
export const zenDailyLimiter = make(24 * 60 * 60 * 1000, 200, 'Daily chat limit reached. Please contact our team directly.');
