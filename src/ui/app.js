import { after } from '../engine/behaviours.js';
import { EVIDENCE, ASSUMPTIONS } from '../engine/evidence.js';
import { automaticity, forecast, success, addDays, diffDays, weekday, isDone, isOpp, DAYS, FULL } from '../engine/model.js';
import { think, accept, decline, record, todayRung, skipsLeft, isScheduled, diagnose, rankFixes, CAUSES, REASONS, REASONS_BREAK, FIXES } from '../engine/adapt.js';
import { rungs, action, cueClause, pct, clock, lower, sentence } from '../engine/plan.js';
import { PEOPLE, simulate } from '../engine/sim.js';
import { arch, stonesFor, STONES } from './arch.js';
import { load, save, blank, valid, today, download } from './store.js';
import { esc, fmt, cites, say, supportsOf, laidOn, curveChart, wireChart, WORD, bar, spanText } from './bits.js';
import { newDraft, setText, builderView, preview, canNext, makeHabit, kindOf, rankTable, negated } from './builder.js';

const $ = (q, r = document) => r.querySelector(q), main = $('#main');
let S = load(), draft = null, ui = { day: null, flow: null, fresh: -1, notes: null, rate: {}, rehearse: 0 }, demo = null, TODAY = today();
const H = () => S.habits.find(h => h.id === S.active) || S.habits[0] || null;
const persist = () => { if (!save(S)) toast('This browser is blocking storage, so your plan will be lost when you close the page. Download a backup from the Data page.'); };
const cache = new WeakMap();
const state = h => { if (!cache.has(h)) cache.set(h, think(h)); return cache.get(h); };
const dirty = h => cache.delete(h);

