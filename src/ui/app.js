import { EVIDENCE, ASSUMPTIONS } from '../engine/evidence.js';
import { addDays, weekday } from '../engine/model.js';
import { sentence } from '../engine/plan.js';
import { arch, lessonArch } from './arch.js';
import { load, save, blank, today, download } from './store.js';
import { esc, cites, say, supportsOf } from './bits.js';
import { newDraft, setText, builderView, preview, canNext, makeHabit, negated } from './builder.js';
import { LESSONS, lessonView, mountLesson, mini } from './lessons.js';
import { icon, face, habitIcon, cueIcon, art, FIG } from './pics.js';
import { CASES } from '../engine/sim.js';
import { mountPull } from './pull.js';
import { casesView, findCase, mountCase } from './casebook.js';

const $ = (q, r = document) => r.querySelector(q), main = $('#main');
let S = load(), draft = null, leave = null, fresh = null;
const keep = () => { if (!save(S)) toast('This browser is blocking storage, so your progress will be lost when you close the page.'); };
function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { e.hidden = true; }, 5000); }
const route = () => location.hash.replace(/^#\/?/, '').split('/');
const go = r => { if (location.hash === '#/' + r) render(); else location.hash = '#/' + r; };
const solved = () => Object.keys(S.cases).length, KEYSTONE = 3;

const KNOW = '<now-you-know><p>A habit fires before you decide.</p><p>Missing one day costs almost nothing.</p><p>The 21-day rule is a myth. About 66 is typical.</p></now-you-know>';

function home() {
  const n = LESSONS.filter(l => S.done[l.id]).length, next = LESSONS.find(l => !S.done[l.id]), whole = n === LESSONS.length && solved() >= KEYSTONE;
  const items = [...LESSONS.map(l => ({ href: '#/lesson/' + l.id, label: l.title, done: S.done[l.id], next: l === next })), { href: '#/cases', label: 'The casebook', done: solved() >= KEYSTONE, next: !next && !whole }];
  const first = !n && !solved() && !S.fell, last = whole && !S.free, left = KEYSTONE - solved();
  const [big, line, cta] = first ? ['Pull out the timber.', '', null] : last ? ['Now pull out the timber.', '', null]
    : whole ? ['It stands on its own.', 'Now build one of yours.', ['plan', S.plan ? 'See my plan' : 'Plan a habit']]
    : !n && !solved() ? ['Too soon.', 'An arch falls without its last stone. So does a habit.', ['lesson/' + next.id, 'Lay the first stone']]
    : next ? [`${LESSONS.length - n} ${LESSONS.length - n === 1 ? 'stone' : 'stones'} to go.`, '', ['lesson/' + next.id, `Next: ${next.title}`]] : ['Set the keystone.', `Rescue ${left} more ${left === 1 ? 'person' : 'people'}.`, ['cases', 'Open the casebook']];
  return `<section class="hero"><div class="pitch"><h1 aria-live="polite">${big}</h1>${line ? `<p class="lead">${line}</p>` : ''}
    <div class="check">${cta ? `<a class="btn main" href="#/${cta[0]}">${cta[1]}</a>` : first ? '<a class="btn quiet" href="#/lesson/hands">Skip to the games</a>' : ''}</div></div>
    <div class="scene${fresh ? ' just' : ''}">${lessonArch(items, { timber: !(whole && S.free), pull: first || last, loose: first })}</div></section>
    <section class="ground"><div class="wrap"><ol class="games">${LESSONS.map((l, i) => `<li class="${S.done[l.id] ? 'done' : l === next ? 'next' : ''}"><a href="#/lesson/${l.id}">${art(l.id)}<b>${i + 1}. ${l.title}</b><span>${S.done[l.id] ? 'Stone laid' : l.sub}</span></a></li>`).join('')}</ol>
    <a class="lineup" href="#/cases"><span class="busts">${CASES.map(c => face(c.id, S.cases[c.id] ? .9 : -.7)).join('')}</span><span class="line-t"><b>The casebook</b><span>${solved() ? `${solved()} solved` : 'Six habits keep failing. Can you see why?'}</span></span></a>
    <div class="arches three story"><div>${arch({ mean: .12, supports: [1, 2, 3, 4, 5].map(k => ({ k, label: '' })), plates: false, scenery: false, title: 'Early' })}<span>At first, supports hold it up</span></div><div>${arch({ mean: .72, supports: [1, 2].map(k => ({ k, label: '' })), plates: false, scenery: false, title: 'Later' })}<span>Every repetition lays stone</span></div><div>${arch({ mean: .95, done: true, scenery: false, title: 'Done' })}<span>Then it stands alone</span></div></div>
    ${next ? '' : KNOW}<p class="fine"><a href="#/evidence">20 studies, drawn</a><span>Rules and probability, no AI model</span><span>Nothing leaves your browser</span></p></div></section>`;
}

const SRB = ['I do it automatically.', 'I do it without having to consciously remember.', 'I do it without thinking.', 'I start doing it before I realise I am doing it.'];
const SUP = { reminder: 'reminder', prep: 'prep', barrier: 'barrier', reward: 'reward', backup: 'backup', coping: 'coping', reserve: 'reserve' };
export const equation = h => `<div class="equation">${icon(cueIcon(h))}${icon('then')}${icon(h.behaviour.kind === 'break' ? 'swap' : habitIcon(h.behaviour))}</div>`;
export const supTiles = h => `<ul class="sups">${supportsOf(h).map(s => `<li>${icon(SUP[s.k])}<div><b>${s.label}</b><span>${esc(s.text)}</span></div></li>`).join('')}</ul>`;
function planPage(h) {
  const br = h.behaviour.kind === 'break', step = (pic, t) => `<li>${icon(pic)}<span>${t}</span></li>`;
  return `<section class="today planned"><div class="left">${equation(h)}<h1 class="inscription">${say(h)}</h1><div class="check"><button class="btn main" data-act="rehearse">Rehearse it</button><button class="btn" data-act="copy">Copy</button>${br ? '' : '<button class="btn" data-act="ics">Add to calendar</button>'}<button class="btn" data-act="print">Print</button></div></div>
    <div class="scene">${arch({ mean: 0, supports: supportsOf(h), title: 'Your habit, day one' })}<p class="cap">Day one</p></div></section>
    <section class="ground"><div class="wrap"><h2>What holds it up</h2>${supTiles(h)}
    <h2>Then leave this site</h2><ol class="after-plan">${step('tick', 'Tick off days on paper for a month')}${step('forgot', 'If you miss, ask why and change one thing')}${br || h.behaviour.whole ? '' : step('shrink', 'Grow it once ten days in a row feel easy')}${step('restart', 'Take the supports away one by one')}</ol>
    <details class="more"><summary>Check it after a month</summary><p>Score each from 1 to 7. An average above 5 means it mostly runs by itself. ${cites(['srbai'])}</p><ul class="srb">${SRB.map(q => `<li>${q}</li>`).join('')}</ul><p class="hint">The cut-off of 5 is my rule of thumb, not part of the questionnaire.</p></details><p><button class="btn" data-act="replan">Make a different plan</button></p></div></section>`;
}

const SCORE = [[.637, 'A plan that never changes'], [.723, 'Random changes'], [.760, 'The engine’s changes']];
const evidenceView = () => `<section class="page wrap"><h1>20 studies, drawn</h1><p class="lead">Open any of them for the details and its weak point.</p>
  <div class="ev">${Object.entries(EVIDENCE).map(([k, e]) => `<article id="ev-${k}" tabindex="-1">${FIG[k][1]}<h2>${FIG[k][0]}</h2><details><summary>${e.cite}</summary><p>${e.found}</p><p><strong>Weak point:</strong> ${e.limit}</p><p><strong>Used here:</strong> ${e.use}</p><p><a href="${e.url}" target="_blank" rel="noopener">${e.title}</a></p></details></article>`).join('')}</div>
  <h2>Is the engine any good?</h2><div class="arches three">${SCORE.map(([v, l]) => `<div><b>${Math.round(v * 100)}%</b><i class="gauge"><u style="width:${v * 100}%"></u></i><span>${l}</span></div>`).join('')}</div><p>Days done by 300 made-up people, weeks 5 to 12. They follow my own assumptions, so this tests the logic. It has not been tested on real people.</p>
  <details class="more"><summary>What I had to guess</summary><dl class="reasons">${ASSUMPTIONS.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></details>
  <h2>This is not treatment</h2><p>For addiction, an eating disorder or depression, talk to a doctor. If you drink heavily every day, do not stop suddenly without medical advice, because withdrawal can be dangerous.</p></section>`;

// The name shows on the opening screen and at the end of every page. In between only the dot stays.
function credit() { const s = document.scrollingElement; window.Amogh?.tuck(document.body.dataset.page !== 'home' && s.scrollHeight - innerHeight - s.scrollTop > 40); }
addEventListener('scroll', credit, { passive: true }); addEventListener('resize', credit); new ResizeObserver(credit).observe(main);

function render(stay) {
  leave?.(); leave = null; if (!stay) $('#toast').hidden = true;
  const [r, arg] = route(), key = document.activeElement?.id || null, act = document.activeElement?.name ? [document.activeElement.name, document.activeElement.value] : null;
  document.documentElement.dataset.theme = S.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  let page = r || 'home'; const li = LESSONS.findIndex(l => l.id === arg), P = page === 'case' ? findCase(arg) : null;
  if ((page === 'lesson' && li < 0) || (page === 'case' && !P)) page = 'home';
  if (page === 'plan' && !S.plan && !draft) draft = newDraft();
  if (page === 'lesson') { main.innerHTML = lessonView(li); leave = mountLesson(li, id => { if (!S.done[id]) { S.done[id] = 1; fresh = id; keep(); } }); }
  else if (page === 'case') { main.innerHTML = ''; leave = mountCase(main, P, (id, x) => { const b = S.cases[id]; if (!b || x.me >= b.me) S.cases[id] = x; keep(); }); }
  else main.innerHTML = page === 'cases' ? casesView(S.cases) : page === 'evidence' ? evidenceView() : page === 'plan' ? (draft ? builderView(draft, [], today()) : planPage(S.plan)) : home();
  if (!['lesson', 'case', 'cases', 'evidence', 'plan'].includes(page)) page = 'home';
  document.body.dataset.page = page === 'plan' && draft ? 'new' : page;
  document.title = `${{ lesson: LESSONS[li]?.title, case: P?.name, cases: 'The casebook', evidence: 'Evidence', plan: 'Your plan' }[page] || 'Learn how habits work'}, Keystone`;
  $('#nav').innerHTML = [['', 'Lessons', ['home', 'lesson']], ['cases', 'Casebook', ['cases', 'case']], ['plan', 'Your plan', ['plan']], ['evidence', 'Evidence', ['evidence']]].map(([h, l, on]) => `<a href="#/${h}" ${on.includes(page) ? 'aria-current="page"' : ''}>${l}</a>`).join('');
  $('#theme').textContent = document.documentElement.dataset.theme === 'dark' ? 'Switch to day' : 'Switch to night'; $('#reset').hidden = !Object.keys(S.done).length && !solved() && !S.plan;
  if (page === 'home') { fresh = null; if ($('.pull')) { const whole = solved() >= KEYSTONE && LESSONS.every(l => S.done[l.id]); leave = mountPull($('.nav-arch'), whole, () => { S[whole ? 'free' : 'fell'] = 1; keep(); render(true); }); } }
  credit(); window.Amogh?.refresh();
  if (stay) { if (key && $('#' + CSS.escape(key))) $('#' + CSS.escape(key)).focus({ preventScroll: true }); else if (act) [...document.getElementsByName(act[0])].find(x => x.value === act[1])?.focus({ preventScroll: true }); }
  else if (page === 'evidence' && arg && $('#ev-' + CSS.escape(arg))) { const el = $('#ev-' + CSS.escape(arg)); $('details', el).open = true; el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); el.classList.add('hit'); } else scrollTo(0, 0);
}

