import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, BrainCircuit, Check, Cloud, Code2, Phone, Workflow } from 'lucide-react';
import HeroBackdrop from '../components/HeroBackdrop';
import ZenFigure from '../components/ZenFigure';
import { Button, CardSkeletons, ErrorState, Icon, Img, Reveal, Section } from '../components/ui';
import { CTASection, ProductCard } from '../components/blocks';
import { CountUp, Dots, Magnetic, Parallax, RevealText, RotatingBadge } from '../components/motion';
import { AIChip, CodeMock, DashboardMock, PhoneMock, StatusCard, ZenChatCard } from '../components/visuals';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';
import { useSite } from '../context/SiteContext';
import { useZen } from '../context/ZenContext';
import { cx, fmtDate } from '../utils/format';

const MARQUEE = ['Custom Software', 'SaaS Platforms', 'CRM · ERP · HRMS', 'Artificial Intelligence', 'Intelligent Automation', 'Web Applications', 'Mobile Applications', 'Cloud & DevOps'];

const DEFAULT_WHY = [
  { title: 'Innovation First', description: 'We bring modern AI, automation and cloud thinking to every solution.' },
  { title: 'Business-Focused Solutions', description: 'Software designed around your workflows, goals and customers.' },
  { title: 'Intelligent Automation', description: 'Reduce manual work so your team can focus on what matters.' },
  { title: 'Scalable Architecture', description: 'Platforms engineered to grow with your users and your business.' },
  { title: 'Customer-Centric Approach', description: 'Clear communication and close collaboration from idea to launch.' },
  { title: 'Continuous Support', description: 'Maintenance, monitoring and improvements long after go-live.' },
];
const WHY_ICONS = ['Lightbulb', 'Target', 'Bot', 'Layers', 'Handshake', 'LifeBuoy'];

/** Section header row: eyebrow + animated title on the left, copy / actions on the right. */
function HeaderRow({ eyebrow, title, mark, gradient, children, className }) {
  return (
    <div className={cx('grid items-end gap-8 lg:grid-cols-12', className)}>
      <div className="lg:col-span-7">
        <Reveal><p className="eyebrow mb-5">{eyebrow}</p></Reveal>
        <RevealText text={title} mark={mark} gradient={gradient} className="h-display text-4xl sm:text-5xl lg:text-[3.6rem]" />
      </div>
      {children && <Reveal delay={0.15} className="text-lg leading-relaxed text-muted lg:col-span-5 lg:pb-2">{children}</Reveal>}
    </div>
  );
}

/* ------------------------------------------------------------------ Hero */

function useLayer(sx, sy, depth) {
  return { x: useTransform(sx, (v) => v * depth), y: useTransform(sy, (v) => v * depth) };
}

function HeroVisual({ sx, sy }) {
  const reduce = useReducedMotion();
  const l1 = useLayer(sx, sy, 18);
  const l2 = useLayer(sx, sy, -26);
  const l3 = useLayer(sx, sy, 34);
  const l4 = useLayer(sx, sy, -14);
  const pop = (delay) => ({ initial: reduce ? false : { opacity: 0, scale: 0.85, y: 20 }, animate: { opacity: 1, scale: 1, y: 0 }, transition: { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] } });
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-[26rem] lg:max-w-none">
      {/* Diagonal brand slab + rings */}
      <motion.div
        className="slab absolute inset-y-[4%] left-[10%] right-[6%] rounded-[2rem] bg-gradient-to-b from-brand via-[#ff7a1a] to-brand-deep"
        initial={reduce ? false : { clipPath: 'polygon(28% 100%, 100% 100%, 72% 100%, 0 100%)' }}
        animate={{ clipPath: 'polygon(28% 0, 100% 0, 72% 100%, 0 100%)' }}
        transition={{ duration: 1.3, delay: 0.3, ease: [0.76, 0, 0.24, 1] }}
      />
      <div className="absolute inset-[8%] rounded-full border border-white/10" />
      <div className="absolute inset-[18%] rounded-full border border-dashed border-white/10 motion-safe:animate-[spin_50s_linear_infinite]" />

      <motion.div style={l1} className="absolute inset-x-[2%] bottom-0 top-[2%]">
        {/* Fade only: scaling this wrapper made Chrome report a large layout shift for Zen when it ended */}
        <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.3 }} className="h-full w-full">
          <ZenFigure spread={1} zoom={1.05} />
        </motion.div>
      </motion.div>

      <motion.div style={l2} className="absolute -left-4 bottom-[5%] sm:-left-12">
        <motion.div {...pop(1.1)}><ZenChatCard /></motion.div>
      </motion.div>
      <motion.div style={l3} className="absolute -right-2 top-[4%] hidden sm:block">
        <motion.div {...pop(1.3)}><AIChip /></motion.div>
      </motion.div>
      <motion.div style={l4} className="absolute -right-4 bottom-[22%] hidden sm:block lg:-right-10">
        <motion.div {...pop(1.5)}><StatusCard /></motion.div>
      </motion.div>
    </div>
  );
}

