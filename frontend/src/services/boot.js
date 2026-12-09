/**
 * "Site ready" signal: fires once the first page has been painted, so heavy extras (the 3D Zen, the
 * cookie banner) start after the page is on screen instead of competing with it.
 */
let ready = false;
const listeners = new Set();

/** Run fn once the first page has painted (immediately if it already has). */
export function onSiteReady(fn) {
  if (ready) { fn(); return () => {}; }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function markSiteReadyAfterFirstPaint() {
  // two frames: the first runs before React's initial paint, the second after it
  requestAnimationFrame(() => requestAnimationFrame(() => {
    ready = true;
    listeners.forEach((fn) => fn()); listeners.clear();
  }));
}
