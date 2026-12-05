import { ExternalLink } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import Particles from '../components/Particles';
import { CTASection } from '../components/blocks';
import { Button, Img, Reveal, Section, Skeleton } from '../components/ui';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../hooks/useSeo';
import { paragraphs } from '../utils/format';

/** Cinematic banner: uses the approved banner image from Website Settings, or a warm sunrise light-field. */
function Banner({ image }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '30%']);
  return (
    <section ref={ref} className="dark relative isolate flex min-h-[100svh] items-end overflow-hidden bg-bg pb-24 pt-40 text-ink">
      <motion.div style={{ y }} className="absolute inset-0 -z-10" aria-hidden="true">
        {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : (
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 80% 60% at 75% 25%, rgba(255,176,112,.85), rgba(255,106,0,.45) 30%, rgba(120,40,0,.25) 55%, transparent 75%), linear-gradient(180deg, #1a0d04 0%, #080807 85%)' }}>
            {/* Sun rays */}
            <div className="absolute right-[18%] top-[18%] h-40 w-40 rounded-full bg-[#FFE2B8] blur-2xl opacity-90" />
            <div className="absolute inset-0 opacity-50" style={{ background: 'repeating-conic-gradient(from 200deg at 75% 22%, rgba(255,214,160,.16) 0deg 4deg, transparent 4deg 14deg)' }} />
            {/* Horizon */}
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#080807] via-[#120904]/90 to-transparent" />
          </div>
        )}
      </motion.div>
      <Particles density={0.00007} color="255,190,120" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
      <div className="container-x">
        <Reveal>
          <p className="eyebrow mb-6">The Birth of CENIZAS</p>
          <h1 className="h-display max-w-5xl text-5xl sm:text-7xl lg:text-8xl">Brightening the Future <span className="text-gradient">Through Technology.</span></h1>
          <p className="mt-8 max-w-xl text-xl text-muted">Every great future begins with an idea.</p>
        </Reveal>
      </div>
    </section>
  );
}

export default function BrandStory() {
  const { company, settings, loading } = useSite();
  const story = company?.brandStory;
  useSeo({ title: 'The Birth of CENIZAS', description: 'The story behind the CENIZAS brand — every great future begins with an idea.' });

  return (
    <>
      <Banner image={settings?.brandBannerUrl} />
      <Section>
        <div className="container-x">
          {loading ? <Skeleton className="mx-auto h-64 max-w-3xl" /> : story?.published ? (
            <>
              {story.intro && (
                <Reveal className="mx-auto max-w-4xl text-center">
                  <h2 className="h-display text-4xl sm:text-5xl">The Birth of CENIZAS.</h2>
                  <div className="mt-8 space-y-5 text-xl leading-relaxed text-muted">{paragraphs(story.intro).map((p, i) => <p key={i}>{p}</p>)}</div>
                </Reveal>
              )}
              <div className="mt-24 space-y-28">
                {(story.sections || []).map((s, i) => (
                  <div key={i} className="grid items-center gap-12 lg:grid-cols-2">
                    <Reveal className={i % 2 ? 'lg:order-2' : ''}>
                      <span className="font-display text-6xl font-bold text-brand/25">{String(i + 1).padStart(2, '0')}</span>
                      <h3 className="h-display mt-2 text-3xl sm:text-4xl">{s.heading}</h3>
                      <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">{paragraphs(s.body).map((p, j) => <p key={j}>{p}</p>)}</div>
                    </Reveal>
                    <Reveal delay={0.1} className="card overflow-hidden">
                      <Img src={s.image} alt={s.heading} fallbackLabel={s.heading} className="aspect-[4/3] w-full object-cover" />
                    </Reveal>
                  </div>
                ))}
              </div>
              {story.sourceUrl && (
                <div className="mt-20 text-center">
                  <Button href={story.sourceUrl} variant="secondary">Read the founder&apos;s original post <ExternalLink className="h-4 w-4" /></Button>
                </div>
              )}
            </>
          ) : (
            <Reveal className="mx-auto max-w-3xl text-center">
              <h2 className="h-display text-4xl sm:text-5xl">The Birth of CENIZAS.</h2>
              <p className="mt-6 text-xl leading-relaxed text-muted">
                Our founder&apos;s story of how CENIZAS began — where the name comes from, what it means and the vision behind the brand — will be shared here soon.
              </p>
              <p className="mt-4 text-muted">In the meantime, learn more <Link to="/about" className="text-brand2 underline">about CENIZAS</Link>.</p>
            </Reveal>
          )}
        </div>
      </Section>
      <CTASection />
    </>
  );
}
