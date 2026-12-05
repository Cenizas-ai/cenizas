import { useState } from 'react';
import { motion } from 'framer-motion';
import { CaseStudyCard, CTASection, PageHero } from '../components/blocks';
import { CardSkeletons, EmptyState, ErrorState, Img, Reveal, Section, SectionHeading } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';
import { cx } from '../utils/format';

const FILTERS = ['All Projects', 'SaaS Products', 'Healthcare', 'Fitness & Wellness', 'Food & Hospitality', 'Business Automation', 'Custom Software'];

function Clients() {
  const { data } = useFetch('/clients', { params: { limit: 50 } });
  const items = data?.items || [];
  if (!items.length) return null; // Only shown once the client approves logos/descriptions.
  return (
    <Section className="bg-bg2">
      <div className="container-x">
        <SectionHeading eyebrow="Clients" title="Organisations we work with." align="center" />
        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((c) => (
            <Reveal key={c._id} className="card group flex flex-col items-center gap-3 p-6 text-center">
              <Img src={c.logo} alt={`${c.name} logo`} fallbackLabel={c.name} className="h-16 w-full object-contain opacity-80 grayscale transition group-hover:opacity-100 group-hover:grayscale-0" />
              {c.description && <p className="text-xs text-muted">{c.description}</p>}
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

export default function CaseStudies() {
  const [filter, setFilter] = useState('All Projects');
  const { data, loading, error, reload } = useFetch('/case-studies', { params: { limit: 50, categories: filter === 'All Projects' ? undefined : filter } });
  const items = data?.items || [];
  useSeo({ title: 'Case Studies', description: 'Explore how CENIZAS develops technology solutions that simplify operations, improve business efficiency, and solve real-world challenges.' });

  return (
    <>
      <PageHero
        eyebrow="Case studies"
        title={<>Real Solutions. <span className="text-gradient">Meaningful Impact.</span></>}
        description="Explore how CENIZAS develops technology solutions that simplify operations, improve business efficiency, and solve real-world challenges."
        compact
      />
      <Section className="pt-12">
        <div className="container-x">
          <div className="-mx-5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0" role="tablist" aria-label="Filter projects">
            <div className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
              {FILTERS.map((f) => (
                <button key={f} type="button" role="tab" aria-selected={filter === f} onClick={() => setFilter(f)}
                  className={cx('relative rounded-full border px-5 py-2.5 text-sm font-medium transition', filter === f ? 'border-brand text-white' : 'border-line text-muted hover:text-ink')}>
                  {filter === f && <motion.span layoutId="case-filter" className="absolute inset-0 -z-0 rounded-full bg-brand" transition={{ type: 'spring', stiffness: 400, damping: 35 }} />}
                  <span className="relative">{f}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {loading && !items.length && <CardSkeletons count={4} className="h-[28rem]" />}
            {error && <ErrorState error={error} onRetry={reload} className="lg:col-span-2" />}
            {!loading && !error && !items.length && <EmptyState title="No projects in this category yet" className="lg:col-span-2">Try another filter, or contact us to discuss a similar project.</EmptyState>}
            {items.map((c, i) => <CaseStudyCard key={c._id} item={c} index={i} />)}
          </div>
        </div>
      </Section>
      <Clients />
      <CTASection title="Your project could be next." description="Tell us about the challenge you want to solve. We'll help you find the right solution." />
    </>
  );
}
