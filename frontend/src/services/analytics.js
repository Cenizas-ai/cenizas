/**
 * First-party analytics, driven by the cookie banner.
 * - "all": a persistent visitor id (cookie + localStorage) links page views, Zen chats and forms to one visitor record.
 * - "essential" / no choice yet: page views are counted anonymously per tab session; nothing identifies the visitor.
 */
const CONSENT_KEY = 'cz-consent';
const VISITOR_KEY = 'cz-vid';
const SESSION_KEY = 'cz-sid';
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const rid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`);
const ls = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } },
  del: (k) => { try { localStorage.removeItem(k); } catch { /* storage unavailable */ } },
};
const setCookie = (k, v, days) => { document.cookie = `${k}=${v}; Max-Age=${days * 86400}; Path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`; };

export const getConsent = () => ls.get(CONSENT_KEY); // 'all' | 'essential' | null
export const getVisitorId = () => (getConsent() === 'all' ? ls.get(VISITOR_KEY) : null);

export function getSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) { id = rid(); sessionStorage.setItem(SESSION_KEY, id); }
    return id;
  } catch { return null; }
}

function post(path, body, beacon = false) {
  const url = `${BASE}/api${path}`;
  const json = JSON.stringify(body);
  if (beacon && navigator.sendBeacon) { navigator.sendBeacon(url, new Blob([json], { type: 'text/plain' })); return Promise.resolve(); }
  return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: json, keepalive: true }).catch(() => {});
}

const listeners = new Set();
export const onConsentChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

/** Record the visitor's choice from the cookie banner. */
export async function setConsent(choice) {
  ls.set(CONSENT_KEY, choice);
  setCookie(CONSENT_KEY, choice, 365);
  if (choice === 'all') {
    let id = ls.get(VISITOR_KEY);
    if (!id) { id = rid(); ls.set(VISITOR_KEY, id); }
    setCookie(VISITOR_KEY, id, 365);
    const q = new URLSearchParams(location.search);
    await post('/track/consent', {
      consent: 'all',
      visitorId: id,
      details: {
        screen: `${screen.width}x${screen.height}`,
        language: navigator.language,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        referrer: document.referrer || '',
        landingPage: sessionStorage.getItem('cz-landing') || location.pathname,
        utm: { source: q.get('utm_source'), medium: q.get('utm_medium'), campaign: q.get('utm_campaign') },
      },
    });
    // Count the page they are on now against their new visitor record.
    trackView(location.pathname, true);
  } else {
    ls.del(VISITOR_KEY);
    setCookie(VISITOR_KEY, '', 0);
  }
  listeners.forEach((fn) => fn(choice));
}

let lastPath = null;
let firstView = true;
export function trackView(path, force = false) {
  if (path.startsWith('/admin') || (!force && path === lastPath)) return;
  lastPath = path;
  try { if (!sessionStorage.getItem('cz-landing')) sessionStorage.setItem('cz-landing', path); } catch { /* ignore */ }
  const sessionId = getSessionId();
  if (!sessionId) return;
  // Wait a tick so the page can set its <title>.
  setTimeout(() => {
    post('/track/view', { sessionId, visitorId: getVisitorId(), path, title: document.title, referrer: firstView ? document.referrer : '' });
    firstView = false;
  }, 300);
}

let pingTimer = null;
/** Heartbeat for "active users right now" while the tab is visible. */
export function startPresence() {
  if (pingTimer) return () => {};
  const ping = () => { if (document.visibilityState === 'visible' && !location.pathname.startsWith('/admin')) post('/track/ping', { sessionId: getSessionId(), path: location.pathname }, true); };
  pingTimer = setInterval(ping, 45000);
  const onHide = () => { if (document.visibilityState === 'hidden') post('/track/ping', { sessionId: getSessionId(), path: location.pathname, leave: true }, true); else ping(); };
  document.addEventListener('visibilitychange', onHide);
  return () => { clearInterval(pingTimer); pingTimer = null; document.removeEventListener('visibilitychange', onHide); };
}
