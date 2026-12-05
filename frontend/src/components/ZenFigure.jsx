import { motion, useReducedMotion } from 'framer-motion';
import { useSite } from '../context/SiteContext';
import ZenCharacter from './ZenCharacter';
import { cx } from '../utils/format';

const RATIO = 3438 / 724; // public/zen/zen-realistic.webp

/**
 * Realistic Zen for tall/portrait frames: the torso and head fill the frame while the wings
 * spread beyond it and fade out softly.
 *  scale  – image width as a multiple of the frame width (bigger = larger Zen)
 *  spread – how far the wings stay visible past each side of the frame, in frame widths
 *  bottom – where his waist (which fades out) sits, from the frame bottom
 */
export default function ZenFigure({ className, scale = 4.2, spread = 0.45, bottom = '6%', glow = true, title = 'Zen, the CENIZAS AI assistant' }) {
  const { settings } = useSite();
  const reduce = useReducedMotion();
  if (settings?.zenImageUrl) return <ZenCharacter className={cx('h-full w-full', className)} title={title} />;

  const half = ((0.5 + spread) / scale) * 100; // centre → visible wing edge, % of image width
  const solid = ((0.5 + spread * 0.4) / scale) * 100; // fully opaque core: torso and inner wings
  const mask = `linear-gradient(90deg, transparent ${50 - half}%, black ${50 - solid}%, black ${50 + solid}%, transparent ${50 + half}%)`;

  return (
    <div className={cx('pointer-events-none absolute inset-0', className)}>
      {glow && (
        <>
          <div className="absolute left-1/2 top-[30%] aspect-square w-[85%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,170,90,.55),rgba(255,106,0,.18)_55%,transparent)] blur-xl" />
          <div className="absolute left-1/2 top-[33%] aspect-square w-[46%] -translate-x-1/2 rounded-full border border-white/15 motion-safe:animate-[spin_30s_linear_infinite] [border-style:dashed]" />
        </>
      )}
      <motion.div
        className="absolute left-1/2"
        style={{ width: `${scale * 100}%`, bottom, x: '-50%', aspectRatio: RATIO }}
        initial={reduce ? false : { opacity: 0, y: 40, filter: 'blur(10px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 1.3, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.img
          src="/zen/zen-realistic.webp"
          alt={title}
          width="3438"
          height="724"
          decoding="async"
          className="h-full w-full select-none object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,.55)] [filter:saturate(1.1)_contrast(1.05)]"
          style={{ WebkitMaskImage: mask, maskImage: mask }}
          animate={reduce ? undefined : { y: [0, -8, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          draggable="false"
        />
      </motion.div>
    </div>
  );
}
