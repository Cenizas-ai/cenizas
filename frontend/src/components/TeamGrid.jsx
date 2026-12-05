import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useMotionValue, useSpring } from 'framer-motion';
import {
  BrainCircuit, Cloud, Code2, Crown, Megaphone, Palette, ShieldCheck, Smartphone, Sparkles, Target, Users,
} from 'lucide-react';
import { SocialIcon } from './SocialIcons';
import { cx } from '../utils/format';

const DOMAIN_ICONS = [
  [/lead|founder|director|ceo/i, Crown],
  [/ai|machine|ml|data/i, BrainCircuit],
  [/mobile|web/i, Smartphone],
  [/ui|ux|design/i, Palette],
  [/cloud|devops|infra/i, Cloud],
  [/qa|quality|test/i, ShieldCheck],
  [/product/i, Target],
  [/sales|marketing/i, Megaphone],
  [/ops|operation|hr|people/i, Users],
  [/software|develop|engineer/i, Code2],
];
const iconFor = (domain = '') => DOMAIN_ICONS.find(([re]) => re.test(domain))?.[1] || Sparkles;
const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((n) => n[0]).join('').toUpperCase();

/** One seamless wave strip (two periods wide) that scrolls sideways forever. */
function Wave({ className, d = 8, reverse, fill, amp = 34 }) {
  const y = 100;
  const path = `M0 ${y} Q100 ${y - amp} 200 ${y} T400 ${y} T600 ${y} T800 ${y} V200 H0Z`;
  return (
    <div className={cx('absolute inset-x-0 bottom-0 overflow-hidden', className)}>
      <svg viewBox="0 0 800 200" preserveAspectRatio="none" className="cz-wave h-full w-[200%]" style={{ '--d': `${d}s`, animationDirection: reverse ? 'reverse' : 'normal' }} aria-hidden="true">
        <path d={path} fill={fill} />
      </svg>
    </div>
  );
}

/**
 * Circular portrait: animated orange waves inside the circle, and the employee's transparent PNG
 * standing in front of them, larger than the circle so the head rises out of the top.
 */
