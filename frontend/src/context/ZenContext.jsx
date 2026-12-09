import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../services/api';

const ZenContext = createContext(null);
const STORE = 'cz-zen-v1';

const CONTACT = 'cz-zen-contact';
const loadContact = () => { try { return JSON.parse(localStorage.getItem(CONTACT) || sessionStorage.getItem(CONTACT)) || null; } catch { return null; } };

const load = () => { try { return JSON.parse(sessionStorage.getItem(STORE)) || {}; } catch { return {}; } };

/** Zen conversation shared by the floating widget and the Meet Zen page; kept for this browser session only. */
export function ZenProvider({ children }) {
  const initial = useRef(load()).current;
  const [messages, setMessages] = useState(initial.messages || []);
  const [sessionId, setSessionId] = useState(initial.sessionId || null);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState(null);
  const [open, setOpen] = useState(false);
  const [contact, setContactState] = useState(loadContact);
  const busy = useRef(false);

  /** Details the visitor chose to share before chatting ({ name, email, phone } or { skipped: true }). */
  const setContact = useCallback((c) => {
    setContactState(c);
    try {
      const store = localStorage.getItem('cz-consent') === 'all' ? localStorage : sessionStorage;
      store.setItem(CONTACT, JSON.stringify(c));
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { api('/zen/status', { background: true }).then(setStatus).catch(() => setStatus({ enabled: true, suggestedQuestions: [] })); }, []);
  useEffect(() => { try { sessionStorage.setItem(STORE, JSON.stringify({ messages: messages.slice(-40), sessionId })); } catch { /* ignore */ } }, [messages, sessionId]);

  const send = useCallback(async (text) => {
    const message = String(text || '').trim().slice(0, 800);
    if (!message || busy.current) return;
    busy.current = true;
    const history = messages.filter((m) => !m.error).map(({ role, content }) => ({ role, content }));
    setMessages((m) => [...m, { role: 'user', content: message, at: Date.now() }]);
    setPending(true);
    try {
      const r = await api('/zen/chat', { method: 'POST', body: { message, history, sessionId, page: window.location.pathname, contact: contact?.skipped ? undefined : contact } });
      if (r.sessionId) setSessionId(r.sessionId);
      setMessages((m) => [...m, { role: 'assistant', content: r.reply, at: Date.now() }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'assistant', content: err.message || 'Sorry, I could not respond just now. Please try again.', error: true, at: Date.now() }]);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }, [messages, sessionId, contact]);

  const reset = useCallback(() => { setMessages([]); setSessionId(null); }, []);

  const value = useMemo(() => ({ messages, pending, status, send, reset, open, setOpen, contact, setContact }), [messages, pending, status, send, reset, open, contact, setContact]);
  return <ZenContext.Provider value={value}>{children}</ZenContext.Provider>;
}

export const useZen = () => useContext(ZenContext);