function Hero() {
  const { settings } = useSite();
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 18 });
  const sy = useSpring(my, { stiffness: 50, damping: 18 });
  const onMove = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const fade = (delay) => ({ initial: reduce ? false : { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] } });

  return (
    <section onPointerMove={onMove} className="dark relative isolate overflow-hidden bg-bg text-ink">
      <HeroBackdrop videoUrl={settings?.hero?.videoUrl} posterUrl={settings?.hero?.posterUrl} />
      <div className="container-x relative grid items-center gap-16 pb-44 pt-32 sm:pt-40 lg:grid-cols-12 lg:gap-10 lg:pb-52 lg:pt-44">
        <div className="relative z-10 lg:col-span-7">
          <motion.p {...fade(0)} className="eyebrow mb-7">CENIZAS AI Technology Pvt. Ltd.</motion.p>
          <RevealText
            as="h1"
            immediate
            delay={0.15}
            text="Building Intelligent Technology for a Brighter Future."
            mark={['Intelligent']}
            gradient={['Technology']}
            className="h-display text-[2.7rem] sm:text-6xl lg:text-[4.4rem] xl:text-[5.2rem]"
          />
          <motion.p {...fade(0.8)} className="mt-8 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
            From intelligent AI solutions to scalable software platforms, CENIZAS transforms ambitious ideas into powerful digital experiences that help businesses grow, innovate, and operate smarter.
          </motion.p>
          <motion.div {...fade(1)} className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Magnetic><Button to="/services" size="lg" icon className="w-full sm:w-auto">Explore Our Solutions</Button></Magnetic>
            <Magnetic><Button to="/book-a-demo" size="lg" variant="secondary" className="w-full sm:w-auto">Book a Demo</Button></Magnetic>
          </motion.div>
          <motion.ul {...fade(1.2)} className="mt-12 flex flex-wrap gap-x-7 gap-y-3 text-sm text-muted">
            {['AI-first engineering', 'Own SaaS products', 'End-to-end delivery'].map((t) => (
              <li key={t} className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-brand/15 text-brand"><Check className="h-3 w-3" /></span>{t}</li>
            ))}
          </motion.ul>
        </div>
        <div className="lg:col-span-5">
          <HeroVisual sx={sx} sy={sy} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Stats strip */

function StatsStrip() {
  const services = useFetch('/services', { params: { limit: 1 } });
  const products = useFetch('/products', { params: { limit: 1 } });
  const cases = useFetch('/case-studies', { params: { limit: 1 } });
  const stats = [
    { value: services.data?.total, label: 'Core services' },
    { value: products.data?.total, label: 'SaaS products' },
    { value: cases.data?.total, label: 'Case studies' },
    { value: 24, suffix: '/7', label: 'Zen AI assistant' },
  ];
  return (
    <section className="relative z-10 -mt-28 lg:-mt-32">
      <div className="container-x">
        <Reveal y={50} className="grid overflow-hidden rounded-[2rem] border border-line bg-card shadow-soft lg:grid-cols-12">
          <div className="dark relative isolate overflow-hidden bg-[#0d0b09] p-8 text-ink sm:p-10 lg:col-span-5">
            <div className="absolute -bottom-24 -right-16 -z-10 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(255,106,0,0.3),transparent)] scale-125" />
            <div className="absolute inset-0 -z-10 bg-grid opacity-40 [mask-image:linear-gradient(to_left,black,transparent)]" />
            <h2 className="h-display text-3xl sm:text-[2.2rem]">One partner for software, AI &amp; automation.</h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">From the first idea to launch and ongoing support, we design, build and run technology around how your business really works.</p>
            <div className="mt-8 flex items-center gap-4">
              <Button to="/about" variant="secondary" size="sm" icon>About CENIZAS</Button>
              <div className="ml-auto hidden gap-2 sm:flex">
                {[Code2, BrainCircuit, Workflow, Cloud].map((I, i) => (
                  <motion.span key={i} className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-brand2" whileHover={{ y: -4, rotate: -6 }}><I className="h-4 w-4" /></motion.span>
                ))}
              </div>
            </div>
          </div>
          <dl className="grid grid-cols-2 lg:col-span-7">
            {stats.map((s, i) => (
              <div key={s.label} className={cx('spotlight group flex flex-col-reverse justify-center border-line p-7 sm:p-9', i % 2 === 1 && 'border-l', i > 1 && 'border-t')}>
                <dt className="mt-3 text-sm text-muted">{s.label}</dt>
                <dd className="flex items-start font-display text-5xl font-semibold leading-none tracking-tight sm:text-6xl">
                  {s.value == null ? <span className="text-muted/40">—</span> : <><CountUp to={s.value} /><span className="text-brand">{s.suffix || ''}</span></>}
                  <span className="ml-1.5 mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-brand transition group-hover:scale-150" />
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

function Marquee() {
  const row = [...MARQUEE, ...MARQUEE];
  return (
    <div className="relative mt-20 overflow-hidden py-6 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]" aria-hidden="true">
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">
        {row.map((t, i) => (
          <span key={i} className={cx('flex items-center gap-10 font-display text-3xl font-semibold tracking-tight sm:text-5xl', i % 2 ? 'text-outline' : 'text-ink/85')}>
            {t}<span className="text-2xl text-brand">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ About */

function Intro() {
  const { settings } = useSite();
  const phone = settings?.contact?.phone;
  const pillars = [
    { icon: Code2, label: 'Software Engineering', text: 'Custom platforms built around your workflows.' },
    { icon: BrainCircuit, label: 'Artificial Intelligence', text: 'Practical AI that answers, predicts and assists.' },
    { icon: Workflow, label: 'Automation', text: 'Fewer manual steps, faster operations.' },
    { icon: Cloud, label: 'Cloud Technologies', text: 'Secure, scalable infrastructure that grows with you.' },
  ];
  return (
    <Section id="intro">
      <div className="container-x grid items-center gap-20 lg:grid-cols-2">
        {/* Collage */}
        <div className="relative mx-auto h-[34rem] w-full max-w-xl sm:h-[38rem]">
          <Dots className="-left-6 -top-6" />
          <Dots className="-bottom-6 right-10" />
          <Parallax offset={30} className="absolute left-0 top-0 z-20 w-44 sm:w-52">
            <Reveal className="rounded-3xl bg-gradient-to-br from-brand to-brand-deep p-5 text-white shadow-[0_30px_60px_-20px_rgba(255,106,0,.7)]">
              <BrainCircuit className="h-7 w-7" />
              <p className="mt-6 font-display text-lg font-semibold leading-tight">AI-first engineering</p>
              <p className="mt-1 text-xs text-white/80">Software · AI · Cloud</p>
            </Reveal>
          </Parallax>
          <Parallax offset={50} className="absolute bottom-0 left-0 top-40 w-[47%]">
            <Reveal className="dark relative h-full overflow-hidden rounded-[2rem] border border-line bg-[#0d0b09] p-3">
              <div className="absolute -left-10 bottom-0 h-48 w-48 rounded-full bg-[radial-gradient(closest-side,rgba(255,106,0,0.3),transparent)] scale-125" />
              <CodeMock className="relative h-full" />
            </Reveal>
          </Parallax>
          <Parallax offset={-40} className="absolute right-0 top-6 h-[74%] w-[49%]">
            <Reveal delay={0.12} className="dark relative grid h-full place-items-center overflow-hidden rounded-[2rem] border border-line bg-[radial-gradient(circle_at_50%_30%,rgba(255,106,0,.45),#0d0b09_65%)]">
              <div className="absolute inset-0 bg-grid opacity-40" />
              <PhoneMock className="relative w-[70%] rotate-[-6deg] transition duration-700 hover:rotate-0" />
            </Reveal>
          </Parallax>
          <div className="absolute left-[47%] top-[46%] z-20 -translate-x-1/2"><RotatingBadge><Icon name="Sparkles" className="h-5 w-5" /></RotatingBadge></div>
          {phone && (
            <Reveal delay={0.25} className="absolute bottom-2 right-0 z-20 sm:right-4">
              <a href={`tel:${phone.replace(/\s/g, '')}`} className="card group flex items-center gap-3 p-4 pr-6 shadow-soft transition hover:-translate-y-1">
                <span className="relative grid h-11 w-11 place-items-center rounded-full bg-brand text-white"><span className="absolute inset-0 rounded-full bg-brand animate-pulse-ring" /><Phone className="relative h-4 w-4" /></span>
                <span><span className="block text-xs text-muted">Talk to our team</span><span className="font-display text-lg font-semibold">{phone}</span></span>
              </a>
            </Reveal>
          )}
        </div>

        {/* Copy */}
        <div>
          <Reveal><p className="eyebrow mb-5">Who we are</p></Reveal>
          <RevealText text="Technology That Moves Businesses Forward." mark={['Forward']} className="h-display text-4xl sm:text-5xl lg:text-[3.4rem]" />
          <Reveal delay={0.1} className="mt-7 space-y-4 text-lg leading-relaxed text-muted">
            <p>CENIZAS AI Technology Pvt. Ltd. is a technology-driven company focused on building intelligent digital solutions that simplify business operations and accelerate innovation.</p>
            <p>We combine software engineering, artificial intelligence, automation, and modern cloud technologies to develop solutions tailored to real-world business challenges.</p>
          </Reveal>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2">
            {pillars.map(({ icon: I, label, text }, i) => (
              <Reveal as="li" key={label} delay={0.1 + i * 0.07} className="group flex gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-white shadow-[0_10px_30px_-10px_rgba(255,106,0,.8)] transition duration-500 group-hover:rotate-[360deg]"><I className="h-5 w-5" /></span>
                <span><span className="block font-display text-lg font-semibold">{label}</span><span className="mt-1 block text-sm leading-relaxed text-muted">{text}</span></span>
              </Reveal>
            ))}
          </ul>
          <Reveal delay={0.3} className="mt-11"><Button to="/about" icon>Discover CENIZAS</Button></Reveal>
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------ Services */

function ServicesShowcase() {
  const { data, loading, error, reload } = useFetch('/services', { params: { limit: 6 } });
  const items = data?.items || [];
  const [active, setActive] = useState(0);
  const s = items[active];
  return (
    <Section className="bg-bg2 overflow-hidden">
      <div className="container-x">
        <HeaderRow eyebrow="Our services" title="An exceptional set of services for ambitious businesses." mark={['exceptional']}>
          <p>Software, SaaS, enterprise systems, AI and cloud — engineered end to end by one team that understands your business.</p>
          <Button to="/services" icon className="mt-6">Explore services</Button>
        </HeaderRow>

        {error && <ErrorState error={error} onRetry={reload} className="mt-14" />}
        {loading && !items.length && <div className="mt-16 grid gap-4 lg:grid-cols-2"><CardSkeletons count={2} className="h-96" /></div>}
        {items.length > 0 && (
          <div className="mt-16 grid gap-8 lg:grid-cols-12 lg:gap-10">
            <ul className="space-y-2 lg:col-span-5" aria-label="Services">
              {items.map((it, i) => (
                <Reveal as="li" key={it._id} delay={i * 0.05}>
                  <button
                    type="button"
                    aria-pressed={i === active}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                    className={cx('relative flex w-full items-center gap-5 rounded-2xl px-5 py-4 text-left transition-colors duration-300', i === active ? 'text-white' : 'text-ink hover:bg-card')}
                  >
                    {i === active && <motion.span layoutId="svc-active" className="absolute inset-0 rounded-2xl bg-gradient-to-r from-brand to-[#ff7f24] shadow-[0_20px_50px_-20px_rgba(255,106,0,.9)]" transition={{ type: 'spring', stiffness: 260, damping: 30 }} />}
                    <span className={cx('relative grid h-11 w-11 shrink-0 place-items-center rounded-xl transition', i === active ? 'bg-white/20' : 'border border-line bg-card text-brand')}><Icon name={it.icon} className="h-5 w-5" /></span>
                    <span className="relative flex-1 font-display text-lg font-semibold sm:text-xl">{it.title}</span>
                    <span className={cx('relative font-display text-sm', i === active ? 'text-white/80' : 'text-muted/60')}>{String(i + 1).padStart(2, '0')}</span>
                  </button>
                  <AnimatePresence initial={false}>
                    {i === active && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35 }} className="overflow-hidden lg:hidden">
                        <div className="px-5 pb-2 pt-4">
                          <p className="text-[15px] leading-relaxed text-muted">{it.shortDescription}</p>
                          <Link to={`/services/${it.slug}`} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand2">Learn more<span className="sr-only"> about {it.title}</span> <ArrowRight className="h-4 w-4" /></Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Reveal>
              ))}
            </ul>

            <div className="relative hidden min-h-[30rem] lg:col-span-7 lg:block" role="tabpanel">
              <div className="dark absolute inset-0 overflow-hidden rounded-[2rem] border border-line bg-[#0d0b09]">
                <div className="absolute inset-0 bg-grid opacity-50" />
                <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[radial-gradient(closest-side,rgba(255,106,0,0.35),transparent)] scale-125" />
                <AnimatePresence mode="wait">
                  {s?.image ? (
                    <motion.img key={s._id} src={s.image} alt="" className="absolute inset-0 h-full w-full object-cover" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} />
                  ) : (
                    <motion.div key={s?._id} className="absolute -right-10 top-10 w-[78%] sm:w-[62%]" initial={{ opacity: 0, x: 40, rotate: 4 }} animate={{ opacity: 1, x: 0, rotate: -3 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                      <DashboardMock />
                    </motion.div>
                  )}
                </AnimatePresence>
                <Icon name={s?.icon} className="absolute -bottom-10 -left-8 h-64 w-64 text-white/[0.04]" />
              </div>
              <AnimatePresence mode="wait">
                {s && (
                  <motion.div
                    key={s._id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="light relative z-10 m-4 mt-40 rounded-[1.6rem] bg-card p-7 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,.7)] sm:m-8 sm:mt-48 sm:max-w-md sm:p-8"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand/10 text-brand"><Icon name={s.icon} className="h-6 w-6" /></span>
                      <span className="rounded-lg bg-[#15120f] px-2.5 py-1 font-display text-xs font-semibold text-white">{String(active + 1).padStart(2, '0')}</span>
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-semibold">{s.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.shortDescription}</p>
                    {s.offerings?.length > 0 && (
                      <ul className="mt-5 grid gap-2 text-sm">
                        {s.offerings.slice(0, 3).map((o) => <li key={o} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />{o}</li>)}
                      </ul>
                    )}
                    <Link to={`/services/${s.slug}`} className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand">
                      Learn more<span className="sr-only"> about {s.title}</span> <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------ Products */

function Products() {
  const { data, loading, error, reload } = useFetch('/products', { params: { limit: 6 } });
  const items = data?.items || [];
  return (
    <Section>
      <div className="pointer-events-none absolute left-0 top-1/3 h-96 w-96 rounded-full bg-[radial-gradient(closest-side,rgba(255,106,0,0.1),transparent)] scale-125" aria-hidden="true" />
      <div className="container-x relative">
        <HeaderRow eyebrow="Featured products" title="SaaS platforms we build, own and run." mark={['own']}>
          <p>Purpose-built products from CENIZAS that help businesses digitise operations and scale with confidence.</p>
          <Button to="/products" variant="secondary" icon className="mt-6">All products</Button>
        </HeaderRow>
        <div className="mt-16 grid gap-6 lg:grid-cols-3">
          {loading && !items.length && <CardSkeletons count={3} className="h-[34rem]" />}
          {error && <ErrorState error={error} onRetry={reload} className="lg:col-span-3" />}
          {items.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------ Why choose */

function Feature({ item, index, align }) {
  return (
    <Reveal delay={index * 0.08} className={cx('spotlight group rounded-2xl p-5 transition hover:bg-white/[.03]', align === 'right' && 'lg:text-right')}>
      <span className={cx('grid h-11 w-11 place-items-center rounded-full bg-brand text-white shadow-[0_0_30px_-6px_rgba(255,106,0,.9)] transition duration-500 group-hover:scale-110', align === 'right' && 'lg:ml-auto')}>
        <Icon name={WHY_ICONS[index % WHY_ICONS.length]} className="h-5 w-5" />
      </span>
      <h3 className="mt-4 font-display text-xl font-semibold">{item.title}</h3>
      {item.description && <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>}
    </Reveal>
  );
}

function WhyChoose() {
  const { company } = useSite();
  const items = company?.whyChooseUs?.length ? company.whyChooseUs : DEFAULT_WHY;
  const half = Math.ceil(items.length / 2);
  return (
    <section className="py-16 sm:py-24">
      <div className="container-x">
        <div className="dark relative isolate overflow-hidden rounded-[2.5rem] border border-line bg-[#0d0b09] px-5 py-16 text-ink sm:px-10 lg:px-14 lg:py-20">
          <div className="absolute inset-0 -z-10 bg-grid opacity-30" />
          <div className="absolute -left-32 top-0 -z-10 h-96 w-96 rounded-full bg-[radial-gradient(closest-side,rgba(255,106,0,0.2),transparent)] scale-125" />
          <HeaderRow eyebrow="Why choose CENIZAS" title="Beyond technology. We build possibilities." mark={['possibilities']}>
            <p>We believe technology should solve real problems, simplify complex operations, and create opportunities for growth.</p>
            <div className="mt-6 flex flex-wrap gap-3"><Button to="/about" size="sm" icon>About us</Button><Button to="/book-a-demo" size="sm" variant="secondary">Book a demo</Button></div>
          </HeaderRow>
          <div className="mt-14 grid items-center gap-6 lg:grid-cols-[1fr_minmax(0,1.05fr)_1fr]">
            <div className="order-2 grid gap-2 sm:grid-cols-2 lg:order-1 lg:grid-cols-1">{items.slice(0, half).map((w, i) => <Feature key={w.title} item={w} index={i} align="right" />)}</div>
            <div className="relative order-1 mx-auto h-[24rem] w-full max-w-sm lg:order-2 lg:h-[30rem]">
              <Parallax offset={25} className="absolute inset-x-[8%] inset-y-0">
                <div className="slab h-full w-full rounded-[1.5rem] bg-gradient-to-b from-brand to-brand-deep opacity-95" />
              </Parallax>
              <ZenFigure spread={0.04} zoom={1} />
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2"><RotatingBadge text="MEET ZEN • YOUR AI ASSISTANT • "><Icon name="Bot" className="h-5 w-5" /></RotatingBadge></div>
            </div>
            <div className="order-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">{items.slice(half).map((w, i) => <Feature key={w.title} item={w} index={half + i} />)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Projects carousel */

const EDGE = 'max(1.25rem, calc((100% - 80rem) / 2 + 2rem))';

/** Illustrative art for projects without a cover image (alternates between mockups). */
function ProjectArt({ index }) {
  const kind = index % 3;
  return (
    <div className="dark absolute inset-0 grid place-items-center p-10 pb-32">
      {kind === 0 && <DashboardMock className="w-full max-w-sm rotate-[-4deg] transition duration-700 group-hover:rotate-0 group-hover:scale-105" />}
      {kind === 1 && <PhoneMock className="w-40 rotate-[5deg] transition duration-700 group-hover:rotate-0 group-hover:scale-105" />}
      {kind === 2 && <CodeMock className="w-full max-w-sm rotate-[3deg] transition duration-700 group-hover:rotate-0 group-hover:scale-105" />}
    </div>
  );
}

function Projects() {
  const { data, loading, error, reload } = useFetch('/case-studies', { params: { limit: 8 } });
  const items = data?.items || [];
  const track = useRef(null);
  const scroll = (dir) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector('[data-card]');
    el.scrollBy({ left: dir * ((card?.offsetWidth || 400) + 24), behavior: 'smooth' });
  };
  return (
    <Section className="bg-bg2 overflow-hidden">
      <div className="container-x">
        <HeaderRow eyebrow="Recent work" title="Take a look at our most recent projects." mark={['recent']}>
          <p>Platforms and systems we have designed and delivered for businesses across different industries.</p>
          <div className="mt-6 flex items-center gap-3">
            <Link to="/case-studies" className="mr-auto inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-brand2">All case studies <ArrowUpRight className="h-4 w-4" /></Link>
            <button type="button" onClick={() => scroll(-1)} className="grid h-12 w-12 place-items-center rounded-full border border-line bg-card text-ink transition hover:border-brand hover:text-brand" aria-label="Previous projects"><ArrowLeft className="h-5 w-5" /></button>
            <button type="button" onClick={() => scroll(1)} className="grid h-12 w-12 place-items-center rounded-full bg-brand text-white transition hover:bg-brand2" aria-label="Next projects"><ArrowRight className="h-5 w-5" /></button>
          </div>
        </HeaderRow>
      </div>
      {(error || (loading && !items.length)) && (
        <div className="container-x mt-14">
          {error && <ErrorState error={error} onRetry={reload} />}
          {loading && !items.length && <div className="grid gap-6 md:grid-cols-2"><CardSkeletons count={2} className="h-96" /></div>}
        </div>
      )}
      <div className="mt-14">
        <div ref={track} style={{ paddingInline: EDGE, scrollPaddingInline: EDGE }} className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((c, i) => (
            <Reveal key={c._id} delay={Math.min(i, 3) * 0.08} className="w-[86%] shrink-0 snap-start sm:w-[62%] lg:w-[40%]" data-card>
              <Link to={`/case-studies/${c.slug}`} className="group relative block aspect-[4/3.4] overflow-hidden rounded-[1.75rem] border border-line">
                {c.coverImage
                  ? <Img src={c.coverImage} alt={`${c.name} project`} className="absolute inset-0 h-full w-full object-cover transition duration-[1.2s] ease-out group-hover:scale-110" />
                  : <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,106,0,.4),#0d0b09_65%)]"><div className="absolute inset-0 bg-grid opacity-40" /></div>}
                {!c.coverImage && <ProjectArt index={i} />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                <span className="absolute left-5 top-5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white">{c.businessCategory}</span>
                <span className="absolute right-5 top-5 grid h-11 w-11 scale-50 place-items-center rounded-full bg-white text-[#15120f] opacity-0 transition duration-500 group-hover:scale-100 group-hover:opacity-100"><ArrowUpRight className="h-5 w-5" /></span>
                <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand2">{c.name}</p>
                  <h3 className="mt-2 font-display text-2xl font-semibold leading-tight transition duration-500 group-hover:-translate-y-1 sm:text-[1.7rem]">{c.title}</h3>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------ Zen, events */

function MeetZenTeaser() {
  const { setOpen } = useZen();
  return (
    <Section className="overflow-hidden">
      <div className="container-x">
        <div className="dark relative isolate grid items-center gap-10 overflow-hidden rounded-[2.5rem] border border-line bg-bg px-6 py-16 text-ink sm:px-12 lg:grid-cols-2 lg:px-16 lg:py-20">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_50%,rgba(255,106,0,.35),transparent_60%)]" />
          <div className="absolute inset-0 -z-10 bg-grid opacity-40" />
          <div className="relative z-10">
            <Reveal><p className="eyebrow mb-6">Meet Zen</p></Reveal>
            <RevealText text="Meet Zen. Your Intelligent Digital Assistant." mark={['Zen']} gradient={['Intelligent', 'Digital', 'Assistant']} className="h-display text-4xl sm:text-5xl lg:text-6xl" />
            <Reveal delay={0.15}>
              <p className="mt-6 text-lg leading-relaxed text-muted">Meet Zen, the AI-powered assistant of CENIZAS. Designed to help visitors explore our services, discover our products, understand our capabilities, and connect with our team.</p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <Button to="/meet-zen" size="lg" icon>Meet Zen</Button>
                <Button size="lg" variant="secondary" onClick={() => setOpen(true)}>Ask Zen now</Button>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.15} className="relative mx-auto w-full max-w-md">
            <div className="relative aspect-[4/5] w-full"><ZenFigure spread={0.6} zoom={1} /></div>
            <ZenChatCard className="absolute -left-4 bottom-10 sm:-left-12" text="Ask me about our services, products or booking a demo." />
          </Reveal>
        </div>
      </div>
    </Section>
  );
}

function EventsGallery() {
  const events = useFetch('/events', { params: { limit: 3 } });
  const gallery = useFetch('/gallery', { params: { limit: 6, type: 'image' } });
  const ev = events.data?.items || [];
  const gal = gallery.data?.items || [];
  if (events.loading || gallery.loading || (!ev.length && !gal.length)) return null;
  return (
    <Section className="bg-bg2">
      <div className="container-x">
        <HeaderRow eyebrow="Events & gallery" title="Life at CENIZAS." mark={['CENIZAS']}>
          <p>Workshops, celebrations, launches and behind-the-scenes moments from our team.</p>
          <div className="mt-6 flex gap-3"><Button to="/events" variant="secondary" size="sm" icon>Events</Button><Button to="/gallery" variant="secondary" size="sm" icon>Gallery</Button></div>
        </HeaderRow>
        {ev.length > 0 && (
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {ev.map((e, i) => (
              <Reveal key={e._id} delay={i * 0.08}>
                <Link to={`/events/${e.slug}`} className="card card-glow group block overflow-hidden">
                  <Img src={e.coverImage} alt={e.title} fallbackLabel={e.category} className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105" />
                  <div className="p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand2">{e.category} · {fmtDate(e.date)}</p>
                    <h3 className="mt-2 text-lg font-semibold">{e.title}</h3>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
        {gal.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {gal.map((g, i) => (
              <Reveal key={g._id} delay={i * 0.04}>
                <Link to="/gallery" className="group block overflow-hidden rounded-2xl border border-line">
                  <img src={g.thumbnail || g.url} alt={g.title} loading="lazy" className="aspect-square w-full object-cover transition duration-700 group-hover:scale-110" />
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}

export default function Home() {
  const { settings } = useSite();
  const c = settings?.contact || {};
  useSeo({
    description: 'CENIZAS AI Technology Pvt. Ltd. — an AI technology company delivering custom software development, SaaS product development, CRM ERP HRMS development, AI automation solutions, and web and mobile application development.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: settings?.legalName || 'CENIZAS AI Technology Pvt. Ltd.',
      alternateName: 'CENIZAS',
      url: settings?.seo?.siteUrl || window.location.origin,
      ...(settings?.logoUrl ? { logo: settings.logoUrl } : {}),
      email: c.contactEmail,
      telephone: c.phone,
      sameAs: Object.values(settings?.social || {}).filter(Boolean),
    },
  });
  return (
    <>
      <Hero />
      <StatsStrip />
      <Marquee />
      <Intro />
      <ServicesShowcase />
      <Products />
      <WhyChoose />
      <Projects />
      <MeetZenTeaser />
      <EventsGallery />
      <CTASection />
    </>
  );
}
