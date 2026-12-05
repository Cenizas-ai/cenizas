import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import { PageHero } from '../components/blocks';
import { Badge, CardSkeletons, EmptyState, ErrorState, Img, Reveal, Section } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';
import { cx, fmtDate } from '../utils/format';

export const EVENT_CATEGORIES = ['Company Event', 'Workshop', 'Technical Session', 'Team Activity', 'Product Launch', 'Conference', 'Celebration'];

export default function Events() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const { data, loading, error, reload } = useFetch('/events', { params: { category, limit: 50 } });
  const items = data?.items || [];
  const today = new Date(new Date().toDateString());
  const upcoming = items.filter((e) => new Date(e.date) >= today).reverse();
  const past = items.filter((e) => new Date(e.date) < today);
  useSeo({ title: 'Events', description: 'Company events, workshops, technical sessions, product launches and celebrations at CENIZAS.' });

  const Card = ({ e, i }) => (
    <Reveal delay={(i % 3) * 0.06} className="h-full">
      <Link to={`/events/${e.slug}`} className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-1">
        <div className="relative overflow-hidden">
          <Img src={e.coverImage} alt={e.title} fallbackLabel={e.category} className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-105" />
          <div className="absolute left-4 top-4 rounded-2xl bg-black/60 px-3 py-2 text-center text-white backdrop-blur">
            <p className="font-display text-2xl font-bold leading-none">{new Date(e.date).getDate()}</p>
            <p className="text-[10px] uppercase tracking-wider">{fmtDate(e.date, { month: 'short', year: 'numeric' })}</p>
          </div>
        </div>
        <div className="flex flex-1 flex-col p-7">
          <Badge className="self-start">{e.category}</Badge>
          <h3 className="mt-4 text-xl font-semibold leading-snug group-hover:text-brand2">{e.title}</h3>
          {e.summary && <p className="mt-3 line-clamp-3 flex-1 text-sm text-muted">{e.summary}</p>}
          <div className="mt-6 flex items-center justify-between text-xs text-muted">
            <span className="flex items-center gap-1.5">{e.location && <><MapPin className="h-3.5 w-3.5 text-brand" />{e.location}</>}</span>
            <ArrowUpRight className="h-4 w-4 text-brand" />
          </div>
        </div>
      </Link>
    </Reveal>
  );

  return (
    <>
      <PageHero eyebrow="Events" title={<>Moments That <span className="text-gradient">Move Us Forward.</span></>} description="Company events, workshops, technical sessions, team activities, product launches, conferences and celebrations." compact />
      <Section className="pt-12">
        <div className="container-x">
          <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <div className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
              {['', ...EVENT_CATEGORIES].map((c) => (
                <button key={c || 'all'} type="button" onClick={() => setParams(c ? { category: c } : {})} className={cx('rounded-full border px-4 py-2 text-sm transition', category === c ? 'border-brand bg-brand text-white' : 'border-line text-muted hover:text-ink')}>{c || 'All events'}</button>
              ))}
            </div>
          </div>
          {loading && !items.length && <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"><CardSkeletons count={3} className="h-96" /></div>}
          {error && <ErrorState error={error} onRetry={reload} className="mt-12" />}
          {!loading && !error && !items.length && <EmptyState title="No events published yet" icon="CalendarDays" className="mt-12">Our events, workshops and celebrations will appear here.</EmptyState>}
          {upcoming.length > 0 && (
            <div className="mt-14">
              <h2 className="flex items-center gap-2 font-display text-2xl font-semibold"><CalendarDays className="h-5 w-5 text-brand" /> Upcoming</h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{upcoming.map((e, i) => <Card key={e._id} e={e} i={i} />)}</div>
            </div>
          )}
          {past.length > 0 && (
            <div className="mt-14">
              {upcoming.length > 0 && <h2 className="font-display text-2xl font-semibold">Past events</h2>}
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{past.map((e, i) => <Card key={e._id} e={e} i={i} />)}</div>
            </div>
          )}
        </div>
      </Section>
    </>
  );
}
