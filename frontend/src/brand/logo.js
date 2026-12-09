/**
 * CENIZAS logo — vector redraw of the client-supplied artwork (robot-in-C emblem + CENIZAS wordmark).
 * Plain JS (no JSX / imports) so it can be used by React components and by the Vite plugin, which inlines
 * LOGO_CSS into index.html. Colours come from CSS custom properties (see index.css) so the same markup
 * adapts to dark and light surfaces.
 *
 * Stroked paths carry pathLength="1" so they can be "drawn" with stroke-dashoffset animations.
 */

const STROKE = 5.6;
const GAP = 16;
const H = 44;

// Letter paths in a box of height 44 (stroke 5, butt caps). [width, d, extra]
const LETTERS = [
  ['C', 54, 'M54 2.5H20A17.5 17.5 0 0 0 2.5 20V24A17.5 17.5 0 0 0 20 41.5H54'],
  ['E', 52, 'M52 2.5H20A17.5 17.5 0 0 0 2.5 20V24A17.5 17.5 0 0 0 20 41.5H52M2.5 22H45'],
  ['N', 54, 'M2.5 44V4L51.5 40V0'],
  ['I', 5, 'M2.5 0V44'],
  ['Z', 54, 'M0 2.5H51L3 41.5H54'],
  ['A', 58, 'M1.5 44L29 4.5L56.5 44', 'M29 27.5L37.5 44H20.5Z'],
  ['S', 54, 'M54 2.5H12.25A9.75 9.75 0 0 0 2.5 12.25A9.75 9.75 0 0 0 12.25 22H41.75A9.75 9.75 0 0 1 51.5 31.75A9.75 9.75 0 0 1 41.75 41.5H0'],
];

const WORD_W = LETTERS.reduce((a, l) => a + l[1], 0) + GAP * (LETTERS.length - 1); // 427
const WX = 126; // wordmark x
const WS = 0.76; // wordmark scale

function wordmark(p, y) {
  // Each letter is translated, so each gets its own gradient shifted by its offset — together they
  // read as one continuous peach-to-orange sweep across the word.
  let x = 0;
  const grads = [];
  const parts = LETTERS.map(([, w, d, fill], i) => {
    const gid = `${p}-w${i}`;
    grads.push(`<linearGradient id="${gid}" x1="${-x}" y1="0" x2="${WORD_W - x}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" style="stop-color:var(--cz-w1)"/><stop offset=".55" style="stop-color:var(--cz-w2)"/><stop offset="1" style="stop-color:var(--cz-w3)"/></linearGradient>`);
    const g = `<g class="cz-letter" style="--i:${i}" transform="translate(${x} 0)">`
      + `<path pathLength="1" d="${d}" fill="none" stroke="url(#${gid})" stroke-width="${STROKE}" stroke-linejoin="miter" stroke-miterlimit="4"/>`
      + (fill ? `<path class="cz-tri" d="${fill}" fill="url(#${gid})"/>` : '')
      + `</g>`;
    x += w + GAP;
    return g;
  });
  return `<defs>${grads.join('')}</defs><g class="cz-word" transform="translate(${WX} ${y}) scale(${WS})">${parts.join('')}</g>`;
}

