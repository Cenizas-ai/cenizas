import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import BookingCalendar from '../components/BookingCalendar';
import { Badge, Button, ErrorState, PageLoader, Section } from '../components/ui';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../hooks/useSeo';
import { api } from '../services/api';
import { fmtDate, fmtTime12 } from '../utils/format';

const STATUS_COPY = {
  requested: 'Awaiting confirmation from our team',
  confirmed: 'Confirmed',
  rescheduled: 'Rescheduled and confirmed',
  cancelled: 'Cancelled',
  completed: 'Completed',
  'no-show': 'Missed',
};

export default function ManageBooking() {
  const [params] = useSearchParams();
  const ref = params.get('ref');
  const token = params.get('token');
  const { settings } = useSite();
  const [appt, setAppt] = useState(null);
  const [state, setState] = useState({ loading: true, error: null, busy: false, message: '' });
  const [mode, setMode] = useState(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  useSeo({ title: 'Manage your booking', noindex: true });

  useEffect(() => {
    api('/appointments/manage', { params: { ref, token } })
      .then((a) => { setAppt(a); setState((s) => ({ ...s, loading: false })); })
      .catch((error) => setState((s) => ({ ...s, loading: false, error })));
  }, [ref, token]);

  const act = async (path, body, message) => {
    setState((s) => ({ ...s, busy: true, message: '', error: null }));
    try {
      const a = await api(`/appointments/manage/${path}`, { method: 'POST', body: { ref, token, ...body } });
      setAppt(a); setMode(null); setState((s) => ({ ...s, busy: false, message }));
    } catch (error) { setState((s) => ({ ...s, busy: false, actionError: error.message })); }
  };

  if (state.loading) return <PageLoader />;
  const active = appt && !['cancelled', 'completed', 'no-show'].includes(appt.status);

  return (
    <Section className="pt-36">
      <div className="container-x max-w-3xl">
        <h1 className="h-display text-4xl sm:text-5xl">Manage your booking</h1>
        {state.error && <ErrorState error={state.error.status === 404 ? { message: 'We could not find that booking. Please use the link from your confirmation email.' } : state.error} className="mt-10" />}
        {appt && (
          <div className="card mt-10 p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted">Reference <strong className="text-ink">{appt.reference}</strong></p>
              <Badge>{STATUS_COPY[appt.status] || appt.status}</Badge>
            </div>
            <p className="mt-6 font-display text-3xl font-semibold">{fmtDate(appt.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p className="mt-1 text-xl text-brand2">{fmtTime12(appt.time)} IST</p>
            <p className="mt-4 text-muted">{appt.purpose}{appt.interest ? ` · ${appt.interest}` : ''}</p>
            {appt.meetingLink && <Button href={appt.meetingLink} className="mt-6">Join meeting</Button>}
            {state.message && <p role="status" className="mt-6 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{state.message}</p>}
            {state.actionError && <p role="alert" className="mt-6 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">{state.actionError}</p>}
            {active && !mode && (
              <div className="mt-8 flex flex-wrap gap-3">
                <Button variant="secondary" onClick={() => setMode('reschedule')}>Request a new time</Button>
                <Button variant="ghost" onClick={() => setMode('cancel')}>Cancel booking</Button>
              </div>
            )}
            {mode === 'cancel' && (
              <div className="mt-8 rounded-2xl border border-line p-5">
                <p className="font-medium">Cancel this booking?</p>
                <p className="mt-1 text-sm text-muted">This frees the slot. You can book a new time later.</p>
                <div className="mt-4 flex gap-3"><Button loading={state.busy} onClick={() => act('cancel', {}, 'Your booking has been cancelled.')}>Yes, cancel</Button><Button variant="secondary" onClick={() => setMode(null)}>Keep booking</Button></div>
              </div>
            )}
            {mode === 'reschedule' && (
              <div className="mt-8 space-y-5">
                <BookingCalendar booking={settings?.booking} date={date} time={time} onDate={setDate} onTime={setTime} />
                <div className="flex gap-3">
                  <Button disabled={!date || !time} loading={state.busy} onClick={() => act('reschedule', { date, time }, 'New time requested. Our team will confirm it by email.')}>Request this time</Button>
                  <Button variant="secondary" onClick={() => setMode(null)}>Back</Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Section>
  );
}
