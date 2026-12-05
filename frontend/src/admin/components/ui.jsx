import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, CircleCheck, CircleX, Search, X } from 'lucide-react';
import { Button } from '../../components/ui';
import { cx } from '../../utils/format';

/* ---------- Toasts ---------- */
const ToastCtx = createContext(() => {});
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex w-80 flex-col gap-2" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={cx('flex items-start gap-3 rounded-2xl border bg-card px-4 py-3 text-sm shadow-soft', t.type === 'error' ? 'border-red-500/40' : 'border-emerald-500/40')}>
              {t.type === 'error' ? <CircleX className="h-4 w-4 shrink-0 text-red-400" /> : <CircleCheck className="h-4 w-4 shrink-0 text-emerald-400" />}
              <span>{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);

/* ---------- Modal ---------- */
export function Modal({ open, onClose, title, children, size = 'md', footer }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.activeElement;
    ref.current?.focus();
    return () => { window.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, [open, onClose]);
  const width = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl', xl: 'max-w-6xl' }[size];
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm sm:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
          <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className={cx('my-auto w-full rounded-3xl border border-line bg-card shadow-soft outline-none', width)}>
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <h2 className="font-display text-lg font-semibold">{title}</h2>
              <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-white/5 hover:text-ink" aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <div className="max-h-[75vh] overflow-y-auto p-6">{children}</div>
            {footer && <div className="flex justify-end gap-3 border-t border-line px-6 py-4">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Confirm({ open, title = 'Are you sure?', message, confirmLabel = 'Delete', onConfirm, onClose, busy }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm" footer={<><Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button><Button size="sm" className="bg-red-600 hover:bg-red-500" loading={busy} onClick={onConfirm}>{confirmLabel}</Button></>}>
      <p className="text-muted">{message}</p>
    </Modal>
  );
}

/* ---------- Layout bits ---------- */
export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder = 'Search…' }) {
  const [v, setV] = useState(value || '');
  useEffect(() => setV(value || ''), [value]);
  useEffect(() => { const t = setTimeout(() => { if (v !== (value || '')) onChange(v); }, 350); return () => clearTimeout(t); }, [v]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="relative w-full sm:w-64">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="field h-10 rounded-full py-0 pl-10" />
    </div>
  );
}

export function FilterSelect({ value, onChange, options, label }) {
  return (
    <select value={value || ''} onChange={(e) => onChange(e.target.value)} aria-label={label} className="field h-10 w-auto rounded-full py-0 pr-8">
      <option value="">{label}: All</option>
      {options.map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
    </select>
  );
}

export function Pagination({ page, pages, total, onPage }) {
  if (!total) return null;
  return (
    <div className="flex items-center justify-between gap-4 border-t border-line px-4 py-3 text-sm text-muted">
      <span>{total} record{total === 1 ? '' : 's'}</span>
      <div className="flex items-center gap-2">
        <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className="grid h-8 w-8 place-items-center rounded-full border border-line disabled:opacity-30" aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
        <span>Page {page} of {pages}</span>
        <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} className="grid h-8 w-8 place-items-center rounded-full border border-line disabled:opacity-30" aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

const PILL = {
  new: 'bg-sky-500/15 text-sky-300', requested: 'bg-amber-500/15 text-amber-300', reviewing: 'bg-amber-500/15 text-amber-300', 'in-progress': 'bg-amber-500/15 text-amber-300',
  confirmed: 'bg-emerald-500/15 text-emerald-300', rescheduled: 'bg-violet-500/15 text-violet-300', shortlisted: 'bg-violet-500/15 text-violet-300', interview: 'bg-violet-500/15 text-violet-300',
  responded: 'bg-emerald-500/15 text-emerald-300', completed: 'bg-emerald-500/15 text-emerald-300', hired: 'bg-emerald-500/15 text-emerald-300', published: 'bg-emerald-500/15 text-emerald-300',
  cancelled: 'bg-zinc-500/20 text-zinc-300', closed: 'bg-zinc-500/20 text-zinc-300', rejected: 'bg-red-500/15 text-red-300', spam: 'bg-red-500/15 text-red-300', 'no-show': 'bg-red-500/15 text-red-300', draft: 'bg-zinc-500/20 text-zinc-300',
};
export function StatusPill({ status }) {
  return <span className={cx('inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize', PILL[status] || 'bg-white/10 text-muted')}>{status}</span>;
}

export function Table({ columns, rows, onRowClick, empty = 'No records found', loading }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
          <tr>{columns.map((c) => <th key={c.key} scope="col" className={cx('px-4 py-3 font-medium', c.className)}>{c.label}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {loading && !rows.length && Array.from({ length: 5 }, (_, i) => <tr key={i}><td colSpan={columns.length} className="px-4 py-4"><div className="h-4 animate-pulse rounded bg-card2" /></td></tr>)}
          {!loading && !rows.length && <tr><td colSpan={columns.length} className="px-4 py-12 text-center text-muted">{empty}</td></tr>}
          {rows.map((r) => (
            <tr key={r._id} onClick={onRowClick ? () => onRowClick(r) : undefined} className={cx('transition', onRowClick && 'cursor-pointer hover:bg-white/[0.03]')}>
              {columns.map((c) => <td key={c.key} className={cx('px-4 py-3.5 align-middle', c.className)}>{c.render ? c.render(r) : r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Panel({ className, children, ...rest }) {
  return <div className={cx('rounded-3xl border border-line bg-card', className)} {...rest}>{children}</div>;
}
