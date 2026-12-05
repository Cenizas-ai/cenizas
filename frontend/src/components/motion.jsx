import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { cx } from '../utils/format';

const EASE = [0.16, 1, 0.3, 1];

/** Inertia ("buttery") page scrolling. Exposes the instance as window.__lenis for scroll-to calls. */
export function useSmoothScroll() {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return undefined;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)), autoRaf: true, anchors: { offset: -96 } });
    window.__lenis = lenis;
    return () => { lenis.destroy(); delete window.__lenis; };
  }, [reduce]);
}

/** Thin brand-coloured reading-progress bar pinned to the top of the viewport. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return <motion.div aria-hidden="true" style={{ scaleX }} className="fixed inset-x-0 top-0 z-[80] h-[3px] origin-left bg-gradient-to-r from-brand via-brand2 to-[#ffc46b]" />;
}

/**
 * Headline that reveals word by word from behind a mask.
 * `text` is a plain string; words listed in `mark` get an animated marker highlight,
 * words in `gradient` get the brand gradient.
 */
export function RevealText({ text, as = 'h2', className, mark = [], gradient = [], delay = 0, immediate = false }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const reduce = useReducedMotion();
  const show = immediate || inView;
  const T = as;
  const words = text.split(' ');
  return (
    <T ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => {
        const clean = w.replace(/[.,!?]/g, '');
        const isMark = mark.includes(clean);
        const inner = (
          <motion.span
            className={cx('inline-block', gradient.includes(clean) && 'text-gradient')}
            initial={reduce ? false : { y: '115%', rotate: 3 }}
            animate={show ? { y: 0, rotate: 0 } : undefined}
            transition={{ duration: 1.05, delay: delay + i * 0.06, ease: EASE }}
          >
            {w}
          </motion.span>
        );
        return (
          <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            {isMark ? <Mark show={show} delay={delay + i * 0.06 + 0.45}>{inner}</Mark> : inner}
            {i < words.length - 1 && <span className="inline-block w-[0.26em]" />}
          </span>
        );
      })}
    </T>
  );
}

/** Solid brand marker that sweeps in behind a word (Tekno-style highlight). */
export function Mark({ children, show = true, delay = 0, className }) {
  const reduce = useReducedMotion();
  return (
    <span className={cx('relative inline-block px-[0.12em] text-white', className)}>
      <motion.span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-[0.06em] top-[0.12em] -z-0 origin-left rounded-[0.12em] bg-gradient-to-r from-brand to-brand2"
        initial={reduce ? false : { scaleX: 0 }}
        animate={show ? { scaleX: 1 } : undefined}
        transition={{ duration: 0.8, delay, ease: EASE }}
      />
      <span className="relative">{children}</span>
    </span>
  );
}

/** Number that counts up when it scrolls into view. */
export function CountUp({ to, suffix = '', duration = 1.8, className }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView || reduce) { if (reduce) setVal(to); return undefined; }
    const c = animate(0, to, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setVal(Math.round(v)) });
    return () => c.stop();
  }, [inView, to, duration, reduce]);
  return <span ref={ref} className={className}>{val}{suffix}</span>;
}

/** Circular rotating text badge with a centred emblem. */
export function RotatingBadge({ text = 'CENIZAS • AI TECHNOLOGY • SOFTWARE • ', className, children }) {
  const id = useRef(`rb-${Math.random().toString(36).slice(2, 8)}`).current;
  return (
    <div className={cx('relative grid h-28 w-28 place-items-center rounded-full border border-line bg-card shadow-soft', className)} aria-hidden="true">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full motion-safe:animate-[spin_16s_linear_infinite]">
        <defs><path id={id} d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" /></defs>
        <text className="fill-ink" style={{ fontSize: 8.6, letterSpacing: 2.6, fontWeight: 600 }}><textPath href={`#${id}`}>{text.repeat(2)}</textPath></text>
      </svg>
      <span className="relative grid h-12 w-12 place-items-center rounded-full bg-brand text-white shadow-[0_0_30px_-4px_rgba(255,106,0,.8)]">{children}</span>
    </div>
  );
}

/** Element that drifts slightly toward the pointer (for hero cards / CTAs). */
export function Magnetic({ children, strength = 18, className }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 180, damping: 15 });
  const y = useSpring(useMotionValue(0), { stiffness: 180, damping: 15 });
  const move = (e) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set(((e.clientX - r.left) / r.width - 0.5) * strength);
    y.set(((e.clientY - r.top) / r.height - 0.5) * strength);
  };
  return (
    <motion.div ref={ref} style={{ x, y }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }} className={cx('inline-block', className)}>
      {children}
    </motion.div>
  );
}

/** Vertical parallax offset tied to an element's position in the viewport. */
export function Parallax({ children, offset = 60, className }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [offset, -offset]);
  return <motion.div ref={ref} style={{ y }} className={className}>{children}</motion.div>;
}

/** Tracks the pointer over `.spotlight` / `.card-glow` elements and exposes --mx / --my for the glow. */
export function useSpotlight() {
  useEffect(() => {
    const onMove = (e) => {
      const el = e.target.closest?.('.card-glow, .spotlight');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
}

/** Dotted decoration grid (as in the reference layouts). */
export function Dots({ className }) {
  return <div aria-hidden="true" className={cx('pointer-events-none absolute h-28 w-28 bg-[radial-gradient(currentColor_1.4px,transparent_1.6px)] [background-size:14px_14px] text-brand/40', className)} />;
}
