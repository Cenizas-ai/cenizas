/**
 * Generates illustrated scenes (SVG) for the sample events and gallery: stylised people and places in the
 * CENIZAS orange-on-dark style. They are illustrations, not photos of real events.
 * Output: frontend/public/demo-events/*.svg
 *   node scripts/demoScenes.js
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/public/demo-events');
const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const SKIN = ['#c48a62', '#a8693f', '#d9a07a', '#b77a52', '#8f5a36'];
const SHIRT = ['#ff6a00', '#24324f', '#0f766e', '#3a3a40', '#c94f00', '#f4f1ec', '#7c2d12', '#ffb070'];
const HAIR = ['#1a1210', '#231a14', '#2b1d14', '#120d0a'];

/** A stylised person. Facing the viewer by default; back=true shows the back of the head (audiences). */
function person(x, y, s, r, { back = false, arms = 'down', shirt } = {}) {
  const skin = SKIN[Math.floor(r() * SKIN.length)];
  const top = shirt || SHIRT[Math.floor(r() * SHIRT.length)];
  const hair = HAIR[Math.floor(r() * HAIR.length)];
  const longHair = r() > 0.6;
  const armPath = arms === 'up'
    ? `M${x - 34 * s} ${y + 10 * s} L${x - 58 * s} ${y - 70 * s} M${x + 34 * s} ${y + 10 * s} L${x + 58 * s} ${y - 70 * s}`
    : arms === 'point'
      ? `M${x + 34 * s} ${y + 14 * s} L${x + 100 * s} ${y - 40 * s}`
      : '';
  return `<g>
    ${armPath ? `<path d="${armPath}" stroke="${top}" stroke-width="${18 * s}" stroke-linecap="round"/>` : ''}
    ${arms === 'up' ? `<circle cx="${x - 58 * s}" cy="${y - 74 * s}" r="${9 * s}" fill="${skin}"/><circle cx="${x + 58 * s}" cy="${y - 74 * s}" r="${9 * s}" fill="${skin}"/>` : ''}
    ${arms === 'point' ? `<circle cx="${x + 102 * s}" cy="${y - 42 * s}" r="${9 * s}" fill="${skin}"/>` : ''}
    <path d="M${x - 44 * s} ${y + 120 * s} C${x - 44 * s} ${y + 20 * s} ${x - 30 * s} ${y} ${x} ${y} C${x + 30 * s} ${y} ${x + 44 * s} ${y + 20 * s} ${x + 44 * s} ${y + 120 * s}Z" fill="${top}"/>
    <rect x="${x - 9 * s}" y="${y - 16 * s}" width="${18 * s}" height="${22 * s}" fill="${skin}"/>
    ${longHair ? `<path d="M${x - 30 * s} ${y - 40 * s} C${x - 36 * s} ${y + 10 * s} ${x - 30 * s} ${y + 22 * s} ${x - 22 * s} ${y + 22 * s} L${x + 22 * s} ${y + 22 * s} C${x + 30 * s} ${y + 22 * s} ${x + 36 * s} ${y + 10 * s} ${x + 30 * s} ${y - 40 * s}Z" fill="${hair}"/>` : ''}
    <circle cx="${x}" cy="${y - 42 * s}" r="${28 * s}" fill="${back ? hair : skin}"/>
    ${back ? '' : `<path d="M${x - 29 * s} ${y - 46 * s} C${x - 28 * s} ${y - 80 * s} ${x + 28 * s} ${y - 80 * s} ${x + 29 * s} ${y - 46 * s} C${x + 14 * s} ${y - 60 * s} ${x - 14 * s} ${y - 60 * s} ${x - 29 * s} ${y - 46 * s}Z" fill="${hair}"/>
    <circle cx="${x - 10 * s}" cy="${y - 40 * s}" r="${2.6 * s}" fill="#1b1210"/><circle cx="${x + 10 * s}" cy="${y - 40 * s}" r="${2.6 * s}" fill="#1b1210"/>
    <path d="M${x - 9 * s} ${y - 28 * s} C${x - 4 * s} ${y - 23 * s} ${x + 4 * s} ${y - 23 * s} ${x + 9 * s} ${y - 28 * s}" stroke="#6b2f22" stroke-width="${2.4 * s}" fill="none" stroke-linecap="round"/>`}
    <path d="M${x + 44 * s} ${y + 120 * s} C${x + 44 * s} ${y + 20 * s} ${x + 30 * s} ${y} ${x} ${y}" stroke="#ff8a36" stroke-opacity=".35" stroke-width="${3 * s}" fill="none"/>
  </g>`;
}

