/**
 * Generates abstract cover illustrations (1600x1000 SVG) for the sample blog articles, in the CENIZAS
 * orange-on-dark style. Output: frontend/public/demo-insights/*.svg
 *   node scripts/demoCovers.js
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/public/demo-insights');

// Deterministic pseudo-random so covers are stable between runs
const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

const frame = (body, seed) => {
  const r = rng(seed);
  const stars = Array.from({ length: 70 }, () => `<circle cx="${(r() * 1600).toFixed(0)}" cy="${(r() * 1000).toFixed(0)}" r="${(r() * 1.8 + 0.4).toFixed(1)}" fill="#ffb070" opacity="${(r() * 0.5 + 0.1).toFixed(2)}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000">
  <defs>
    <radialGradient id="bg" cx="70%" cy="40%" r="85%"><stop offset="0" stop-color="#2a1306"/><stop offset=".55" stop-color="#120a05"/><stop offset="1" stop-color="#080706"/></radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff6a00" stop-opacity=".55"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient>
    <linearGradient id="or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb070"/><stop offset=".5" stop-color="#ff6a00"/><stop offset="1" stop-color="#c94f00"/></linearGradient>
    <pattern id="grid" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M64 0H0V64" fill="none" stroke="#ffffff" stroke-opacity=".05"/></pattern>
    <filter id="blur"><feGaussianBlur stdDeviation="18"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#bg)"/>
  <rect width="1600" height="1000" fill="url(#grid)"/>
  <circle cx="1060" cy="460" r="420" fill="url(#glow)"/>
  ${stars}
  ${body}
</svg>
`;
};

// Artificial Intelligence: neural network
function neural() {
  const layers = [[3, 760], [5, 920], [5, 1080], [3, 1240]];
  const nodes = layers.map(([n, x]) => Array.from({ length: n }, (_, i) => [x, 500 + (i - (n - 1) / 2) * 120]));
  let lines = '';
  for (let l = 0; l < nodes.length - 1; l += 1) for (const a of nodes[l]) for (const b of nodes[l + 1]) lines += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="url(#or)" stroke-opacity=".35" stroke-width="2"/>`;
  const dots = nodes.flat().map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 4 === 0 ? 20 : 15}" fill="#140b05" stroke="url(#or)" stroke-width="4"/><circle cx="${x}" cy="${y}" r="6" fill="#ffb070"/>`).join('');
  return frame(`<g filter="url(#blur)" opacity=".5">${lines}</g>${lines}${dots}
  <path d="M600 760 C760 700 900 820 1060 760 S1340 700 1440 760" fill="none" stroke="#ff8a36" stroke-width="3" opacity=".5"/>`, 11);
}

// Software Development: code window
function code() {
  const rows = [[0, 220, '#ff8a36'], [40, 300, '#ffb070'], [40, 180, '#8d867f'], [80, 260, '#ff6a00'], [80, 340, '#ffb070'], [40, 140, '#8d867f'], [0, 120, '#ff8a36'], [0, 280, '#ffb070'], [40, 220, '#ff6a00']];
  const lines = rows.map(([ind, w, c], i) => `<rect x="${760 + ind}" y="${370 + i * 44}" width="${w}" height="16" rx="8" fill="${c}" opacity=".85"/>`).join('');
  return frame(`<g transform="rotate(-6 1060 520)">
    <rect x="700" y="270" width="720" height="520" rx="28" fill="#15100c" stroke="#ff6a00" stroke-opacity=".5" stroke-width="2"/>
    <rect x="700" y="270" width="720" height="60" rx="28" fill="#1e1610"/>
    <circle cx="740" cy="300" r="9" fill="#ff5f56"/><circle cx="770" cy="300" r="9" fill="#ffbd2e"/><circle cx="800" cy="300" r="9" fill="#27c93f"/>
    ${lines}
  </g>
  <text x="1320" y="860" font-family="monospace" font-size="160" font-weight="700" fill="url(#or)" opacity=".9">&lt;/&gt;</text>`, 23);
}

// Cloud Computing: cloud with connected servers
function cloud() {
  const servers = [920, 1060, 1200].map((x, i) => `<g><line x1="${x + 40}" y1="560" x2="${x + 40}" y2="620" stroke="url(#or)" stroke-width="4" stroke-dasharray="8 8"/>
    <rect x="${x}" y="620" width="80" height="150" rx="12" fill="#1a120c" stroke="url(#or)" stroke-width="3"/>
    ${[0, 1, 2].map((k) => `<rect x="${x + 14}" y="${640 + k * 42}" width="52" height="24" rx="5" fill="none" stroke="#ff8a36" stroke-opacity=".6"/><circle cx="${x + 58}" cy="${652 + k * 42}" r="4" fill="${(i + k) % 2 ? '#ffb070' : '#ff6a00'}"/>`).join('')}</g>`).join('');
  return frame(`<path d="M860 560 C780 560 760 460 840 440 C840 340 960 300 1020 360 C1060 270 1220 280 1240 380 C1340 370 1380 470 1320 520 C1340 560 1300 560 1280 560Z" fill="#1d130c" stroke="url(#or)" stroke-width="5"/>
  <path d="M900 520 C940 470 1000 470 1040 500 C1080 450 1160 450 1200 500" fill="none" stroke="#ffb070" stroke-opacity=".5" stroke-width="3"/>
  ${servers}`, 37);
}

// Automation: interlocking gears
function gear(cx, cy, r, teeth, rot = 0) {
  let d = '';
  for (let i = 0; i < teeth * 2; i += 1) {
    const a = (i / (teeth * 2)) * Math.PI * 2 + rot;
    const rr = i % 2 ? r : r + r * 0.18;
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)} `;
  }
  return `<path d="${d}Z" fill="#1a120c" stroke="url(#or)" stroke-width="5" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="${r * 0.38}" fill="#0f0a07" stroke="#ff8a36" stroke-width="4"/>`;
}
function automation() {
  return frame(`${gear(980, 470, 170, 12)}${gear(1240, 640, 110, 9, 0.2)}${gear(1230, 300, 80, 8, 0.1)}
  <path d="M620 780 H860 L900 740 H1000" fill="none" stroke="#ffb070" stroke-width="3" opacity=".5"/>
  <circle cx="1000" cy="740" r="8" fill="#ff6a00"/>`, 41);
}

// Business Technology: rising dashboard chart
function business() {
  const bars = [180, 240, 210, 300, 360, 330, 430].map((h, i) => `<rect x="${760 + i * 82}" y="${780 - h}" width="52" height="${h}" rx="10" fill="url(#or)" opacity="${0.45 + i * 0.08}"/>`).join('');
  return frame(`<rect x="700" y="230" width="700" height="600" rx="30" fill="#140e0a" stroke="#ff6a00" stroke-opacity=".35" stroke-width="2"/>
  ${bars}
  <path d="M786 560 L868 500 L950 530 L1032 430 L1114 370 L1196 400 L1278 300" fill="none" stroke="#ffd3b0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="1278" cy="300" r="12" fill="#ffd3b0"/><circle cx="1278" cy="300" r="26" fill="none" stroke="#ffd3b0" stroke-opacity=".4" stroke-width="3"/>
  <rect x="740" y="270" width="160" height="14" rx="7" fill="#8d867f" opacity=".6"/><rect x="740" y="296" width="90" height="10" rx="5" fill="#8d867f" opacity=".35"/>`, 53);
}

// SaaS Innovation: stacked platform layers
function saas() {
  const layer = (y, o) => `<path d="M1060 ${y} L1300 ${y + 110} L1060 ${y + 220} L820 ${y + 110}Z" fill="#1a120c" stroke="url(#or)" stroke-width="4" opacity="${o}"/>`;
  return frame(`${layer(520, 0.55)}${layer(420, 0.8)}${layer(320, 1)}
  <path d="M1060 320 L1300 430 L1060 540 L820 430Z" fill="url(#or)" opacity=".18"/>
  ${[[1060, 250], [1180, 290], [940, 290]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#ffb070"/><line x1="${x}" y1="${y}" x2="1060" y2="430" stroke="#ffb070" stroke-opacity=".35" stroke-width="2"/>`).join('')}`, 67);
}

const COVERS = {
  'ai-for-small-business': neural,
  'custom-software-vs-off-the-shelf': code,
  'cloud-migration-checklist': cloud,
  'workflow-automation-quick-wins': automation,
  'dashboards-that-drive-decisions': business,
  'choosing-the-right-saas-platform': saas,
};

fs.mkdirSync(OUT, { recursive: true });
for (const [slug, fn] of Object.entries(COVERS)) fs.writeFileSync(path.join(OUT, `${slug}.svg`), fn());
console.log(`Wrote ${Object.keys(COVERS).length} covers to ${OUT}`);
