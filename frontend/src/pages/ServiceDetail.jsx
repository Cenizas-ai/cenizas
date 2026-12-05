import { useParams } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { CaseStudyCard, CheckList, CTASection, PageHero, Steps } from '../components/blocks';
import ContactForm from '../components/ContactForm';
import { ErrorState, Img, PageLoader, Reveal, Section, SectionHeading } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';
import NotFound from './NotFound';

export default function ServiceDetail() {
  const { slug } = useParams();
  const { data: s, loading, error, reload } = useFetch(`/services/${slug}`);
  useSeo({ title: s?.seo?.title || s?.title, description: s?.seo?.description || s?.shortDescription, image: s?.seo?.image || s?.image });

  if (loading && !s) return <PageLoader />;
  if (error?.status === 404) return <NotFound />;
  if (error) return <div className="container-x pt-40"><ErrorState error={error} onRetry={reload} /></div>;
  const related = (s.relatedCaseStudies || []).filter((c) => c.published);

  return (
    <>
      <PageHero eyebrow="Service" title={s.title} description={s.tagline || s.shortDescription} compact />
      {(s.introduction || s.image) && (
        <Section>
          <div className="container-x grid items-center gap-12 lg:grid-cols-12">
            {s.introduction && (
              <div className={s.image ? 'lg:col-span-6' : 'lg:col-span-12'}>
                <p className="eyebrow mb-6">Introduction</p>
                <Reveal className="text-2xl leading-relaxed text-ink">{s.introduction}</Reveal>
              </div>
            )}
            {s.image && (
              <Reveal delay={0.1} className={s.introduction ? 'lg:col-span-6' : 'lg:col-span-12'}>
                <div className="relative overflow-hidden rounded-[2rem] border border-line shadow-soft">
                  <Img src={s.image} alt={s.title} className="aspect-[16/10] w-full object-cover" />
                </div>
              </Reveal>
            )}
          </div>
        </Section>
      )}
      {s.offerings?.length > 0 && (
        <Section className="bg-bg2">
          <div className="container-x">
            <SectionHeading eyebrow="What we deliver" title="Services" />
            <CheckList items={s.offerings} cols={3} className="mt-12" />
          </div>
        </Section>
      )}
      <Section>
        <div className="container-x grid gap-12 lg:grid-cols-2">
          {s.problemsSolved?.length > 0 && (
            <div>
              <SectionHeading eyebrow="Problems we solve" title="Challenges we remove." />
              <ul className="mt-10 space-y-3">
                {s.problemsSolved.map((p) => <li key={p} className="flex items-start gap-3 rounded-2xl border border-line bg-card px-5 py-4"><AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand" />{p}</li>)}
              </ul>
            </div>
          )}
          {s.benefits?.length > 0 && (
            <div>
              <SectionHeading eyebrow="Business benefits" title="What you gain." />
              <CheckList items={s.benefits} cols={1} className="mt-10" />
            </div>
          )}
        </div>
      </Section>
      {s.features?.length > 0 && (
        <Section className="bg-bg2">
          <div className="container-x">
            <SectionHeading eyebrow="Features" title="Built in, from day one." />
            <CheckList items={s.features} cols={3} className="mt-12" />
          </div>
        </Section>
      )}
      {s.process?.length > 0 && (
        <Section>
          <div className="container-x">
            <SectionHeading eyebrow="Development process" title="How we work." />
            <div className="mt-12"><Steps steps={s.process} /></div>
          </div>
        </Section>
      )}
      {related.length > 0 && (
        <Section className="bg-bg2">
          <div className="container-x">
            <SectionHeading eyebrow="Related projects" title="See it in action." />
            <div className="mt-12 grid gap-6 lg:grid-cols-2">{related.map((c, i) => <CaseStudyCard key={c._id} item={c} index={i} />)}</div>
          </div>
        </Section>
      )}
      <Section id="quote" className="scroll-mt-20">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Get a quote" title={`Let's talk about ${s.title.toLowerCase()}.`}>
              Share a few details about your project. Pricing depends on your requirements and scope — our team will prepare a customised quotation.
            </SectionHeading>
          </div>
          <Reveal className="card p-6 sm:p-10 lg:col-span-7">
            <ContactForm source="service-quote" service={s.title} submitLabel="Request a Quote" successTitle="Quote request received" />
          </Reveal>
        </div>
      </Section>
      <CTASection />
    </>
  );
}
