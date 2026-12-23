// The casebook: someone's habit is failing. You get five decisions, two weeks apart. So does the engine.
import { CASES, randomCase, Life, ROUND, ROUNDS, options, engineChoice, playCase } from '../engine/sim.js';
import { apply, REASONS } from '../engine/adapt.js';
import { isDone } from '../engine/model.js';
import { arch } from './arch.js';
import { esc, say, supportsOf, WORD, calm } from './bits.js';
import { icon, face, habitIcon } from './pics.js';
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const CAUSE = { memory: 'Forgets', cue: 'Shaky cue', size: 'Too big', energy: 'Wrong hour', friction: 'Awkward to start', want: 'Not wanted enough', clash: 'Clashes with something', slip: 'Misses snowball' };
const main = P => P.main || Object.entries(P.who.hazard).sort((a, b) => b[1] - a[1])[0][0];
export const FIX = { reminder: 'Leave a note', rehearse: 'Rehearse it', anchor: 'Move the moment', shrink: 'Make it smaller', prep: 'Set it up', reward: 'Add a pleasure', backup: 'Second chance', coping: 'Plan for trouble', weekday: 'Easier day', restart: 'Restart small', none: 'Leave it alone' };
const up = s => s && s[0].toUpperCase() + s.slice(1);
const third = t => t.replace(/\byour\b/g, 'their').replace(/\bYour\b/g, 'Their').replace(/\byou like\b/g, 'they like').replace(/\byou\b/g, 'they');
const quoted = s => (s.match(/“(.+?)”/) || [])[1];
const DETAIL = {
  reminder: () => 'Right where it happens', rehearse: () => 'Out loud, three times', restart: () => 'Tiny version, three times', anchor: s => up(s.match(/after (.+?) instead/)?.[1] && 'after ' + s.match(/after (.+?) instead/)[1]), shrink: s => up(quoted(s)), prep: s => s.replace(/\.$/, ''), reward: s => s.replace(/\.$/, '').replace(/,? right after, and only after/, ', only after it'), backup: s => up('after ' + (s.match(/do it after (.+?)\.$/)?.[1] || 'the next cue')), coping: s => (s.match(/^(If .+?), then/) || [])[1] || 'For the worst moment', weekday: s => s.replace(/, only “(.+?)”.*$/, ': $1').replace(/^On /, ''),
};
const detail = o => esc(third((DETAIL[o.id]?.(o.say) || o.say).trim()));
const mood = r => Math.max(-1, Math.min(1, (r - .55) * 2.6));

export function casesView(best) {
  return `<section class="page wrap"><h1>The casebook</h1><p class="lead">Six habits that keep failing. Find the hidden reason, then try to beat the engine.</p>
    <ul class="caselist">${CASES.map(c => { const b = best[c.id]; return `<li><a href="#/case/${c.id}"><q>${c.says}</q><span class="bust">${face(c.id, b ? mood(b.me / 100) : -.8)}</span><b>${c.name}</b><span class="meta">${icon(habitIcon({ id: c.behaviour }))}<em>${b ? `You ${b.me}, engine ${b.en}` : c.goal}</em></span></a></li>`; }).join('')}</ul>
    <a class="stranger" href="#/case/r${1 + Math.floor(Math.random() * 9999)}"><span class="busts">${[3, 151, 262].map(i => face('r' + i, 0)).join('')}</span><span class="btn">Give me a stranger</span></a></section>`;
}
export const findCase = id => CASES.find(c => c.id === id) || (/^r\d{1,6}$/.test(id || '') ? randomCase(+id.slice(1)) : null);

