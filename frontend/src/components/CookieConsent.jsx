import { useEffect, useState } from 'react';
import { onSiteReady } from '../services/boot';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Cookie, ShieldCheck, X } from 'lucide-react';
import { getConsent, setConsent } from '../services/analytics';

/** Opens the banner again (footer "Cookie settings" link). */
export const openCookieSettings = () => window.dispatchEvent(new Event('cz:cookie-settings'));

/** Cookie banner. "Accept all" stores the visitor's device details so the team can see who visits and chats with Zen. */
export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let t;
    const stop = onSiteReady(() => { t = setTimeout(() => { if (!getConsent()) setOpen(true); }, 900); }); // shortly after the page is on screen
    const reopen = () => { setDetails(true); setOpen(true); };
    window.addEventListener('cz:cookie-settings', reopen);
    return () => { stop(); clearTimeout(t); window.removeEventListener('cz:cookie-settings', reopen); };
  }, []);

  const choose = async (choice) => {
    setBusy(true);
    await setConsent(choice);
    setBusy(false);
    setOpen(false);
  };

  const current = getConsent();
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-labelledby="cz-cookie-title"
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          className="fixed inset-x-3 bottom-3 z-[60] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[25rem]"
        >
          <div className="relative overflow-hidden rounded-3xl border border-line bg-card p-6 shadow-soft">
            <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[radial-gradient(closest-side,rgba(255,106,0,0.2),transparent)] scale-125" />
            {current && (
              <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full text-muted hover:text-ink" aria-label="Close"><X className="h-4 w-4" /></button>
            )}
            <div className="relative flex items-start gap-4">
              <motion.span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand to-brand2 text-white shadow-lg shadow-brand/30"
                animate={{ rotate: [0, -12, 10, 0] }}
                transition={{ duration: 1.4, delay: 0.4, ease: 'easeInOut' }}
              >
                <Cookie className="h-5 w-5" />
              </motion.span>
              <div>
                <h2 id="cz-cookie-title" className="font-display text-lg font-semibold">We value your privacy</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Allow cookies so we can understand how our website is used and give you a better experience with Zen.
                  You can change this any time. <Link to="/privacy-policy" onClick={() => setOpen(false)} className="text-brand2 underline underline-offset-2">Privacy policy</Link>
                </p>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {details && (
                <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="relative mt-4 space-y-2 overflow-hidden text-xs text-muted">
                  <li className="flex gap-2 rounded-xl border border-line bg-bg2 p-3"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" /><span><b className="text-ink">Essential</b>: theme preference and your current chat. Always on.</span></li>
                  <li className="flex gap-2 rounded-xl border border-line bg-bg2 p-3"><Cookie className="h-4 w-4 shrink-0 text-brand" /><span><b className="text-ink">Analytics &amp; personalisation</b>: a visitor ID, device and browser type, pages visited, and your Zen conversations, so our team can follow up. No advertising cookies.</span></li>
                </motion.ul>
              )}
            </AnimatePresence>

            <div className="relative mt-5 flex flex-wrap items-center gap-2">
              <button type="button" disabled={busy} onClick={() => choose('all')} className="btn-shine inline-flex h-10 flex-1 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand2 disabled:opacity-60">Accept all</button>
              <button type="button" disabled={busy} onClick={() => choose('essential')} className="inline-flex h-10 flex-1 items-center justify-center rounded-full border border-line px-5 text-sm font-medium transition hover:border-brand disabled:opacity-60">Essential only</button>
              {!details && <button type="button" onClick={() => setDetails(true)} className="w-full pt-1 text-center text-xs text-muted underline-offset-2 hover:text-ink hover:underline">What do we collect?</button>}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
