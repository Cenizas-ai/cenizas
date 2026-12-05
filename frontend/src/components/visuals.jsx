import { motion, useReducedMotion } from 'framer-motion';
import { Bot, CheckCircle2, Sparkles } from 'lucide-react';
import ZenCharacter from './ZenCharacter';
import { cx } from '../utils/format';

/*
 * Decorative, illustrative UI mockups used in place of stock photography.
 * They carry no data or claims: bars and lines are abstract shapes. All are aria-hidden.
 */

const bar = (i, reduce) => ({
  initial: reduce ? false : { scaleY: 0 },
  whileInView: { scaleY: 1 },
  viewport: { once: true },
  transition: { duration: 1, delay: 0.3 + i * 0.07, ease: [0.16, 1, 0.3, 1] },
});

export function BrowserFrame({ children, className, title = 'app.cenizas' }) {
  return (
    <div className={cx('overflow-hidden rounded-2xl border border-white/10 bg-[#0f0d0b] shadow-[0_40px_100px_-30px_rgba(0,0,0,.9)]', className)} aria-hidden="true">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 h-5 flex-1 rounded-md bg-white/5 px-3 text-[10px] leading-5 text-white/40">{title}</span>
      </div>
      {children}
    </div>
  );
}

/** Abstract analytics dashboard. */
export function DashboardMock({ className, accent = '#FF6A00' }) {
  const reduce = useReducedMotion();
  const heights = [38, 62, 48, 80, 56, 92, 70, 84, 64, 96];
  return (
    <BrowserFrame className={className}>
      <div className="grid grid-cols-[56px_1fr] text-white">
        <div className="space-y-3 border-r border-white/10 p-3">
          <div className="h-7 w-7 rounded-lg" style={{ background: accent }} />
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className={cx('h-7 w-7 rounded-lg', i === 1 ? 'bg-white/15' : 'bg-white/5')} />)}
        </div>
        <div className="space-y-3 p-4">
          <div className="flex items-center justify-between"><div className="h-3 w-28 rounded bg-white/20" /><div className="h-6 w-16 rounded-full" style={{ background: `${accent}33` }} /></div>
          <div className="grid grid-cols-3 gap-2.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-xl border border-white/10 bg-white/[.03] p-2.5">
                <div className="h-2 w-10 rounded bg-white/15" />
                <div className="mt-2 h-4 w-14 rounded" style={{ background: i === 0 ? accent : 'rgba(255,255,255,.25)' }} />
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[.03] p-3">
            <div className="flex h-24 items-end gap-1.5">
              {heights.map((h, i) => (
                <motion.div key={i} {...bar(i, reduce)} className="flex-1 origin-bottom rounded-t-[4px]" style={{ height: `${h}%`, background: i === heights.length - 1 ? accent : i % 3 === 0 ? `${accent}99` : 'rgba(255,255,255,.14)' }} />
              ))}
            </div>
          </div>
          <div className="space-y-2">
            {[70, 54, 82].map((w, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-full bg-white/10" />
                <div className="h-2 rounded bg-white/15" style={{ width: `${w}%` }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </BrowserFrame>
  );
}

/** Code editor with lines that "type" in. */
export function CodeMock({ className }) {
  const reduce = useReducedMotion();
  const lines = [
    [['#ff8a36', 18], ['#f5f3ef', 30], ['#7dd3fc', 22]],
    [['#a7a29d', 12], ['#ffc46b', 40]],
    [['#ff8a36', 14], ['#f5f3ef', 22], ['#86efac', 34]],
    [['#a7a29d', 20], ['#7dd3fc', 26]],
    [['#ff8a36', 10], ['#f5f3ef', 44]],
    [['#86efac', 30], ['#a7a29d', 18]],
    [['#ff8a36', 16], ['#ffc46b', 28], ['#f5f3ef', 12]],
    [['#a7a29d', 24]],
    [['#7dd3fc', 20], ['#f5f3ef', 36]],
  ];
  return (
    <BrowserFrame className={className} title="automation.ts">
      <div className="space-y-2.5 p-5 font-mono">
        {lines.map((segs, i) => (
          <motion.div key={i} className="flex items-center gap-2" style={{ paddingLeft: `${(i % 3) * 14}px` }} initial={reduce ? false : { opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.12, duration: 0.5 }}>
            <span className="w-4 text-right text-[9px] text-white/25">{i + 1}</span>
            {segs.map(([c, w], j) => <span key={j} className="h-2 rounded-sm" style={{ width: `${w}%`, background: c, opacity: 0.8 }} />)}
          </motion.div>
        ))}
        <div className="flex items-center gap-2 pt-1"><span className="w-4" /><span className="h-3.5 w-1.5 animate-pulse bg-brand" /></div>
      </div>
    </BrowserFrame>
  );
}

/** Phone with an app UI. */
export function PhoneMock({ className, accent = '#FF6A00' }) {
  return (
    <div className={cx('rounded-[2.2rem] border border-white/15 bg-[#0f0d0b] p-2.5 shadow-[0_40px_100px_-30px_rgba(0,0,0,.9)]', className)} aria-hidden="true">
      <div className="overflow-hidden rounded-[1.7rem] bg-[#15120f]">
        <div className="mx-auto mt-2 h-4 w-20 rounded-full bg-black" />
        <div className="space-y-3 p-4">
          <div className="h-2.5 w-20 rounded bg-white/25" />
          <div className="rounded-2xl p-4" style={{ background: `linear-gradient(135deg, ${accent}, #ffb070)` }}>
            <div className="h-2 w-12 rounded bg-white/60" /><div className="mt-2 h-5 w-24 rounded bg-white/90" />
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl bg-white/[.04] p-2.5">
              <div className="h-8 w-8 rounded-lg" style={{ background: i === 0 ? `${accent}55` : 'rgba(255,255,255,.08)' }} />
              <div className="flex-1 space-y-1.5"><div className="h-2 w-3/4 rounded bg-white/20" /><div className="h-1.5 w-1/2 rounded bg-white/10" /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Glass chat card featuring Zen. */
export function ZenChatCard({ className, text = 'Hi, I’m Zen! How can I help your business today?' }) {
  return (
    <div className={cx('glass flex items-start gap-3 rounded-2xl p-3.5 pr-5 shadow-soft', className)} aria-hidden="true">
      <span className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-brand/40 bg-card2"><ZenCharacter variant="head" animated={false} className="h-full w-full" title="" /></span>
      <div>
        <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">Zen <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /><span className="font-normal text-muted">online</span></p>
        <p className="mt-0.5 max-w-[15rem] text-[13px] leading-snug text-muted">{text}</p>
      </div>
    </div>
  );
}

/** Small status card ("automation running"). */
export function StatusCard({ className, label = 'Workflow automated', icon: I = CheckCircle2 }) {
  const reduce = useReducedMotion();
  return (
    <div className={cx('glass w-56 rounded-2xl p-4 shadow-soft', className)} aria-hidden="true">
      <div className="flex items-center gap-2.5">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500/15 text-emerald-400"><I className="h-4 w-4" /></span>
        <p className="text-[13px] font-semibold text-ink">{label}</p>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-brand to-[#ffc46b]" initial={reduce ? false : { width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 2.4, delay: 1.2, ease: 'easeInOut' }} />
      </div>
    </div>
  );
}

export function AIChip({ className }) {
  return (
    <div className={cx('glass inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-ink shadow-soft', className)} aria-hidden="true">
      <span className="grid h-6 w-6 place-items-center rounded-full bg-brand text-white"><Sparkles className="h-3.5 w-3.5" /></span>
      AI-powered
      <Bot className="h-3.5 w-3.5 text-brand2" />
    </div>
  );
}
