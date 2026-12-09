import { useSite } from '../context/SiteContext';
import Zen3D from './Zen3D';
import ZenCharacter from './ZenCharacter';
import { cx } from '../utils/format';

/**
 * Zen in 3D for a portrait frame: he stands in the frame while his wings spread beyond it and fade out.
 *  spread – how far the wings stay visible past each side of the frame, in frame widths
 *  zoom   – larger = bigger Zen (1 fits his full height, wingtips included)
 *  lift   – move him up (+) or down (−), as a fraction of the frame height
 */
export default function ZenFigure({ className, spread = 0.45, zoom = 1, lift = 0, glow = true, title = 'Zen, the CENIZAS AI assistant' }) {
  const { settings } = useSite();
  if (settings?.zenImageUrl) return <ZenCharacter className={cx('h-full w-full', className)} title={title} />;

  const width = 1 + spread * 2; // canvas width in frame widths
  const fade = Math.min(45, (spread / width) * 100 * 0.9); // % of canvas width that fades on each side
  const mask = spread > 0.02 ? `linear-gradient(90deg, transparent, black ${fade}%, black ${100 - fade}%, transparent)` : undefined;

  return (
    <div className={cx('pointer-events-none absolute inset-0', className)}>
      {glow && (
        <>
          <div className="absolute left-1/2 top-[24%] aspect-square w-[85%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,170,90,.5),rgba(255,106,0,.16)_55%,transparent)]" />
          <div className="absolute left-1/2 top-[20%] aspect-square w-[46%] -translate-x-1/2 rounded-full border border-white/15 motion-safe:animate-[spin_30s_linear_infinite] [border-style:dashed]" />
          <div className="absolute bottom-[3%] left-1/2 h-[4%] w-[46%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,.5),transparent)]" />
        </>
      )}
      <div className="pointer-events-auto absolute inset-y-0 left-1/2 -translate-x-1/2" style={{ width: `${width * 100}%`, WebkitMaskImage: mask, maskImage: mask }}>
        <Zen3D focus="body" zoom={zoom} lift={lift} title={title} />
      </div>
    </div>
  );
}
