/**
 * Boot loader: keeps the logo screen up until the first page is really ready, then reveals the site.
 * "Ready" = logo animation played + fonts + page assets (window load) + page code and API data settled
 * + images visible in the first screen loaded. A safety cap reveals the site anyway on very slow networks.
 */
let pending = 0;
/** Called by the API client around every request, so the loader can wait for the page's data. */
export const trackRequest = (delta) => { pending = Math.max(0, pending + delta); };

let ready = false;
const listeners = new Set();
/** Run fn once the site is revealed (immediately if it already is). */
export function onSiteReady(fn) {
  if (ready) { fn(); return () => {}; }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const inFirstScreen = (el) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && r.top < window.innerHeight && r.bottom > 0;
};

export function runBootLoader() {
  const boot = document.getElementById('cz-boot');
  if (!boot) { ready = true; return; }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MIN = reduce ? 200 : 1000; // ms: let the logo finish drawing
  const CAP = 2200; // ms: never keep visitors waiting longer than this
  const start = performance.now();

  // Drive the bar from real progress instead of a fixed animation
  const bar = boot.querySelector('.cz-bar i');
  if (bar) { bar.style.animation = 'none'; bar.style.transition = 'transform .45s cubic-bezier(.22,1,.36,1)'; bar.style.transform = 'scaleX(0.04)'; }
  let shown = 0.04;
  const setBar = (p) => { if (bar && p > shown) { shown = p; bar.style.transform = `scaleX(${p.toFixed(3)})`; } };

  let fonts = !document.fonts; document.fonts?.ready.then(() => { fonts = true; });
  let loaded = document.readyState === 'complete'; if (!loaded) window.addEventListener('load', () => { loaded = true; }, { once: true });
  let quietSince = 0;

  const imagesProgress = () => {
    const media = [...document.querySelectorAll('#root img, #root video')].filter(inFirstScreen);
    if (!media.length) return 1;
    const done = media.filter((m) => (m.tagName === 'VIDEO' ? m.readyState >= 2 || m.error : m.complete)).length;
    return done / media.length;
  };

  const tick = () => {
    const now = performance.now();
    const t = Math.min(1, (now - start) / MIN);
    // page code (lazy route) is still loading while the route's spinner is showing
    const settled = pending === 0 && !document.querySelector('#root [aria-label="Loading"]') && !!document.querySelector('#root > *');
    quietSince = settled ? quietSince || now : 0;
    const data = settled && now - quietSince > 120;
    const imgs = data ? imagesProgress() : 0;
    const steps = [t, fonts ? 1 : 0, loaded ? 1 : 0, data ? 1 : 0.15, imgs];
    setBar(Math.min(0.97, steps.reduce((a, b) => a + b, 0) / steps.length));

    const done = t >= 1 && fonts && data && imgs >= 1; // don't wait for below-the-fold assets (window load)
    if (done || now - start > CAP) return reveal();
    setTimeout(tick, 100);
  };

  const reveal = () => {
    setBar(1);
    setTimeout(() => requestAnimationFrame(() => {
      boot.classList.add('cz-out');
      ready = true;
      listeners.forEach((fn) => fn()); listeners.clear();
      window.dispatchEvent(new Event('cz:ready'));
      setTimeout(() => boot.remove(), 800);
    }), 150); // let the bar visibly reach 100%
  };

  tick();
}
