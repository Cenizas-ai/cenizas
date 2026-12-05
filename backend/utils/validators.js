import { ApiError } from './ApiError.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\-\s\d]{7,20}$/;
const URL_RE = /^https?:\/\/[^\s]+$/i;

export const isEmail = (v) => EMAIL_RE.test(String(v || '').trim());
export const isPhone = (v) => PHONE_RE.test(String(v || '').trim());
export const isUrl = (v) => URL_RE.test(String(v || '').trim());

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);

/**
 * Validate & sanitise a plain object against a small schema.
 * schema: { field: { required, type: 'string'|'email'|'phone'|'url'|'date'|'enum', max, values } }
 */
export function validate(body = {}, schema) {
  const out = {};
  const errors = {};
  for (const [key, rule] of Object.entries(schema)) {
    const raw = body[key];
    const empty = raw === undefined || raw === null || String(raw).trim() === '';
    if (empty) {
      if (rule.required) errors[key] = `${rule.label || key} is required`;
      continue;
    }
    const value = clean(raw, rule.max || 500);
    switch (rule.type) {
      case 'email': if (!isEmail(value)) errors[key] = 'Enter a valid email address'; break;
      case 'phone': if (!isPhone(value)) errors[key] = 'Enter a valid phone number'; break;
      case 'url': if (!isUrl(value)) errors[key] = 'Enter a valid URL starting with http(s)://'; break;
      case 'date': if (Number.isNaN(Date.parse(value))) errors[key] = 'Enter a valid date'; break;
      case 'enum': if (!rule.values.includes(value)) errors[key] = `Invalid ${rule.label || key}`; break;
      default: break;
    }
    if (rule.min && value.length < rule.min) errors[key] = `${rule.label || key} must be at least ${rule.min} characters`;
    out[key] = value;
  }
  if (Object.keys(errors).length) throw ApiError.badRequest('Please correct the highlighted fields', errors);
  return out;
}
