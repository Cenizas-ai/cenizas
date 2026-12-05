import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter;
function getTransport() {
  if (transporter) return transporter;
  transporter = env.smtp.host
    ? nodemailer.createTransport({
        host: env.smtp.host,
        port: env.smtp.port,
        secure: env.smtp.secure,
        auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
      })
    : nodemailer.createTransport({ jsonTransport: true }); // dev: log instead of sending
  return transporter;
}

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Branded, minimal HTML email wrapper. `rows` is [[label, value], ...]. */
export function layout({ heading, intro = '', rows = [], footer = '' }) {
  const table = rows
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
    .map(([k, v]) => `<tr><td style="padding:8px 12px;color:#A7A29D;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:8px 12px;color:#F5F3EF">${esc(v).replace(/\n/g, '<br>')}</td></tr>`)
    .join('');
  return `<!doctype html><html><body style="margin:0;background:#080807;font-family:Inter,Segoe UI,Arial,sans-serif">
  <div style="max-width:620px;margin:0 auto;padding:32px 20px">
    <div style="font-weight:700;letter-spacing:.2em;color:#FF6A00;font-size:14px">CENIZAS</div>
    <h1 style="color:#F5F3EF;font-size:22px;margin:16px 0 8px">${esc(heading)}</h1>
    ${intro ? `<p style="color:#A7A29D;line-height:1.6;margin:0 0 16px">${intro}</p>` : ''}
    ${table ? `<table style="width:100%;border-collapse:collapse;background:#15120F;border:1px solid rgba(255,255,255,.12);border-radius:12px">${table}</table>` : ''}
    ${footer ? `<p style="color:#A7A29D;font-size:13px;line-height:1.6;margin-top:20px">${footer}</p>` : ''}
    <p style="color:#5f5a55;font-size:12px;margin-top:28px">CENIZAS AI Technology Pvt. Ltd.</p>
  </div></body></html>`;
}

export async function sendMail({ to, subject, html, replyTo }) {
  if (!to) return null;
  try {
    const info = await getTransport().sendMail({ from: env.smtp.from, to, subject, html, replyTo });
    if (!env.smtp.host) console.log(`[mail:dev] to=${to} subject="${subject}" (SMTP not configured — not sent)`);
    return info;
  } catch (err) {
    // Never fail the user's request because a notification email failed.
    console.error('[mail] failed:', err.message);
    return null;
  }
}

export const notifyTeam = (subject, html, replyTo) => sendMail({ to: env.notifyEmail, subject, html, replyTo });
export { esc };