function Portrait({ m, uid }) {
  return (
    <div className="relative mx-auto aspect-square w-[min(15rem,80%)]">
      {/* Orbit rings */}
      <svg viewBox="0 0 200 200" className="cz-orbit absolute -inset-[9%] h-[118%] w-[118%] text-brand/40" aria-hidden="true">
        <circle cx="100" cy="100" r="97" fill="none" stroke="currentColor" strokeWidth=".6" strokeDasharray="2 6" />
        <circle cx="100" cy="3" r="3" className="fill-brand" />
        <circle cx="3" cy="100" r="1.8" className="fill-brand2" />
      </svg>
      <span className="absolute -inset-[3px] rounded-full bg-[conic-gradient(from_var(--angle),#ff6a00,#ffb070_25%,transparent_45%,transparent_70%,#ff6a00)] opacity-60 transition duration-500 [animation:spin-angle_6s_linear_infinite] group-hover:opacity-100" aria-hidden="true" />
      <span className="absolute inset-[6%] rounded-full bg-brand/30 opacity-0 blur-2xl transition duration-700 group-hover:opacity-100" aria-hidden="true" />

      {/* The circle with waves */}
      <div className="absolute inset-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_30%,#3a1a07,#140b05_70%)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,rgba(255,106,0,.45),transparent_65%)]" />
        <Wave className="h-[88%] opacity-35" d={11} reverse fill={`url(#${uid}-w1)`} amp={26} />
        <Wave className="h-[70%] opacity-70" d={8} fill={`url(#${uid}-w2)`} amp={38} />
        <Wave className="h-[50%]" d={6} reverse fill={`url(#${uid}-w3)`} amp={30} />
        {/* rising sparks */}
        {[18, 42, 66, 84].map((left, k) => (
          <span key={left} className="cz-bubble absolute bottom-[12%] h-1.5 w-1.5 rounded-full bg-[#ffd3b0] shadow-[0_0_8px_#ff8a36]" style={{ left: `${left}%`, '--d': `${4 + k}s`, '--delay': `${k * 1.1}s` }} aria-hidden="true" />
        ))}
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-w1`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb070" /><stop offset="1" stopColor="#ff6a00" /></linearGradient>
            <linearGradient id={`${uid}-w2`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff8a36" /><stop offset="1" stopColor="#c94f00" /></linearGradient>
            <linearGradient id={`${uid}-w3`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff6a00" /><stop offset="1" stopColor="#7a2e00" /></linearGradient>
          </defs>
        </svg>
        {!m.photo && (
          <span className="absolute inset-0 grid place-items-center font-display text-6xl font-semibold tracking-tight text-white drop-shadow-[0_6px_20px_rgba(0,0,0,.45)]" aria-hidden="true">{initials(m.name)}</span>
        )}
      </div>

      {/* Cut-out photo: bottom follows the circle, top is open so the head pops out */}
      {m.photo && (
        <div className="absolute inset-x-0 bottom-0 h-[136%] overflow-hidden rounded-b-full">
          <img
            src={m.photo}
            alt={`${m.name}, ${m.designation}`}
            loading="lazy"
            className="absolute inset-x-0 bottom-0 mx-auto h-full w-auto max-w-none origin-bottom object-contain object-bottom drop-shadow-[0_12px_24px_rgba(0,0,0,.45)] transition duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
          />
        </div>
      )}
    </div>
  );
}

function MemberCard({ m, i }) {
  const DomainIcon = iconFor(m.domain);
  const uid = `tm${m._id}`;
  // Subtle 3D tilt following the pointer
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 150, damping: 18 });
  const rotateY = useSpring(ry, { stiffness: 150, damping: 18 });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 8);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 8);
  };
  const onLeave = () => { rx.set(0); ry.set(0); };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="card card-glow group relative flex flex-col overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(circle_at_50%_25%,black,transparent_65%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-brand/10 to-transparent opacity-0 transition duration-700 group-hover:opacity-100" aria-hidden="true" />

      {m.domain && (
        <span className="absolute left-5 top-5 z-10 inline-flex items-center gap-1.5 rounded-full border border-line bg-card/80 px-3 py-1 text-[11px] font-medium text-ink backdrop-blur">
          <DomainIcon className="h-3.5 w-3.5 text-brand" />{m.domain}
        </span>
      )}

      <div className="relative px-6 pb-2 pt-28"><Portrait m={m} uid={uid} /></div>

      <div className="relative flex flex-1 flex-col items-center px-7 pb-7 pt-6 text-center">
        <h3 className="font-display text-2xl font-semibold leading-tight tracking-tight">{m.name}</h3>
        <p className="mt-1.5 text-sm font-medium uppercase tracking-[0.16em] text-brand2">{m.designation}</p>
        <span className="mt-4 h-px w-10 bg-gradient-to-r from-transparent via-brand to-transparent transition-all duration-700 group-hover:w-28" aria-hidden="true" />
        {m.bio && <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted">{m.bio}</p>}
        {m.skills?.length > 0 && (
          <ul className="mt-5 flex flex-wrap justify-center gap-1.5" aria-label="Skills">
            {m.skills.slice(0, 6).map((s) => <li key={s} className="rounded-full border border-line bg-bg2/80 px-2.5 py-1 text-[11px] text-muted transition group-hover:border-brand/40 group-hover:text-ink">{s}</li>)}
          </ul>
        )}
        {m.linkedinUrl && (
          <a href={m.linkedinUrl} target="_blank" rel="noopener noreferrer" className="mt-6 grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition hover:border-brand hover:bg-brand hover:text-white" aria-label={`${m.name} on LinkedIn`}>
            <SocialIcon name="linkedin" className="h-4 w-4" />
          </a>
        )}
      </div>
    </motion.article>
  );
}

/** Employees grouped by domain, with animated filter pills. */
export default function TeamGrid({ members }) {
  const [active, setActive] = useState('All');
  const domains = useMemo(() => {
    const counts = {};
    members.forEach((m) => { if (m.domain) counts[m.domain] = (counts[m.domain] || 0) + 1; });
    return Object.entries(counts);
  }, [members]);
  const shown = active === 'All' ? members : members.filter((m) => m.domain === active);

  return (
    <>
      {domains.length > 1 && (
        <LayoutGroup>
          <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Filter team by domain">
            {[['All', members.length], ...domains].map(([d, n]) => (
              <button
                key={d}
                type="button"
                role="tab"
                aria-selected={active === d}
                onClick={() => setActive(d)}
                className={cx('relative rounded-full border px-4 py-2 text-sm transition', active === d ? 'border-transparent text-white' : 'border-line text-muted hover:border-brand/50 hover:text-ink')}
              >
                {active === d && <motion.span layoutId="team-pill" className="absolute inset-0 rounded-full bg-brand" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span className="relative">{d} <span className={cx('ml-1 text-xs', active === d ? 'text-white/75' : 'text-muted/70')}>{n}</span></span>
              </button>
            ))}
          </div>
        </LayoutGroup>
      )}
      <motion.div layout className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((m, i) => <MemberCard key={m._id} m={m} i={i} />)}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