function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { e.hidden = true; }, 5000); }
const route = () => (location.hash.replace(/^#\/?/, '') || '').split('/');
const go = r => { if (location.hash === '#/' + r) render(); else location.hash = '#/' + r; };

// ---------- Home ----------
const EXAMPLES = ['Read before bed', 'Run 30 minutes every day', 'Stop scrolling at night', 'Study for my exam', 'Drink more water', 'Bite my nails less'];
function home() {
  return `<section class="hero"><div class="pitch"><h1>Build a habit that stands on its own.</h1>
    <p class="lead">Say what you want to do. Keystone works out when, how small, and what to do when it goes wrong, then changes the plan from your daily check-ins.</p>
    <form id="ask"><label for="goal0">What do you want to do, or stop doing?</label><div class="ask"><input id="goal0" class="big" maxlength="140" placeholder="Read before bed" autocomplete="off"><button class="btn main">Plan it</button></div></form>
    <div class="egs">${EXAMPLES.map(e => `<button class="link" data-act="eg" data-v="${esc(e)}">${e}</button>`).join('')}</div></div>
    <div class="scene" id="scene"></div></section>
    <section class="ground"><div class="wrap how">
      <div><h2>Why an arch</h2><p>An arch cannot hold itself up while it is being built. It rests on a timber frame until the last stone, the keystone, locks the rest in place. Then the frame comes down.</p><p>A habit works the same way. At first it needs reminders and planning. With enough repetition it runs without them. Each stone here is progress towards that point, and the timber is whatever is currently holding you up.</p></div>
      <div><h2>What the engine does</h2><p>It scores every moment in your day as a place for the habit, picks a size you are likely to manage, and writes one if-then plan. When you miss, it weighs nine possible causes, changes one thing, and checks whether that helped.</p><p>It is rules and probability, all running in your browser. There is no AI model and no account. <a href="#/evidence">See the ${Object.keys(EVIDENCE).length} studies it is built on</a>.</p></div>
      <div class="wide"><button class="btn" data-act="demo">Watch 12 weeks in 30 seconds</button><span class="hint">Three made-up people, each with a different problem.</span></div></div></section>`;
}
let heroTimer = null;
function heroPlay() {
  clearInterval(heroTimer); const el = $('#scene'); if (!el) return;
  const snaps = runDemo('ambitious'), still = matchMedia('(prefers-reduced-motion: reduce)').matches; let i = still ? snaps.length - 1 : 0, prev = 0, cap = '';
  const draw = () => {
    const s = snaps[i]; if (s.taken) cap = `Week ${Math.floor(i / 7) + 1}: ${lower(s.taken.label)}`; if (i === snaps.length - 1) cap = 'Week 12: the keystone is in, and the timber comes down';
    const n = Math.floor(stonesFor(s.m)); el.innerHTML = arch({ mean: s.m, peak: s.pk, supports: s.sup, done: s.done, fresh: n > prev ? prev : -1, title: 'Example arch', plates: false }) + `<p class="cap">${cap || 'Week 1: a runner who starts too big'}</p>`; prev = n;
  };
  draw(); if (!still) heroTimer = setInterval(() => { if (!document.contains(el) || ++i >= snaps.length) { clearInterval(heroTimer); return; } draw(); }, 150);
}

// ---------- Today ----------
const EFFORT = ['Very easy', 'Easy', 'Medium', 'Hard', 'Very hard'];
function todayView(h) {
  const t = state(h), a = t.auto, br = h.behaviour.kind === 'break', day = ui.day || TODAY, e = h.log.find(x => x.d === day), rung = todayRung(h, day), n = Math.floor(stonesFor(a.mean));
  const paused = h.pausedUntil && h.pausedUntil >= TODAY, sched = isScheduled(h, day);
  const next = STONES - n > 0 && !h.done ? repsToNext(a, n) : null;
  let act = '';
  if (paused) act = `<div class="panel"><h2>Paused until ${fmt(h.pausedUntil)}</h2><p>Nothing counts against you while you are away. Progress fades very slowly.</p><button class="btn main" data-act="resume">Start again now</button></div>`;
  else if (ui.flow) act = flow(h, day, br);
  else if (e) act = `<div class="logged"><p><strong>${day === TODAY ? 'Today' : fmt(day, { weekday: 'long', day: 'numeric', month: 'long' })}: ${lower(WORD[e.r])}.</strong> ${afterLine(h, e, t)}</p><button class="link" data-act="redo">Change this check-in</button></div>`;
  else if (!sched) act = `<div class="logged"><p><strong>${day === TODAY ? 'Today' : DAYS[weekday(day)]} is a rest day.</strong> It is not in your plan, so there is nothing to do. If you did it anyway, you can log it.</p><button class="link" data-act="did">I did it anyway</button></div>`;
  else act = `<h2 class="ask-day">${day === TODAY ? 'How did today go?' : `How did ${fmt(day, { weekday: 'long', day: 'numeric', month: 'long' })} go?`}</h2><div class="check">${br
    ? `<button class="btn main" data-act="did">Replaced it every time</button><button class="btn" data-act="small">Replaced it sometimes</button><button class="btn" data-act="miss">Gave in</button><button class="btn" data-act="nocue">The moment never came</button>`
    : `<button class="btn main" data-act="did">Did it</button>${rung > 0 && !h.behaviour.whole ? '<button class="btn" data-act="small">Did the small version</button>' : ''}<button class="btn" data-act="miss">Missed it</button>${skipsLeft(h, day) > 0 ? `<button class="btn quiet" data-act="skip">Use a skip (${skipsLeft(h, day)} left)</button>` : ''}`}</div>`;
  const strip = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6)).filter(d => d >= h.created).map(d => { const x = h.log.find(q => q.d === d), sc = isScheduled(h, d); return `<button class="d ${x ? x.r : sc ? 'open' : 'rest'}" data-act="day" data-v="${d}" aria-pressed="${d === day}" aria-label="${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}: ${x ? WORD[x.r] : sc ? 'no check-in' : 'rest day'}"><span>${fmt(d, { weekday: 'short' })}</span><i></i></button>`; }).join('');
  const sup = supportsOf(h);
  return `${tabs()}<section class="today"><div class="left"><h1 class="inscription">${say(h, rung)}</h1>
      ${rung !== h.plan.rung && !paused ? `<p class="note">${h.plan.restart > 0 ? 'Small version only for now. Coming back is the whole job.' : `${DAYS[weekday(day)]}s get the small version.`}</p>` : ''}
      ${ui.notes?.length ? `<div class="notes" role="status">${ui.notes.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : ''}
      ${t.proposal && !ui.flow && !paused ? proposal(t.proposal) : ''}
      ${act}${strip ? `<div class="strip" role="group" aria-label="Last seven days">${strip}</div>` : ''}</div>
    <div class="scene">${arch({ mean: a.mean, peak: a.peak, supports: sup, done: !!h.done, laid: laidOn(a), fresh: ui.fresh, title: h.behaviour.name })}
      <p class="cap">${h.done ? `The keystone went in on ${fmt(h.done)}. The timber is down.` : `${n} of ${STONES} stones. ${next ? `The next one takes about ${next} more ${next === 1 ? 'repetition' : 'repetitions'}.` : ''}`}</p></div></section>
    <section class="ground"><div class="wrap">${rating(h)}
      <div class="cols"><div><h2>What is holding it up</h2>${sup.length ? `<dl class="sup">${sup.map(s => `<div><dt>${s.label}</dt><dd>${esc(s.text)}.</dd></div>`).join('')}</dl><p class="hint">Each of these is a timber under the arch. I take them away one at a time once the habit can bear it.</p>` : '<p>Nothing. The habit stands by itself. Keep checking in if you like, or stop. If it wobbles, come back.</p>'}</div>
      <div><h2>Keep it going</h2><div class="stack">${h.done ? '' : '<button class="btn" data-act="rehearse">Rehearse the plan</button>'}${br || h.behaviour.kind !== 'build' ? '' : '<button class="btn" data-act="ics">Add it to my calendar</button>'}<button class="btn" data-act="copy">Copy the plan</button>${paused ? '' : '<button class="btn" data-act="pause">Pause for a week</button>'}<button class="btn" data-act="retire">Remove this habit</button></div></div></div></div></section>`;
}
function repsToNext(a, n) { let A = a.mean, k = 0; const sp = a.ks.reduce((s, v, i) => s + v * a.w[i], 0); while (stonesFor(A) < n + 1 && k < 99) { A += sp * (1 - A); k++; } return Math.max(1, k); }
function afterLine(h, e, t) {
  if (e.r === 'miss') return t.run >= 2 ? 'The next one matters most. Do the smallest version at the very next chance.' : 'One miss changes almost nothing. In the study behind this curve, a single gap made little difference. What matters is the next one.';
  if (e.r === 'skip') return 'A skip is not a miss. Back to it next time.'; if (e.r === 'nocue') return 'Nothing to replace, so nothing to count.'; if (e.r === 'pause') return 'Paused.';
  if (e.back) return 'You came back straight after a miss. That is the repetition that keeps habits alive.';
  return e.r === 'small' ? 'The small version counts. The link between cue and action is what you are building.' : e.onCue === false ? 'It counts, though less when it is away from the cue, because the cue is what will carry it later.' : 'Another repetition at the same cue.';
}
const proposal = p => `<div class="proposal"><h2>${esc(p.label)}?</h2><p>${esc(p.why)}</p><p><strong>${esc(p.text)}</strong></p><p>${cites(p.ev)}</p><div class="check"><button class="btn main" data-act="accept">Make this change</button><button class="btn" data-act="decline">Keep it as it is</button></div></div>`;
function flow(h, day, br) {
  const f = ui.flow, R = br ? REASONS_BREAK : REASONS;
  if (f.r === 'miss') return `<div class="panel"><h2>What got in the way?</h2><div class="chips tall">${Object.entries(R).map(([k, l]) => `<button class="chipb" data-act="why" data-v="${k}">${l}</button>`).join('')}</div><button class="link" data-act="cancel">Cancel</button></div>`;
  return `<div class="panel"><h2>How hard was it?</h2><div class="chips">${EFFORT.map((l, i) => `<button class="chipb" data-act="effort" data-v="${i + 1}">${l}</button>`).join('')}</div>${br ? '' : `<label class="chk"><input type="checkbox" id="oncue" ${f.off ? '' : 'checked'}> I did it right after the cue</label>`}<button class="link" data-act="cancel">Cancel</button></div>`;
}
const SRB = ['I do it automatically', 'I do it without having to consciously remember', 'I do it without thinking', 'I start doing it before I realise I am doing it'];
function rating(h) {
  const last = h.ratings.at(-1)?.d || h.created, due = !h.done && h.log.filter(isDone).length >= 3 && diffDays(last, TODAY) >= 7; if (!due) return '';
  const what = h.behaviour.kind === 'break' ? `When ${cueClause(h).replace(/^I /, 'I ')}, switching to the replacement is something…` : `${h.behaviour.name} is something…`;
  return `<form id="rate" class="rate"><h2>Weekly check: how automatic does it feel?</h2><p class="lead">${esc(what)}</p>${SRB.map((q, i) => `<fieldset><legend>${q}</legend><div class="scale"><span>Disagree</span>${[1, 2, 3, 4, 5, 6, 7].map(v => `<label><input type="radio" name="q${i}" value="${v}" ${ui.rate[i] == v ? 'checked' : ''}><span>${v}</span></label>`).join('')}<span>Agree</span></div></fieldset>`).join('')}<button class="btn main">Save my answers</button> ${cites(['srbai'])}</form>`;
}
const tabs = () => S.habits.length > 1 || S.habits[0]?.done || S.habits.length ? `<div class="tabs wrap">${S.habits.map(h => `<button data-act="habit" data-v="${h.id}" aria-pressed="${h.id === H().id}">${esc(h.behaviour.name)}</button>`).join('')}${S.habits.length < 3 ? '<button class="add" data-act="another">Add a habit</button>' : ''}</div>` : '';

// ---------- Progress ----------
function progressView(h) {
  const t = state(h), a = t.auto, f = forecast(h, a, t.p), ops = h.log.filter(isOpp), done = ops.filter(isDone).length, backs = h.log.filter(e => e.back).length, miss = ops.length - done;
  if (!h.log.length) return `${tabs()}<section class="page wrap"><h1>Progress</h1><p class="lead">Nothing to show yet. After your first check-in, your curve starts here.</p><a class="btn main" href="#/today">Go to today</a></section>`;
  const mon = addDays(h.log[0].d, -((weekday(h.log[0].d) + 6) % 7)), weeks = Math.max(1, Math.ceil((diffDays(mon, TODAY) + 1) / 7)), by = Array.from({ length: 7 }, () => [0, 0]);
  ops.forEach(e => { by[weekday(e.d)][1]++; if (isDone(e)) by[weekday(e.d)][0]++; });
  const cal = Array.from({ length: Math.min(weeks, 26) }, (_, i) => { const w = weeks - Math.min(weeks, 26) + i; return `<div class="wk">${Array.from({ length: 7 }, (_, j) => { const d = addDays(mon, w * 7 + j), e = h.log.find(x => x.d === d); return `<i class="${e ? e.r + (e.back ? ' back' : '') : d > TODAY ? 'future' : ''}" title="${fmt(d)}: ${e ? WORD[e.r] + (e.back ? ', straight after a miss' : '') : 'no check-in'}"></i>`; }).join('')}</div>`; }).join('');
  return `${tabs()}<section class="page wrap"><h1>${h.done ? 'It stands on its own' : `About ${pct(a.mean)} automatic`}</h1>
    <p class="lead">${h.done ? `The keystone went in on ${fmt(h.done)}.` : `At your current rate it should stand by itself in ${spanText(f)}.`} You did it ${done} of ${ops.length} times${miss ? `, and came straight back after ${backs} of ${miss} misses` : ''}.</p>
    ${curveChart(a, f, h.created)}
    <div class="cols"><div><h2>Every day so far</h2><div class="calwrap"><div class="cal">${cal}</div></div><ul class="legend"><li><i class="full"></i>Done</li><li><i class="small"></i>Small version</li><li><i class="miss"></i>Missed</li><li><i class="skip"></i>Skip or pause</li><li><i class="full back"></i>Came straight back</li></ul></div>
    <div><h2>By weekday</h2>${[1, 2, 3, 4, 5, 6, 0].filter(d => by[d][1]).map(d => bar(DAYS[d], by[d][0] / by[d][1], 1, `${by[d][0]} of ${by[d][1]}`)).join('')}</div></div>
    <details class="more"><summary>See it as a table</summary><div class="scroll"><table><thead><tr><th scope="col">Day</th><th scope="col">Result</th><th scope="col">Note</th><th scope="col">Automatic</th></tr></thead><tbody>${h.log.map((e, i) => `<tr><td>${fmt(e.d)}</td><td>${WORD[e.r]}</td><td>${esc(e.why ? (h.behaviour.kind === 'break' ? REASONS_BREAK : REASONS)[e.why] || '' : e.effort ? EFFORT[e.effort - 1] : '')}</td><td>${pct(a.curve[i]?.m ?? 0)}</td></tr>`).reverse().join('')}</tbody></table></div></details></section>`;
}

// ---------- Reasoning ----------
const STAT = { running: 'Testing', helped: 'Helped', unclear: 'No clear difference', 'no help': 'Did not help', kept: 'Kept', reversed: 'Put back' };
function reasoningView(h) {
  const t = state(h), dx = t.dx, fx = rankFixes(h, dx, t.auto), misses = h.log.filter(e => e.r === 'miss').length, mx = Math.max(...Object.values(dx.p));
  return `${tabs()}<section class="page wrap"><h1>What the engine is thinking</h1><p class="lead">Nothing here is hidden. These are the numbers behind every suggestion you get.</p>
    <div class="cols"><div><h2>Why days fail</h2><p>${misses ? `Based on ${misses} ${misses === 1 ? 'miss' : 'misses'}, how hard the good days felt, and what you told me at the start. Recent days count more.` : 'You have not missed yet, so this is only a starting guess from what you told me.'}</p>${dx.top.map(c => bar(CAUSES[c], dx.p[c], mx, pct(dx.p[c]))).join('')}${dx.clues.map(c => `<p class="note">${esc(c)}</p>`).join('')}</div>
    <div><h2>What I would change next</h2><p>Each option scores the problem it solves, times how likely you are to have that problem, minus what the change costs you. I only suggest one when days start failing.</p>${fx.length ? fx.slice(0, 7).map(f => bar(f.label, Math.max(0, f.u), Math.max(.05, fx[0].u), (f.u * 100).toFixed(0))).join('') : '<p>Everything I have is already in use.</p>'}</div></div>
    <h2>Changes so far</h2>${h.experiments.length ? `<ol class="exp">${h.experiments.slice().reverse().map(x => `<li><div><h3>${esc(x.label)}</h3><span class="tag ${x.status.replace(' ', '')}">${STAT[x.status]}</span></div><p>${esc(x.text)}</p><p class="hint">${fmt(x.start)}. ${x.after ? `Before: ${x.before.a} of ${x.before.n}. After: ${x.after.a} of ${x.after.n}.${x.better !== undefined && !['grow', 'fade'].includes(x.kind) ? ` Chance it is a real improvement: ${pct(x.better)}.` : ''}` : `Before: ${x.before.a} of ${x.before.n}. I need about eight more tries to judge it.`}</p></li>`).join('')}</ol><p class="hint">Changes come after bad patches, and bad patches often end by themselves. The chance of a real improvement is worked out against your longer record to allow for that, but with so few days it stays a rough judgement.</p>` : '<p>None yet. I change one thing at a time so that you can tell what worked.</p>'}
    ${h.plan.rank ? `<h2>Why this moment</h2>${rankTable(h.plan.rank)}<p class="hint">Scored when you made the plan. You are now doing it after ${after(h.plan.anchor)}.</p>` : ''}
    <h2>Why the plan looks like this</h2><dl class="reasons">${h.reasons.map(r => `<div><dt>${{ cue: 'Moment', action: 'Replacement', size: 'Size', barrier: 'Surroundings', reminder: 'Reminder', prep: 'Set-up', reward: 'Reward', backup: 'Second chance', reserve: 'Skips', coping: 'Obstacle plan' }[r.part]}</dt><dd>${esc(r.text)} ${cites(r.ev)}</dd></div>`).join('')}</dl></section>`;
}

// ---------- Evidence ----------
const evidenceView = () => `<section class="page wrap"><h1>What this is built on</h1><p class="lead">Each study below changes something the engine does. Each one also has a weakness, and those are listed too.</p>
  <div class="ev">${Object.entries(EVIDENCE).map(([k, e]) => `<article id="ev-${k}" tabindex="-1"><h2>${e.short}</h2><p>${e.found}</p><p><strong>In the engine:</strong> ${e.use}</p><p><strong>Weak point:</strong> ${e.limit}</p><p class="hint"><a href="${e.url}" target="_blank" rel="noopener">${e.cite}. ${e.title}</a></p></article>`).join('')}</div>
  <h2>Where I had to guess</h2><p>Research does not give a number for everything. These are my own estimates.</p><dl class="reasons">${ASSUMPTIONS.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
  <h2>Does the engine work?</h2><p>It has not been tested in a trial with real people. I ran it on 300 made-up people for 12 weeks each. In weeks 5 to 12 they did their habit 74% of the time with the engine, 70% when the changes were picked at random at the same moments, and 63% with a plan that never changed. The made-up people follow my own assumptions about why habits fail, so this shows that the logic holds together. It does not show that it will work for you.</p>
  <h2>What it is not for</h2><p>This is a planning tool, not treatment. For addiction, an eating disorder, depression or anything that frightens you, talk to a doctor. If you drink heavily every day, do not stop suddenly without medical advice, because withdrawal can be dangerous.</p></section>`;

// ---------- Demo ----------
const demoCache = {};
function runDemo(k) {
  if (demoCache[k]) return demoCache[k]; const out = [];
  simulate(PEOPLE[k], { onDay: ({ i, d, e, h, t, taken }) => out.push({ i, d, e: { ...e }, m: t.auto.mean, pk: t.auto.peak, sup: supportsOf(h), done: !!h.done, notes: t.notes.slice(), taken, say: say(h), laid: laidOn(t.auto) }) });
  return demoCache[k] = out;
}
function demoView() {
  demo ??= { who: 'ambitious', i: 0, play: true, fresh: -1 }; const P = PEOPLE[demo.who], snaps = runDemo(demo.who), s = snaps[demo.i];
  const ev = snaps.slice(0, demo.i + 1).flatMap(x => [...x.notes.map(n => ({ i: x.i, n })), ...(x.taken ? [{ i: x.i, n: `${x.taken.why} ${x.taken.label}: ${x.taken.text}`, big: x.taken.label }] : [])]).reverse();
  return `<section class="today demo"><div class="left"><h1>Twelve weeks in 30 seconds</h1><p class="lead">These people are made up. Each has a hidden reason for failing, and the engine only sees their check-ins.</p>
    <div class="chips" role="radiogroup" aria-label="Person">${Object.entries(PEOPLE).map(([k, p]) => `<label class="chip"><input type="radio" name="who" value="${k}" ${k === demo.who ? 'checked' : ''}><span>${p.name}. ${p.line}</span></label>`).join('')}</div>
    <p class="inscription small" id="d-say">${s.say}</p>
    <div class="player"><button class="btn main" data-act="play">${demo.play ? 'Pause' : demo.i >= snaps.length - 1 ? 'Play again' : 'Play'}</button><input type="range" id="seek" min="0" max="${snaps.length - 1}" value="${demo.i}" aria-label="Day"><span id="d-day">Day ${demo.i + 1}</span></div>
    <div class="dots" id="d-dots">${dots(snaps)}</div></div>
    <div class="scene" id="d-arch">${demoArch(s)}</div></section>
    <section class="ground"><div class="wrap"><h2>What the engine decided</h2><ol class="log" id="d-log">${logHtml(ev)}</ol><p><a class="btn main" href="#/new">Plan my own habit</a></p></div></section>`;
}
const dots = sn => sn.map((x, i) => `<i class="${i <= demo.i ? x.e.r : ''}${x.e.back && i <= demo.i ? ' back' : ''}"></i>`).join('');
const demoArch = s => arch({ mean: s.m, peak: s.pk, supports: s.sup, done: s.done, laid: s.laid, fresh: demo.fresh, title: 'Example arch' }) + `<p class="cap">${s.done ? 'The keystone is in, and the timber comes down.' : `Week ${Math.floor(s.i / 7) + 1}. ${Math.floor(stonesFor(s.m))} of ${STONES} stones.`}</p>`;
const logHtml = ev => ev.length ? ev.map(x => `<li><b>Day ${x.i + 1}</b><p>${esc(x.n)}</p></li>`).join('') : '<li><p>Watching. It needs a few days before it changes anything.</p></li>';
let demoTimer = null;
function demoTick() {
  clearTimeout(demoTimer); if (route()[0] !== 'demo' || !demo?.play) return; const sn = runDemo(demo.who); if (demo.i >= sn.length - 1) { demo.play = false; const b = $('[data-act=play]'); if (b) b.textContent = 'Play again'; return; }
  demoTimer = setTimeout(() => { demoSet(demo.i + 1); demoTick(); }, sn[demo.i].taken ? 1300 : 230);
}
function demoSet(i) {
  const sn = runDemo(demo.who), p = Math.floor(stonesFor(sn[demo.i].m)), s = sn[i], n = Math.floor(stonesFor(s.m)); demo.fresh = n > p ? p : -1; demo.i = i; if (!$('#d-arch')) return;
  $('#d-arch').innerHTML = demoArch(s); $('#d-say').innerHTML = s.say; $('#d-day').textContent = `Day ${i + 1}`; $('#seek').value = i; $('#d-dots').innerHTML = dots(sn);
  $('#d-log').innerHTML = logHtml(sn.slice(0, i + 1).flatMap(x => [...x.notes.map(n => ({ i: x.i, n })), ...(x.taken ? [{ i: x.i, n: `${x.taken.why} ${x.taken.label}: ${x.taken.text}` }] : [])]).reverse());
}

const dataView = () => `<section class="page wrap narrow"><h1>Your data</h1><p class="lead">Everything stays in this browser. Nothing is sent anywhere, which also means that clearing your browser data deletes it. Keep a backup if it matters to you.</p>
  <div class="stack"><button class="btn main" data-act="export" ${S.habits.length ? '' : 'disabled'}>Download a backup</button><label class="btn file">Restore a backup<input type="file" id="import" accept="application/json,.json"></label><button class="btn" data-act="wipe" ${S.habits.length ? '' : 'disabled'}>Delete everything</button></div>
  <h2>Appearance</h2><div class="chips" role="radiogroup" aria-label="Appearance">${[['', 'Match my device'], ['light', 'Day'], ['dark', 'Night']].map(([v, l]) => `<label class="chip"><input type="radio" name="theme" value="${v}" ${(S.theme || '') === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></section>`;

// ---------- Render ----------
function render(keepScroll) {
  if (!keepScroll) $('#toast').hidden = true; TODAY = today(); clearInterval(heroTimer); clearTimeout(demoTimer);
  const [r, arg] = route(), h = H(), key = document.activeElement?.id || null, act = document.activeElement?.name ? [document.activeElement.name, document.activeElement.value] : null;
  document.documentElement.dataset.theme = S.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  let page = r || (h ? 'today' : 'home'); if (['today', 'progress', 'reasoning'].includes(page) && !h) page = 'home';
  if (page === 'new' && !draft) draft = newDraft('', S.habits.find(x => x.behaviour.kind === 'build')?.profile);
  main.innerHTML = page === 'home' ? home() : page === 'new' ? builderView(draft, S.habits, TODAY) : page === 'today' ? todayView(h) : page === 'progress' ? progressView(h) : page === 'reasoning' ? reasoningView(h) : page === 'evidence' ? evidenceView() : page === 'demo' ? demoView() : page === 'data' ? dataView() : home();
  document.body.dataset.page = page;
  $('#nav').innerHTML = [...(h ? [['today', 'Today'], ['progress', 'Progress'], ['reasoning', 'Reasoning']] : [['home', 'Start']]), ['demo', 'Demo'], ['evidence', 'Evidence'], ['data', 'Data']].map(([k, l]) => `<a href="#/${k}" ${page === k ? 'aria-current="page"' : ''}>${l}</a>`).join('');
  if (page === 'home') heroPlay(); if (page === 'demo') demoTick(); if (page === 'progress' && h) wireChart(main, state(h).auto);
  if (key && $('#' + CSS.escape(key))) { const el = $('#' + CSS.escape(key)); el.focus({ preventScroll: true }); } else if (act) { const el = [...document.getElementsByName(act[0])].find(x => x.value === act[1]); el?.focus({ preventScroll: true }); }
  if (page === 'evidence' && arg) { const el = $('#ev-' + CSS.escape(arg)); if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); el.classList.add('hit'); } } else if (!keepScroll) scrollTo(0, 0);
  ui.fresh = -1; if (demo) demo.fresh = -1;
}

function commit(h, entry) {
  const before = Math.floor(stonesFor(automaticity(h).mean)); record(h, entry); dirty(h); const t = state(h), after = Math.floor(stonesFor(t.auto.mean));
  ui.fresh = after > before ? before : -1; ui.notes = t.notes.filter(n => n !== 'The keystone is in.'); ui.flow = null; ui.day = entry.d === TODAY ? null : entry.d; persist(); render(true);
}
const ACT = {
  eg: v => { draft = newDraft('', S.habits[0]?.profile); setText(draft, v); go('new'); },
  demo: () => { demo = null; go('demo'); },
  step: v => { draft.step = +v; render(); }, back: () => { draft.step--; render(); }, next: () => { if (canNext(draft)) { draft.step++; render(); } },
  start: () => { const h = makeHabit(draft, S.habits, TODAY); S.habits.push(h); S.active = h.id; draft = null; ui.day = ui.flow = null; ui.notes = ['Your foundations are in. Next time the cue comes, do it, then check in here.']; persist(); go('today'); openRehearse(h); },
  another: () => { const f = S.habits.find(h => !h.done && automaticity(h).mean < .5); if (f) return ask('Add a second habit now?', `“${f.behaviour.name}” is about ${pct(automaticity(f).mean)} automatic. In one set of studies, detailed plans helped with one goal and the benefit mostly vanished with several. I suggest waiting until this one is past halfway.`, 'Add it anyway', () => { draft = null; go('new'); }); draft = null; go('new'); },
  habit: v => { S.active = v; ui = { ...ui, day: null, flow: null, notes: null, rate: {} }; persist(); render(); },
  day: v => { ui.day = v === TODAY ? null : v; ui.flow = null; ui.notes = null; render(true); },
  did: () => { ui.flow = { r: 'full' }; ui.notes = null; render(true); }, small: () => { ui.flow = { r: 'small' }; ui.notes = null; render(true); }, miss: () => { ui.flow = { r: 'miss' }; ui.notes = null; render(true); }, cancel: () => { ui.flow = null; render(true); },
  skip: () => commit(H(), { d: ui.day || TODAY, r: 'skip' }), nocue: () => commit(H(), { d: ui.day || TODAY, r: 'nocue' }),
  effort: v => { const c = $('#oncue'); commit(H(), { d: ui.day || TODAY, r: ui.flow.r, effort: +v, onCue: c ? c.checked : true, why: undefined }); }, why: v => commit(H(), { d: ui.day || TODAY, r: 'miss', why: v, effort: undefined, back: undefined }),
  redo: () => { const h = H(), d = ui.day || TODAY; h.log = h.log.filter(e => e.d !== d); dirty(h); ui.notes = null; render(true); },
  accept: () => { const h = H(), p = state(h).proposal; if (p && accept(h, p, TODAY)) { dirty(h); ui.notes = [`Done. ${p.text} I will judge it after about eight tries.`]; persist(); } render(true); },
  decline: () => { const h = H(), p = state(h).proposal; if (p) { decline(h, p); dirty(h); ui.notes = ['Kept as it is. I will watch a few more days before suggesting anything.']; persist(); } render(true); },
  pause: () => { const h = H(); h.pausedUntil = addDays(TODAY, 6); for (let i = 0; i < 7; i++) { const d = addDays(TODAY, i); if (!h.log.some(e => e.d === d)) h.log.push({ d, r: 'pause', anchor: h.plan.anchor || h.plan.cue }); } dirty(h); persist(); render(); },
  resume: () => { const h = H(); h.pausedUntil = null; h.log = h.log.filter(e => !(e.r === 'pause' && e.d >= TODAY)); dirty(h); persist(); render(); },
  retire: () => ask('Remove this habit?', 'Its plan and history will be deleted from this browser. Download a backup first if you might want it.', 'Remove it', () => { const h = H(); S.habits = S.habits.filter(x => x !== h); S.active = S.habits[0]?.id || null; ui.notes = null; persist(); go(S.habits.length ? 'today' : 'home'); }),
  copy: async () => { const h = H(), txt = [sentence(h), ...supportsOf(h).map(s => `${s.label}: ${s.text}.`)].join('\n'); try { await navigator.clipboard.writeText(txt); toast('Plan copied.'); } catch { ask('Copy your plan', txt, null); } },
  ics: () => { const h = H(), a = h.profile.anchors.find(x => x.id === h.plan.anchor), [hh, mm] = (a?.time || '09:00').split(':'), D = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']; let d = TODAY; while (!isScheduled(h, d)) d = addDays(d, 1); const q = s => s.replace(/([,;\\])/g, '\\$1'), fold = s => { const o = []; let c = ''; for (const ch of s) { if (new TextEncoder().encode(c + ch).length > 73) { o.push(c); c = ' '; } c += ch; } o.push(c); return o.join('\r\n'); };
    download('keystone-habit.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Keystone//Habit plan//EN', 'BEGIN:VEVENT', `UID:${h.id}@keystone`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART:${d.replace(/-/g, '')}T${hh}${mm}00`, 'DURATION:PT15M', `RRULE:FREQ=WEEKLY;BYDAY=${h.plan.days.map(x => D[x]).join(',')}`, `SUMMARY:${q(h.behaviour.name)}`, `DESCRIPTION:${q(sentence(h))}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${q(sentence(h))}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n', 'text/calendar'); toast('Calendar file downloaded. Open it to add the reminder.'); },
  rehearse: () => openRehearse(H()),
  play: () => { const sn = runDemo(demo.who); demo.play = !demo.play; if (demo.play && demo.i >= sn.length - 1) demo.i = 0; render(true); },
  export: () => download(`keystone-backup-${TODAY}.json`, JSON.stringify(S, null, 1), 'application/json'),
  wipe: () => ask('Delete everything?', 'All habits and history in this browser will be removed. This cannot be undone.', 'Delete everything', () => { S = { ...blank(), theme: S.theme }; draft = null; persist(); go('home'); }),
};

const dlg = $('#dlg');
function ask(title, body, yes, fn) { dlg.innerHTML = `<h2>${esc(title)}</h2><p class="pre">${esc(body)}</p><div class="check">${yes ? `<button class="btn main" id="yes">${esc(yes)}</button>` : ''}<button class="btn" id="no">${yes ? 'Cancel' : 'Close'}</button></div>`; $('#no').onclick = () => dlg.close(); if (yes) $('#yes').onclick = () => { dlg.close(); fn(); }; dlg.showModal(); }
function openRehearse(h) {
  let n = 0; const lines = ['Picture the moment. Where are you standing? What can you see and hear?', 'Say the plan aloud, slowly.', 'Close your eyes. See the cue happen, and see yourself start.'];
  const draw = () => { dlg.innerHTML = n < 3 ? `<h2>Rehearse it, ${n + 1} of 3</h2><p class="lead">${lines[n]}</p><p class="inscription small">${say(h)}</p><div class="check"><button class="btn main" id="yes">${n < 2 ? 'Done, next' : 'Finish'}</button><button class="btn" id="no">Not now</button></div>` : `<h2>Rehearsed</h2><p class="lead">Now let the cue do the work.</p><div class="check"><button class="btn main" id="no">Close</button></div>`; $('#no').onclick = () => dlg.close(); if ($('#yes')) { $('#yes').onclick = () => { n++; draw(); }; $('#yes').focus(); } else $('#no').focus(); };
  draw(); dlg.showModal();
}

document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACT[b.dataset.act]?.(b.dataset.v); });
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'ask') { const v = $('#goal0').value.trim(); draft = newDraft('', S.habits[0]?.profile); if (v) setText(draft, v); go('new'); }
  if (e.target.id === 'rate') { const v = [0, 1, 2, 3].map(i => +ui.rate[i]); if (v.some(x => !x)) return toast('Answer all four so I can use them.'); const h = H(); h.ratings.push({ d: TODAY, s: v.reduce((a, b) => a + b) / 4 }); ui.rate = {}; dirty(h); const m = state(h).auto.mean; ui.notes = [`Thank you. My estimate is now ${pct(m)} automatic.`]; persist(); render(); }
});
document.addEventListener('input', e => {
  const k = e.target.dataset?.in;
  if (e.target.id === 'seek') { demo.play = false; clearTimeout(demoTimer); demoSet(+e.target.value); $('[data-act=play]').textContent = 'Play'; return; }
  if (!k || !draft) return;
  if (k === 'text') { setText(draft, e.target.value); const pos = e.target.selectionStart; render(true); const g = $('#goal'); g.focus(); try { g.setSelectionRange(pos, pos); } catch { /* not a text field */ } return; }
  draft[k] = e.target.type === 'range' ? +e.target.value : e.target.value;
  if (k === 'confidence') $('#conf-o').textContent = draft[k]; if (k === 'strength') $('#str-o').textContent = draft[k]; if (k === 'replOwn') $('#neg').hidden = !negated(draft[k]);
  const ok = canNext(draft); $('.nav .main').disabled = !ok; $('#preview').innerHTML = preview(draft, ok ? makeHabit(draft, S.habits, TODAY) : null);
});
document.addEventListener('change', async e => {
  const t = e.target, n = t.name, v = t.value;
  if (t.id === 'import') { try { const s = JSON.parse(await t.files[0].text()); if (!valid(s)) throw 0; const put = () => { S = s; draft = null; persist(); go('today'); setTimeout(() => toast('Backup restored.'), 50); }; S.habits.length ? ask('Replace what is here?', 'Restoring this backup replaces the habits in this browser.', 'Restore it', put) : put(); } catch { toast('That file is not a Keystone backup. Choose the .json file you downloaded from here.'); } t.value = ''; return; }
  if (n === 'theme') { S.theme = v || null; persist(); return render(true); }
  if (n === 'who') { demo = { who: v, i: 0, play: true, fresh: -1 }; return render(true); }
  if (/^q\d$/.test(n)) { ui.rate[n[1]] = v; return; }
  if (!draft) return; const d = draft, tog = (arr, x, max = 99) => arr.includes(x) ? arr.filter(y => y !== x) : arr.length < max ? [...arr, x] : (toast('Pick up to three. Clear one to choose another.'), arr);
  if (t.dataset.t) { if (v) d.anchors[t.dataset.t].time = v; d.anchorChoice = null; } else if (t.dataset.reg) { d.anchors[t.dataset.reg].reg = +v; d.anchorChoice = null; }
  else if (n === 'pick') { d.pick = v; d.anchorChoice = d.rungChoice = d.cue = d.fn = d.replacement = null; } else if (n === 'force') { d.force = v; d.cue = d.fn = d.replacement = null; } else if (n === 'anchor') { d.anchors[v].on = t.checked; d.anchorChoice = null; }
  else if (n === 'day') d.days = tog(d.days, +v); else if (n === 'killer') d.killers = tog(d.killers, v, 3); else if (n === 'chrono' || n === 'cue') d[n] = v; else if (n === 'freq' || n === 'enjoy') d[n] = +v; else if (n === 'fn') { d.fn = v; d.replacement = null; } else if (n === 'repl') d.replacement = v;
  else if (t.id === 'achoice') { d.anchorChoice = v; } else if (t.id === 'rchoice') { d.rungChoice = +v; } else return;
  const open = $('details.more')?.open; render(true); if (open && $('details.more')) $('details.more').open = true;
});
addEventListener('hashchange', () => { if (route()[0] === 'new' && !draft) draft = null; ui.flow = null; render(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => render(true));
document.addEventListener('visibilitychange', () => { if (!document.hidden && today() !== TODAY) { ui.day = ui.flow = ui.notes = null; render(); } });
render();
