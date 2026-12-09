import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, ChevronRight, Home, Sparkles } from 'lucide-react';
import { RotatingBadge } from './motion';
import { Badge, Button, Icon, Img, Reveal } from './ui';
import HeroBackdrop from './HeroBackdrop';
import Particles from './Particles';
import { DashboardMock } from './visuals';
import { cx } from '../utils/format';

/** Inner-page hero (always rendered on a dark, cinematic backdrop). */
export function PageHero({ eyebrow, title, description, children, videoUrl, posterUrl, compact = false }) {
  const reduce = useReducedMotion();
  return (
    <section className={cx('dark relative isolate flex items-end overflow-hidden bg-bg text-ink', compact ? 'min-h-[52vh] pb-16 pt-36' : 'min-h-[72vh] pb-20 pt-40')}>
      <HeroBackdrop videoUrl={videoUrl} posterUrl={posterUrl} intensity={0.7} />
      {/* Brand slab + badge */}
      <div className="pointer-events-none absolute bottom-0 right-[5%] top-24 hidden w-[17rem] xl:block 2xl:right-[8%]" aria-hidden="true">
        <motion.div
          className="slab absolute inset-0 bg-gradient-to-b from-brand/70 via-brand/25 to-transparent"
          initial={reduce ? false : { clipPath: 'polygon(28% 100%, 100% 100%, 72% 100%, 0 100%)' }}
          animate={{ clipPath: 'polygon(28% 0, 100% 0, 72% 100%, 0 100%)' }}
          transition={{ duration: 1.2, delay: 0.2, ease: [0.76, 0, 0.24, 1] }}
        />
        <div className="absolute inset-0 bg-grid opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <motion.div className="absolute left-1/2 top-[30%] -translate-x-1/2" initial={reduce ? false : { opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9, duration: 0.7 }}>
          <RotatingBadge><Sparkles className="h-5 w-5" /></RotatingBadge>
        </motion.div>
      </div>
      <div className="container-x relative z-10">
        <motion.nav aria-label="Breadcrumb" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-6 flex items-center gap-3 text-xs text-muted">
          <Link to="/" className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 backdrop-blur transition hover:border-brand/50 hover:text-ink"><Home className="h-3.5 w-3.5" />Home</Link>
          {eyebrow && <><ChevronRight className="h-3.5 w-3.5 text-brand" /><span className="font-semibold uppercase tracking-[0.2em] text-brand2">{eyebrow}</span></>}
        </motion.nav>
        <div className="overflow-hidden pb-2">
          <motion.h1
            initial={reduce ? false : { y: '100%' }}
            animate={{ y: 0 }}
            transition={{ duration: 1.1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="h-display max-w-4xl text-[2.6rem] sm:text-6xl lg:text-7xl xl:text-[5.25rem]"
          >
            {title}
          </motion.h1>
        </div>
        <motion.div initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1, delay: 0.5, ease: [0.16, 1, 0.3, 1] }} className="mt-6 h-1 w-24 origin-left rounded-full bg-gradient-to-r from-brand to-brand2" />
        {description && (
          <motion.p initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.35 }} className="mt-7 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">
            {description}
          </motion.p>
        )}
        {children && <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7 }} className="mt-10 max-w-4xl">{children}</motion.div>}
      </div>
    </section>
  );
}

