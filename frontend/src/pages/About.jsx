import { Compass, Eye } from 'lucide-react';
import { PageHero, CTASection } from '../components/blocks';
import { Icon, Img, Reveal, Section, SectionHeading, Skeleton } from '../components/ui';
import { SocialIcon } from '../components/SocialIcons';
import TeamGrid from '../components/TeamGrid';
import { useSite } from '../context/SiteContext';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';
import { paragraphs } from '../utils/format';

const VALUE_ICONS = ['Lightbulb', 'ShieldCheck', 'Award', 'Handshake', 'Heart', 'GraduationCap'];

function PersonLinkedIn({ url, name }) {
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-muted transition hover:border-brand hover:text-ink" aria-label={`${name} on LinkedIn`}>
      <SocialIcon name="linkedin" /> LinkedIn
    </a>
  );
}

function Founders({ founders }) {
  if (!founders?.length) return null;
  return (
    <Section className="bg-bg2">
      <div className="container-x">
        <SectionHeading eyebrow="Leadership" title={founders.length > 1 ? 'Our Founders' : 'Our Founder'} />
        <div className="mt-14 space-y-10">
          {founders.map((f) => (
            <Reveal key={f._id} className="card grid overflow-hidden lg:grid-cols-5">
              <div className="relative lg:col-span-2">
                <Img src={f.photo} alt={`${f.name}, ${f.designation}`} fallbackLabel={f.name} className="aspect-[4/5] h-full w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" />
              </div>
              <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-3">
                <p className="eyebrow">{f.designation}</p>
                <h3 className="h-display mt-4 text-4xl sm:text-5xl">{f.name}</h3>
                {f.bio && <div className="mt-6 space-y-4 leading-relaxed text-muted">{paragraphs(f.bio).map((p) => <p key={p.slice(0, 30)}>{p}</p>)}</div>}
                {f.leadershipMessage && (
                  <blockquote className="mt-8 border-l-2 border-brand pl-6 font-display text-xl leading-relaxed text-ink">“{f.leadershipMessage}”</blockquote>
                )}
                <div className="mt-8"><PersonLinkedIn url={f.linkedinUrl} name={f.name} /></div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

function Team() {
  const { data, loading } = useFetch('/team', { params: { limit: 50 } });
  const members = (data?.items || []).filter((m) => !m.isFounder);
  if (loading) return <div className="container-x grid gap-6 py-16 sm:grid-cols-3"><Skeleton className="h-96" /><Skeleton className="h-96" /><Skeleton className="h-96" /></div>;
  if (!members.length) return null;
  return (
    <Section>
      <div className="container-x">
        <SectionHeading eyebrow="Our team" title="The people behind CENIZAS.">Specialists across AI, engineering and design, working as one team to build what's next.</SectionHeading>
        <TeamGrid members={members} />
      </div>
    </Section>
  );
}

export default function About() {
  const { company, settings } = useSite();
  useSeo({ title: 'About Us', description: 'CENIZAS AI Technology Pvt. Ltd. is a technology-driven company building intelligent software solutions that empower businesses and create meaningful digital transformation.' });
  const story = company?.story;
  const values = company?.coreValues?.length ? company.coreValues : ['Innovation', 'Integrity', 'Excellence', 'Collaboration', 'Customer Success', 'Continuous Learning'].map((title) => ({ title }));

  return (
    <>
      <PageHero
        eyebrow="About CENIZAS"
        title={<>Driven by Innovation. <span className="text-gradient">Defined by Technology.</span></>}
        description="We are CENIZAS, a technology-driven company committed to building intelligent software solutions that empower businesses and create meaningful digital transformation."
        videoUrl={settings?.aboutHero?.videoUrl}
        posterUrl={settings?.aboutHero?.posterUrl}
      />

      {story && (
        <Section>
          <div className="container-x grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4"><p className="eyebrow">Our story</p></div>
            <Reveal className="space-y-6 text-xl leading-relaxed text-muted sm:text-2xl lg:col-span-8">
              {paragraphs(story).map((p, i) => <p key={i} className={i === 0 ? 'text-ink' : ''}>{p}</p>)}
            </Reveal>
          </div>
        </Section>
      )}

      <Section className="pt-0">
        <div className="container-x grid gap-6 md:grid-cols-2">
          {[{ icon: Compass, label: 'Our Mission', text: company?.mission }, { icon: Eye, label: 'Our Vision', text: company?.vision }].filter((x) => x.text).map(({ icon: I, label, text }, i) => (
            <Reveal key={label} delay={i * 0.1} className="card card-glow relative overflow-hidden p-10 sm:p-12">
              <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[radial-gradient(closest-side,rgba(255,106,0,0.1),transparent)] scale-125" />
              <I className="h-8 w-8 text-brand" aria-hidden="true" />
              <h2 className="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-muted">{label}</h2>
              <p className="mt-4 font-display text-2xl leading-snug text-ink sm:text-3xl">{text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section className="bg-bg2">
        <div className="container-x">
          <SectionHeading eyebrow="Core values" title="What guides everything we build." align="center" />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={(i % 3) * 0.07} className="card group flex gap-5 p-7 transition hover:bg-card2">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand transition group-hover:bg-brand group-hover:text-white"><Icon name={VALUE_ICONS[i % VALUE_ICONS.length]} className="h-5 w-5" /></span>
                <div>
                  <h3 className="text-xl font-semibold">{v.title}</h3>
                  {v.description && <p className="mt-2 text-[15px] leading-relaxed text-muted">{v.description}</p>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      <Founders founders={company?.founders} />
      <Team />
      <CTASection />
    </>
  );
}
