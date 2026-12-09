import { trackRequest } from './boot';

const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'cz-admin-token';

export const tokenStore = {
  get: () => { try { return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t, remember) => {
    try {
      sessionStorage.removeItem(TOKEN_KEY); localStorage.removeItem(TOKEN_KEY);
      if (t) (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, t);
    } catch { /* storage unavailable */ }
  },
};

export class ApiError extends Error {
  constructor(message, status, details) { super(message); this.status = status; this.details = details; }
}

let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

/**
 * fetch wrapper: JSON in/out, auth header for /admin + /auth, normalised errors.
 * body may be a plain object (sent as JSON) or FormData.
 */
export async function api(path, { method = 'GET', body, params, signal, auth, background = false } = {}) {
  let url = `${BASE}/api${path}`;
  if (params) {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''));
    if ([...qs].length) url += `?${qs}`;
  }
  const headers = {};
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  const needsAuth = auth ?? (path.startsWith('/admin') || path.startsWith('/auth/'));
  const token = needsAuth ? tokenStore.get() : null;
  if (token) headers.Authorization = `Bearer ${token}`;
  // Link Zen chats and form submissions to visitors who accepted cookies.
  if (!needsAuth) { try { if (localStorage.getItem('cz-consent') === 'all' && localStorage.getItem('cz-vid')) headers['X-Visitor-Id'] = localStorage.getItem('cz-vid'); } catch { /* ignore */ } }

  let res;
  let data;
  const track = !background; // background calls (nothing on screen depends on them) don't hold the boot loader
  if (track) trackRequest(1); // the boot loader waits for the first page's data
  try {
    try {
      res = await fetch(url, { method, headers, body: body === undefined ? undefined : isForm ? body : JSON.stringify(body), signal });
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      throw new ApiError('Unable to reach the server. Please check your connection and try again.', 0);
    }
    const type = res.headers.get('content-type') || '';
    data = type.includes('application/json') ? await res.json().catch(() => ({})) : res;
  } finally {
    if (track) trackRequest(-1);
  }
  if (!res.ok) {
    if (res.status === 401 && token && onUnauthorized) onUnauthorized();
    if (res.status === 429) throw new ApiError(data?.message || 'Too many requests. Please wait a moment and try again.', 429);
    throw new ApiError(data?.message || `Request failed (${res.status})`, res.status, data?.details);
  }
  return data;
}

export const apiUrl = (path) => `${BASE}${path}`;
