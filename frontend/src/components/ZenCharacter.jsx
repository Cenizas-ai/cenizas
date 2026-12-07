import { useSite } from '../context/SiteContext';
import { cx } from '../utils/format';

/**
 * Zen's round avatar: a still of his head rendered from the 3D model (public/zen/zen.glb → zen-head.webp).
 * For the full, interactive Zen use <Zen3D> or <ZenFigure>.
 * If approved artwork is uploaded in Admin → Website Settings (zenImageUrl), that is shown instead.
 */
export default function ZenCharacter({ className, title = 'Zen, the CENIZAS AI assistant' }) {
  const { settings } = useSite();
  if (settings?.zenImageUrl) {
    return <img src={settings.zenImageUrl} alt={title} className={cx('object-contain', className)} loading="lazy" />;
  }
  return <img src="/zen/zen-head.webp" alt={title} width="512" height="512" className={cx('rounded-full object-cover', className)} loading="lazy" decoding="async" />;
}
