import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, MapPin, Play } from 'lucide-react';
import HeroBackdrop from '../components/HeroBackdrop';
import Lightbox from '../components/Lightbox';
import { Badge, ErrorState, PageLoader, Reveal, Section, SectionHeading } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';
import { fmtDate } from '../utils/format';
import { renderMarkdown } from '../utils/markdown';
import NotFound from './NotFound';

export default function EventDetail() {
  const { slug } = useParams();
  const { data: e, loading, error, reload } = useFetch(`/events/${slug}`);
  const [idx, setIdx] = useState(null);
  useSeo({
    title: e?.seo?.title || e?.title, description: e?.seo?.description || e?.summary, image: e?.coverImage,
    jsonLd: e && { '@context': 'https://schema.org', '@type': 'Event', name: e.title, startDate: e.date, endDate: e.endDate, description: e.summary, image: e.coverImage, location: e.location ? { '@type': 'Place', name: e.location } : undefined, organizer: { '@type': 'Organization', name: 'CENIZAS AI Technology Pvt. Ltd.' } },
  });
  if (loading && !e) return <PageLoader />;
  if (error?.status === 404) return <NotFound />;
  if (error) return <div className="container-x pt-40"><ErrorState error={error} onRetry={reload} /></div>;
  const media = [...(e.images || []).map((m) => ({ ...m, type: 'image' })), ...(e.videos || []).map((m) => ({ ...m, type: 'video' }))].filter((m) => m.url);

  return (
    <>
      <section className="dark relative isolate flex min-h-[70vh] items-end overflow-hidden bg-bg pb-16 pt-36 text-ink">
        <HeroBackdrop posterUrl={e.coverImage} intensity={0.6} />
        <div className="container-x relative">
          <Link to="/events" className="mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> All events</Link>
          <Badge>{e.category}</Badge>
          <h1 className="h-display mt-5 max-w-5xl text-4xl sm:text-6xl">{e.title}</h1>
          <div className="mt-6 flex flex-wrap gap-6 text-muted">
            <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-brand" />{fmtDate(e.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}{e.endDate && ` – ${fmtDate(e.endDate)}`}</span>
            {e.location && <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand" />{e.location}</span>}
          </div>
        </div>
      </section>
      <Section>
        <div className="container-x max-w-3xl">
          {e.summary && <p className="text-2xl leading-relaxed text-ink">{e.summary}</p>}
          {e.description && <div className="prose-cz mt-8" dangerouslySetInnerHTML={{ __html: renderMarkdown(e.description) }} />}
        </div>
      </Section>
      {media.length > 0 && (
        <Section className="bg-bg2">
          <div className="container-x">
            <SectionHeading eyebrow="Photos & videos" title="From the event." />
            <div className="mt-12 columns-1 gap-4 sm:columns-2 lg:columns-3">
              {media.map((m, i) => (
                <Reveal key={m.url} className="mb-4 break-inside-avoid">
                  <button type="button" onClick={() => setIdx(i)} className="group relative block w-full overflow-hidden rounded-2xl border border-line">
                    {m.type === 'video' ? (
                      <><video src={m.url} muted preload="metadata" className="w-full" /><span className="absolute inset-0 grid place-items-center bg-black/30"><Play className="h-12 w-12 text-white" /></span></>
                    ) : <img src={m.url} alt={m.alt || e.title} loading="lazy" className="w-full transition duration-700 group-hover:scale-105" />}
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
          <Lightbox items={media.map((m) => ({ ...m, title: m.alt }))} index={idx} onClose={() => setIdx(null)} onIndex={setIdx} />
        </Section>
      )}
    </>
  );
}
