/**
 * Generates illustrated head-and-shoulders portraits (transparent background) for the demo employees.
 * They are original illustrations, not photos of real people. Output: frontend/public/demo-team/*.svg
 *   node scripts/demoPortraits.js
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/public/demo-team');

function face({ skin, skinShade, lips = '#9a4a3a', brow = '#1d1410', eye = '#1b1210' }) {
  return `
  <!-- ears -->
  <ellipse cx="124" cy="218" rx="14" ry="24" fill="${skinShade}"/>
  <ellipse cx="276" cy="218" rx="14" ry="24" fill="${skinShade}"/>
  <!-- head -->
  <path d="M124 196 C124 128 160 100 200 100 C240 100 276 128 276 196 C276 262 244 306 200 312 C156 306 124 262 124 196Z" fill="url(#skin)"/>
  <path d="M200 312 C232 306 262 280 272 236 C262 270 236 296 200 300 C164 296 138 270 128 236 C138 280 168 306 200 312Z" fill="${skinShade}" opacity=".45"/>
  <!-- brows -->
  <path d="M150 182 C162 172 180 172 190 178" stroke="${brow}" stroke-width="6" stroke-linecap="round" fill="none"/>
  <path d="M210 178 C220 172 238 172 250 182" stroke="${brow}" stroke-width="6" stroke-linecap="round" fill="none"/>
  <!-- eyes -->
  <ellipse cx="170" cy="204" rx="9" ry="8" fill="#fff" opacity=".9"/>
  <ellipse cx="230" cy="204" rx="9" ry="8" fill="#fff" opacity=".9"/>
  <circle cx="171" cy="205" r="5.5" fill="${eye}"/>
  <circle cx="231" cy="205" r="5.5" fill="${eye}"/>
  <circle cx="173" cy="203" r="1.6" fill="#fff"/>
  <circle cx="233" cy="203" r="1.6" fill="#fff"/>
  <!-- nose -->
  <path d="M200 214 C198 232 192 244 196 250 C200 253 206 252 209 249" stroke="${skinShade}" stroke-width="4" stroke-linecap="round" fill="none"/>
  <!-- cheeks -->
  <ellipse cx="156" cy="244" rx="14" ry="8" fill="#e0735a" opacity=".18"/>
  <ellipse cx="244" cy="244" rx="14" ry="8" fill="#e0735a" opacity=".18"/>
  <!-- smile -->
  <path d="M178 268 C190 280 210 280 222 268" stroke="${lips}" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M184 270 C194 276 206 276 216 270 C208 284 192 284 184 270Z" fill="#fff" opacity=".85"/>`;
}

function neckAndBody({ skin, skinShade, shirt, shirtShade, collar }) {
  return `
  <!-- neck -->
  <path d="M170 290 L170 352 C180 366 220 366 230 352 L230 290Z" fill="${skin}"/>
  <path d="M170 300 C186 318 214 318 230 300 L230 326 C214 340 186 340 170 326Z" fill="${skinShade}" opacity=".7"/>
  <!-- torso -->
  <defs><linearGradient id="shirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shirt}"/><stop offset="1" stop-color="${shirtShade}"/></linearGradient></defs>
  <path d="M14 500 C20 410 84 372 168 352 C182 370 218 370 232 352 C316 372 380 410 386 500Z" fill="url(#shirt)"/>
  <path d="M96 400 C104 430 108 466 106 500 M304 400 C296 430 292 466 294 500" stroke="${shirtShade}" stroke-width="4" opacity=".6" fill="none"/>
  ${collar}`;
}

const wrap = (inner, { skin, skinLight }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="800" height="1000">
  <defs>
    <radialGradient id="skin" cx="45%" cy="38%" r="70%"><stop offset="0" stop-color="${skinLight}"/><stop offset="1" stop-color="${skin}"/></radialGradient>
  </defs>
  ${inner}
</svg>
`;

const PEOPLE = {
  // Arjun: short side-parted hair, trimmed beard, navy blazer over white shirt
  'arjun-prakash': (() => {
    const c = { skin: '#b77a52', skinLight: '#d39b72', skinShade: '#94603e' };
    return wrap(`
  ${neckAndBody({ ...c, shirt: '#24324f', shirtShade: '#151d31', collar: `
  <path d="M168 352 L200 420 L232 352 C222 362 178 362 168 352Z" fill="#f4f1ec"/>
  <path d="M200 420 L190 372 L200 362 L210 372Z" fill="#c94f00"/>
  <path d="M168 352 L136 372 L184 452 L200 420Z M232 352 L264 372 L216 452 L200 420Z" fill="#1b2640"/>` })}
  ${face({ ...c })}
  <!-- beard -->
  <path d="M130 236 C134 284 164 316 200 318 C236 316 266 284 270 236 C262 262 250 276 236 282 C222 262 178 262 164 282 C150 276 138 262 130 236Z" fill="#241a14" opacity=".92"/>
  <path d="M176 262 C188 256 212 256 224 262 C214 266 186 266 176 262Z" fill="#241a14"/>
  <path d="M182 272 C192 280 208 280 218 272" stroke="#7d3b2c" stroke-width="4.5" stroke-linecap="round" fill="none"/>
  <!-- hair -->
  <path d="M120 200 C112 128 150 82 206 84 C258 86 290 124 280 198 C276 168 268 148 252 136 C222 150 176 146 150 128 C134 146 126 168 120 200Z" fill="#1d1511"/>
  <path d="M150 128 C180 116 228 110 256 132" stroke="#3a2b22" stroke-width="5" fill="none" opacity=".7"/>`, c);
  })(),

  // Divya: long hair, side fringe, teal top, small earrings
  'divya-raghavan': (() => {
    const c = { skin: '#c48a62', skinLight: '#e0ad86', skinShade: '#a06c48' };
    return wrap(`
  <!-- hair behind -->
  <path d="M112 210 C96 120 148 78 204 78 C266 78 308 124 292 220 C300 300 318 380 330 430 C280 450 120 450 70 430 C88 370 108 300 112 210Z" fill="#1a1210"/>
  ${neckAndBody({ ...c, shirt: '#0f766e', shirtShade: '#0a4f4a', collar: `
  <path d="M164 352 C176 384 224 384 236 352 C226 360 174 360 164 352Z" fill="${c.skinShade}" opacity=".55"/>
  <path d="M164 352 C176 384 224 384 236 352" stroke="#e8b04a" stroke-width="2.5" fill="none"/>
  <circle cx="200" cy="382" r="5" fill="#e8b04a"/>` })}
  <!-- hair falling in front of shoulders -->
  <path d="M120 250 C112 320 104 380 92 440 C120 440 140 420 146 380 C150 330 144 290 140 262Z" fill="#1a1210"/>
  <path d="M280 250 C288 320 296 380 308 440 C280 440 260 420 254 380 C250 330 256 290 260 262Z" fill="#1a1210"/>
  ${face({ ...c, lips: '#a3443c' })}
  <!-- earrings -->
  <circle cx="124" cy="248" r="5" fill="#e8b04a"/><circle cx="276" cy="248" r="5" fill="#e8b04a"/>
  <!-- bindi -->
  <circle cx="200" cy="168" r="3.2" fill="#b3261e"/>
  <!-- fringe -->
  <path d="M120 210 C112 130 156 90 206 90 C256 90 292 128 282 214 C276 170 262 140 238 126 C210 150 168 160 132 166 C126 180 122 194 120 210Z" fill="#1a1210"/>
  <path d="M238 126 C226 146 196 156 160 160" stroke="#3b2a22" stroke-width="4" fill="none" opacity=".7"/>`, c);
  })(),

  // Karthik: wavy hair, round glasses, charcoal crew-neck with orange accent
  'karthik-selvam': (() => {
    const c = { skin: '#a8693f', skinLight: '#c58a5e', skinShade: '#86522f' };
    return wrap(`
  ${neckAndBody({ ...c, shirt: '#3a3a40', shirtShade: '#232328', collar: `
  <path d="M162 352 C174 378 226 378 238 352" stroke="#2a2a2f" stroke-width="10" fill="none"/>
  <path d="M60 470 L340 470" stroke="#ff6a00" stroke-width="6" opacity=".9"/>` })}
  ${face({ ...c, lips: '#7a3a2a' })}
  <!-- stubble -->
  <path d="M136 250 C146 292 170 312 200 314 C230 312 254 292 264 250 C254 280 232 300 200 302 C168 300 146 280 136 250Z" fill="#2a1d16" opacity=".35"/>
  <!-- glasses -->
  <g fill="none" stroke="#141414" stroke-width="4.5">
    <circle cx="170" cy="205" r="20"/><circle cx="230" cy="205" r="20"/>
    <path d="M190 203 C196 198 204 198 210 203"/>
    <path d="M150 202 L128 196 M250 202 L272 196"/>
  </g>
  <circle cx="170" cy="205" r="18" fill="#cfe6ff" opacity=".12"/><circle cx="230" cy="205" r="18" fill="#cfe6ff" opacity=".12"/>
  <!-- wavy hair -->
  <path d="M118 206 C104 150 126 100 168 86 C182 70 214 68 232 82 C270 84 296 124 284 204 C280 178 272 160 262 150 C256 160 244 158 238 146 C228 158 212 156 206 142 C196 156 178 156 172 142 C162 156 146 154 142 146 C130 160 122 180 118 206Z" fill="#191210"/>
  <path d="M150 112 C162 100 176 100 186 108 M196 98 C210 88 226 90 236 100 M244 110 C256 108 266 116 270 128" stroke="#3a2a22" stroke-width="4" stroke-linecap="round" fill="none"/>`, c);
  })(),
};

fs.mkdirSync(OUT, { recursive: true });
for (const [slug, svg] of Object.entries(PEOPLE)) fs.writeFileSync(path.join(OUT, `${slug}.svg`), svg);
console.log(`Wrote ${Object.keys(PEOPLE).length} portraits to ${OUT}`);
