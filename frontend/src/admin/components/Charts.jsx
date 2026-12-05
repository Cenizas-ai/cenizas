import { useState } from 'react';
import { cx } from '../../utils/format';

const monthLabel = (ym) => new Date(`${ym}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'short' });

/** Simple accessible SVG bar chart for monthly series. */
export function BarChart({ months, series, height = 180 }) {
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const w = 100 / months.length;
  return (
    <figure>
      <svg viewBox={`0 0 100 ${height / 3}`} className="w-full" style={{ height }} preserveAspectRatio="none" role="img" aria-label={series.map((s) => `${s.label}: ${s.values.reduce((a, b) => a + b, 0)} in the last 12 months`).join('; ')}>
        {[0.25, 0.5, 0.75].map((g) => <line key={g} x1="0" x2="100" y1={(height / 3) * g} y2={(height / 3) * g} stroke="currentColor" strokeOpacity=".08" strokeWidth=".2" />)}
        {months.map((m, i) => series.map((s, si) => {
          const h = (s.values[i] / max) * (height / 3 - 2);
          const bw = (w * 0.7) / series.length;
          return <rect key={`${m}-${s.label}`} x={i * w + w * 0.15 + si * bw} y={height / 3 - h} width={bw * 0.9} height={h} rx=".6" fill={s.color}><title>{`${monthLabel(m)} — ${s.label}: ${s.values[i]}`}</title></rect>;
        }))}
      </svg>
      <div className="mt-2 grid text-center text-[10px] text-muted" style={{ gridTemplateColumns: `repeat(${months.length}, 1fr)` }}>{months.map((m) => <span key={m}>{monthLabel(m)}</span>)}</div>
      {series.length > 1 && <figcaption className="mt-3 flex gap-4 text-xs text-muted">{series.map((s) => <span key={s.label} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}</span>)}</figcaption>}
    </figure>
  );
}

/** Horizontal bars for categorical breakdowns. */
export function BreakdownBars({ data = [], empty = 'No data yet', raw = false }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <p className="py-8 text-center text-sm text-muted">{empty}</p>;
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label}>
          <div className="mb-1 flex justify-between text-sm"><span className={cx('truncate', raw ? 'font-mono text-xs' : 'capitalize')}>{raw ? d.label : d.label.replace(/-/g, ' ')}</span><span className="text-muted">{d.value}</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-white/5"><div className={cx('h-full rounded-full bg-gradient-to-r from-brand to-brand2')} style={{ width: `${(d.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

const dayLabel = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/** Smooth area chart for daily series (views / sessions), with hover read-out. */
export function AreaChart({ labels, series, height = 220 }) {
  const [hover, setHover] = useState(null);
  const W = 600; const H = height; const pad = 8;
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const x = (i) => pad + (i * (W - pad * 2)) / Math.max(1, labels.length - 1);
  const y = (v) => H - pad - (v / max) * (H - pad * 2 - 10);
  const path = (vals) => vals.map((v, i) => {
    if (i === 0) return `M${x(0)},${y(v)}`;
    const cx1 = (x(i - 1) + x(i)) / 2;
    return `C${cx1},${y(vals[i - 1])} ${cx1},${y(v)} ${x(i)},${y(v)}`;
  }).join(' ');
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * (labels.length - 1));
    setHover(Math.min(labels.length - 1, Math.max(0, i)));
  };
  const step = Math.ceil(labels.length / 7);
  return (
    <figure className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" style={{ height }} preserveAspectRatio="none" onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label={series.map((s) => `${s.label}: ${s.values.reduce((a, b) => a + b, 0)}`).join('; ')}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.label} id={`area-${i}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={s.color} stopOpacity=".35" /><stop offset="1" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {[0.25, 0.5, 0.75, 1].map((g) => <line key={g} x1="0" x2={W} y1={H - pad - g * (H - pad * 2 - 10)} y2={H - pad - g * (H - pad * 2 - 10)} stroke="currentColor" strokeOpacity=".07" vectorEffect="non-scaling-stroke" />)}
        {series.map((s, i) => (
          <g key={s.label}>
            <path d={`${path(s.values)} L${x(labels.length - 1)},${H - pad} L${x(0)},${H - pad} Z`} fill={`url(#area-${i})`} />
            <path d={path(s.values)} fill="none" stroke={s.color} strokeWidth="2.2" vectorEffect="non-scaling-stroke" strokeLinecap="round" className="cz-draw" />
          </g>
        ))}
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad} y2={H - pad} stroke="currentColor" strokeOpacity=".25" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
            {series.map((s) => <circle key={s.label} cx={x(hover)} cy={y(s.values[hover])} r="4" fill={s.color} stroke="var(--card)" strokeWidth="2" vectorEffect="non-scaling-stroke" />)}
          </g>
        )}
      </svg>
      {hover !== null && (
        <div className="pointer-events-none absolute top-0 rounded-xl border border-line bg-card px-3 py-2 text-xs shadow-soft" style={{ left: `clamp(0px, calc(${(x(hover) / W) * 100}% - 60px), calc(100% - 130px))` }}>
          <p className="font-medium">{dayLabel(labels[hover])}</p>
          {series.map((s) => <p key={s.label} className="mt-0.5 flex items-center gap-1.5 text-muted"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}: <b className="text-ink">{s.values[hover]}</b></p>)}
        </div>
      )}
      <div className="mt-2 flex justify-between text-[10px] text-muted">{labels.filter((_, i) => (labels.length - 1 - i) % step === 0).map((l) => <span key={l}>{dayLabel(l)}</span>)}</div>
      <figcaption className="mt-3 flex gap-4 text-xs text-muted">{series.map((s) => <span key={s.label} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}</span>)}</figcaption>
    </figure>
  );
}

const DONUT = ['#FF6A00', '#FFB070', '#C94F00', '#FFD3B0', '#8A3A00', '#FF8A36'];
/** Donut with legend for small categorical breakdowns (devices, browsers). */
export function Donut({ data = [], empty = 'No data yet' }) {
  const total = data.reduce((a, d) => a + d.value, 0);
  if (!total) return <p className="py-8 text-center text-sm text-muted">{empty}</p>;
  let acc = 0;
  const R = 15.915; // circumference = 100
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 42 42" className="h-24 w-24 shrink-0 -rotate-90" role="img" aria-label={data.map((d) => `${d.label} ${Math.round((d.value / total) * 100)}%`).join(', ')}>
        <circle cx="21" cy="21" r={R} fill="none" stroke="currentColor" strokeOpacity=".06" strokeWidth="6" />
        {data.map((d, i) => {
          const pct = (d.value / total) * 100;
          const el = <circle key={d.label} cx="21" cy="21" r={R} fill="none" stroke={DONUT[i % DONUT.length]} strokeWidth="6" strokeDasharray={`${Math.max(0, pct - 0.6)} ${100 - pct + 0.6}`} strokeDashoffset={-acc} />;
          acc += pct;
          return el;
        })}
      </svg>
      <ul className="min-w-0 flex-1 space-y-2 text-sm">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: DONUT[i % DONUT.length] }} /><span className="truncate">{d.label}</span></span>
            <span className="shrink-0 text-muted">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
