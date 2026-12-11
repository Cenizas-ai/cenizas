import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUp, RotateCcw, Sparkles } from 'lucide-react';
import { useZen } from '../context/ZenContext';
import { renderMarkdown } from '../utils/markdown';
import ZenCharacter from './ZenCharacter';
import { cx } from '../utils/format';
import { emailError, phoneError } from '../utils/contact';

const DEFAULT_SUGGESTIONS = ['What is CENIZAS?', 'What services do you provide?', 'Tell me about CENIVA.', 'What is REP-STACK?', 'How can I book a meeting?'];

function Message({ m, onNavigate }) {
  const mine = m.role === 'user';
  const onClick = (e) => {
    const a = e.target.closest('a');
    const href = a?.getAttribute('href');
    if (href && href.startsWith('/')) { e.preventDefault(); onNavigate(href); }
  };
  return (
    <div className={cx('flex gap-2.5', mine && 'justify-end')}>
      {!mine && <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-card2"><ZenCharacter className="h-8 w-8" title="Zen" /></span>}
      <div
        className={cx(
          'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
          mine ? 'rounded-br-md bg-brand text-white' : 'chat-md rounded-bl-md border border-line bg-card2 text-ink',
          m.error && 'border-red-500/40 text-red-300'
        )}
        onClick={mine ? undefined : onClick}
        {...(mine ? { children: m.content } : { dangerouslySetInnerHTML: { __html: renderMarkdown(m.content) } })}
      />
    </div>
  );
}

/** Optional "introduce yourself" card shown before the first question, so the team can follow up. */
function IntroCard({ onDone }) {
  const [f, setF] = useState({ name: '', email: '', phone: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Please tell us your name, or skip.');
    const bad = (f.email.trim() && emailError(f.email)) || (f.phone.trim() && phoneError(f.phone));
    if (bad) return setErr(bad);
    onDone({ name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim() });
    return undefined;
  };
  return (
    <form noValidate onSubmit={submit} className="ml-10 rounded-2xl border border-line bg-bg2 p-4">
      <p className="text-sm font-medium">Before we start, may I know who I'm talking to?</p>
      <p className="mt-0.5 text-xs text-muted">Optional. Our team uses this only to follow up on your questions.</p>
      <div className="mt-3 grid gap-2">
        <input aria-label="Your name" placeholder="Your name *" value={f.name} onChange={set('name')} maxLength={100} className="field h-10 py-0" autoComplete="name" />
        <input aria-label="Email" type="email" placeholder="Email" value={f.email} onChange={set('email')} maxLength={160} className="field h-10 py-0" autoComplete="email" />
        <input aria-label="Phone" type="tel" placeholder="Phone (optional)" value={f.phone} onChange={set('phone')} maxLength={20} className="field h-10 py-0" autoComplete="tel" />
      </div>
      {err && <p role="alert" className="mt-2 text-xs text-red-400">{err}</p>}
      <div className="mt-3 flex items-center gap-2">
        <button type="submit" className="inline-flex h-9 items-center rounded-full bg-brand px-4 text-xs font-semibold text-white transition hover:bg-brand2">Start chatting</button>
        <button type="button" onClick={() => onDone({ skipped: true })} className="h-9 rounded-full px-3 text-xs text-muted hover:text-ink">Skip</button>
      </div>
    </form>
  );
}

/** The Zen conversation UI (used in the floating panel and on the Meet Zen page). */
export default function ZenChat({ className, onNavigate: onNav, autoFocus = false, compact = false }) {
  const { messages, pending, status, send, reset, contact, setContact } = useZen();
  const needsIntro = !contact && messages.length === 0;
  const [text, setText] = useState('');
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const suggestions = status?.suggestedQuestions?.length ? status.suggestedQuestions : DEFAULT_SUGGESTIONS;
  const welcome = status?.welcomeMessage || "Hi, I'm Zen — CENIZAS's digital assistant. Ask me about our services, products, projects or how to reach our team.";
  const offline = status && status.enabled === false;

  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [messages, pending]);
  useEffect(() => { if (autoFocus) inputRef.current?.focus({ preventScroll: true }); }, [autoFocus]);

  const submit = (e) => { e?.preventDefault(); if (!text.trim() || pending) return; send(text); setText(''); };
  const go = (href) => { navigate(href); onNav?.(href); };

  return (
    <div className={cx('flex min-h-0 flex-col', className)}>
      <div ref={listRef} data-lenis-prevent className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5 sm:px-5" aria-live="polite" aria-label="Conversation with Zen">
        <Message m={{ role: 'assistant', content: contact?.name ? `Nice to meet you, ${contact.name.split(' ')[0]}! ${welcome}` : welcome }} onNavigate={go} />
        {needsIntro && !offline && <IntroCard onDone={setContact} />}
        {!needsIntro && messages.length === 0 && !offline && (
          <div className="pl-10">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted"><Sparkles className="h-3.5 w-3.5 text-brand" /> Try asking</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.slice(0, compact ? 4 : 8).map((q) => (
                <button key={q} type="button" onClick={() => send(q)} className="rounded-full border border-line bg-bg2 px-3 py-1.5 text-left text-xs text-ink transition hover:border-brand hover:text-brand2">
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => <Message key={`${m.at}-${i}`} m={m} onNavigate={go} />)}
        {pending && (
          <div className="flex items-center gap-2.5" role="status">
            <span className="grid h-8 w-8 place-items-center overflow-hidden rounded-full border border-line bg-card2"><ZenCharacter className="h-8 w-8" title="Zen" /></span>
            <span className="flex gap-1 rounded-2xl border border-line bg-card2 px-4 py-3" aria-label="Zen is typing">
              {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand" style={{ animationDelay: `${i * 0.15}s` }} />)}
            </span>
          </div>
        )}
      </div>
      <form onSubmit={submit} className="border-t border-line p-3 sm:p-4">
        {offline ? (
          <p className="text-center text-sm text-muted">Zen is offline right now. Please use the <button type="button" className="text-brand2 underline" onClick={() => go('/contact')}>contact page</button>.</p>
        ) : (
          <div className="flex items-end gap-2">
            {messages.length > 0 && (
              <button type="button" onClick={reset} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-muted transition hover:text-ink" aria-label="Start a new conversation" title="New conversation">
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
            <label htmlFor="zen-input" className="sr-only">Ask Zen a question</label>
            <textarea
              id="zen-input"
              ref={inputRef}
              rows={1}
              value={text}
              maxLength={800}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) submit(e); }}
              placeholder="Ask me anything about CENIZAS…"
              className="field max-h-32 min-h-11 flex-1 resize-none rounded-2xl py-2.5"
            />
            <button type="submit" disabled={!text.trim() || pending} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white transition hover:bg-brand2 disabled:opacity-40" aria-label="Send message">
              <ArrowUp className="h-5 w-5" />
            </button>
          </div>
        )}
        <p className="mt-2 text-center text-[11px] text-muted">Zen answers from CENIZAS-approved information. For quotes, please contact our team.</p>
      </form>
    </div>
  );
}
