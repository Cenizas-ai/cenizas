/**
 * Create the first super-admin from ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD in .env.
 *   npm run create-admin
 */
import mongoose from 'mongoose';
import { pathToFileURL } from 'url';
import { connectDB } from '../config/db.js';
import Admin from '../models/Admin.js';

export async function ensureAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || !password) {
    console.log('  Admin          skipped (set ADMIN_EMAIL and ADMIN_PASSWORD in .env)');
    return;
  }
  if (await Admin.exists({ email })) {
    console.log(`  Admin          ${email} already exists`);
    return;
  }
  if (password.length < 10 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    throw new Error('ADMIN_PASSWORD must be at least 10 characters and include letters and numbers');
  }
  await Admin.create({ name: process.env.ADMIN_NAME || 'CENIZAS Admin', email, password, role: 'superadmin' });
  console.log(`  Admin          created ${email} (superadmin) — change the password after first sign-in`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  connectDB()
    .then(ensureAdmin)
    .catch((e) => { console.error(e.message); process.exitCode = 1; })
    .finally(() => mongoose.disconnect());
}