const DEFS = `<defs>
  <radialGradient id="bg" cx="60%" cy="35%" r="90%"><stop offset="0" stop-color="#2a1306"/><stop offset=".6" stop-color="#120a05"/><stop offset="1" stop-color="#080706"/></radialGradient>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff6a00" stop-opacity=".5"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient>
  <linearGradient id="or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb070"/><stop offset=".5" stop-color="#ff6a00"/><stop offset="1" stop-color="#c94f00"/></linearGradient>
  <linearGradient id="screen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f150e"/><stop offset="1" stop-color="#120c08"/></linearGradient>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a110b"/><stop offset="1" stop-color="#0a0806"/></linearGradient>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b1504"/><stop offset=".6" stop-color="#c94f00"/><stop offset="1" stop-color="#ffb070"/></linearGradient>
</defs>`;

const svg = (body, crop = [0, 0, 1600, 1000]) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${crop.join(' ')}" width="${crop[2]}" height="${crop[3]}">${DEFS}
<rect width="1600" height="1000" fill="url(#bg)"/>${body}</svg>
`;

const dashboard = (x, y, w, h) => {
  const bw = w / 10;
  const bars = [0.4, 0.55, 0.5, 0.7, 0.85, 0.75, 0.95].map((v, i) => `<rect x="${x + w * 0.08 + i * bw * 1.2}" y="${y + h * 0.88 - v * h * 0.5}" width="${bw * 0.75}" height="${v * h * 0.5}" rx="4" fill="url(#or)" opacity="${0.5 + i * 0.07}"/>`).join('');
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="url(#screen)" stroke="#ff6a00" stroke-opacity=".6" stroke-width="3"/>
  <rect x="${x + w * 0.08}" y="${y + h * 0.1}" width="${w * 0.3}" height="${h * 0.06}" rx="6" fill="#ffb070" opacity=".8"/>
  <rect x="${x + w * 0.08}" y="${y + h * 0.2}" width="${w * 0.18}" height="${h * 0.04}" rx="5" fill="#8d867f" opacity=".5"/>
  ${bars}
  <path d="M${x + w * 0.66} ${y + h * 0.75} A${w * 0.12} ${w * 0.12} 0 1 1 ${x + w * 0.9} ${y + h * 0.5}" fill="none" stroke="#ffb070" stroke-width="${w * 0.03}" stroke-linecap="round"/>`;
};

