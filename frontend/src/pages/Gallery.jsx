import { useState } from 'react';
import { Play } from 'lucide-react';
import { PageHero } from '../components/blocks';
import Lightbox from '../components/Lightbox';
import { Button, EmptyState, ErrorState, Reveal, Section, Skeleton } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';
import { cx } from '../utils/format';

export const GALLERY_CATEGORIES = ['Company Events', 'Team', 'Office Activities', 'Workshops', 'Product Demonstrations', 'Behind the Scenes'];

export default function Gallery() {
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState(24);
  const [idx, setIdx] = useState(null);
  const { data, loading, error, reload } = useFetch('/gallery', { params: { category, limit } });
  const items = data?.items || [];
  useSeo({ title: 'Gallery', description: 'Photos and videos from CENIZAS — company events, our team, office activities, workshops, product demonstrations and behind-the-scenes moments.' });

  return (
    <>
      <PageHero eyebrow="Gallery" title={<>Inside <span className="text-gradient">CENIZAS.</span></>} description="Company events, team moments, workshops, product demonstrations and the behind-the-scenes life of our team." compact />
      <Section className="pt-12">
        <div className="container-x">
          <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <div className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
              {['', ...GALLERY_CATEGORIES].map((c) => (
                <button key={c || 'all'} type="button" onClick={() => { setCategory(c); setLimit(24); }} className={cx('rounded-full border px-4 py-2 text-sm transition', category === c ? 'border-brand bg-brand text-white' : 'border-line text-muted hover:text-ink')}>{c || 'All'}</button>
              ))}
            </div>
          </div>
          {error && <ErrorState error={error} onRetry={reload} className="mt-12" />}
          {!loading && !error && !items.length && <EmptyState title="No photos yet" icon="Image" className="mt-12">Photos and videos from our events and team will appear here.</EmptyState>}
          <div className="mt-12 columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
            {loading && !items.length && Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className={cx('mb-4', i % 3 ? 'h-64' : 'h-96')} />)}
            {items.map((g, i) => (
              <Reveal key={g._id} delay={(i % 4) * 0.04} className="mb-4 break-inside-avoid">
                <button type="button" onClick={() => setIdx(i)} className="group relative block w-full overflow-hidden rounded-2xl border border-line text-left" aria-label={`Open ${g.title}`}>
                  {g.type === 'video' ? (
                    <div className="relative">
                      {g.thumbnail ? <img src={g.thumbnail} alt="" loading="lazy" className="w-full" /> : <video src={g.url} muted preload="metadata" className="w-full" />}
                      <span className="absolute inset-0 grid place-items-center"><span className="grid h-14 w-14 place-items-center rounded-full bg-brand/90 text-white"><Play className="ml-0.5 h-6 w-6" /></span></span>
                    </div>
                  ) : (
                    <img src={g.thumbnail || g.url} alt={g.title} loading="lazy" width={g.width} height={g.height} className="w-full transition duration-700 group-hover:scale-105" />
                  )}
                  <div className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/85 to-transparent p-5 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <p className="font-display font-semibold text-white">{g.title}</p>
                    <p className="text-xs text-white/70">{g.category}{g.event?.title ? ` · ${g.event.title}` : ''}</p>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
          {data && data.total > items.length && <div className="mt-10 text-center"><Button variant="secondary" loading={loading} onClick={() => setLimit((l) => l + 24)}>Load more</Button></div>}
        </div>
      </Section>
      <Lightbox items={items} index={idx} onClose={() => setIdx(null)} onIndex={setIdx} />
    </>
  );
}
