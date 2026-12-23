// The arch. 25 stones span 95% of the habit curve, so early stones go in fast and late ones slowly.
// The timber underneath is the set of supports currently holding the habit up.
import { FULL } from '../engine/model.js';
export const STONES = 25;
const CX = 400, SPRING = 330, GROUND = 540, R0 = 214, R1 = 286;
const pt = (r, a) => [CX - r * Math.cos(a), SPRING - r * Math.sin(a)].map(n => n.toFixed(1)).join(' ');
const PLATES = { 1: [120], 2: [140, 140], 3: [150, 105, 150], 4: [152, 166, 58, 158], 5: [150, 168, 92, 168, 150], 6: [145, 160, 182, 78, 160, 145], 7: [150, 150, 178, 62, 178, 150, 150] };
const order = Array.from({ length: STONES }, (_, i) => i === STONES - 1 ? 12 : i % 2 ? STONES - 1 - (i >> 1) : i >> 1);
export const stonesFor = m => Math.min(STONES, m / FULL * STONES);

function stone(slot, r0 = R0, r1 = R1, gap = .006) {
  const w = Math.PI / STONES, a = slot * w + gap, b = (slot + 1) * w - gap;
  return `M${pt(r0, a)} L${pt(r1, a)} A${r1} ${r1} 0 0 1 ${pt(r1, b)} L${pt(r0, b)} A${r0} ${r0} 0 0 0 ${pt(r0, a)}Z`;
}
export function arch({ mean = 0, peak = mean, pier = 6, supports = [], done = false, laid = [], fresh = -1, title = 'Your arch', plates = true, scenery = true }) {
  const n = stonesFor(mean), pk = Math.floor(stonesFor(peak)), whole = done ? STONES : Math.min(Math.floor(n), STONES - 1), part = n - whole;
  let s = '';
  // piers: the foundation, one block per answered question while planning
  for (let i = 0; i < 6; i++) {
    const left = i % 2 === 0, lvl = i >> 1, h = (GROUND - SPRING) / 3, y = GROUND - (lvl + 1) * h, x = left ? CX - R1 - 8 : CX + R0 - 8, w = R1 - R0 + 16;
    s += `<rect class="${i < pier ? 'st pier' : 'gh'} t${(i * 3) % 4}" x="${x + (lvl === 1 ? 4 : 0)}" y="${(y + 1.5).toFixed(1)}" width="${w - (lvl === 1 ? 8 : 0)}" height="${(h - 3).toFixed(1)}" rx="2"/>`;
  }
  const un = supports.length, rib = R0 - 9;
  let t = '';
  if (un) {
    t += `<path class="tb" d="M${pt(rib, .02)} A${rib} ${rib} 0 0 1 ${pt(rib, Math.PI - .02)}"/><path class="tb" d="M${CX - rib} ${SPRING} H${CX + rib}"/><path class="tb thin" d="M${CX - rib + 6} ${SPRING} V${GROUND} M${CX + rib - 6} ${SPRING} V${GROUND} M${CX} ${SPRING} V${GROUND} M${CX - rib + 6} ${GROUND - 6} L${CX} ${SPRING} L${CX + rib - 6} ${GROUND - 6}"/>`;
    supports.forEach((x, i) => { const a = Math.PI * (i + 1) / (un + 1); t += `<path class="tb strut" data-k="${x.k}" d="M${CX} ${SPRING} L${pt(rib, a)}"/>`; });
    if (plates) supports.forEach((x, i) => { const a = Math.PI * (i + 1) / (un + 1), r = (PLATES[un] || [])[i] || 130; const [px, py] = pt(r, a).split(' ').map(Number), w = x.label.length * 8.2 + 20; t += `<g class="plate" data-k="${x.k}"><rect x="${(px - w / 2).toFixed(1)}" y="${py - 15}" width="${w.toFixed(1)}" height="28" rx="3"/><text x="${px}" y="${py + 5}">${x.label}</text></g>`; });
  }
  for (let i = 0; i < STONES; i++) {
    const slot = order[i], key = i === STONES - 1, d = key ? stone(slot, R0 - 8, R1 + 16) : stone(slot), info = laid[i];
    if (i < whole) s += `<path class="st t${(i * 7) % 4}${key ? ' key' : ''}${i >= fresh && fresh >= 0 ? ' fresh' : ''}" style="--i:${Math.max(0, i - fresh)}" d="${d}">${info ? `<title>${info}</title>` : ''}</path>`;
    else {
      s += `<path class="${i < pk ? 'loose' : 'gh'}" d="${d}">${i < pk ? '<title>Loosened. A few repetitions will set it again.</title>' : ''}</path>`;
      if (i === whole && part > .04 && !done) s += `<path class="st partial" d="${stone(slot, R0, R0 + (R1 - R0) * Math.min(1, part))}"/>`;
    }
  }
  const hills = scenery ? `<path class="hill2" d="M-900 ${GROUND} C-500 400 -260 470 0 455 S 420 400 700 450 S 1300 380 1800 ${GROUND}Z"/><path class="hill" d="M-900 ${GROUND} C-500 490 -200 440 60 500 S 620 500 820 480 S 1400 440 1800 ${GROUND}Z"/>` : '';
  return `<svg class="arch${done ? ' done' : ''}" viewBox="60 20 680 522" role="img" aria-label="${title}: ${whole} of ${STONES} stones laid">${hills}<g class="centring">${t}</g><g class="stones">${s}</g></svg>`;
}
