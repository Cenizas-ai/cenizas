import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Particles from './Particles';

/**
 * Cinematic hero background. Plays the video configured in Website Settings (hero/aboutHero) when present;
 * otherwise renders an animated light-field so the page never shows a broken or stock placeholder.
 */
export default function HeroBackdrop({ videoUrl, posterUrl, intensity = 1 }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '25%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.12]);
  const [canPlay, setCanPlay] = useState(false);
  const saveData = typeof navigator !== 'undefined' && navigator.connection?.saveData;

  useEffect(() => { setCanPlay(!!videoUrl && !reduce && !saveData); }, [videoUrl, reduce, saveData]);

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <motion.div style={{ y, scale }} className="absolute inset-0">
        {canPlay ? (
          <video className="h-full w-full object-cover" src={videoUrl} poster={posterUrl} autoPlay muted loop playsInline preload="metadata" />
        ) : posterUrl ? (
          <img src={posterUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-bg">
            <div className="absolute inset-0 bg-grid opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
            <div className="absolute left-1/2 top-[38%] h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 motion-safe:animate-[spin_90s_linear_infinite]" style={{ background: 'radial-gradient(circle at 30% 30%, rgba(255,106,0,.55), transparent 55%), radial-gradient(circle at 70% 60%, rgba(255,138,54,.35), transparent 50%), radial-gradient(circle at 50% 80%, rgba(120,40,0,.5), transparent 60%)' }} />
            <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-[radial-gradient(closest-side,rgba(255,106,0,0.25),transparent)] scale-125 animate-float" />
            <div className="absolute -right-32 bottom-10 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(closest-side,rgba(255,138,54,0.15),transparent)] scale-125 animate-float [animation-delay:-3s]" />
            {/* Light rays */}
            <div className="absolute inset-x-0 top-0 h-full opacity-40" style={{ background: 'conic-gradient(from 200deg at 50% -10%, transparent 0deg, rgba(255,138,54,.18) 20deg, transparent 40deg, rgba(255,106,0,.12) 60deg, transparent 80deg)' }} />
            {/* Orbit rings */}
            <svg className="absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 opacity-[0.18]" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="30" fill="none" stroke="#FF8A36" strokeWidth=".1" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="#FF8A36" strokeWidth=".08" strokeDasharray=".6 1.2" />
              <circle cx="50" cy="50" r="48" fill="none" stroke="#FF8A36" strokeWidth=".06" />
            </svg>
          </div>
        )}
      </motion.div>
      <Particles density={0.00009 * intensity} />
      {/* Readability overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/30 to-bg" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,.55)_100%)]" />
    </div>
  );
}
