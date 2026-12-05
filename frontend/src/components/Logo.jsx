import { useId, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { useTheme } from '../context/ThemeContext';
import { logoSvg } from '../brand/logo';
import { cx } from '../utils/format';

/**
 * CENIZAS logo. Uses the built-in vector redraw of the official artwork (src/brand/logo.js), which
 * adapts its colours to dark/light surfaces. If a logo file is uploaded in Admin → Website Settings,
 * that file is used instead.
 */
export function BrandMark({ variant = 'lockup', className, title = '' }) {
  const id = `cz${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const html = useMemo(() => logoSvg({ variant, id, title }), [variant, id, title]);
  return <span className={cx('cz-logo inline-block', className)} dangerouslySetInnerHTML={{ __html: html }} />;
}

export default function Logo({ className, to = '/', onClick, onDark = false, size = 'h-10 sm:h-11' }) {
  const { settings } = useSite();
  const { theme } = useTheme();
  const src = theme === 'light' && !onDark ? settings?.logoLightUrl || settings?.logoUrl : settings?.logoUrl;
  const name = settings?.siteName || 'CENIZAS';
  return (
    <Link to={to} onClick={onClick} className={cx('inline-flex shrink-0 items-center', className)} aria-label={`${name} — home`}>
      {src ? <img src={src} alt={name} className="h-9 w-auto max-w-[200px] object-contain" /> : <BrandMark className={size} />}
    </Link>
  );
}
