import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

/** Accessible media lightbox with keyboard navigation. items: [{ url, type, title, caption, alt }] */
export default function Lightbox({ items, index, onClose, onIndex }) {
  const item = index != null ? items[index] : null;
  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onIndex((index + 1) % items.length);
      if (e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length);
    };
    document.body.style.overflow = 'hidden'; window.__lenis?.stop();
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; window.__lenis?.start(); };
  }, [item, index, items.length, onClose, onIndex]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div role="dialog" aria-modal="true" aria-label={item.title || 'Media viewer'} className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <button type="button" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" onClick={onClose} aria-label="Close" autoFocus><X className="h-5 w-5" /></button>
          {items.length > 1 && (
            <>
              <button type="button" className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); onIndex((index - 1 + items.length) % items.length); }} aria-label="Previous"><ChevronLeft className="h-6 w-6" /></button>
              <button type="button" className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); onIndex((index + 1) % items.length); }} aria-label="Next"><ChevronRight className="h-6 w-6" /></button>
            </>
          )}
          <motion.figure key={index} initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-h-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
            {item.type === 'video'
              ? <video src={item.url} controls autoPlay playsInline className="max-h-[80vh] w-auto rounded-2xl" />
              : <img src={item.url} alt={item.alt || item.title || ''} className="max-h-[80vh] w-auto rounded-2xl object-contain" />}
            {(item.title || item.caption) && (
              <figcaption className="mt-4 text-center text-white">
                {item.title && <p className="font-display text-lg font-semibold">{item.title}</p>}
                {item.caption && <p className="mt-1 text-sm text-white/70">{item.caption}</p>}
              </figcaption>
            )}
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
