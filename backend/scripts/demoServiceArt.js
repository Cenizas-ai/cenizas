/**
 * Generates illustrations (1600x1000 SVG) for the services and products, in the CENIZAS
 * orange-on-dark style. Output: frontend/public/demo-services/*.svg and frontend/public/demo-products/*.svg
 *   node scripts/demoServiceArt.js
 * They are illustrative placeholders: replace them with real product screenshots in Admin when available.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/public');
const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const FONT = "font-family=\"Inter, 'Segoe UI', Arial, sans-serif\"";

const frame = (body, seed, glow = [1080, 470]) => {
  const r = rng(seed);
  const stars = Array.from({ length: 60 }, () => `<circle cx="${(r() * 1600).toFixed(0)}" cy="${(r() * 1000).toFixed(0)}" r="${(r() * 1.8 + 0.4).toFixed(1)}" fill="#ffb070" opacity="${(r() * 0.45 + 0.1).toFixed(2)}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000">
  <defs>
    <radialGradient id="bg" cx="65%" cy="40%" r="90%"><stop offset="0" stop-color="#2c1406"/><stop offset=".55" stop-color="#120a05"/><stop offset="1" stop-color="#080706"/></radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff6a00" stop-opacity=".55"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient>
    <linearGradient id="or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb070"/><stop offset=".5" stop-color="#ff6a00"/><stop offset="1" stop-color="#c94f00"/></linearGradient>
    <linearGradient id="panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1510"/><stop offset="1" stop-color="#120d0a"/></linearGradient>
    <linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a00" stop-opacity=".45"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></linearGradient>
    <pattern id="grid" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M64 0H0V64" fill="none" stroke="#ffffff" stroke-opacity=".05"/></pattern>
    <filter id="blur"><feGaussianBlur stdDeviation="18"/></filter>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="30" stdDeviation="30" flood-color="#000" flood-opacity=".55"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#bg)"/>
  <rect width="1600" height="1000" fill="url(#grid)"/>
  <circle cx="${glow[0]}" cy="${glow[1]}" r="460" fill="url(#glow)"/>
  ${stars}
  ${body}
</svg>
`;
};

// ---------- building blocks ----------
const pill = (x, y, w, h, fill = '#ff8a36', o = 0.85) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" opacity="${o}"/>`;
const text = (x, y, s, size = 22, fill = '#f4ede6', weight = 600, anchor = 'start', o = 1) =>
  `<text x="${x}" y="${y}" ${FONT} font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" opacity="${o}">${s}</text>`;
const panel = (x, y, w, h, rx = 26, stroke = 0.35) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#panel)" stroke="#ff8a36" stroke-opacity="${stroke}" stroke-width="2"/>`;
const browser = (x, y, w, h, body = '', title = '') => `<g filter="url(#shadow)">
  ${panel(x, y, w, h, 26, 0.45)}
  <path d="M${x} ${y + 26} a26 26 0 0 1 26 -26 h${w - 52} a26 26 0 0 1 26 26 v32 h-${w} z" fill="#241a12"/>
  <circle cx="${x + 32}" cy="${y + 29}" r="8" fill="#ff5f56"/><circle cx="${x + 58}" cy="${y + 29}" r="8" fill="#ffbd2e"/><circle cx="${x + 84}" cy="${y + 29}" r="8" fill="#27c93f"/>
  ${pill(x + 120, y + 18, Math.min(360, w - 160), 22, '#ffffff', 0.07)}
  ${title ? text(x + 140, y + 35, title, 15, '#cbbfb3', 500) : ''}
  ${body}
</g>`;
const icon = (cx, cy, r, inner) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1c130c" stroke="url(#or)" stroke-width="3"/>${inner}`;
const areaChart = (x, y, w, h, pts) => {
  const step = w / (pts.length - 1);
  const p = pts.map((v, i) => `${(x + i * step).toFixed(1)},${(y + h - v * h).toFixed(1)}`);
  return `<path d="M${x},${y + h} L${p.join(' L')} L${x + w},${y + h} Z" fill="url(#area)"/><polyline points="${p.join(' ')}" fill="none" stroke="#ff8a36" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
};
const bars = (x, y, w, h, vals, gap = 14) => {
  const bw = (w - gap * (vals.length - 1)) / vals.length;
  return vals.map((v, i) => `<rect x="${(x + i * (bw + gap)).toFixed(1)}" y="${(y + h - v * h).toFixed(1)}" width="${bw.toFixed(1)}" height="${(v * h).toFixed(1)}" rx="6" fill="${i === vals.length - 2 ? 'url(#or)' : '#ff8a36'}" opacity="${i === vals.length - 2 ? 1 : 0.35}"/>`).join('');
};
const avatar = (cx, cy, r, hue = '#ffb070') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#2a1d14"/><circle cx="${cx}" cy="${cy - r * 0.22}" r="${r * 0.38}" fill="${hue}" opacity=".9"/><path d="M${cx - r * 0.62} ${cy + r * 0.72} a${r * 0.62} ${r * 0.5} 0 0 1 ${r * 1.24} 0" fill="${hue}" opacity=".9"/>`;
const check = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="14" fill="#ff6a00"/><path d="M${cx - 6} ${cy} l4 5 l9 -10" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;

// ---------- services ----------
function customSoftware() {
  const rows = [[0, 260, '#ff8a36'], [36, 340, '#ffb070'], [36, 200, '#8d867f'], [72, 300, '#ff6a00'], [72, 380, '#ffb070'], [36, 160, '#8d867f'], [0, 140, '#ff8a36'], [0, 300, '#ffb070'], [36, 240, '#ff6a00'], [36, 120, '#8d867f']];
  const code = rows.map(([ind, w, c], i) => `<text x="${590}" y="${318 + i * 44}" ${FONT} font-size="15" fill="#6f655c">${i + 1}</text>${pill(630 + ind, 304 + i * 44, w, 16, c, 0.85)}`).join('');
  const tree = ['src', 'api', 'modules', 'ui', 'tests'].map((n, i) => `${pill(470, 302 + i * 46, 18, 18, i === 2 ? '#ff6a00' : '#ffb070', 0.7)}${text(500, 317 + i * 46, n, 18, i === 2 ? '#ffb070' : '#a99d92', 500)}`).join('');
  return frame(`${browser(440, 220, 860, 600, `
    <rect x="440" y="278" width="130" height="542" fill="#160f0a"/>${tree}${code}
    <rect x="590" y="${304 + 3 * 44 - 6}" width="680" height="30" fill="#ff6a00" opacity=".08"/>`, 'project / workspace')}
    <g filter="url(#shadow)">${panel(1130, 610, 360, 230, 22, 0.5)}
      ${text(1160, 655, '$ build &amp;&amp; deploy', 20, '#ffb070', 600)}
      ${check(1172, 700)}${text(1198, 707, 'Tests passed', 18, '#e9dfd6', 500)}
      ${check(1172, 745)}${text(1198, 752, 'Build complete', 18, '#e9dfd6', 500)}
      ${check(1172, 790)}${text(1198, 797, 'Deployed', 18, '#e9dfd6', 500)}</g>
    <text x="250" y="880" ${FONT} font-size="200" font-weight="800" fill="url(#or)" opacity=".9">&lt;/&gt;</text>`, 101);
}

function saas() {
  const layer = (y, w, o, label) => `<g opacity="${o}"><path d="M800 ${y} l${w} ${w * 0.32} l-${w} ${w * 0.32} l-${w} -${w * 0.32} z" fill="#1d1510" stroke="url(#or)" stroke-width="3"/>${text(800, y + w * 0.32 + 8, label, 22, '#ffb070', 700, 'middle')}</g>`;
  const tenants = [[330, 260], [1270, 260], [300, 640], [1300, 640]].map(([x, y], i) => `<g filter="url(#shadow)">${panel(x - 110, y - 70, 220, 140, 20, 0.45)}${avatar(x - 55, y - 10, 30)}${pill(x - 10, y - 30, 90, 14, '#ffb070', 0.8)}${pill(x - 10, y - 4, 60, 12, '#8d867f', 0.7)}${pill(x - 70, y + 36, 140, 10, '#ff6a00', 0.5)}</g>
    <path d="M${x} ${y} Q 800 ${y < 500 ? 330 : 670} 800 ${y < 500 ? 380 : 620}" fill="none" stroke="#ff8a36" stroke-opacity=".35" stroke-width="2" stroke-dasharray="6 8"/>`).join('');
  return frame(`${tenants}
    ${layer(600, 300, 0.55, '')}${layer(500, 300, 0.8, '')}${layer(400, 300, 1, '')}
    ${text(800, 505, 'Platform', 30, '#fff', 700, 'middle')}
    ${text(800, 610, 'Subscriptions', 20, '#ffb070', 600, 'middle', 0.9)}
    ${text(800, 712, 'Cloud', 20, '#ffb070', 600, 'middle', 0.7)}`, 202, [800, 520]);
}

function crmErpHrms() {
  const mods = [['CRM', 'Customers', 300, 300], ['ERP', 'Operations', 1300, 300], ['HRMS', 'People', 300, 700], ['Finance', 'Billing', 1300, 700], ['Inventory', 'Stock', 800, 150], ['Reports', 'Insights', 800, 850]];
  const nodes = mods.map(([t, s, x, y]) => `<line x1="800" y1="500" x2="${x}" y2="${y}" stroke="#ff8a36" stroke-opacity=".4" stroke-width="3" stroke-dasharray="4 10"/>
    <g filter="url(#shadow)">${panel(x - 120, y - 52, 240, 104, 22, 0.55)}${text(x, y - 4, t, 28, '#fff', 700, 'middle')}${text(x, y + 28, s, 18, '#c7b9ab', 500, 'middle')}</g>`).join('');
  return frame(`${nodes}
    <g filter="url(#shadow)"><circle cx="800" cy="500" r="150" fill="#1c130c" stroke="url(#or)" stroke-width="5"/>
    <circle cx="800" cy="500" r="118" fill="none" stroke="#ff8a36" stroke-opacity=".3" stroke-dasharray="3 9" stroke-width="3"/>
    ${areaChart(712, 440, 176, 70, [0.2, 0.35, 0.3, 0.55, 0.5, 0.75, 0.9])}
    ${text(800, 560, 'One system', 22, '#ffb070', 700, 'middle')}</g>`, 303, [800, 500]);
}

function aiAutomation() {
  const steps = [['Trigger', 230], ['Understand', 520], ['Decide', 810], ['Act', 1100], ['Report', 1390]];
  const flow = steps.map(([t, x], i) => `${i < steps.length - 1 ? `<path d="M${x + 95} 760 H${steps[i + 1][1] - 95}" stroke="#ff8a36" stroke-width="3" stroke-opacity=".6" marker-end="url(#arr)"/>` : ''}
    <g filter="url(#shadow)">${panel(x - 95, 712, 190, 96, 20, 0.55)}${text(x, 770, t, 22, i === 2 ? '#ffb070' : '#efe5dc', 600, 'middle')}</g>`).join('');
  const r = rng(77);
  const dots = Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * Math.PI * 2; const rr = 190 + r() * 70; return [800 + Math.cos(a) * rr, 360 + Math.sin(a) * rr * 0.75]; });
  const net = dots.map(([x, y], i) => `<line x1="800" y1="360" x2="${x.toFixed(0)}" y2="${y.toFixed(0)}" stroke="#ff8a36" stroke-opacity="${(0.15 + (i % 3) * 0.1).toFixed(2)}" stroke-width="2"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${i % 4 === 0 ? 9 : 6}" fill="${i % 4 === 0 ? '#ff6a00' : '#ffb070'}"/>`).join('');
  const pins = Array.from({ length: 6 }, (_, i) => { const o = -75 + i * 30; return `<path d="M${800 + o} 250 v-22 M${800 + o} 470 v22 M690 ${360 + o} h-22 M910 ${360 + o} h22" stroke="url(#or)" stroke-width="6" stroke-linecap="round"/>`; }).join('');
  return frame(`<defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#ff8a36"/></marker></defs>
    <g opacity=".9">${net}</g>
    <g filter="url(#shadow)">${pins}<rect x="690" y="250" width="220" height="220" rx="34" fill="#1c130c" stroke="url(#or)" stroke-width="5"/>
    <rect x="725" y="285" width="150" height="150" rx="22" fill="none" stroke="#ff8a36" stroke-opacity=".4" stroke-width="2"/>
    ${text(800, 385, 'AI', 64, '#fff', 800, 'middle')}</g>
    ${flow}`, 404, [800, 380]);
}

function webMobile() {
  const card = (x, y, w) => `${pill(x, y, w * 0.55, 14, '#ffb070', 0.85)}${pill(x, y + 26, w * 0.85, 10, '#8d867f', 0.55)}${pill(x, y + 46, w * 0.7, 10, '#8d867f', 0.55)}`;
  const laptop = `<g filter="url(#shadow)">
    <rect x="300" y="230" width="900" height="560" rx="30" fill="#1a120c" stroke="#ff8a36" stroke-opacity=".5" stroke-width="3"/>
    <rect x="330" y="260" width="840" height="500" rx="12" fill="#120c08"/>
    <path d="M220 800 h1060 l-40 50 h-980 z" fill="#241a12" stroke="#ff8a36" stroke-opacity=".35" stroke-width="2"/>
    <rect x="330" y="260" width="840" height="56" fill="#1f160f"/>${pill(360, 280, 120, 16, '#ff6a00', 0.9)}${pill(900, 280, 70, 14, '#8d867f', 0.6)}${pill(990, 280, 70, 14, '#8d867f', 0.6)}${pill(1080, 276, 70, 22, '#ff6a00', 0.9)}
    <rect x="360" y="346" width="420" height="190" rx="16" fill="#ff6a00" opacity=".12"/>${text(390, 420, 'Your product,', 36, '#fff', 800)}${text(390, 466, 'everywhere.', 36, '#ff8a36', 800)}${pill(390, 496, 140, 22, '#ff6a00', 0.95)}
    <rect x="810" y="346" width="330" height="190" rx="16" fill="#1c140d" stroke="#ff8a36" stroke-opacity=".25"/>${areaChart(830, 380, 290, 130, [0.2, 0.4, 0.35, 0.6, 0.55, 0.8, 0.95])}
    ${[0, 1, 2].map((i) => `<rect x="${360 + i * 270}" y="566" width="250" height="160" rx="16" fill="#1c140d" stroke="#ff8a36" stroke-opacity=".2"/>${card(384 + i * 270, 596, 200)}`).join('')}
  </g>`;
  const phone = `<g filter="url(#shadow)" transform="rotate(6 1290 560)">
    <rect x="1150" y="300" width="290" height="560" rx="44" fill="#1a120c" stroke="url(#or)" stroke-width="4"/>
    <rect x="1168" y="318" width="254" height="524" rx="32" fill="#120c08"/><rect x="1255" y="330" width="80" height="16" rx="8" fill="#241a12"/>
    ${avatar(1220, 395, 26)}${pill(1258, 380, 110, 14, '#ffb070', 0.85)}${pill(1258, 402, 70, 10, '#8d867f', 0.6)}
    <rect x="1186" y="440" width="218" height="140" rx="18" fill="#ff6a00" opacity=".85"/>${bars(1206, 470, 178, 90, [0.4, 0.6, 0.5, 0.8, 0.7, 1], 10).replace(/fill="url\(#or\)"/g, 'fill="#fff"').replace(/fill="#ff8a36"/g, 'fill="#fff"')}
    ${[0, 1, 2].map((i) => `<rect x="1186" y="${600 + i * 72}" width="218" height="58" rx="14" fill="#1c140d"/>${pill(1204, 616 + i * 72, 90, 12, '#ffb070', 0.8)}${pill(1204, 636 + i * 72, 130, 9, '#8d867f', 0.55)}`).join('')}
  </g>`;
  return frame(laptop + phone, 505, [900, 520]);
}

function cloudSupport() {
  const cloud = `<g filter="url(#shadow)"><path d="M560 470 a150 150 0 0 1 200 -170 a200 200 0 0 1 370 60 a130 130 0 0 1 10 260 h-560 a110 110 0 0 1 -20 -150 z" fill="#1c130c" stroke="url(#or)" stroke-width="6"/></g>
    ${text(830, 520, 'Cloud', 54, '#fff', 800, 'middle')}`;
  const rack = (x) => `<g filter="url(#shadow)">${panel(x - 110, 700, 220, 220, 18, 0.5)}${[0, 1, 2, 3].map((i) => `<rect x="${x - 88}" y="${722 + i * 48}" width="176" height="36" rx="8" fill="#241a12"/><circle cx="${x - 66}" cy="${740 + i * 48}" r="6" fill="${i === 1 ? '#ffbd2e' : '#27c93f'}"/>${pill(x - 46, 734 + i * 48, 90, 10, '#ff8a36', 0.5)}`).join('')}</g>
    <path d="M${x} 700 C ${x} 640 830 680 830 630" fill="none" stroke="#ff8a36" stroke-opacity=".5" stroke-width="3" stroke-dasharray="5 8"/>`;
  const monitor = `<g filter="url(#shadow)">${panel(1180, 160, 340, 230, 22, 0.55)}${text(1210, 205, 'Uptime', 20, '#c7b9ab', 600)}${pill(1410, 188, 82, 24, '#27c93f', 0.25)}${text(1451, 206, 'Healthy', 15, '#7ee08f', 700, 'middle')}
    ${areaChart(1210, 240, 280, 110, [0.82, 0.86, 0.84, 0.9, 0.88, 0.92, 0.91, 0.95])}</g>
    <g filter="url(#shadow)">${panel(80, 180, 330, 200, 22, 0.55)}<path d="M150 230 l50 -18 l50 18 v40 c0 40 -30 62 -50 70 c-20 -8 -50 -30 -50 -70 z" fill="#ff6a00" opacity=".9"/><path d="M180 268 l14 14 l26 -30" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    ${text(275, 255, 'Secure', 24, '#fff', 700)}${text(275, 288, 'Backups', 18, '#c7b9ab', 500)}${text(275, 316, 'Monitoring', 18, '#c7b9ab', 500)}</g>`;
  return frame(cloud + rack(560) + rack(830) + rack(1100) + monitor, 606, [830, 480]);
}

// ---------- products (app screens) ----------
const appShell = (accent, brand, nav, body) => browser(150, 110, 1300, 800, `
  <rect x="150" y="168" width="230" height="742" fill="#150e09"/>
  <rect x="176" y="196" width="40" height="40" rx="12" fill="${accent}"/>${text(228, 224, brand, 22, '#fff', 800)}
  ${nav.map((n, i) => `${i === 0 ? `<rect x="168" y="${272 + i * 54}" width="196" height="42" rx="12" fill="${accent}" opacity=".18"/>` : ''}<rect x="188" y="${285 + i * 54}" width="16" height="16" rx="4" fill="${i === 0 ? accent : '#8d867f'}" opacity="${i === 0 ? 1 : 0.6}"/>${text(216, 299 + i * 54, n, 17, i === 0 ? '#fff' : '#a99d92', i === 0 ? 700 : 500)}`).join('')}
  ${body}`);
const stat = (x, y, label, accent) => `<rect x="${x}" y="${y}" width="240" height="120" rx="18" fill="#1c140d" stroke="#ff8a36" stroke-opacity=".18"/>${text(x + 24, y + 42, label, 16, '#a99d92', 500)}${pill(x + 24, y + 62, 110, 22, '#fff', 0.85)}${pill(x + 150, y + 66, 60, 16, accent, 0.5)}`;

function ceniva() {
  const col = (x, title, n, tone) => `<rect x="${x}" y="420" width="300" height="450" rx="18" fill="#1a120c" stroke="#ff8a36" stroke-opacity=".15"/>${text(x + 22, 458, title, 18, '#fff', 700)}${pill(x + 236, 442, 42, 22, tone, 0.3)}
    ${Array.from({ length: n }, (_, i) => `<rect x="${x + 18}" y="${480 + i * 128}" width="264" height="112" rx="14" fill="#231911"/>${text(x + 36, 514 + i * 128, `Order #${1040 + i * 7 + x % 9}`, 16, '#ffb070', 700)}${pill(x + 36, 530 + i * 128, 170, 10, '#8d867f', 0.55)}${pill(x + 36, 550 + i * 128, 120, 10, '#8d867f', 0.55)}${pill(x + 196, 562 + i * 128, 70, 18, tone, 0.85)}`).join('')}`;
  return frame(appShell('#ff6a00', 'CENIVA', ['Orders', 'Kitchen', 'Menu', 'Inventory', 'Outlets', 'Reports'], `
    ${text(420, 230, 'Live kitchen board', 30, '#fff', 800)}${pill(1270, 206, 150, 34, '#ff6a00', 0.95)}${text(1345, 229, '+ New order', 15, '#fff', 700, 'middle')}
    ${stat(420, 268, 'Orders today', '#ff8a36')}${stat(680, 268, 'Preparing', '#ffbd2e')}${stat(940, 268, 'Ready', '#27c93f')}${stat(1200, 268, 'Avg. prep', '#ff8a36').replace('width="240"', 'width="220"')}
    ${col(420, 'New', 3, '#ff8a36')}${col(740, 'Preparing', 3, '#ffbd2e')}${col(1060, 'Ready', 2, '#27c93f')}`), 707, [900, 300]);
}

function repStack() {
  const rows = ['Membership', 'Trainer', 'Plan', 'Check-in'];
  const members = Array.from({ length: 5 }, (_, i) => `<rect x="420" y="${600 + i * 58}" width="600" height="48" rx="12" fill="${i % 2 ? '#1a120c' : '#1f160f'}"/>${avatar(450, 624 + i * 58, 17, i % 2 ? '#ffb070' : '#ff8a36')}${pill(480, 614 + i * 58, 130, 12, '#e9dfd6', 0.8)}${pill(660, 616 + i * 58, 100, 10, '#8d867f', 0.6)}${pill(810, 612 + i * 58, 80, 20, i === 3 ? '#ffbd2e' : '#27c93f', 0.35)}${pill(930, 616 + i * 58, 60, 10, '#8d867f', 0.6)}`).join('');
  return frame(appShell('#ff6a00', 'REP-STACK', ['Dashboard', 'Members', 'Attendance', 'Trainers', 'Plans', 'Payments'], `
    ${text(420, 230, 'Gym overview', 30, '#fff', 800)}
    ${stat(420, 268, 'Active members', '#ff8a36')}${stat(680, 268, 'Check-ins today', '#27c93f')}${stat(940, 268, 'Renewals due', '#ffbd2e')}
    <rect x="1200" y="268" width="220" height="292" rx="18" fill="#ff6a00" opacity=".9"/>
    <g transform="translate(1310 380)"><rect x="-70" y="-10" width="140" height="20" rx="8" fill="#fff"/><rect x="-92" y="-36" width="26" height="72" rx="8" fill="#fff"/><rect x="66" y="-36" width="26" height="72" rx="8" fill="#fff"/><rect x="-112" y="-24" width="18" height="48" rx="6" fill="#fff" opacity=".85"/><rect x="94" y="-24" width="18" height="48" rx="6" fill="#fff" opacity=".85"/></g>
    ${text(1310, 480, 'Today’s classes', 18, '#fff', 700, 'middle')}${pill(1250, 500, 120, 12, '#fff', 0.7)}${pill(1265, 522, 90, 12, '#fff', 0.5)}
    <rect x="420" y="410" width="760" height="170" rx="18" fill="#1c140d" stroke="#ff8a36" stroke-opacity=".18"/>${text(444, 446, 'Attendance this week', 17, '#a99d92', 600)}
    ${bars(450, 462, 700, 100, [0.45, 0.62, 0.55, 0.78, 0.7, 0.92, 0.5])}
    ${members}
    <rect x="1040" y="600" width="380" height="280" rx="18" fill="#1c140d" stroke="#ff8a36" stroke-opacity=".18"/>${text(1064, 636, 'Member profile', 17, '#a99d92', 600)}${avatar(1110, 700, 38)}${pill(1164, 684, 150, 14, '#fff', 0.85)}${pill(1164, 708, 100, 10, '#8d867f', 0.6)}
    ${rows.map((r, i) => `${text(1064, 790 + i * 24, r, 14, '#8d867f', 500)}${pill(1220, 780 + i * 24, 140 - i * 20, 9, '#ffb070', 0.6)}`).join('')}`), 808, [900, 300]);
}

function cenizasCrm() {
  const stages = [['Leads', 4, '#ffb070'], ['Qualified', 3, '#ff8a36'], ['Proposal', 2, '#ff6a00'], ['Won', 2, '#27c93f']];
  const board = stages.map(([t, n, c], s) => { const x = 420 + s * 252; return `<rect x="${x}" y="420" width="236" height="460" rx="18" fill="#1a120c" stroke="#ff8a36" stroke-opacity=".15"/><rect x="${x}" y="420" width="236" height="6" rx="3" fill="${c}"/>${text(x + 20, 458, t, 18, '#fff', 700)}
    ${Array.from({ length: n }, (_, i) => `<rect x="${x + 14}" y="${478 + i * 100}" width="208" height="86" rx="14" fill="#231911"/>${avatar(x + 42, 506 + i * 100, 16, c)}${pill(x + 68, 496 + i * 100, 110, 12, '#e9dfd6', 0.8)}${pill(x + 68, 516 + i * 100, 80, 10, '#8d867f', 0.6)}${pill(x + 30, 538 + i * 100, 170, 8, c, 0.4)}`).join('')}`; }).join('');
  return frame(appShell('#ff6a00', 'Cenizas CRM', ['Pipeline', 'Contacts', 'Companies', 'Tasks', 'Campaigns', 'Reports'], `
    ${text(420, 230, 'Sales pipeline', 30, '#fff', 800)}${pill(1270, 206, 150, 34, '#ff6a00', 0.95)}${text(1345, 229, '+ New deal', 15, '#fff', 700, 'middle')}
    ${stat(420, 268, 'Open deals', '#ff8a36')}${stat(680, 268, 'Follow-ups due', '#ffbd2e')}${stat(940, 268, 'Won this month', '#27c93f')}
    <rect x="1200" y="268" width="220" height="120" rx="18" fill="#1c140d" stroke="#ff8a36" stroke-opacity=".18"/>${areaChart(1220, 300, 180, 70, [0.2, 0.3, 0.28, 0.5, 0.6, 0.85])}
    ${board}`), 909, [900, 300]);
}

const SERVICES = { 'custom-software-development': customSoftware, 'saas-product-development': saas, 'crm-erp-hrms': crmErpHrms, 'ai-automation': aiAutomation, 'web-mobile-applications': webMobile, 'cloud-support': cloudSupport };
const PRODUCTS = { ceniva, 'rep-stack': repStack, 'cenizas-crm': cenizasCrm };

for (const [dir, set] of [['demo-services', SERVICES], ['demo-products', PRODUCTS]]) {
  fs.mkdirSync(path.join(ROOT, dir), { recursive: true });
  for (const [name, fn] of Object.entries(set)) fs.writeFileSync(path.join(ROOT, dir, `${name}.svg`), fn());
}
console.log(`Wrote ${Object.keys(SERVICES).length} service and ${Object.keys(PRODUCTS).length} product illustrations.`);
export { SERVICES, PRODUCTS };