const ACT = {
  step: v => { draft.step = +v; render(); }, back: () => { draft.step--; render(); }, next: () => { if (canNext(draft)) { draft.step++; render(); } },
  start: () => { S.plan = makeHabit(draft, [], today()); draft = null; keep(); render(); rehearse(S.plan); },
  replan: () => { draft = newDraft('', S.plan?.profile); render(); }, rehearse: () => rehearse(S.plan), print: () => print(),
  copy: async () => { const h = S.plan, txt = [sentence(h), ...supportsOf(h).map(s => `${s.label}: ${s.text}.`)].join('\n'); try { await navigator.clipboard.writeText(txt); toast('Plan copied.'); } catch { ask('Copy your plan', txt); } },
  ics: () => { const h = S.plan, a = h.profile.anchors.find(x => x.id === h.plan.anchor), [hh, mm] = (a?.time || '09:00').split(':'), D = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']; let d = today(); while (!h.plan.days.includes(weekday(d))) d = addDays(d, 1); const q = s => s.replace(/([,;\\])/g, '\\$1'), fold = s => { const o = []; let c = ''; for (const ch of s) { if (new TextEncoder().encode(c + ch).length > 73) { o.push(c); c = ' '; } c += ch; } o.push(c); return o.join('\r\n'); };
    download('keystone-habit.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Keystone//Habit plan//EN', 'BEGIN:VEVENT', `UID:${h.id}@keystone`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART:${d.replace(/-/g, '')}T${hh}${mm}00`, 'DURATION:PT15M', `RRULE:FREQ=WEEKLY;COUNT=${h.plan.days.length * 10};BYDAY=${h.plan.days.map(x => D[x]).join(',')}`, `SUMMARY:${q(h.behaviour.name)}`, `DESCRIPTION:${q(sentence(h))}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${q(sentence(h))}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n', 'text/calendar'); toast('Calendar file downloaded. It reminds you for ten weeks, then stops.'); },
  theme: () => { S.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; keep(); document.documentElement.dataset.theme = S.theme; $('#theme').textContent = S.theme === 'dark' ? 'Switch to day' : 'Switch to night'; },
  reset: () => ask('Start over?', 'Your finished lessons, solved cases and saved plan will be cleared from this browser.', 'Start over', () => { S = { ...blank(), theme: S.theme }; draft = null; keep(); go(''); }),
};
const dlg = $('#dlg');
function ask(title, body, yes, fn) { dlg.innerHTML = `<h2>${esc(title)}</h2><p class="pre">${esc(body)}</p><div class="check">${yes ? `<button class="btn main" id="yes">${esc(yes)}</button>` : ''}<button class="btn" id="no">${yes ? 'Cancel' : 'Close'}</button></div>`; $('#no').onclick = () => dlg.close(); if (yes) $('#yes').onclick = () => { dlg.close(); fn(); }; dlg.showModal(); }
function rehearse(h) {
  let n = 0; const lines = ['Picture the moment. Where are you? What can you see and hear?', 'Say the plan aloud, slowly.', 'Close your eyes. See the cue happen, and see yourself start.'];
  const draw = () => { dlg.innerHTML = n < 3 ? `<h2>Rehearse it, ${n + 1} of 3</h2><p class="lead">${lines[n]}</p><p class="inscription small">${say(h)}</p><div class="check"><button class="btn main" id="yes">${n < 2 ? 'Done, next' : 'Finish'}</button><button class="btn" id="no">Not now</button></div>` : '<h2>Rehearsed</h2><p class="lead">Now let the cue do the work.</p><div class="check"><button class="btn main" id="no">Close</button></div>'; $('#no').onclick = () => dlg.close(); if ($('#yes')) { $('#yes').onclick = () => { n++; draw(); }; $('#yes').focus(); } else $('#no').focus(); };
  draw(); dlg.showModal();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACT[b.dataset.act]?.(b.dataset.v); });
document.addEventListener('input', e => {
  const k = e.target.dataset?.in; if (!k || !draft) return;
  if (k === 'text') { setText(draft, e.target.value); const pos = e.target.selectionStart; render(true); const g = $('#goal'); g.focus(); try { g.setSelectionRange(pos, pos); } catch { /* not a text field */ } return; }
  draft[k] = e.target.type === 'range' ? +e.target.value : e.target.value;
  if (k === 'confidence') $('#conf-o').textContent = draft[k]; if (k === 'strength') $('#str-o').textContent = draft[k]; if (k === 'replOwn') $('#neg').hidden = !negated(draft[k]);
  const ok = canNext(draft); $('.nav .main').disabled = !ok; $('#preview').innerHTML = preview(draft, ok ? makeHabit(draft, [], today()) : null);
});
document.addEventListener('change', e => {
  const t = e.target, n = t.name, v = t.value; if (!draft || !t.closest('.build')) return;
  const d = draft, tog = (arr, x, max = 99) => arr.includes(x) ? arr.filter(y => y !== x) : arr.length < max ? [...arr, x] : (toast('Pick up to three. Clear one to choose another.'), arr);
  if (t.dataset.t) { if (v) d.anchors[t.dataset.t].time = v; d.anchorChoice = null; } else if (t.dataset.reg) { d.anchors[t.dataset.reg].reg = +v; d.anchorChoice = null; }
  else if (n === 'pick') { d.pick = v; d.anchorChoice = d.rungChoice = d.cue = d.fn = d.replacement = null; } else if (n === 'force') { d.force = v; d.cue = d.fn = d.replacement = null; } else if (n === 'anchor') { d.anchors[v].on = t.checked; d.anchorChoice = null; }
  else if (n === 'day') d.days = tog(d.days, +v); else if (n === 'killer') d.killers = tog(d.killers, v, 3); else if (n === 'chrono' || n === 'cue') d[n] = v; else if (n === 'freq' || n === 'enjoy') d[n] = +v; else if (n === 'fn') { d.fn = v; d.replacement = null; } else if (n === 'repl') d.replacement = v;
  else if (t.id === 'achoice') d.anchorChoice = v; else if (t.id === 'rchoice') d.rungChoice = +v; else return;
  const open = $('details.more')?.open; render(true); if (open && $('details.more')) $('details.more').open = true;
});
addEventListener('hashchange', () => { if (route()[0] !== 'plan' && S.plan) draft = null; render(); });
render();
