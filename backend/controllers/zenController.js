import crypto from 'crypto';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { answer, zenMode } from '../services/zen.js';
import { getSettings } from '../services/settings.js';
import ZenConversation from '../models/ZenConversation.js';
import Visitor from '../models/Visitor.js';
import { env } from '../config/env.js';
import { attachContact, cleanEmail, cleanPhone, parseUA, str, validId } from '../services/visitors.js';

const MAX_MESSAGE = 800;

function cleanHistory(history) {
  if (!Array.isArray(history)) return [];
  const turns = history
    .filter((h) => h && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string' && h.content.trim())
    .slice(-10)
    .map((h) => ({ role: h.role, content: h.content.slice(0, 2000) }));
  // Messages API requires the conversation to start with a user turn and alternate.
  while (turns.length && turns[0].role !== 'user') turns.shift();
  const alternating = [];
  for (const t of turns) {
    if (alternating.length && alternating[alternating.length - 1].role === t.role) alternating[alternating.length - 1] = t;
    else alternating.push(t);
  }
  if (alternating.length && alternating[alternating.length - 1].role === 'user') alternating.pop();
  return alternating;
}

export const chat = asyncHandler(async (req, res) => {
  const settings = await getSettings();
  if (settings.zen?.enabled === false) throw new ApiError(503, 'Zen is offline right now. Please use the contact page.');
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!message) throw ApiError.badRequest('Please type a question');
  if (message.length > MAX_MESSAGE) throw ApiError.badRequest(`Please keep questions under ${MAX_MESSAGE} characters`);

  const history = cleanHistory(req.body.history);
  const result = await answer(message, history);

  const sessionId = typeof req.body.sessionId === 'string' && /^[a-f0-9]{32}$/.test(req.body.sessionId) ? req.body.sessionId : crypto.randomBytes(16).toString('hex');
  if (!req.admin) storeTurn(req, sessionId, message, result).catch((e) => console.warn('[zen] store failed', e.message));
  res.json({ reply: result.reply, mode: result.mode, sessionId });
});

export const status = asyncHandler(async (_req, res) => {
  const s = await getSettings();
  res.json({ enabled: s.zen?.enabled !== false, mode: zenMode(), welcomeMessage: s.zen?.welcomeMessage, suggestedQuestions: s.zen?.suggestedQuestions || [] });
});

/**
 * Transcripts are kept when the visitor accepted cookies (visitorId present) or shared contact details
 * in the chat. Set ZEN_STORE_CONVERSATIONS=false to switch storage off completely.
 */
async function storeTurn(req, sessionId, message, result) {
  if (!env.zen.storeConversations) return;
  let visitorId = validId(req.body.visitorId) || validId(req.get('x-visitor-id'));
  if (visitorId && !(await Visitor.exists({ visitorId }))) visitorId = null;
  const contact = req.body.contact && typeof req.body.contact === 'object' ? req.body.contact : {};
  const name = str(contact.name, 100);
  const email = cleanEmail(contact.email);
  const phone = cleanPhone(contact.phone);
  if (!visitorId && !name && !email) return;
  const { device, browser } = parseUA(req.get('user-agent'));
  const now = new Date();
  const set = { mode: result.mode, page: String(req.body.page || '').slice(0, 200), lastMessageAt: now, device, browser, expiresAt: new Date(now.getTime() + env.zen.retentionDays * 24 * 3600 * 1000) };
  if (visitorId) set.visitorId = visitorId;
  if (name) set.name = name;
  if (email) set.email = email;
  if (phone) set.phone = phone;
  const existing = await ZenConversation.exists({ sessionId });
  await ZenConversation.updateOne(
    { sessionId },
    { $push: { messages: { $each: [{ role: 'user', content: message, at: now }, { role: 'assistant', content: result.reply, at: now }] } }, $inc: { messageCount: 2 }, $set: set },
    { upsert: true }
  );
  if (visitorId) {
    await attachContact(visitorId, { name, email, phone });
    if (!existing) await Visitor.updateOne({ visitorId }, { $inc: { chats: 1 } });
  }
}
