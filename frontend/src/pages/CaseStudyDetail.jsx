import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { CheckList, CTASection } from '../components/blocks';
import HeroBackdrop from '../components/HeroBackdrop';
import Lightbox from '../components/Lightbox';
import { Badge, Button, ErrorState, PageLoader, Reveal, Section, SectionHeading } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';
import { paragraphs } from '../utils/format';
import NotFound from './NotFound';

export default function CaseStudyDetail() {
  const { slug } = useParams();
  const { data: c, loading, error, reload } = useFetch(`/case-studies/${slug}`);
  const [idx, setIdx] = useState(null);
  useSeo({ title: c?.seo?.title || (c && `${c.name} — ${c.title}`), description: c?.seo?.description || c?.summary, image: c?.seo?.image || c?.coverImage, type: 'article' });

  if (loading && !c) return <PageLoader />;
  if (error?.status === 404) return <NotFound />;
  if (error) return <div className="container-x pt-40"><ErrorState error={error} onRetry={reload} /></div>;
  const gallery = (c.gallery || []).filter((g) => g.url);

  return (
    <>
      <section className="dark relative isolate flex min-h-[75vh] items-end overflow-hidden bg-bg pb-20 pt-36 text-ink">
        <HeroBackdrop posterUrl={c.coverImage} intensity={0.6} />
        <div className="container-x relative">
          <Link to="/case-studies" className="mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> All case studies</Link>
          <div className="flex flex-wrap gap-2">{(c.categories || []).map((k) => <Badge key={k}>{k}</Badge>)}</div>
          <p className="mt-6 font-display text-lg font-semibold uppercase tracking-[0.2em] text-brand2">{c.name}</p>
          <h1 className="h-display mt-3 max-w-5xl text-4xl sm:text-6xl lg:text-7xl">{c.title}</h1>
          {c.websiteUrl && <div className="mt-10"><Button href={c.websiteUrl} variant="secondary">Visit {c.websiteUrl.replace(/^https?:\/\//, '')} <ExternalLink className="h-4 w-4" /></Button></div>}
        </div>
      </section>
      <Section>
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <aside className="space-y-6 lg:col-span-4">
            <div className="card p-6">
              <dl className="space-y-4 text-sm">
                <div><dt className="text-muted">Client / project</dt><dd className="mt-1 font-medium">{c.name}</dd></div>
                {c.businessCategory && <div><dt className="text-muted">Business category</dt><dd className="mt-1 font-medium">{c.businessCategory}</dd></div>}
                {c.techStack?.length > 0 && <div><dt className="text-muted">Technology</dt><dd className="mt-1 font-medium">{c.techStack.join(', ')}</dd></div>}
                {c.websiteUrl && <div><dt className="text-muted">Website</dt><dd className="mt-1"><a href={c.websiteUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-brand2 hover:underline">{c.websiteUrl.replace(/^https?:\/\//, '')}</a></dd></div>}
              </dl>
            </div>
          </aside>
          <div className="lg:col-span-8">
            <Reveal className="space-y-5 text-xl leading-relaxed text-muted">
              <p className="text-ink">{c.summary}</p>
              {paragraphs(c.description).map((p, i) => <p key={i}>{p}</p>)}
            </Reveal>
            {c.capabilities?.length > 0 && (
              <div className="mt-14">
                <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Key capabilities</h2>
                <CheckList items={c.capabilities} className="mt-5" />
              </div>
            )}
          </div>
        </div>
      </Section>
      {gallery.length > 0 && (
        <Section className="bg-bg2">
          <div className="container-x">
            <SectionHeading eyebrow="Project images" title="Inside the build." />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((g, i) => (
                <button key={g.url} type="button" onClick={() => setIdx(i)} className="card group overflow-hidden">
                  {g.type === 'video' ? <video src={g.url} muted className="aspect-video w-full object-cover" /> : <img src={g.url} alt={g.alt || `${c.name} image ${i + 1}`} loading="lazy" className="aspect-video w-full object-cover transition duration-500 group-hover:scale-105" />}
                </button>
              ))}
            </div>
          </div>
          <Lightbox items={gallery.map((g) => ({ ...g, title: g.alt }))} index={idx} onClose={() => setIdx(null)} onIndex={setIdx} />
        </Section>
      )}
      <CTASection title="Have a similar challenge?" description="Let's discuss how CENIZAS can design a solution around your business." />
    </>
  );
}
