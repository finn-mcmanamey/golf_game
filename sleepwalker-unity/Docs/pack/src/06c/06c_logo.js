// SLEEPWALKER logotype (chapter 06c). Gloock caps (SIL OFL) set as outlines, with the A's hairline crossbar
// replaced by the Tether: a glowing thread that runs through the word. Optional reflection on black water below.
// Returns an SVG string. Everything is vector, so one source serves every capsule size.
import { GLYPHS } from './06c_glyphs.js';

const WORD = 'SLEEPWALKER';
// Optical kerning for this one word, in font units (Gloock ships kerning in GPOS; these are tuned by eye for caps at +tracking).
const KERN = { SL: -6, LE: -46, EE: 0, EP: 0, PW: -30, WA: -78, AL: -38, LK: -34, KE: -18, ER: 0 };

/** Lay out the word. Returns glyph placements and the full advance, in font units. */
export function layout(tracking = 36) {
  let x = 0; const placed = [];
  for (let i = 0; i < WORD.length; i++) {
    const ch = WORD[i], g = GLYPHS[ch]; placed.push({ ch, x, g });
    x += g.adv + tracking + (i < WORD.length - 1 ? (KERN[ch + WORD[i + 1]] || 0) : 0);
  }
  const last = placed[placed.length - 1];
  return { placed, width: last.x + last.g.bounds[2], left: placed[0].g.bounds[0] };
}

let uid = 0;
/**
 * opts: ink (letter colour), thread (core colour), glow (thread halo colour), threadW (font units),
 * reflect (0 = none, else opacity), shadow (dark halo behind letters for use over art, 0..1),
 * padX/padY (font units), tracking, lineOnly (draw the thread as a flat bar, for tiny sizes).
 */
export function logoSVG({ ink = '#E8E2D4', thread = '#5FD3D0', glow = '#5FD3D0', threadW = 30, reflect = 0, shadow = 0, shadowCol = '#05080a',
  padX = 60, padY = 70, tracking = 36, glowAmt = 1, tail = true, core = 0.7, title = 'SLEEPWALKER' } = {}) {
  const id = 'lg' + (uid++);
  const L = layout(tracking), cap = 750, base = cap + padY;          // baseline y in SVG space (y down)
  const W = L.width - L.left + padX * 2, reflH = reflect ? cap * 0.72 : 0, H = cap + padY * 2 + reflH;
  const ox = padX - L.left;
  const glyphs = L.placed.map((p) => `<path transform="translate(${ox + p.x},${base}) scale(1,-1)" d="${p.g.d}"/>`).join('');
  // The thread: crosses the A at crossbar height (y 270), taut inside the A, slack outside it.
  const A = L.placed.find((p) => p.ch === 'A'), ax = ox + A.x, ty = base - 268;
  const x0 = ax + 70, x1 = ax + 600;                                   // where the thread meets the legs
  const lx = tail ? ax - 240 : ax + 20, rx = tail ? ax + 900 : ax + 660; // slack ends fade out over the neighbours
  const slackL = `M${lx},${ty + 34} C${lx + 120},${ty + 34} ${x0 - 100},${ty + 3} ${x0 + 10},${ty}`;
  const slackR = `M${x1 - 10},${ty} C${x1 + 100},${ty + 3} ${rx - 120},${ty + 40} ${rx},${ty + 44}`;
  const taut = `M${x0},${ty} L${x1},${ty}`, threadD = `${slackL} ${taut} ${slackR}`;
  const defs = `
  <linearGradient id="${id}tg" gradientUnits="userSpaceOnUse" x1="${lx}" y1="0" x2="${rx}" y2="0">
    <stop offset="0" stop-color="${thread}" stop-opacity="0"/><stop offset="${((x0 - lx) / (rx - lx) * 0.55).toFixed(3)}" stop-color="${thread}" stop-opacity="0.5"/>
    <stop offset="${((x0 - lx) / (rx - lx)).toFixed(3)}" stop-color="${thread}" stop-opacity="1"/><stop offset="${((x1 - lx) / (rx - lx)).toFixed(3)}" stop-color="${thread}" stop-opacity="1"/>
    <stop offset="${(1 - (rx - x1) / (rx - lx) * 0.45).toFixed(3)}" stop-color="${thread}" stop-opacity="0.5"/><stop offset="1" stop-color="${thread}" stop-opacity="0"/></linearGradient>
  <filter id="${id}gl" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feGaussianBlur stdDeviation="16"/></filter>
  <filter id="${id}gl2" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feGaussianBlur stdDeviation="44"/></filter>
  <filter id="${id}sh" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="46"/></filter>
  <filter id="${id}rp" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0012 0.11" numOctaves="2" seed="7"/>
    <feDisplacementMap in="SourceGraphic" scale="20" xChannelSelector="R" yChannelSelector="G"/></filter>
  <linearGradient id="${id}rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <mask id="${id}rm" maskUnits="userSpaceOnUse" x="0" y="${base}" width="${W}" height="${H - base}"><rect x="0" y="${base + 14}" width="${W}" height="${reflH}" fill="url(#${id}rf)"/></mask>`;
  const word = `<g fill="${ink}">${glyphs}</g>`;
  const glowOn = glowAmt > 0.001;
  const threadSvg = (glowOn ? `<path d="${threadD}" fill="none" stroke="${glow}" stroke-opacity="${0.22 * glowAmt}" stroke-width="${threadW * 4}" stroke-linecap="round" filter="url(#${id}gl2)"/>
    <path d="${taut}" fill="none" stroke="${glow}" stroke-opacity="${0.6 * glowAmt}" stroke-width="${threadW * 1.6}" stroke-linecap="round" filter="url(#${id}gl)"/>` : '') + `
    <path d="${slackL}" fill="none" stroke="url(#${id}tg)" stroke-width="${threadW * 0.42}" stroke-linecap="round"/>
    <path d="${slackR}" fill="none" stroke="url(#${id}tg)" stroke-width="${threadW * 0.42}" stroke-linecap="round"/>
    <path d="${taut}" fill="none" stroke="${thread}" stroke-width="${threadW}" stroke-linecap="round"/>
    ${core > 0 ? `<path d="M${x0 + 40},${ty} L${x1 - 40},${ty}" stroke="#ffffff" stroke-opacity="${core}" stroke-width="${threadW * 0.3}" stroke-linecap="round"/>` : ''}`;
  const shadowSvg = shadow ? `<g fill="${shadowCol}" opacity="${shadow}" filter="url(#${id}sh)">${glyphs}<rect x="${ox}" y="${base - cap * 0.7}" width="${L.width}" height="${cap * 0.5}" opacity="0.5"/></g>` : '';
  const reflSvg = reflect ? `<g mask="url(#${id}rm)" opacity="${reflect}"><g filter="url(#${id}rp)"><g transform="translate(0,${base * 2 + 14}) scale(1,-1)">${word}${threadSvg}</g></g></g>` : '';
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}"><title>${title}</title><defs>${defs}</defs>${shadowSvg}${reflSvg}${word}${threadSvg}</svg>`,
    W, H, aspect: W / H, capFrac: cap / H, baseFrac: base / H };
}
