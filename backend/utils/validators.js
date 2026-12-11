import { ApiError } from './ApiError.js';
import { emailError, phoneError } from './contact.js';

const URL_RE = /^https?:\/\/[^\s]+$/i;

export const isEmail = (v) => !emailError(v);
export const isPhone = (v) => !phoneError(v);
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
    // Contact details are checked in full: cutting one short could turn it into a different, valid one.
    const value = clean(raw, rule.type === 'email' || rule.type === 'phone' ? 500 : rule.max || 500);
    switch (rule.type) {
      case 'email': if (emailError(value)) errors[key] = emailError(value); break;
      case 'phone': if (phoneError(value)) errors[key] = phoneError(value); break;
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
