import { EVIDENCE } from '../engine/evidence.js';
import { BREAK_CUES, after } from '../engine/behaviours.js';
import { STONES } from './arch.js';
import { FULL, toDate, isDone } from '../engine/model.js';
import { cueClause, action } from '../engine/plan.js';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = (d, o = { day: 'numeric', month: 'long' }) => toDate(d).toLocaleDateString('en-GB', { timeZone: 'UTC', ...o });
export const cites = ev => ev?.length ? `<span class="cites">${ev.map(e => `<a href="#/evidence/${e}" title="${esc(EVIDENCE[e].found)}">${EVIDENCE[e].short}</a>`).join(' ')}</span>` : '';
export const say = (h, rung) => `<span class="if"><b>If</b> ${esc(cueClause(h))},</span> <span class="then"><b>then</b> I will ${esc(action(h, rung))}.</span>`;
export const SUPPORT = { reminder: 'Reminder', prep: 'Set-up', barrier: 'Barrier', reward: 'Reward', backup: 'Second chance' };
export function supportsOf(h) {
  if (h.done) return [];
  const S = h.plan.supports, out = [];
  for (const k in SUPPORT) if (S[k]) out.push({ k, label: SUPPORT[k], text: k === 'backup' ? `If the first moment passes, do it after ${after(S.backup)}` : S[k] });
  if (h.plan.coping.length) out.push({ k: 'coping', label: 'Obstacle plan', text: h.plan.coping.map(c => `If ${c.if}, then I will ${c.then}`).join('. ') });
  if (h.plan.reserve) out.push({ k: 'reserve', label: 'Skips', text: `${h.plan.reserve} a week, and they do not count as misses` });
  return out;
}
export function laidOn(auto) {
  const out = []; let k = 0;
  for (const c of auto.curve) while (k < STONES && c.m >= (k + 1) / STONES * FULL) { out[k++] = `Laid ${fmt(c.d)}`; }
  return out;
}
export function curveChart(auto, fc, start) {
  const W = innerWidth < 600 ? 400 : 720, H = W === 400 ? 250 : 300, L = 44, B = 30, T = 14, n = auto.curve.length, span = Math.max(n + Math.min(60, Math.max(14, fc.mid)), 30), R = 14;
  const x = i => L + i / (span - 1) * (W - L - R), y = v => T + (1 - v) * (H - T - B);
  const P = auto.curve, line = P.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.m).toFixed(1)}`).join('');
  const band = P.length > 1 ? `M${P.map((p, i) => `${x(i).toFixed(1)} ${y(p.hi).toFixed(1)}`).join('L')}L${P.map((p, i) => `${x(i).toFixed(1)} ${y(p.lo).toFixed(1)}`).reverse().join('L')}Z` : '';
  const last = P[n - 1]; let proj = '';
  if (last && last.m < FULL) { const k = -Math.log((1 - FULL + .001) / (1 - last.m)) / Math.max(1, fc.mid); let d = `M${x(n - 1)} ${y(last.m)}`; for (let i = n; i < span; i++) d += `L${x(i).toFixed(1)} ${y(1 - (1 - last.m) * Math.exp(-k * (i - n + 1))).toFixed(1)}`; proj = `<path class="proj" d="${d}"/>`; }
  const g = [0, .25, .5, .75, 1].map(v => `<path class="grid" d="M${L} ${y(v)}H${W - R}"/><text class="ax" x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v * 100}%</text>`).join('');
  const ticks = [0, .5, 1].map(f => Math.round(f * (span - 1))).map((i, j) => `<text class="ax" x="${x(i)}" y="${H - 8}" text-anchor="${['start', 'middle', 'end'][j]}">Check-in ${i + 1}</text>`).join('');
  return `<figure class="chart" data-chart><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Estimated automaticity over time, now ${Math.round((last?.m || 0) * 100)} percent">${g}<path class="goal" d="M${L} ${y(FULL)}H${W - R}"/><text class="ax" x="${L + 6}" y="${y(FULL) + 15}">Keystone</text><path class="band" d="${band}"/>${proj}<path class="line" d="${line}"/>${last ? `<circle class="dot" cx="${x(n - 1)}" cy="${y(last.m)}" r="5"/>` : ''}<path class="hair" d=""/></svg><div class="tip" hidden></div><figcaption>The solid line is my estimate. The shaded band is where the truth most likely sits, and the dashes show where you are heading at your current rate.</figcaption></figure>`;
}
export function wireChart(root, auto) {
  const f = root.querySelector('[data-chart]'); if (!f || !auto.curve.length) return;
  const svg = f.querySelector('svg'), W = svg.viewBox.baseVal.width, tip = f.querySelector('.tip'), hair = f.querySelector('.hair'), line = f.querySelector('.line');
  const pts = (line.getAttribute('d').match(/[\d.]+ [\d.]+/g) || []).map(s => s.split(' ').map(Number));
  svg.addEventListener('pointermove', e => {
    const b = svg.getBoundingClientRect(), X = (e.clientX - b.left) / b.width * W; let k = 0; pts.forEach((p, i) => { if (Math.abs(p[0] - X) < Math.abs(pts[k][0] - X)) k = i; });
    const c = auto.curve[k]; hair.setAttribute('d', `M${pts[k][0]} 14V${W === 400 ? 220 : 270}`); tip.hidden = false; tip.textContent = `${fmt(c.d)}: ${Math.round(c.m * 100)}%, likely ${Math.round(c.lo * 100)} to ${Math.round(c.hi * 100)}%`;
    tip.style.left = `${Math.min(b.width - 230, Math.max(0, pts[k][0] / W * b.width - 100))}px`;
  });
  svg.addEventListener('pointerleave', () => { tip.hidden = true; hair.setAttribute('d', ''); });
}
export const WORD = { full: 'Done', small: 'Small version', miss: 'Missed', skip: 'Skipped', pause: 'Paused', nocue: 'Did not come up' };
export const bar = (label, v, max, right, cls = '') => `<div class="bar ${cls}"><span>${label}</span><i><u style="width:${Math.max(1, v / max * 100).toFixed(1)}%"></u></i><em>${right}</em></div>`;
export { isDone, BREAK_CUES };
export const spanText = f => { const w = n => Math.max(1, Math.round(n / 7)); return w(f.hi) > 60 ? `${w(f.lo)} weeks at the earliest, and it could take a year or more` : w(f.lo) === w(f.hi) ? `about ${w(f.lo)} weeks` : `about ${w(f.lo)} to ${w(f.hi)} weeks`; };