export function CTASection({
  title = "Have an Idea? Let's Build Something Amazing.",
  description = 'Whether you need a custom software solution, an intelligent AI application, or a scalable SaaS platform, our team is ready to help turn your vision into reality.',
  primary = { label: 'Start a Project', to: '/contact' },
  secondary = { label: 'Book a Demo', to: '/book-a-demo' },
}) {
  return (
    <section className="py-20 sm:py-28">
      <div className="container-x">
        <Reveal className="dark relative isolate overflow-hidden rounded-[2.5rem] border border-line bg-bg px-6 py-20 text-center text-ink sm:px-16 sm:py-28">
          <div className="absolute inset-0 -z-10 animate-gradient opacity-90" style={{ background: 'radial-gradient(ellipse at 50% 120%, rgba(255,106,0,.55), transparent 60%), radial-gradient(ellipse at 0% 0%, rgba(255,138,54,.18), transparent 50%), #0b0a09' }} />
          <div className="absolute inset-0 -z-10 bg-grid opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
          <Particles density={0.00012} />
          <h2 className="h-display relative mx-auto max-w-4xl text-4xl sm:text-6xl">{title}</h2>
          <p className="relative mx-auto mt-6 max-w-2xl text-lg text-muted">{description}</p>
          <div className="relative mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            {primary && <Button to={primary.to} href={primary.href} size="lg" icon>{primary.label}</Button>}
            {secondary && <Button to={secondary.to} variant="secondary" size="lg">{secondary.label}</Button>}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function ServiceCard({ service, index = 0 }) {
  return (
    <Reveal delay={(index % 3) * 0.08} className="h-full">
      <Link to={`/services/${service.slug}`} className="card card-glow group relative flex h-full flex-col overflow-hidden p-8 transition duration-500 hover:-translate-y-1.5 hover:bg-card2">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 scale-125 rounded-full bg-[radial-gradient(closest-side,rgba(255,106,0,.2),transparent)] opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        {service.image && (
          <div className="relative -mx-8 -mt-8 mb-8 aspect-[16/10] overflow-hidden border-b border-line bg-[#0d0b09]">
            <Img src={service.image} alt={service.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />
          </div>
        )}
        <div className="flex items-start justify-between">
          <span className="grid h-14 w-14 place-items-center rounded-2xl border border-brand/25 bg-brand/10 text-brand transition duration-500 group-hover:scale-110 group-hover:bg-brand group-hover:text-white">
            <Icon name={service.icon} className="h-6 w-6" />
          </span>
          <span className="font-display text-sm text-muted/60">{String(index + 1).padStart(2, '0')}</span>
        </div>
        <h3 className="mt-8 text-2xl font-semibold leading-tight">{service.title}</h3>
        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{service.shortDescription}</p>
        <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-brand2">
          Explore service <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </Link>
    </Reveal>
  );
}

export function ProductCard({ product, index = 0 }) {
  return (
    <Reveal delay={index * 0.1} className="h-full">
      <article className="card card-glow group relative flex h-full flex-col overflow-hidden transition duration-500 hover:-translate-y-1.5">
        <div className="relative aspect-[16/10] overflow-hidden border-b border-line">
          {product.heroImage ? (
            <Img src={product.heroImage} alt={`${product.name} product preview`} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          ) : (
            <div className="dark relative h-full overflow-hidden bg-[#0d0b09]">
              <div className="absolute inset-0 bg-grid opacity-50" />
              <div className="absolute -right-10 -top-10 h-56 w-56 scale-125 rounded-full transition duration-700 group-hover:scale-150" style={{ background: `radial-gradient(closest-side, ${product.accentColor || '#FF6A00'}66, transparent)` }} />
              <DashboardMock accent={product.accentColor || '#FF6A00'} className="absolute -bottom-10 left-[14%] w-[86%] rotate-[-3deg] transition duration-700 group-hover:-translate-y-2 group-hover:rotate-0" />
              <span className="glass absolute left-5 top-5 rounded-xl px-3.5 py-2 font-display text-lg font-bold tracking-tight text-ink">
                {product.logo ? <img src={product.logo} alt={`${product.name} logo`} className="max-h-7 w-auto" /> : product.name}
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col p-8">
          <Badge>{product.category}</Badge>
          {product.tagline && <p className="mt-5 text-sm font-medium italic text-brand2">“{product.tagline}”</p>}
          <h3 className="mt-2 text-2xl font-semibold leading-tight">{product.headline || product.name}</h3>
          <ul className="mt-5 grid flex-1 grid-cols-2 gap-x-4 gap-y-2 text-sm text-muted">
            {(product.features || []).slice(0, 6).map((f) => <li key={f} className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />{f}</li>)}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button to={`/products/${product.slug}`} size="sm" icon>{product.ctaLabel || `Explore ${product.name}`}</Button>
            {product.websiteUrl && <a href={product.websiteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">{product.websiteUrl.replace(/^https?:\/\//, '')} <ArrowUpRight className="h-3.5 w-3.5" /></a>}
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function CaseStudyCard({ item, index = 0, large = false }) {
  return (
    <Reveal delay={(index % 2) * 0.08} className="h-full">
      <Link to={`/case-studies/${item.slug}`} className={cx('card card-glow group relative flex h-full flex-col overflow-hidden transition duration-500 hover:-translate-y-1', large && 'lg:flex-row')}>
        <div className={cx('relative overflow-hidden border-b border-line', large ? 'aspect-[16/10] lg:aspect-auto lg:w-1/2 lg:border-b-0 lg:border-r' : 'aspect-[16/10]')}>
          <Img src={item.coverImage} alt={item.coverImage ? `${item.name} project` : ''} fallbackLabel={item.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          <div className="absolute left-5 top-5"><Badge className="bg-black/50 backdrop-blur">{item.businessCategory}</Badge></div>
        </div>
        <div className={cx('flex flex-1 flex-col p-8', large && 'lg:p-12')}>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-brand2">{item.name}</p>
          <h3 className={cx('mt-3 font-semibold leading-tight', large ? 'text-3xl lg:text-4xl' : 'text-2xl')}>{item.title}</h3>
          <p className="mt-4 line-clamp-4 text-[15px] leading-relaxed text-muted">{item.summary}</p>
          {item.capabilities?.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {item.capabilities.slice(0, large ? 6 : 4).map((c) => <li key={c} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{c}</li>)}
            </ul>
          )}
          {item.techStack?.length > 0 && <p className="mt-4 text-xs text-muted">Built with: {item.techStack.join(' · ')}</p>}
          <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-brand2">View case study <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
        </div>
      </Link>
    </Reveal>
  );
}

export function CheckList({ items = [], className, cols = 2 }) {
  return (
    <ul className={cx('grid gap-3', cols === 2 && 'sm:grid-cols-2', cols === 3 && 'sm:grid-cols-2 lg:grid-cols-3', className)}>
      {items.map((it) => (
        <li key={it} className="flex items-start gap-3 rounded-2xl border border-line bg-card px-4 py-3.5 text-[15px]">
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/15 text-brand"><Check className="h-3 w-3" /></span>
          {it}
        </li>
      ))}
    </ul>
  );
}

export function Steps({ steps = [] }) {
  return (
    <ol className="relative grid gap-6 md:grid-cols-2 lg:grid-cols-5">
      {steps.map((s, i) => (
        <Reveal as="li" key={`${s.title}-${i}`} delay={i * 0.06} className="card relative p-6">
          <span className="font-display text-4xl font-bold text-brand/30">{String(i + 1).padStart(2, '0')}</span>
          <h4 className="mt-3 text-lg font-semibold">{s.title}</h4>
          {s.description && <p className="mt-2 text-sm leading-relaxed text-muted">{s.description}</p>}
        </Reveal>
      ))}
    </ol>
  );
}
