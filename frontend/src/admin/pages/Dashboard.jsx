import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity, Briefcase, CalendarCheck, CalendarClock, Eye, FileUser, FolderKanban, Inbox, Layers, MailPlus, MessagesSquare, MonitorSmartphone, Package, UserCheck, Users,
} from 'lucide-react';
import { PageLoader } from '../../components/ui';
import { api } from '../../services/api';
import { fmtDate, fmtTime12 } from '../../utils/format';
import { AreaChart, BarChart, BreakdownBars, Donut } from '../components/Charts';
import { PageHeader, Panel, StatusPill } from '../components/ui';
import { useAuth } from '../../context/AuthContext';
import { cx } from '../../utils/format';

export const ago = (d) => {
  const s = Math.round((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return fmtDate(d);
};
const nf = (n) => new Intl.NumberFormat('en-IN').format(n || 0);

/** Live "active users right now", refreshed every 15s. */
function LiveCard({ initial }) {
  const [live, setLive] = useState(initial);
  useEffect(() => {
    const t = setInterval(() => api('/admin/live').then(setLive).catch(() => {}), 15000);
    return () => clearInterval(t);
  }, []);
  return (
    <Panel className="relative overflow-hidden p-6">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-medium"><span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" /></span>Active users right now</p>
        <Activity className="h-4 w-4 text-muted" />
      </div>
      <motion.p key={live.total} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 font-display text-6xl font-semibold tracking-tight">{live.total}</motion.p>
      <p className="mt-1 text-xs text-muted">Visitors with the site open in the last 2 minutes</p>
      <ul className="mt-5 space-y-2 text-sm">
        {live.pages.length ? live.pages.slice(0, 4).map((p) => (
          <li key={p.label} className="flex items-center justify-between gap-3"><span className="truncate font-mono text-xs text-muted">{p.label}</span><span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-300">{p.value}</span></li>
        )) : <li className="text-xs text-muted">Nobody is browsing right now.</li>}
      </ul>
    </Panel>
  );
}

function Stat({ label, value, icon: I, to, hint, hot, i = 0 }) {
  const body = (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="group h-full rounded-3xl border border-line bg-card p-5 transition hover:-translate-y-0.5 hover:border-brand/50">
      <div className="flex items-center justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand transition group-hover:bg-brand group-hover:text-white"><I className="h-5 w-5" /></span>
        {hot && <span className="h-2 w-2 rounded-full bg-brand shadow-[0_0_12px] shadow-brand" />}
      </div>
      <p className="mt-5 font-display text-3xl font-semibold">{nf(value)}</p>
      <p className="mt-1 text-sm text-muted">{label}</p>
      {hint && <p className="mt-1 text-xs text-muted/70">{hint}</p>}
    </motion.div>
  );
  return to ? <Link to={to} className="block">{body}</Link> : body;
}

function ListPanel({ title, to, empty, children, count }) {
  return (
    <Panel className="p-6">
      <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">{title}</h2>{to && <Link to={to} className="text-sm text-brand2">View all</Link>}</div>
      {count ? <ul className="divide-y divide-line">{children}</ul> : <p className="py-6 text-center text-sm text-muted">{empty}</p>}
    </Panel>
  );
}

export default function Dashboard() {
  const { admin } = useAuth();
  const [d, setD] = useState(null);
  const [a, setA] = useState(null);
  const [days, setDays] = useState(30);
  const [error, setError] = useState(null);
  useEffect(() => { api('/admin/dashboard').then(setD).catch(setError); }, []);
  useEffect(() => { api('/admin/analytics', { params: { days } }).then(setA).catch(setError); }, [days]);
  if (error) return <p className="text-red-400">{error.message}</p>;
  if (!d || !a) return <PageLoader />;
  const c = d.cards;
  const ac = a.cards;

  const traffic = [
    { label: `Page views (${days}d)`, value: ac.views, icon: Eye, hint: `${nf(ac.viewsToday)} today` },
    { label: `Sessions (${days}d)`, value: ac.sessions, icon: Layers, hint: `${ac.pagesPerSession} pages / session` },
    { label: 'Known visitors', value: ac.visitorsTotal, icon: UserCheck, to: '/admin/visitors', hint: `${nf(ac.visitorsNew)} new · accepted cookies` },
    { label: `Zen conversations (${days}d)`, value: ac.conversations, icon: MessagesSquare, to: '/admin/conversations', hint: `${nf(ac.chatMessages)} messages` },
  ];
  const business = [
    { label: 'Demo bookings', value: c.totalAppointments, icon: CalendarCheck, to: '/admin/appointments' },
    { label: 'Pending bookings', value: c.pendingAppointments, icon: CalendarClock, to: '/admin/appointments?status=requested', hot: c.pendingAppointments > 0 },
    { label: 'Total enquiries', value: c.totalEnquiries, icon: Inbox, to: '/admin/enquiries' },
    { label: 'New enquiries', value: c.newEnquiries, icon: MailPlus, to: '/admin/enquiries?status=new', hot: c.newEnquiries > 0 },
    { label: 'Projects', value: c.totalProjects, icon: FolderKanban, to: '/admin/case-studies' },
    { label: 'Products', value: c.totalProducts, icon: Package, to: '/admin/products' },
    { label: 'Open jobs', value: c.activeJobs, icon: Briefcase, to: '/admin/careers' },
    { label: 'Applications', value: c.totalApplications, icon: FileUser, to: '/admin/applications' },
  ];

  return (
    <>
      <PageHeader
        title={`Welcome back, ${admin?.name?.split(' ')[0] || 'Admin'}`}
        description="Live traffic, visitors, Zen conversations and demo bookings at a glance."
        actions={(
          <div className="flex rounded-full border border-line p-1 text-sm" role="group" aria-label="Date range">
            {[7, 30, 90].map((n) => (
              <button key={n} type="button" onClick={() => setDays(n)} className={cx('rounded-full px-4 py-1.5 transition', days === n ? 'bg-brand text-white' : 'text-muted hover:text-ink')} aria-pressed={days === n}>{n} days</button>
            ))}
          </div>
        )}
      />

      <div className="grid gap-4 lg:grid-cols-4">
        <div className="lg:row-span-2"><LiveCard initial={a.live} /></div>
        <div className="grid grid-cols-2 gap-4 lg:col-span-3 lg:grid-cols-4">
          {traffic.map((s, i) => <Stat key={s.label} {...s} i={i} />)}
        </div>
        <Panel className="p-6 lg:col-span-3">
          <h2 className="mb-4 font-semibold">Traffic, last {days} days</h2>
          <AreaChart labels={a.series.labels} series={[{ label: 'Page views', values: a.series.views, color: '#FF6A00' }, { label: 'Sessions', values: a.series.sessions, color: '#FFB070' }]} />
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <Panel className="p-6 xl:col-span-2"><h2 className="mb-5 font-semibold">Top pages</h2><BreakdownBars raw data={a.topPages} empty="No page views yet" /></Panel>
        <Panel className="p-6"><h2 className="mb-5 flex items-center gap-2 font-semibold"><MonitorSmartphone className="h-4 w-4 text-brand" />Devices</h2><Donut data={a.devices} /></Panel>
        <Panel className="p-6"><h2 className="mb-5 font-semibold">Browsers</h2><Donut data={a.browsers} /></Panel>
        <Panel className="p-6"><h2 className="mb-5 font-semibold">Operating systems</h2><BreakdownBars data={a.os} /></Panel>
        <Panel className="p-6"><h2 className="mb-5 font-semibold">Referrers</h2><BreakdownBars raw data={a.referrers} empty="No referral traffic yet" /></Panel>
        <Panel className="p-6 xl:col-span-2"><h2 className="mb-5 font-semibold">Monthly enquiries &amp; bookings</h2><BarChart months={d.charts.months} series={[{ label: 'Enquiries', values: d.charts.enquiries, color: '#FF6A00' }, { label: 'Bookings', values: d.charts.appointments, color: '#FFB070' }]} height={150} /></Panel>
      </div>

      <h2 className="mb-4 mt-10 font-display text-xl font-semibold">Business</h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {business.map((s, i) => <Stat key={s.label} {...s} i={i} />)}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <ListPanel title="Latest demo bookings" to="/admin/appointments" empty="No bookings yet" count={a.recentBookings.length}>
          {a.recentBookings.map((b) => (
            <li key={b._id}>
              <Link to={`/admin/appointments?q=${b.reference}`} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0"><p className="truncate font-medium">{b.fullName}{b.company && <span className="text-muted"> · {b.company}</span>}</p><p className="truncate text-xs text-muted">{fmtDate(b.date)} · {fmtTime12(b.time)} · {b.purpose}</p></div>
                <StatusPill status={b.status} />
              </Link>
            </li>
          ))}
        </ListPanel>
        <ListPanel title="Latest Zen conversations" to="/admin/conversations" empty="No stored conversations yet" count={a.recentConversations.length}>
          {a.recentConversations.map((cv) => (
            <li key={cv._id}>
              <Link to={`/admin/conversations?open=${cv._id}`} className="block py-3 text-sm">
                <div className="flex items-center justify-between gap-3"><p className="truncate font-medium">{cv.name || 'Anonymous visitor'}</p><span className="shrink-0 text-xs text-muted">{ago(cv.lastMessageAt)}</span></div>
                <p className="mt-0.5 truncate text-xs text-muted">“{cv.preview}” · {cv.messageCount} msgs</p>
              </Link>
            </li>
          ))}
        </ListPanel>
        <ListPanel title="Recent visitors" to="/admin/visitors" empty="No visitors have accepted cookies yet" count={a.recentVisitors.length}>
          {a.recentVisitors.map((v) => (
            <li key={v._id}>
              <Link to={`/admin/visitors?open=${v.visitorId}`} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand/15 text-xs font-semibold text-brand2">{(v.name || '?')[0].toUpperCase()}</span>
                  <div className="min-w-0"><p className="truncate font-medium">{v.name || v.email || `Visitor ${v.visitorId.slice(0, 6)}`}</p><p className="truncate text-xs text-muted">{v.device} · {v.browser} · {v.pageViews} page{v.pageViews === 1 ? '' : 's'}</p></div>
                </div>
                <span className="shrink-0 text-xs text-muted">{ago(v.lastSeen)}</span>
              </Link>
            </li>
          ))}
        </ListPanel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel className="p-6"><h2 className="mb-5 font-semibold">Booking status</h2><BreakdownBars data={d.charts.appointmentStatus} empty="No bookings yet" /></Panel>
        <Panel className="p-6"><h2 className="mb-5 font-semibold">Enquiry sources</h2><BreakdownBars data={d.charts.sources} empty="No enquiries yet" /></Panel>
        <Panel className="p-6"><h2 className="mb-5 flex items-center gap-2 font-semibold"><Users className="h-4 w-4 text-brand" />Popular services</h2><BreakdownBars data={d.charts.services} empty="No service selections yet" /></Panel>
      </div>
    </>
  );
}
