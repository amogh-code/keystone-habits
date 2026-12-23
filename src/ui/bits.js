import { EVIDENCE } from '../engine/evidence.js';
import { after } from '../engine/behaviours.js';
import { cueClause, action } from '../engine/plan.js';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const cites = ev => ev?.length ? `<span class="cites">${ev.map(e => `<a href="#/evidence/${e}" title="${esc(EVIDENCE[e].found)}">${EVIDENCE[e].short}</a>`).join(' ')}</span>` : '';
export const say = (h, rung) => `<span class="if"><b>If</b> ${esc(cueClause(h))},</span> <span class="then"><b>then</b> I will ${esc(action(h, rung))}.</span>`;
export const SUPPORT = { reminder: 'Reminder', prep: 'Set-up', barrier: 'Barrier', reward: 'Reward', backup: 'Second chance' };
export function supportsOf(h) {
  const S = h.plan.supports, out = [];
  for (const k in SUPPORT) if (S[k]) out.push({ k, label: SUPPORT[k], text: k === 'backup' ? `If the first moment passes, do it after ${after(S.backup)}` : S[k] });
  if (h.plan.coping.length) out.push({ k: 'coping', label: 'Obstacle plan', text: h.plan.coping.map(c => `If ${c.if}, then I will ${c.then}`).join('. ') });
  if (h.plan.reserve) out.push({ k: 'reserve', label: 'Skips', text: `${h.plan.reserve} a week, and they do not count as misses` });
  return out;
}
export const spanText = f => { const w = n => Math.max(1, Math.round(n / 7)); return w(f.hi) > 60 ? `${w(f.lo)} weeks at the earliest, and it could take a year or more` : w(f.lo) === w(f.hi) ? `about ${w(f.lo)} weeks` : `about ${w(f.lo)} to ${w(f.hi)} weeks`; };
export const WORD = { full: 'Done', small: 'Small version', miss: 'Missed', skip: 'Skipped' };
export const bar = (label, v, max, right, cls = '') => `<div class="bar ${cls}"><span>${label}</span><i><u style="width:${Math.max(1, v / max * 100).toFixed(1)}%"></u></i><em>${right}</em></div>`;
export const pick = (name, items, cur) => `<div class="chips tall" role="radiogroup">${items.map(([v, l]) => `<label class="chip"><input type="radio" name="${name}" value="${v}" ${String(cur) === String(v) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2 : NaN; };
