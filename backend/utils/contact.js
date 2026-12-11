/**
 * Email and phone rules. The site and the API keep identical copies:
 * frontend/src/utils/contact.js and backend/utils/contact.js. Change both together.
 */
const LOCAL_RE = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/i;
const LABEL_RE = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/i;

/** Returns a message describing the problem, or '' when the address is valid. */
export function emailError(value) {
  const v = String(value ?? '').trim();
  const bad = 'Enter a valid email address, e.g. name@example.com';
  if (v.length > 160) return 'This email address is too long';
  const parts = v.split('@');
  if (parts.length !== 2 || parts[0].length > 64 || !LOCAL_RE.test(parts[0])) return bad;
  const labels = parts[1].split('.');
  if (labels.length < 2 || !labels.every((l) => LABEL_RE.test(l))) return bad;
  return /^([a-z]{2,}|xn--[a-z0-9-]+)$/i.test(labels.at(-1)) ? '' : bad;
}

/**
 * Indian numbers work with or without +91 / 0; other countries need their +code.
 * Returns a message describing the problem, or '' when the number is valid.
 */
export function phoneError(value) {
  const v = String(value ?? '').trim();
  if (!/^\+?[\d\s().-]+$/.test(v)) return 'Use digits only, e.g. 98765 43210 or +91 98765 43210';
  let d = v.replace(/\D/g, '');
  if (/^(\d)\1+$/.test(d)) return 'Enter a real phone number';
  if (v.startsWith('+') && !d.startsWith('91')) {
    return /^[1-9]\d{7,14}$/.test(d) ? '' : 'Enter a valid phone number with its country code';
  }
  if (!v.startsWith('+') && /^1(800|860)\d{6,7}$/.test(d)) return ''; // toll-free
  if (v.startsWith('+')) d = d.slice(2);
  else if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  const trunk = d.length === 11 && d.startsWith('0'); // 0 + mobile, or a landline with its STD code
  if (trunk) d = d.slice(1);
  if (d.length !== 10) return 'Enter a 10-digit phone number, or start with + and your country code';
  if (/^(\d)\1+$/.test(d)) return 'Enter a real phone number';
  // With 0 or +91 in front, landlines (STD codes start 1–5) are fine too.
  return (trunk || v.startsWith('+') ? /^[1-9]/ : /^[6-9]/).test(d) ? '' : 'Enter a valid mobile number (starts with 6, 7, 8 or 9)';
}