function emblem() {
  const ant = 'M23 36V30L19 26 M31 36V24 M39 36V30L43 26';
  const wires = ['M53 47.5H60L66.5 41H78', 'M53 51.5H78', 'M53 55.5H60L66.5 61H78'];
  return `<g class="cz-mark">`
    + `<path class="cz-arc" pathLength="1" d="M82 28.1A34 34 0 1 0 82 71.9" fill="none" stroke="url(#{p}-a)" stroke-width="12"/>`
    // robot group is enlarged around its centre to match the artwork's proportions
    + `<g transform="translate(27 52) scale(1.12) translate(-31 -51)">`
    // knock-out halo so the robot sits "on top" of the C
    + `<path class="cz-ko" d="${ant}" fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<rect class="cz-ko" x="12" y="34" width="38" height="34" rx="9" stroke-width="4"/>`
    + `<g class="cz-robot">`
    + `<path class="cz-ant" pathLength="1" d="${ant}" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<circle class="cz-dot" cx="17.5" cy="24.5" r="3.1"/><circle class="cz-dot" cx="31" cy="21" r="3.3"/><circle class="cz-dot" cx="44.5" cy="24.5" r="3.1"/>`
    + `<rect class="cz-ear" x="8" y="45" width="6.5" height="12" rx="3"/><rect class="cz-ear" x="47.5" y="45" width="6" height="12" rx="3"/>`
    + `<rect class="cz-head" pathLength="1" x="14" y="36" width="34" height="30" rx="7.5" stroke-width="4.5"/>`
    + `<g class="cz-eyes"><circle cx="24.5" cy="48" r="3.7"/><circle cx="37.5" cy="48" r="3.7"/></g>`
    + `<path class="cz-mouth" d="M27.5 57.5H34.5" stroke-width="3" stroke-linecap="round"/>`
    + `</g>`
    + `<g class="cz-wires">${wires.map((d, i) => `<path class="cz-wire" style="--i:${i}" pathLength="1" d="${d}" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}`
    + `<circle class="cz-node" style="--i:0" cx="81.4" cy="41" r="3.1" stroke-width="2.2"/><circle class="cz-node" style="--i:1" cx="81.4" cy="51.5" r="3.1" stroke-width="2.2"/><circle class="cz-node" style="--i:2" cx="81.4" cy="61" r="3.1" stroke-width="2.2"/></g>`
    + `</g></g>`;
}

function defs(p) {
  return `<defs><linearGradient id="${p}-a" x1="0" y1="16" x2="0" y2="84" gradientUnits="userSpaceOnUse"><stop offset="0" style="stop-color:var(--cz-a1)"/><stop offset="1" style="stop-color:var(--cz-a2)"/></linearGradient></defs>`;
}

/**
 * @param {object} o
 * @param {'full'|'lockup'|'mark'} o.variant  full = emblem + wordmark + tagline, lockup = emblem + wordmark, mark = emblem only
 * @param {string} o.id      unique id prefix (gradients must not clash between instances)
 * @param {string} o.title   accessible name ('' = decorative)
 */
export function logoSvg({ variant = 'lockup', id = 'cz', title = 'CENIZAS' } = {}) {
  const a11y = title ? `role="img" aria-label="${title}"><title>${title}</title>` : 'aria-hidden="true">';
  const mark = emblem().replace('{p}', id);
  if (variant === 'mark') {
    return `<svg class="cz-svg" viewBox="-3 8 100 80" xmlns="http://www.w3.org/2000/svg" ${a11y}${defs(id)}${mark}</svg>`;
  }
  const w = WX + WORD_W * WS;
  if (variant === 'full') {
    const cx = WX + (WORD_W * WS) / 2;
    const tag = `<g class="cz-tagline"><path class="cz-rule" d="M${WX + 1} 76.5H${WX + 22}M${w - 22} 76.5H${w - 1}" stroke-width="1.4"/>`
      + `<text x="${cx}" y="79.6" text-anchor="middle" textLength="${WORD_W * WS - 58}" lengthAdjust="spacing" font-family="Inter, system-ui, sans-serif" font-size="8.4" font-weight="600">EMPOWERING IDEAS. BUILDING FUTURES.</text></g>`;
    return `<svg class="cz-svg" viewBox="-3 8 ${Math.ceil(w) + 5} 84" xmlns="http://www.w3.org/2000/svg" ${a11y}${defs(id)}${mark}${wordmark(id, 30)}${tag}</svg>`;
  }
  return `<svg class="cz-svg" viewBox="-3 8 ${Math.ceil(w) + 5} 80" xmlns="http://www.w3.org/2000/svg" ${a11y}${defs(id)}${mark}${wordmark(id, 48 - 22 * WS)}</svg>`;
}

/** Static colour rules shared by every instance (dark defaults; .light overrides in index.css). */
export const LOGO_CSS = `
.cz-svg{display:block;height:100%;width:auto;overflow:visible}
.cz-svg .cz-arc{stroke-linecap:butt}
.cz-svg .cz-ko{stroke:var(--cz-bg);fill:var(--cz-bg)}
.cz-svg path.cz-ko{fill:none}
.cz-svg .cz-ant,.cz-svg .cz-wire,.cz-svg .cz-mouth{stroke:var(--cz-r)}
.cz-svg .cz-head{stroke:var(--cz-r);fill:var(--cz-bg)}
.cz-svg .cz-dot,.cz-svg .cz-ear,.cz-svg .cz-eyes{fill:var(--cz-r)}
.cz-svg .cz-node{stroke:var(--cz-r);fill:var(--cz-bg)}
.cz-svg .cz-rule{stroke:var(--cz-tag);opacity:.7}
.cz-svg text{fill:var(--cz-tag)}
.cz-svg .cz-eyes{transform-box:fill-box;transform-origin:center}
`;

/** Concrete colours for contexts without CSS variables (favicon, static files). */
export const DARK_COLORS = { 'cz-bg': '#080807', 'cz-a1': '#ff8a3d', 'cz-a2': '#f04e25', 'cz-r': '#f77a35', 'cz-w1': '#fdcaa3', 'cz-w2': '#ff9a5a', 'cz-w3': '#ff5a0a', 'cz-tag': '#f5f3ef' };
