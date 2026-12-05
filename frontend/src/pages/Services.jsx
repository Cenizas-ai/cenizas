import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import { CTASection, PageHero, ServiceCard } from '../components/blocks';
import { Button, CardSkeletons, ErrorState, Icon, Img, Reveal, Section } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';

export default function Services() {
  const { data, loading, error, reload } = useFetch('/services', { params: { limit: 50 } });
  const items = data?.items || [];
  useSeo({ title: 'Services', description: 'Custom software development, SaaS product development, CRM ERP HRMS development, AI automation solutions, web and mobile application development, and cloud support from CENIZAS.' });

  return (
    <>
      <PageHero
        eyebrow="Services"
        title={<>Technology Solutions Built Around <span className="text-gradient">Your Business.</span></>}
        description="Every business has unique challenges. We design and develop intelligent digital solutions that fit your workflows, support your goals, and scale with your growth."
      >
        <div className="flex flex-wrap gap-2">
          {items.map((s) => <a key={s._id} href={`#${s.slug}`} className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-muted backdrop-blur transition hover:border-brand hover:text-ink">{s.title}</a>)}
        </div>
      </PageHero>

      <Section className="pb-0">
        <div className="container-x grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading && !items.length && <CardSkeletons count={6} className="h-72" />}
          {error && <ErrorState error={error} onRetry={reload} className="sm:col-span-2 lg:col-span-3" />}
          {items.map((s, i) => <ServiceCard key={s._id} service={s} index={i} />)}
        </div>
      </Section>

      <Section>
        <div className="container-x space-y-6">
          {items.map((s, i) => (
            <Reveal key={s._id} as="article" id={s.slug} className="card scroll-mt-28 overflow-hidden">
              <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-4">
                    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand text-white"><Icon name={s.icon} className="h-6 w-6" /></span>
                    <span className="font-display text-5xl font-bold text-brand/20">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <h2 className="h-display mt-8 text-3xl sm:text-4xl">{s.title}</h2>
                  {s.tagline && <p className="mt-3 font-display text-xl text-brand2">“{s.tagline}”</p>}
                  {s.introduction && <p className="mt-5 leading-relaxed text-muted">{s.introduction}</p>}
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Button to={`/services/${s.slug}`} size="sm" icon>Explore service</Button>
                    <Button to={`/services/${s.slug}#quote`} size="sm" variant="secondary">Get a Quote</Button>
                  </div>
                </div>
                <div className="lg:col-span-7">
                  {s.image && <Img src={s.image} alt={s.title} className="mb-8 aspect-[16/9] w-full rounded-2xl border border-line object-cover" />}
                  <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-muted">What we deliver</h3>
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {(s.offerings || []).map((o) => (
                      <li key={o} className="flex items-start gap-3 rounded-2xl border border-line bg-bg2 px-4 py-3.5 text-[15px]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />{o}
                      </li>
                    ))}
                  </ul>
                  {s.relatedCaseStudies?.filter((c) => c.published).length > 0 && (
                    <div className="mt-8 flex flex-wrap items-center gap-2 text-sm text-muted">
                      Related work:
                      {s.relatedCaseStudies.filter((c) => c.published).map((c) => (
                        <Link key={c._id} to={`/case-studies/${c.slug}`} className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-ink transition hover:border-brand">{c.name}<ArrowUpRight className="h-3 w-3" /></Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
      <CTASection title="Not sure which service you need?" description="Tell us about your challenge and our team will recommend the right approach — no obligation." primary={{ label: 'Talk to Our Team', to: '/contact' }} />
    </>
  );
}
