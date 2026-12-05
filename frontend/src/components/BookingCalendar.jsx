import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../services/api';
import { cx, fmtTime12, toISODate } from '../utils/format';
import { Spinner } from './ui';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Month calendar + live slot availability from the booking API. */
export default function BookingCalendar({ booking, date, time, onDate, onTime, error }) {
  const today = useMemo(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }, []);
  const maxDate = useMemo(() => { const d = new Date(today); d.setDate(d.getDate() + (booking?.maxDaysAhead || 45)); return d; }, [today, booking?.maxDaysAhead]);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [avail, setAvail] = useState({ loading: false, slots: [], reason: '' });
  const working = booking?.workingDays || [1, 2, 3, 4, 5];
  const blocked = new Set(booking?.blockedDates || []);

  useEffect(() => {
    if (!date) return undefined;
    const ctrl = new AbortController();
    setAvail({ loading: true, slots: [], reason: '' });
    api('/appointments/availability', { params: { date }, signal: ctrl.signal })
      .then((r) => setAvail({ loading: false, slots: r.slots || [], reason: r.reason || '', timezone: r.timezone, slotMinutes: r.slotMinutes }))
      .catch((e) => { if (e.name !== 'AbortError') setAvail({ loading: false, slots: [], reason: e.message }); });
    return () => ctrl.abort();
  }, [date]);

  const cells = useMemo(() => {
    const first = new Date(month);
    const start = new Date(first); start.setDate(1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  }, [month]);

  const disabled = (d) => d < today || d > maxDate || !working.includes(d.getDay()) || blocked.has(toISODate(d));
  const canPrev = month > new Date(today.getFullYear(), today.getMonth(), 1);
  const canNext = new Date(month.getFullYear(), month.getMonth() + 1, 1) <= maxDate;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className={cx('rounded-2xl border bg-bg2 p-4', error ? 'border-red-500/60' : 'border-line')}>
        <div className="mb-3 flex items-center justify-between">
          <button type="button" disabled={!canPrev} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/5 disabled:opacity-30" aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></button>
          <p className="font-display font-semibold" aria-live="polite">{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
          <button type="button" disabled={!canNext} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/5 disabled:opacity-30" aria-label="Next month"><ChevronRight className="h-4 w-4" /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted">{WEEKDAYS.map((w) => <span key={w} className="py-1">{w}</span>)}</div>
        <div className="grid grid-cols-7 gap-1" role="grid" aria-label="Choose a date">
          {cells.map((d) => {
            const iso = toISODate(d);
            const inMonth = d.getMonth() === month.getMonth();
            const off = disabled(d);
            const selected = iso === date;
            return (
              <button
                key={iso}
                type="button"
                disabled={off}
                onClick={() => { onDate(iso); onTime(''); }}
                aria-pressed={selected}
                aria-label={d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                className={cx(
                  'aspect-square rounded-xl text-sm transition',
                  !inMonth && 'invisible',
                  off ? 'cursor-not-allowed text-muted/35' : !selected && 'hover:bg-brand/15 hover:text-ink',
                  selected && 'bg-brand font-semibold text-white hover:bg-brand',
                  iso === toISODate(today) && !selected && 'ring-1 ring-brand/50'
                )}
              >
                {d.getDate()}
              </button>
            );
          })}
        </div>
        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      </div>
      <div>
        <p className="label">Available times {avail.timezone && <span className="font-normal text-muted">({avail.timezone === 'Asia/Kolkata' ? 'IST' : avail.timezone})</span>}</p>
        {!date && <p className="rounded-2xl border border-dashed border-line px-4 py-10 text-center text-sm text-muted">Select a date to see available times.</p>}
        {date && avail.loading && <div className="grid place-items-center py-10"><Spinner /></div>}
        {date && !avail.loading && (avail.reason || !avail.slots.length) && <p className="rounded-2xl border border-line px-4 py-6 text-center text-sm text-muted">{avail.reason || 'No times available on this date.'}</p>}
        {date && !avail.loading && avail.slots.length > 0 && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Available times">
            {avail.slots.map((s) => (
              <button
                key={s.time}
                type="button"
                role="radio"
                aria-checked={time === s.time}
                disabled={!s.available}
                onClick={() => onTime(s.time)}
                className={cx(
                  'rounded-xl border px-3 py-3 text-sm font-medium transition',
                  !s.available && 'cursor-not-allowed border-line text-muted/40 line-through',
                  s.available && time !== s.time && 'border-line hover:border-brand hover:text-brand2',
                  time === s.time && 'border-brand bg-brand text-white'
                )}
              >
                {fmtTime12(s.time)}
              </button>
            ))}
          </div>
        )}
        {avail.slotMinutes && date && !avail.loading && avail.slots.length > 0 && <p className="mt-3 text-xs text-muted">Meetings last about {avail.slotMinutes} minutes.</p>}
      </div>
    </div>
  );
}
