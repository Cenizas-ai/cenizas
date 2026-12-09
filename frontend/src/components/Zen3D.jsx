import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useSite } from '../context/SiteContext';
import { onSiteReady } from '../services/boot';
import { cx } from '../utils/format';

// Setting up a 3D view blocks the page for a moment (WebGL + shaders), so views are mounted only after the
// boot loader has gone (it would freeze its animation), one at a time, when the browser is idle.
let queue = Promise.resolve();
const idle = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 600 }) : setTimeout(r, 60)));
const siteReady = new Promise((r) => { onSiteReady(r); });
function inTurn(job) {
  const run = queue.then(() => siteReady).then(idle).then(job);
  queue = run.catch(() => {});
  return run;
}

// Still images rendered from the same 3D model, for devices without WebGL.
const POSTERS = { full: '/zen/zen-3d-full.webp', body: '/zen/zen-3d-body.webp', head: '/zen/zen-head.webp' };

/**
 * Zen in 3D (public/zen/zen.glb). Drag to turn him; he sways, floats and glances at the pointer.
 * The three.js code is loaded only when Zen scrolls near the screen, he fades in once drawn, and the GPU
 * work pauses while he is off-screen.
 *  focus – 'full' (whole figure, wings spread) | 'body' (taller crop, wings run off the sides) | 'head'
 *  zoom, lift – fine-tune the framing (see engine.js)
 */
export default function Zen3D({ className, focus = 'full', zoom = 1, lift = 0, interactive = true, poster = true, title = 'Zen, the CENIZAS AI assistant' }) {
  const { settings } = useSite();
  const reduce = useReducedMotion();
  const host = useRef(null);
  const [status, setStatus] = useState('idle'); // idle | loading | ready | fallback
  const [near, setNear] = useState(false);

  // Start loading when Zen is within a screen of the viewport.
  useEffect(() => {
    const el = host.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '100% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near || settings?.zenImageUrl) return undefined;
    let view; let io; let cancelled = false;
    // The boot loader does not wait for Zen: the page shows at once and he fades in when drawn.
    setStatus('loading');
    inTurn(async () => {
      try {
        if (cancelled) return;
        const engine = await import('./zen3d/engine.js');
        if (cancelled) return;
        if (!engine.webglAvailable()) { setStatus('fallback'); return; }
        view = engine.mountZen(host.current, { focus, zoom, lift, interactive, motion: !reduce });
        await view.ready;
        if (cancelled) return;
        setStatus('ready');
        io = new IntersectionObserver(([e]) => view.setActive(e.isIntersecting));
        io.observe(host.current);
      } catch (err) {
        console.warn('[zen3d]', err?.message || err);
        if (!cancelled) setStatus('fallback');
      }
    });
    return () => { cancelled = true; io?.disconnect(); view?.dispose(); };
  }, [near, focus, zoom, lift, interactive, reduce, settings?.zenImageUrl]);

  if (settings?.zenImageUrl) {
    return <img src={settings.zenImageUrl} alt={title} className={cx('h-full w-full object-contain', className)} />;
  }
  return (
    <div role="img" aria-label={title} className={cx('relative h-full w-full', className)}>
      <div
        ref={host}
        className={cx('absolute inset-0 transition-[opacity,transform] duration-1000 ease-out', status === 'ready' ? 'scale-100 opacity-100' : 'scale-[.97] opacity-0')}
      />
      {status === 'fallback' && poster && (
        <img src={POSTERS[focus] || POSTERS.full} alt="" aria-hidden="true" decoding="async" draggable="false" className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain" />
      )}
    </div>
  );
}
