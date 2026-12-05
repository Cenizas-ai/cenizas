import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';
import { PageHero } from '../components/blocks';
import { Badge, Button, CardSkeletons, EmptyState, ErrorState, Img, Reveal, Section } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';
import { cx, fmtDate } from '../utils/format';

export const INSIGHT_CATEGORIES = ['Artificial Intelligence', 'Software Development', 'Cloud Computing', 'Automation', 'Business Technology', 'SaaS Innovation'];

export function InsightCard({ post, index = 0 }) {
  return (
    <Reveal delay={(index % 3) * 0.06} className="h-full">
      <Link to={`/insights/${post.slug}`} className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-1">
        <div className="overflow-hidden"><Img src={post.featuredImage} alt={post.title} fallbackLabel={post.category} className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-105" /></div>
        <div className="flex flex-1 flex-col p-7">
          <div className="flex items-center gap-3 text-xs text-muted"><Badge>{post.category}</Badge>{post.publishedAt && <time dateTime={post.publishedAt}>{fmtDate(post.publishedAt)}</time>}</div>
          <h3 className="mt-5 text-xl font-semibold leading-snug transition group-hover:text-brand2">{post.title}</h3>
          {post.excerpt && <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{post.excerpt}</p>}
          <div className="mt-6 flex items-center justify-between text-xs text-muted">
            <span>{post.author?.name || post.authorName}{post.readingMinutes ? ` · ${post.readingMinutes} min read` : ''}</span>
            <ArrowUpRight className="h-4 w-4 text-brand transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </div>
        </div>
      </Link>
    </Reveal>
  );
}

export default function Insights() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const page = Number(params.get('page')) || 1;
  const [q, setQ] = useState(params.get('q') || '');
  const { data, loading, error, reload } = useFetch('/insights', { params: { category, page, limit: 9, q: params.get('q') || undefined } });
  const items = data?.items || [];
  useSeo({ title: 'Insights', description: 'Technology insights from CENIZAS on artificial intelligence, software development, cloud computing, automation and SaaS innovation.' });

  useEffect(() => { setQ(params.get('q') || ''); }, [params]);
  const update = (next) => { const p = new URLSearchParams(params); Object.entries(next).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k))); if (!('page' in next)) p.delete('page'); setParams(p); };

  return (
    <>
      <PageHero eyebrow="Insights" title={<>Ideas on Technology, <span className="text-gradient">AI & Business.</span></>} description="Perspectives from CENIZAS on building intelligent software, automating operations and growing with modern technology." compact />
      <Section className="pt-12">
        <div className="container-x">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
              <div className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
                {['', ...INSIGHT_CATEGORIES].map((c) => (
                  <button key={c || 'all'} type="button" onClick={() => update({ category: c })} className={cx('rounded-full border px-4 py-2 text-sm transition', category === c ? 'border-brand bg-brand text-white' : 'border-line text-muted hover:text-ink')}>{c || 'All'}</button>
                ))}
              </div>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); update({ q: q.trim() }); }} className="relative w-full lg:w-72" role="search">
              <label htmlFor="insight-search" className="sr-only">Search articles</label>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input id="insight-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles" className="field rounded-full pl-11" />
            </form>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading && !items.length && <CardSkeletons count={6} className="h-[26rem]" />}
            {error && <ErrorState error={error} onRetry={reload} className="sm:col-span-2 lg:col-span-3" />}
            {!loading && !error && !items.length && (
              <EmptyState title="No articles yet" icon="Newspaper" className="sm:col-span-2 lg:col-span-3">
                {category || params.get('q') ? 'No articles match your filters. Try another category or search.' : 'Our first articles are on the way. Check back soon.'}
              </EmptyState>
            )}
            {items.map((p, i) => <InsightCard key={p._id} post={p} index={i} />)}
          </div>
          {data?.pages > 1 && (
            <nav className="mt-12 flex items-center justify-center gap-3" aria-label="Pagination">
              <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>Previous</Button>
              <span className="text-sm text-muted">Page {page} of {data.pages}</span>
              <Button size="sm" variant="secondary" disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) })}>Next</Button>
            </nav>
          )}
        </div>
      </Section>
    </>
  );
}