const SCENES = {
  // Tech talk on stage
  'tech-talk': (crop) => { const r = rng(5); return svg(`
    <circle cx="800" cy="330" r="520" fill="url(#glow)"/>
    ${dashboard(440, 110, 720, 400)}
    <rect x="0" y="600" width="1600" height="400" fill="url(#floor)"/>
    <rect x="300" y="560" width="1000" height="40" fill="#1e140d"/><rect x="300" y="556" width="1000" height="6" fill="#ff6a00" opacity=".7"/>
    ${person(1150, 420, 1.1, r, { arms: 'point', shirt: '#24324f' })}
    <rect x="1080" y="470" width="90" height="90" rx="8" fill="#20160f" stroke="#ff8a36" stroke-opacity=".4"/>
    ${[0, 1, 2].map((row) => Array.from({ length: 9 }, (_, i) => person(140 + i * 165 + (row % 2) * 80, 720 + row * 120, 1.25 + row * 0.25, r, { back: true }))).flat().join('')}
  `, crop); },

  // Hands-on workshop: table with laptops
  workshop: (crop) => { const r = rng(9); return svg(`
    <circle cx="800" cy="420" r="560" fill="url(#glow)"/>
    <rect x="520" y="110" width="560" height="300" rx="10" fill="#f4f1ec" opacity=".92"/>
    ${[[560, 150, '#ffb070'], [700, 150, '#ff8a36'], [840, 150, '#ffd3b0'], [600, 280, '#ff6a00'], [760, 270, '#ffb070'], [920, 250, '#ff8a36']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="110" height="90" rx="6" fill="${c}" transform="rotate(${(x % 7) - 3} ${x} ${y})"/>`).join('')}
    ${person(380, 470, 1.25, r)}${person(640, 450, 1.2, r)}${person(960, 450, 1.2, r)}${person(1220, 470, 1.25, r)}
    <path d="M120 640 L1480 640 L1600 1000 L0 1000Z" fill="#20150d"/><path d="M120 640 L1480 640" stroke="#ff8a36" stroke-opacity=".5" stroke-width="3"/>
    ${[300, 620, 940, 1260].map((x) => `<path d="M${x - 90} 760 L${x + 90} 760 L${x + 70} 640 L${x - 70} 640Z" fill="#1a120c" stroke="#ff6a00" stroke-opacity=".5" stroke-width="2"/><rect x="${x - 58}" y="652" width="116" height="74" rx="4" fill="#ff6a00" opacity=".28"/><rect x="${x - 120}" y="760" width="240" height="14" rx="6" fill="#2a1d14"/>`).join('')}
    ${[460, 780, 1100].map((x) => `<rect x="${x}" y="700" width="34" height="44" rx="6" fill="#f4f1ec" opacity=".85"/><path d="M${x + 34} 712 C${x + 52} 712 ${x + 52} 732 ${x + 34} 732" stroke="#f4f1ec" stroke-width="5" fill="none" opacity=".85"/>`).join('')}
  `, crop); },

  // Team day out at sunset
  'team-outing': (crop) => { const r = rng(13); return svg(`
    <rect width="1600" height="1000" fill="url(#sky)"/>
    <circle cx="800" cy="560" r="170" fill="#ffd3b0" opacity=".95"/>
    <path d="M0 620 C260 520 480 560 700 600 C940 640 1180 520 1600 590 L1600 1000 L0 1000Z" fill="#7c2d12"/>
    <path d="M0 720 C300 640 620 700 900 720 C1180 740 1380 660 1600 700 L1600 1000 L0 1000Z" fill="#3b1504"/>
    <path d="M0 820 C400 780 1200 800 1600 820 L1600 1000 L0 1000Z" fill="#1a0b03"/>
    ${[[360, 'down'], [520, 'up'], [680, 'down'], [840, 'up'], [1000, 'down'], [1160, 'up'], [1300, 'down']].map(([x, a], i) => person(x, 700 + (i % 2) * 14, 1.25, r, { arms: a })).join('')}
    ${Array.from({ length: 5 }, (_, i) => `<path d="M${200 + i * 260} ${200 + (i % 2) * 60} q14 -12 28 0 q14 -12 28 0" stroke="#3b1504" stroke-width="4" fill="none"/>`).join('')}
  `, crop); },

  // Annual celebration: string lights, confetti and balloons
  celebration: (crop) => { const r = rng(21); const conf = Array.from({ length: 120 }, () => `<rect x="${(r() * 1600).toFixed(0)}" y="${(r() * 700).toFixed(0)}" width="${(6 + r() * 10).toFixed(0)}" height="${(4 + r() * 6).toFixed(0)}" fill="${['#ff6a00', '#ffb070', '#ffd3b0', '#f4f1ec', '#ff8a36'][Math.floor(r() * 5)]}" transform="rotate(${(r() * 180).toFixed(0)})" transform-origin="center" opacity=".85"/>`).join(''); return svg(`
    <circle cx="800" cy="420" r="600" fill="url(#glow)"/>
    <path d="M0 120 Q400 260 800 120 T1600 120" stroke="#3a2a20" stroke-width="3" fill="none"/>
    ${Array.from({ length: 17 }, (_, i) => { const x = i * 100; const y = 120 + Math.sin((i / 16) * Math.PI * 2) * -70 + 70; return `<circle cx="${x}" cy="${y}" r="10" fill="#ffd3b0"/><circle cx="${x}" cy="${y}" r="26" fill="#ffb070" opacity=".2"/>`; }).join('')}
    ${conf}
    ${[[220, 300, '#ff6a00'], [320, 240, '#ffb070'], [1300, 260, '#ff8a36'], [1400, 320, '#f4f1ec']].map(([x, y, c]) => `<path d="M${x} ${y + 70} q-10 120 10 260" stroke="#8d867f" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y}" rx="56" ry="70" fill="${c}"/><ellipse cx="${x - 18}" cy="${y - 24}" rx="12" ry="18" fill="#fff" opacity=".35"/>`).join('')}
    <rect x="0" y="760" width="1600" height="240" fill="url(#floor)"/>
    ${[420, 560, 700, 840, 980, 1120].map((x, i) => person(x, 640 + (i % 2) * 20, 1.35, r, { arms: i % 2 ? 'up' : 'down' })).join('')}
  `, crop); },

  // Product demo: big screen, people looking at it
  'product-demo': (crop) => { const r = rng(29); return svg(`
    <circle cx="800" cy="380" r="560" fill="url(#glow)"/>
    ${dashboard(380, 120, 840, 470)}
    <rect x="740" y="590" width="120" height="80" fill="#1a120c"/><rect x="640" y="670" width="320" height="16" rx="8" fill="#2a1d14"/>
    <rect x="0" y="760" width="1600" height="240" fill="url(#floor)"/>
    ${person(300, 700, 1.6, r, { back: true })}${person(520, 740, 1.7, r, { back: true })}${person(1080, 740, 1.7, r, { back: true })}${person(1300, 700, 1.6, r, { back: true })}
  `, crop); },

  // Office: desks, monitors and plants
  office: (crop) => { const r = rng(33); return svg(`
    ${[0, 1, 2, 3].map((i) => `<rect x="${140 + i * 340}" y="90" width="300" height="420" fill="#1c130c" stroke="#ff6a00" stroke-opacity=".18" stroke-width="2"/><line x1="${290 + i * 340}" y1="90" x2="${290 + i * 340}" y2="510" stroke="#ff6a00" stroke-opacity=".12"/>`).join('')}
    <circle cx="800" cy="300" r="520" fill="url(#glow)" opacity=".7"/>
    <rect x="0" y="600" width="1600" height="400" fill="url(#floor)"/>
    ${person(330, 500, 1.35, r)}${person(1090, 500, 1.35, r)}
    ${[560, 1320].map((x) => `<rect x="${x - 400}" y="640" width="560" height="18" rx="6" fill="#2a1d14"/><rect x="${x - 120}" y="520" width="240" height="140" rx="10" fill="url(#screen)" stroke="#ff6a00" stroke-opacity=".55" stroke-width="3" opacity=".96"/><rect x="${x - 100}" y="540" width="120" height="12" rx="6" fill="#ffb070" opacity=".7"/><rect x="${x - 100}" y="566" width="180" height="10" rx="5" fill="#8d867f" opacity=".5"/><rect x="${x - 100}" y="588" width="150" height="10" rx="5" fill="#ff6a00" opacity=".6"/>`).join('')}
    ${[80, 800, 1520].map((x) => `<rect x="${x - 30}" y="560" width="60" height="70" rx="8" fill="#3a2a20"/><path d="M${x} 560 C${x - 60} 500 ${x - 50} 440 ${x - 10} 420 M${x} 560 C${x + 50} 490 ${x + 60} 450 ${x + 20} 410 M${x} 560 C${x} 480 ${x - 10} 450 ${x} 400" stroke="#2f6b3a" stroke-width="16" stroke-linecap="round" fill="none"/>`).join('')}
  `, crop); },

  // Brainstorm at the whiteboard
  brainstorm: (crop) => { const r = rng(41); return svg(`
    <circle cx="700" cy="380" r="520" fill="url(#glow)"/>
    <rect x="280" y="130" width="900" height="460" rx="12" fill="#f4f1ec" opacity=".94"/>
    <circle cx="730" cy="350" r="70" fill="none" stroke="#ff6a00" stroke-width="6"/>
    ${[[400, 200], [420, 440], [1000, 190], [1020, 430]].map(([x, y]) => `<line x1="730" y1="350" x2="${x + 55}" y2="${y + 40}" stroke="#c94f00" stroke-width="4"/><rect x="${x}" y="${y}" width="110" height="80" rx="6" fill="#ffb070"/>`).join('')}
    <rect x="0" y="700" width="1600" height="300" fill="url(#floor)"/>
    ${person(1290, 520, 1.5, r, { arms: 'point' })}
    ${person(300, 780, 1.6, r, { back: true })}${person(560, 820, 1.7, r, { back: true })}
  `, crop); },
};

const PORTRAIT = [400, 0, 800, 1000];
const SQUARE = [300, 0, 1000, 1000];
const FILES = {
  'tech-talk': ['tech-talk'],
  'tech-talk-audience': ['tech-talk', SQUARE],
  workshop: ['workshop'],
  'workshop-close': ['workshop', PORTRAIT],
  'team-outing': ['team-outing'],
  'team-outing-group': ['team-outing', SQUARE],
  celebration: ['celebration'],
  'celebration-lights': ['celebration', PORTRAIT],
  'product-demo': ['product-demo'],
  office: ['office'],
  'office-desk': ['office', PORTRAIT],
  brainstorm: ['brainstorm'],
};

fs.mkdirSync(OUT, { recursive: true });
for (const [name, [scene, crop]] of Object.entries(FILES)) fs.writeFileSync(path.join(OUT, `${name}.svg`), SCENES[scene](crop));
console.log(`Wrote ${Object.keys(FILES).length} scenes to ${OUT}`);