export function mountCase(root, P, onDone) {
  const L = new Life(P), h = L.h, picks = []; let guess = null, k = 0, timer, dead = false, prev = 0, again = null;
  root.innerHTML = `<section class="today case"><div class="left"><p class="crumb"><a href="#/cases">Casebook</a></p><div class="who"><span class="bust" id="c-face"></span><div><h1>${esc(P.name)}</h1><blockquote>${esc(P.says)}</blockquote></div></div><p class="inscription small" id="c-say"></p><div id="c-log"></div></div><div class="scene" id="c-arch"></div></section><section class="ground"><div class="wrap" id="c-act"></div></section>`;
  const act = $('#c-act', root), rate = n => { const f = h.log.slice(-n); return f.length ? f.filter(isDone).length / f.length : .3; };
  const scene = (fresh = -1, done = false) => { $('#c-arch', root).innerHTML = arch({ mean: L.st.A, supports: supportsOf(h), done, fresh, title: `${P.name}’s habit` }) + `<p class="cap">Week ${Math.max(1, Math.ceil(L.i / 7))} of 12</p>`; $('#c-face', root).innerHTML = face(P.id, mood(rate(10))); };
  const strip = () => { $('#c-log', root).innerHTML = `<div class="caldays" role="img" aria-label="${h.log.filter(isDone).length} of ${h.log.length} days done"><div class="wd" aria-hidden="true">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span>${x}</span>`).join('')}</div>${Array.from({ length: 12 }, (_, w) => `<div class="wk${w % 2 ? ' end' : ''}">${Array.from({ length: 7 }, (_, d) => { const e = h.log[w * 7 + d]; return `<i class="${e ? e.r : 'future'}" ${e ? `title="${WORD[e.r]}${e.why ? ': ' + REASONS[e.why] : ''}"` : ''}></i>`; }).join('')}</div>`).join('')}</div>`; };
  const tell = () => {
    const f = h.log.slice(-ROUND), w = {}; f.filter(e => e.r === 'miss' && e.why).forEach(e => { w[e.why] = (w[e.why] || 0) + 1; }); const n = f.filter(isDone).length, s = Object.entries(w).sort((a, b) => b[1] - a[1]), good = f.filter(e => isDone(e) && e.effort), hard = good.length ? good.reduce((a, e) => a + e.effort, 0) / good.length : 0;
    return `<h2>${n} of ${f.length} days done</h2>${s.length ? `<ul class="tally" aria-label="Reasons given for the missed days">${s.map(([r, c]) => `<li><span>${icon(r).repeat(c)}</span><b>${REASONS[r]}</b></li>`).join('')}</ul>` : '<p>No misses at all.</p>'}${hard ? `<p class="effort"><span class="bat wide"><u style="width:${Math.min(100, hard / 5 * 100)}%"></u></span>Effort on a good day</p>` : ''}`;
  };
  function fortnight(then) {
    act.innerHTML = '<div class="passing"><span></span><p class="lead">Two weeks go by</p></div>'; let i = 0; prev = Math.floor(L.st.A / .95 * 25);
    const step = () => { if (dead) return; L.day(); i++; strip(); const n = Math.floor(L.st.A / .95 * 25); scene(n > prev ? prev : -1); prev = n; timer = i < ROUND ? setTimeout(step, calm() ? 0 : 95) : setTimeout(then, 250); }; step();
  }
  function diagnose() {
    act.innerHTML = `<div class="cols clue"><div>${tell()}</div><div><h2>What is really going on?</h2><div class="tiles">${Object.entries(CAUSE).map(([c, l]) => `<button class="tile" data-c="${c}">${icon(c)}<b>${l}</b></button>`).join('')}</div></div></div>`;
    $$('.tile', act).forEach(b => b.onclick = () => { guess = b.dataset.c; decide(); });
  }
  function decide() {
    const o = options(h).sort((a, b) => FIX[a.id] < FIX[b.id] ? -1 : 1), left = ROUNDS - 1 - k;
    act.innerHTML = `<div class="cols clue"><div>${k ? shift() : ''}${tell()}</div><div><h2>Change one thing</h2><p class="pips" role="img" aria-label="${left} decisions left">${Array.from({ length: ROUNDS - 1 }, (_, i) => `<i class="${i < k ? '' : 'on'}"></i>`).join('')}</p><div class="tiles">${o.map(x => `<button class="tile" data-f="${x.id}">${icon(x.id)}<b>${FIX[x.id]}</b><small>${detail(x)}</small></button>`).join('')}<button class="tile" data-f="">${icon('wait')}<b>${FIX.none}</b><small>Give it time</small></button></div></div></div>`;
    $$('.tile', act).forEach(b => b.onclick = () => { const id = b.dataset.f || null; picks.push(id); if (id) apply(h, id); k++; $('#c-say', root).innerHTML = say(h); $('.case', root).scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); fortnight(k < ROUNDS - 1 ? decide : end); });
  }
  const shift = () => { const r = x => x.filter(isDone).length, a = r(h.log.slice(-ROUND)), b = r(h.log.slice(-2 * ROUND, -ROUND)), id = picks.at(-1) || 'none'; return `<p class="shift">${icon(id === 'none' ? 'wait' : id)}<span>${b}</span>${icon('then')}<b class="${a < b ? 'red' : ''}">${a}</b><em>days done</em></p>`; };
  function end() {
    act.innerHTML = '<div class="passing"><span></span><p class="lead">Replaying your choices on 30 runs of luck, to be fair</p></div>'; const R = [[], [], []]; let i = 0;
    const chunk = () => { if (dead) return; for (let j = 0; j < 3 && i < 30; j++, i++) [picks, engineChoice, () => null].forEach((c, n) => R[n].push(playCase(P, c, 9000 + i))); i < 30 ? timer = setTimeout(chunk, 0) : show(...R.map(a => ({ late: Math.round(a.reduce((x, y) => x + y.late, 0) / a.length * 100), A: a.reduce((x, y) => x + y.A, 0) / a.length }))); }; chunk();
  }
  function show(me, en, no) {
    const c = main(P), hit = guess === c, E = new Life(P), seq = []; for (let r = 0; r < ROUNDS; r++) { for (let i = 0; i < ROUND; i++) E.day(); if (r < ROUNDS - 1) { const id = engineChoice(E.h); seq.push(id); if (id) apply(E.h, id); } }
    const v = me.late > en.late ? 'You beat the engine' : me.late >= en.late - 3 ? 'You matched the engine' : me.late > no.late + 4 ? 'You helped. The engine helped more' : me.late >= no.late - 1 ? 'Nothing much changed' : 'Worse than doing nothing';
    const col = (x, l, cls = '') => `<div class="${cls}">${arch({ mean: x.A, scenery: false, title: l })}<b>${x.late}%</b><span>${l}</span></div>`, moves = (l, s) => `<tr><th scope="row">${l}</th>${s.map(p => `<td>${icon(p || 'wait')}<span>${FIX[p || 'none']}</span></td>`).join('')}</tr>`;
    act.innerHTML = `<h2 class="verdict">${v}</h2><div class="arches three">${col(me, 'You', 'me')}${col(en, 'The engine')}${col(no, 'No changes')}</div><p class="hint mid">Days done after the first two weeks</p>
      <div class="truth">${icon(c)}<div><h2>${hit ? 'You saw it: ' + CAUSE[c].toLowerCase() : `Not “${CAUSE[guess].toLowerCase()}”. ${CAUSE[c]}`}</h2><p>${esc(P.truth)}</p></div></div>
      <div class="scroll"><table class="moves"><thead><tr><th></th>${picks.map((_, i) => `<th scope="col">Week ${(i + 1) * 2}</th>`).join('')}</tr></thead><tbody>${moves('You', picks)}${moves('Engine', seq)}</tbody></table></div>
      <div class="check"><a class="btn main" href="#/${next()}">Next case</a><button class="btn" data-again>Try again</button><a class="btn quiet" href="#/plan">Plan a habit of my own</a></div><p class="hint">These people are made up and follow my assumptions, so this is practice, not proof.</p>`;
    $('[data-again]', act).onclick = () => { dead = true; clearTimeout(timer); again = mountCase(root, P, onDone); scrollTo(0, 0); }; onDone(P.id, { me: me.late, en: en.late, no: no.late, hit }); scene(-1, L.st.A >= .95);
  }
  const next = () => { const i = CASES.findIndex(c => c.id === P.id); return i >= 0 && i < CASES.length - 1 ? 'case/' + CASES[i + 1].id : 'case/r' + (1 + Math.floor(Math.random() * 9999)); };
  $('#c-say', root).innerHTML = say(h); strip(); scene();
  act.innerHTML = `<div class="opening">${icon(habitIcon(h.behaviour))}<div><h2>${esc(P.name)} wants to ${esc(P.goal[0].toLowerCase() + P.goal.slice(1))}</h2><button class="btn main" data-go>Watch two weeks</button></div></div>`; $('[data-go]', act).onclick = () => fortnight(diagnose);
  return () => { dead = true; clearTimeout(timer); again?.(); };
}
