import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useZen } from '../context/ZenContext';
import ZenCharacter from './ZenCharacter';
import ZenChat from './ZenChat';

/** Floating Zen button + chat panel, present on every public page. */
export default function ZenWidget() {
  const { open, setOpen, status } = useZen();
  const { pathname } = useLocation();
  const panelRef = useRef(null);
  const hidden = pathname === '/meet-zen';

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);
  useEffect(() => { if (hidden) setOpen(false); }, [hidden, setOpen]);

  if (hidden || status?.enabled === false) return null;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-label="Chat with Zen"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="fixed inset-x-3 bottom-3 top-16 z-[70] flex origin-bottom-right flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-soft sm:inset-x-auto sm:bottom-24 sm:right-6 sm:top-auto sm:h-[min(640px,calc(100vh-8rem))] sm:w-[400px]"
          >
            <header className="relative flex items-center gap-3 overflow-hidden border-b border-line px-4 py-3">
              <div className="absolute -left-10 -top-16 h-32 w-32 rounded-full bg-[radial-gradient(closest-side,rgba(255,106,0,0.3),transparent)] scale-125" />
              <span className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-full border border-brand/40 bg-bg2">
                <ZenCharacter className="h-11 w-11" title="Zen" />
              </span>
              <div className="relative flex-1">
                <p className="font-display text-base font-semibold">Zen</p>
                <p className="flex items-center gap-1.5 text-xs text-muted"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> CENIZAS AI assistant</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="relative grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-white/5 hover:text-ink" aria-label="Close chat">
                <X className="h-5 w-5" />
              </button>
            </header>
            <ZenChat className="flex-1" compact autoFocus onNavigate={() => { if (window.innerWidth < 640) setOpen(false); }} />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="group fixed bottom-5 right-5 z-30 sm:bottom-6 sm:right-6"
        aria-label={open ? 'Close Zen chat' : 'Chat with Zen, our AI assistant'}
        aria-expanded={open}
      >
        <span className="absolute inset-0 rounded-full bg-brand/40 animate-pulse-ring" aria-hidden="true" />
        <span className="relative grid h-16 w-16 place-items-center overflow-hidden rounded-full border border-brand/50 bg-card shadow-[0_10px_40px_-8px_rgba(255,106,0,0.7)] transition-transform duration-300 group-hover:scale-105">
          {open ? <X className="h-6 w-6 text-ink" /> : <ZenCharacter className="h-16 w-16 translate-y-0.5" title="Zen" />}
        </span>
        {!open && (
          <span className="pointer-events-none absolute bottom-full right-0 mb-3 hidden whitespace-nowrap rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium text-ink opacity-0 shadow-soft transition group-hover:opacity-100 sm:block">
            Ask Zen anything
          </span>
        )}
      </button>
    </>
  );
}
