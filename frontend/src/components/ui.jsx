import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, ArrowRight, Loader2, RefreshCw } from 'lucide-react';
import { ICONS } from './icons';
import { cx, isExternal } from '../utils/format';

/** Lucide icon by name (used for CMS-configurable icons). */
export function Icon({ name, ...props }) {
  const C = (name && ICONS[name]) || ICONS.Sparkles;
  return <C aria-hidden="true" {...props} />;
}

const VARIANTS = {
  primary: 'btn-shine bg-brand text-white shadow-[0_10px_40px_-10px_rgba(255,106,0,0.7)] hover:bg-brand2 hover:shadow-[0_14px_50px_-10px_rgba(255,106,0,0.9)]',
  secondary: 'border border-line bg-white/5 text-ink backdrop-blur hover:border-brand/60 hover:bg-brand/10',
  ghost: 'text-ink hover:text-brand2',
  dark: 'bg-ink text-bg hover:bg-brand hover:text-white',
};
const SIZES = { sm: 'h-9 px-4 text-sm', md: 'h-12 px-6 text-sm', lg: 'h-14 px-8 text-base' };

/** Button that renders as <Link>, <a> or <button> depending on props. */
export function Button({ to, href, variant = 'primary', size = 'md', icon = false, loading, className, children, ...rest }) {
  const cls = cx(
    'group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold tracking-tight transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]',
    VARIANTS[variant], SIZES[size], className
  );
  const content = (
    <>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
      {icon && !loading && <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />}
    </>
  );
  if (to) return <Link to={to} className={cls} {...rest}>{content}</Link>;
  if (href) return <a href={href} className={cls} {...(isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>{content}</a>;
  return <button className={cls} disabled={loading || rest.disabled} {...rest}>{content}</button>;
}

/** Scroll-triggered reveal. */
export function Reveal({ children, delay = 0, y = 28, className, as = 'div', ...rest }) {
  const reduce = useReducedMotion();
  const M = motion[as] || motion.div;
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      {...rest}
    >
      {children}
    </M>
  );
}

export function SectionHeading({ eyebrow, title, children, align = 'left', className }) {
  return (
    <Reveal className={cx('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && <p className={cx('eyebrow mb-5', align === 'center' && 'justify-center')}>{eyebrow}</p>}
      <h2 className="h-display text-4xl sm:text-5xl lg:text-6xl">{title}</h2>
      {children && <div className="mt-6 text-lg leading-relaxed text-muted">{children}</div>}
    </Reveal>
  );
}

export function Section({ id, className, children, ...rest }) {
  return <section id={id} className={cx('relative py-24 sm:py-32', className)} {...rest}>{children}</section>;
}

export function Skeleton({ className }) {
  return <div className={cx('relative overflow-hidden rounded-2xl bg-card2', className)} aria-hidden="true"><div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent" /></div>;
}

export function CardSkeletons({ count = 3, className = 'h-80' }) {
  return <>{Array.from({ length: count }, (_, i) => <Skeleton key={i} className={className} />)}</>;
}

export function ErrorState({ error, onRetry, className }) {
  return (
    <div role="alert" className={cx('card flex flex-col items-center gap-4 p-10 text-center', className)}>
      <AlertTriangle className="h-8 w-8 text-brand" aria-hidden="true" />
      <p className="max-w-md text-muted">{error?.message || 'Something went wrong while loading this content.'}</p>
      {onRetry && <Button variant="secondary" size="sm" onClick={onRetry}><RefreshCw className="h-4 w-4" /> Try again</Button>}
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', children, icon = 'Sparkles', className }) {
  return (
    <div className={cx('card flex flex-col items-center gap-3 px-6 py-16 text-center', className)}>
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand"><Icon name={icon} className="h-6 w-6" /></span>
      <h3 className="text-xl font-semibold">{title}</h3>
      {children && <div className="max-w-md text-muted">{children}</div>}
    </div>
  );
}

export function Badge({ children, className }) {
  return <span className={cx('inline-flex items-center rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-medium text-brand2', className)}>{children}</span>;
}

export function Spinner({ className }) {
  return <Loader2 className={cx('h-5 w-5 animate-spin text-brand', className)} aria-label="Loading" />;
}

export function PageLoader() {
  return <div className="grid min-h-[60vh] place-items-center"><Spinner className="h-8 w-8" /></div>;
}

/** Image with lazy loading and a graceful branded fallback. */
export function Img({ src, alt = '', className, fallbackLabel, ...rest }) {
  if (!src) {
    return (
      <div className={cx('relative grid place-items-center overflow-hidden bg-gradient-to-br from-card2 via-card to-bg2', className)} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
        <div className="absolute inset-0 bg-grid opacity-60" />
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(closest-side,rgba(255,106,0,0.2),transparent)] scale-125" />
        {fallbackLabel && <span className="relative font-display text-2xl font-semibold tracking-tight text-ink/80">{fallbackLabel}</span>}
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={className} {...rest} />;
}
