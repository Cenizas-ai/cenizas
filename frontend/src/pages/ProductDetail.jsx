import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ExternalLink, Target, Users } from 'lucide-react';
import { CheckList, Steps } from '../components/blocks';
import HeroBackdrop from '../components/HeroBackdrop';
import ContactForm from '../components/ContactForm';
import Lightbox from '../components/Lightbox';
import { Badge, Button, ErrorState, PageLoader, Reveal, Section, SectionHeading } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';
import { paragraphs } from '../utils/format';
import NotFound from './NotFound';

export default function ProductDetail() {
  const { slug } = useParams();
  const { data: p, loading, error, reload } = useFetch(`/products/${slug}`);
  const [shot, setShot] = useState(null);
  useSeo({
    title: p?.seo?.title || (p && `${p.name} — ${p.category}`),
    description: p?.seo?.description || p?.headline,
    image: p?.seo?.image || p?.heroImage,
    jsonLd: p && { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: p.name, applicationCategory: 'BusinessApplication', description: p.headline, ...(p.websiteUrl ? { url: p.websiteUrl } : {}), publisher: { '@type': 'Organization', name: 'CENIZAS AI Technology Pvt. Ltd.' } },
  });

  if (loading && !p) return <PageLoader />;
  if (error?.status === 404) return <NotFound />;
  if (error) return <div className="container-x pt-40"><ErrorState error={error} onRetry={reload} /></div>;
  const shots = (p.screenshots || []).filter((s) => s.url);

  return (
    <>
      <section className="dark relative isolate flex min-h-[88vh] items-center overflow-hidden bg-bg pb-20 pt-36 text-ink">
        <HeroBackdrop intensity={0.8} />
        <div className="absolute inset-0 -z-0" style={{ background: `radial-gradient(ellipse at 70% 40%, ${p.accentColor || '#FF6A00'}33, transparent 60%)` }} aria-hidden="true" />
        <div className="container-x relative grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            {p.logo && <img src={p.logo} alt={`${p.name} logo`} className="mb-8 h-14 w-auto" />}
            <Badge>{p.category}</Badge>
            {p.tagline && <p className="mt-6 font-display text-lg italic text-brand2">“{p.tagline}”</p>}
            <h1 className="h-display mt-3 text-5xl sm:text-6xl lg:text-7xl">{p.headline || p.name}</h1>
            <p className="mt-6 max-w-xl text-lg text-muted">{paragraphs(p.description)[0]}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Button href="#demo" size="lg" icon>Request a Demo</Button>
              {p.websiteUrl && <Button href={p.websiteUrl} size="lg" variant="secondary">Visit {p.websiteUrl.replace(/^https?:\/\//, '')} <ExternalLink className="h-4 w-4" /></Button>}
            </div>
          </Reveal>
          {shots[0] || p.heroImage ? (
            <Reveal delay={0.15} className="relative">
              <div className="absolute -inset-6 -z-10 rounded-[2.5rem] blur-3xl" style={{ background: `${p.accentColor || '#FF6A00'}40` }} />
              <div className="card overflow-hidden shadow-soft lg:rotate-[-2deg] lg:transition lg:duration-700 lg:hover:rotate-0">
                <img src={shots[0]?.url || p.heroImage} alt={shots[0]?.alt || `${p.name} product preview`} className="w-full" />
              </div>
            </Reveal>
          ) : (
            <Reveal delay={0.15} className="relative hidden aspect-square lg:block" aria-hidden="true">
              <div className="absolute inset-8 rounded-full border border-line" />
              <div className="absolute inset-20 rounded-full border border-dashed border-brand/30 motion-safe:animate-[spin_50s_linear_infinite]" />
              <div className="absolute inset-0 grid place-items-center"><span className="font-display text-6xl font-bold tracking-tight">{p.name}</span></div>
              {(p.features || []).slice(0, 6).map((f, i, arr) => {
                const a = (i / arr.length) * Math.PI * 2;
                return <span key={f} className="glass absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-4 py-2 text-sm" style={{ left: `${50 + Math.cos(a) * 42}%`, top: `${50 + Math.sin(a) * 42}%` }}>{f}</span>;
              })}
            </Reveal>
          )}
        </div>
      </section>

      <Section>
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <p className="eyebrow lg:col-span-4">About {p.name}</p>
          <Reveal className="space-y-5 text-xl leading-relaxed text-muted lg:col-span-8">{paragraphs(p.description).map((t, i) => <p key={i} className={i === 0 ? 'text-ink' : ''}>{t}</p>)}</Reveal>
        </div>
      </Section>

      {(p.problemStatement || p.solutionOverview) && (
        <Section className="bg-bg2">
          <div className="container-x grid gap-6 md:grid-cols-2">
            {p.problemStatement && <Reveal className="card p-10"><p className="eyebrow">The problem</p><p className="mt-6 font-display text-2xl leading-snug">{p.problemStatement}</p></Reveal>}
            {p.solutionOverview && <Reveal delay={0.1} className="card card-glow p-10"><p className="eyebrow">The solution</p><p className="mt-6 font-display text-2xl leading-snug">{p.solutionOverview}</p></Reveal>}
          </div>
        </Section>
      )}

      {p.features?.length > 0 && (
        <Section>
          <div className="container-x">
            <SectionHeading eyebrow="Features" title={`Everything ${p.name} brings together.`} />
            <CheckList items={p.features} cols={3} className="mt-12" />
            {p.additionalCapabilities?.length > 0 && (
              <>
                <h3 className="mt-16 text-sm font-semibold uppercase tracking-[0.18em] text-muted">Additional capabilities</h3>
                <CheckList items={p.additionalCapabilities} cols={3} className="mt-5" />
              </>
            )}
          </div>
        </Section>
      )}

      {shots.length > 0 && (
        <Section className="bg-bg2">
          <div className="container-x">
            <SectionHeading eyebrow="Screenshots" title="A closer look." />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shots.map((s, i) => (
                <button key={s.url} type="button" onClick={() => setShot(i)} className="card group overflow-hidden text-left">
                  <img src={s.url} alt={s.alt || `${p.name} screenshot ${i + 1}`} loading="lazy" className="aspect-video w-full object-cover transition duration-500 group-hover:scale-105" />
                </button>
              ))}
            </div>
          </div>
          <Lightbox items={shots.map((s) => ({ ...s, type: 'image', title: s.alt }))} index={shot} onClose={() => setShot(null)} onIndex={setShot} />
        </Section>
      )}

      {p.workflow?.length > 0 && (
        <Section>
          <div className="container-x">
            <SectionHeading eyebrow="How it works" title="A simple, connected workflow." />
            <div className="mt-12"><Steps steps={p.workflow} /></div>
          </div>
        </Section>
      )}

      <Section className="bg-bg2">
        <div className="container-x grid gap-6 lg:grid-cols-2">
          {p.benefits?.length > 0 && (
            <Reveal className="card p-8 sm:p-10">
              <Target className="h-7 w-7 text-brand" aria-hidden="true" />
              <h2 className="mt-6 text-3xl font-semibold">Benefits</h2>
              <CheckList items={p.benefits} cols={1} className="mt-6" />
            </Reveal>
          )}
          {p.targetAudience?.length > 0 && (
            <Reveal delay={0.1} className="card p-8 sm:p-10">
              <Users className="h-7 w-7 text-brand" aria-hidden="true" />
              <h2 className="mt-6 text-3xl font-semibold">Who it&apos;s for</h2>
              <CheckList items={p.targetAudience} cols={1} className="mt-6" />
            </Reveal>
          )}
        </div>
      </Section>

      <Section id="demo" className="scroll-mt-20">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Request a demo" title={`See ${p.name} in action.`}>
              Tell us about your business and our team will arrange a personalised walkthrough.
            </SectionHeading>
            <div className="mt-8"><Button to="/book-a-demo" variant="secondary" icon>Or pick a meeting slot</Button></div>
          </div>
          <Reveal className="card p-6 sm:p-10 lg:col-span-7">
            <ContactForm source="product-demo" product={p.name} submitLabel="Request Demo" compact successTitle="Demo request received" />
          </Reveal>
        </div>
      </Section>
    </>
  );
}
