import Visitor from '../models/Visitor.js';
import { isEmail, isPhone } from '../utils/validators.js';

/** Very small user-agent parser: enough for dashboard breakdowns. */
export function parseUA(ua = '') {
  const s = String(ua);
  const device = /iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(s) ? 'Tablet' : /Mobi|iPhone|iPod|Android.*Mobile|Opera Mini|IEMobile/i.test(s) ? 'Mobile' : 'Desktop';
  let browser = 'Other';
  if (/Edg\//.test(s)) browser = 'Edge';
  else if (/OPR\/|Opera/.test(s)) browser = 'Opera';
  else if (/SamsungBrowser/.test(s)) browser = 'Samsung Internet';
  else if (/Firefox\//.test(s)) browser = 'Firefox';
  else if (/Chrome\//.test(s)) browser = 'Chrome';
  else if (/Safari\//.test(s)) browser = 'Safari';
  let os = 'Other';
  if (/Windows/.test(s)) os = 'Windows';
  else if (/iPhone|iPad|iPod/.test(s)) os = 'iOS';
  else if (/Mac OS X|Macintosh/.test(s)) os = 'macOS';
  else if (/Android/.test(s)) os = 'Android';
  else if (/Linux/.test(s)) os = 'Linux';
  return { device, browser, os };
}

/** Drop the last block of the IP so a single person cannot be identified from it. */
export function anonymiseIp(ip = '') {
  const v = String(ip).replace(/^::ffff:/, '');
  if (v.includes('.')) return v.split('.').slice(0, 3).concat('0').join('.');
  if (v.includes(':')) return `${v.split(':').slice(0, 3).join(':')}::`;
  return '';
}

export const ID_RE = /^[a-zA-Z0-9-]{16,64}$/;
export const validId = (v) => (typeof v === 'string' && ID_RE.test(v) ? v : null);
const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : undefined);
export const cleanEmail = (v) => { const e = str(v, 200)?.toLowerCase(); return e && isEmail(e) ? e : undefined; };
export const cleanPhone = (v) => { const p = str(v, 40); return p && isPhone(p) ? p : undefined; };

/** Save contact details a consenting visitor gave us (chat, forms). */
export async function attachContact(visitorId, { name, email, phone } = {}) {
  if (!visitorId) return;
  const set = {};
  if (str(name, 100)) set.name = str(name, 100);
  if (cleanEmail(email)) set.email = cleanEmail(email);
  if (cleanPhone(phone)) set.phone = cleanPhone(phone);
  if (Object.keys(set).length) await Visitor.updateOne({ visitorId }, { $set: set });
}

export { str };
