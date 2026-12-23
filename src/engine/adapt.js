// The daily loop: work out why days fail, pick the one change most likely to help,
// try it as an experiment, and learn from the result.
import { anchorById, after } from './behaviours.js';
import { automaticity, success, counts, probBetter, weakDay, isDone, isOpp, clamp, DAYS, addDays, weekday, FULL } from './model.js';
import { rankAnchors, rungs, coping, breakLadder, rewardText, lower, pct, sentence } from './plan.js';

export const CAUSES = {
  memory: 'It slips your mind', cue: 'The cue is unreliable', size: 'It is too big', energy: 'Wrong time for your energy', friction: 'It is awkward to start',
  want: 'You do not want to enough', clash: 'Something else needs that time', chaos: 'Life was unusual', slip: 'One miss turns into several',
};
export const REASONS = {
  forgot: 'I forgot', nocue: 'The cue did not happen', time: 'No time', tired: 'Too tired', mood: 'Did not feel like it', kit: 'Not set up for it', people: 'People or plans', away: 'Ill or away', slip: 'Already missed, so I let it go',
};
export const REASONS_BREAK = {
  forgot: 'Did it before I noticed', mood: 'The pull was too strong', tired: 'Tired or stressed', kit: 'Replacement was not to hand', people: 'Other people were doing it', time: 'Replacement took too long', slip: 'Already slipped, so I let it go',
};
//               memory cue  size energy fric want clash chaos slip   P(reason given | cause)
const LIK = {
  forgot: [.62, .16, .06, .06, .08, .10, .08, .10, .14],
  nocue:  [.05, .55, .02, .02, .04, .02, .10, .16, .03],
  time:   [.08, .08, .26, .06, .14, .08, .40, .14, .06],
  tired:  [.04, .03, .26, .56, .10, .12, .06, .08, .08],
  mood:   [.05, .03, .24, .16, .14, .52, .05, .04, .18],
  kit:    [.03, .04, .05, .03, .42, .03, .03, .06, .02],
  people: [.05, .07, .04, .05, .04, .06, .24, .12, .05],
  away:   [.03, .02, .02, .03, .02, .02, .02, .28, .02],
  slip:   [.05, .02, .05, .03, .02, .05, .02, .02, .42],
};
const CK = Object.keys(CAUSES);
const PRIOR = { memory: .18, cue: .10, size: .16, energy: .12, friction: .10, want: .12, clash: .12, chaos: .05, slip: .05 };
const FROM_KILLER = { forgot: { memory: 1.8 }, time: { clash: 1.6, size: 1.3 }, tired: { energy: 1.8, size: 1.2 }, mood: { want: 1.8 }, kit: { friction: 2 }, people: { clash: 1.6 }, slip: { slip: 3 }, bored: { want: 1.6 } };

export function diagnose(h) {
  const lp = {}; for (const c of CK) lp[c] = Math.log(PRIOR[c]);
  for (const k of h.profile.killers || []) for (const c in FROM_KILLER[k] || {}) lp[c] += Math.log(FROM_KILLER[k][c]);
  const ops = h.log.filter(isOpp), clues = [], cut = h.log[(h.plan.since || 0)]?.d || (h.plan.since ? '9' : '');
  ops.forEach((e, i) => {
    // Days before the last change say less about what is wrong now.
    const w = .92 ** (ops.length - 1 - i) * (e.d < cut ? .45 : 1);
    if (e.r === 'miss' && e.why && LIK[e.why]) CK.forEach((c, j) => lp[c] += w * Math.log(LIK[e.why][j] / .12));
    if (isDone(e) && e.effort >= 4) { lp.size += .3 * w; lp.energy += .12 * w; }
    if (isDone(e) && e.effort && e.effort <= 2) lp.size -= .18 * w;
    if (isDone(e) && e.onCue === false) { lp.cue += .22 * w; lp.memory += .12 * w; lp.clash += .12 * w; }
  });
  const wd = weakDay(h); if (wd) { lp.clash += .8; clues.push(`${DAYS[wd.day]}s go worse than other days (${wd.done} of ${wd.of} done in the last six weeks).`); }
  let runs = 0, longRuns = 0, run = 0; ops.slice(-30).forEach(e => { if (e.r === 'miss') { run++; if (run === 1) runs++; if (run === 2) longRuns++; } else run = 0; });
  if (runs >= 3 && longRuns / runs > .6) { lp.slip += .7; clues.push('Misses come in runs, not one at a time.'); }
  const mx = Math.max(...Object.values(lp)); let s = 0; const p = {};
  for (const c of CK) s += p[c] = Math.exp(lp[c] - mx); for (const c of CK) p[c] /= s;
  const missWhy = {}; ops.slice(-14).filter(e => e.r === 'miss' && e.why).forEach(e => missWhy[e.why] = (missWhy[e.why] || 0) + 1);
  return { p, top: CK.slice().sort((a, b) => p[b] - p[a]), clues, weak: wd, missWhy };
}

// What can be changed, which causes it addresses, and what it costs to change it.
export const FIXES = {
  reminder: { label: 'Add a reminder at the cue', eff: { memory: .6, cue: .1, slip: .1 }, cost: .02, ev: ['cue'] },
  rehearse: { label: 'Rehearse the plan', eff: { memory: .32, want: .08 }, cost: .01, ev: ['ifthen2'] },
  anchor: { label: 'Move to a better cue', eff: { cue: .7, energy: .6, clash: .5, memory: .15 }, cost: .11, ev: ['context', 'cue'] },
  shrink: { label: 'Make it smaller', eff: { size: .7, energy: .38, clash: .3, want: .28, slip: .35 }, cost: .04, ev: ['tired', 'curve'] },
  prep: { label: 'Set it up beforehand', eff: { friction: .7, size: .12, memory: .12 }, cost: .02, ev: ['tired'] },
  barrier: { label: 'Make the old habit harder to reach', eff: { memory: .55, want: .5, friction: .3, energy: .35, clash: .1 }, cost: .03, ev: ['context', 'strong'] },
  reward: { label: 'Pair it with something you like', eff: { want: .5, energy: .12 }, cost: .03, ev: ['bundle'] },
  backup: { label: 'Add a second chance later in the day', eff: { clash: .5, cue: .35, chaos: .25, memory: .15 }, cost: .03, ev: ['flex'] },
  coping: { label: 'Plan for the obstacle', eff: { energy: .3, want: .28, clash: .25, slip: .35, chaos: .2 }, cost: .015, ev: ['woop'] },
  weekday: { label: 'Give that weekday its own plan', eff: { clash: .75, energy: .3 }, cost: .02, ev: ['flex'] },
  swap: { label: 'Change the replacement', eff: { want: .55, size: .3, friction: .45 }, cost: .06, ev: ['negate'] },
  restart: { label: 'Restart small', eff: { slip: .7, chaos: .5 }, cost: .02, ev: ['comeback'] },
};
const TOPWHY = { tired: 'tired', mood: 'mood', time: 'time', people: 'people', slip: 'slip', forgot: 'forgot', kit: 'kit' };

function available(h, dx, auto) {
  const S = h.plan.supports, br = h.behaviour.kind === 'break', out = {};
  const add = (id, make) => { const v = make(); if (v) out[id] = v; };
  if (!br) {
    add('reminder', () => !S.reminder && { set: x => x.plan.supports.reminder = `Put a note where you will see it right after ${after(x.plan.anchor)}`, say: 'A visible note at the exact spot, not a phone alert you can swipe away.' });
    add('anchor', () => {
      const tried = h.plan.tried || [], rank = rankAnchors(h.behaviour, adjusted(h, dx), rungs(h.behaviour)[h.plan.rung].m, [], [...tried, h.plan.anchor]);
      const alt = rank.find(r => r.id !== h.plan.anchor && !tried.includes(r.id) && r.score > .45); if (!alt) return null;
      return { alt: alt.id, set: x => { x.plan.tried = [...(x.plan.tried || []), x.plan.anchor]; x.plan.prev = x.plan.anchor; x.plan.anchor = alt.id; if (x.plan.backup === alt.id) x.plan.backup = null; if (x.plan.supports.backup === alt.id) x.plan.supports.backup = null; if (x.plan.supports.reminder) x.plan.supports.reminder = `Put your note where you will see it right after ${after(alt.id)}`; }, say: `Do it after ${after(alt.id)} instead. Of the moments left in your day it scores highest once what went wrong is counted.` };
    });
    add('shrink', () => h.plan.rung > 0 && !h.behaviour.whole && { set: x => { x.plan.rung--; }, say: `Go down to “${rungs(h.behaviour)[h.plan.rung - 1].t}”. It still counts, and the link between cue and action is what you are building.` });
    add('prep', () => !S.prep && h.behaviour.prep && { set: x => x.plan.supports.prep = x.behaviour.prep, say: `${h.behaviour.prep}.` });
    add('reward', () => !S.reward && h.profile.pleasure && { set: x => x.plan.supports.reward = rewardText(x.behaviour, x.profile.pleasure), say: `${rewardText(h.behaviour, h.profile.pleasure)}.` });
    add('backup', () => { const b = !S.backup && secondChance(h); return b && { set: x => { x.plan.backup = b; x.plan.supports.backup = b; }, say: `If the first moment passes, do it after ${after(b)}.` }; });
    add('weekday', () => dx.weak && h.plan.weekday?.[dx.weak.day] === undefined && { set: x => (x.plan.weekday ??= {})[dx.weak.day] = 0, say: `On ${DAYS[dx.weak.day]}s, only “${rungs(h.behaviour)[0].t}”. Other days stay as they are.` });
  } else {
    add('barrier', () => { const i = h.behaviour.barriers.indexOf(S.barrier), n = h.behaviour.barriers[i + 1]; return n && { set: x => x.plan.supports.barrier = n, say: `${n}. Your surroundings start the habit, so change them first.` }; });
    add('swap', () => { const n = h.plan.alt?.[0]; return n && { set: x => { x.plan.alt = x.plan.alt.slice(1); x.plan.replacement = n; x.behaviour = { ...x.behaviour, ladder: breakLadder(n) }; }, say: `Try “${n}” as the replacement. It should do the same job for you in a different way.` }; });
    add('shrink', () => h.plan.rung > 0 && { set: x => { x.plan.rung = 0; }, say: 'Aim only to wait one minute and do the replacement. After that you may choose freely.' });
  }
  add('rehearse', () => !S.rehearse && { set: x => x.plan.supports.rehearse = true, say: 'Say the plan aloud and picture the moment, three times, tonight.' });
  add('coping', () => {
    const w = Object.entries(dx.missWhy).sort((a, b) => b[1] - a[1])[0]?.[0], k = h.behaviour.kind === 'break' && w === 'mood' ? 'pull' : TOPWHY[w];
    if (!k || h.plan.coping.some(c => c.on === k)) return null; const c = coping(k, h);
    return { set: x => x.plan.coping = [coping(k, x), ...x.plan.coping].slice(0, 3), say: `If ${c.if}, then I will ${c.then}.` };
  });
  add('restart', () => misses(h) >= 2 && !h.experiments.some(x => x.kind === 'restart' && h.log.length - x.at < 21) && { set: x => { x.plan.restart = 3; }, say: `The next three times, do only the smallest version: ${rungs(h.behaviour)[0].t}. Coming back is the whole job.` });
  return out;
}
function adjusted(h, dx) { // what the log says about the day overrides what the person guessed at the start
  const P = { ...h.profile, anchors: h.profile.anchors.map(a => ({ ...a })) };
  const cur = P.anchors.find(a => a.id === h.plan.anchor); if (cur && dx.p.cue > .25) cur.reg = Math.min(cur.reg, .5);
  if (dx.p.energy > .25 && P.chrono === 'neutral') { const a = anchorById(h.plan.anchor), late = +(cur?.time || a.time).split(':')[0] >= 15; P.chrono = late ? 'morning' : 'evening'; }
  return P;
}
const misses = h => { let n = 0; for (let i = h.log.length - 1; i >= 0; i--) { const e = h.log[i]; if (e.r === 'miss') n++; else if (isDone(e)) break; } return n; };

// A second chance only makes sense later than the cue. The cue may have moved since the plan was written.
export function secondChance(h) {
  const all = h.profile.anchors, now = all.find(a => a.id === h.plan.anchor); if (!now) return null;
  const later = all.filter(a => a.time > now.time);
  return (later.find(a => a.id === h.plan.backup) || later.sort((a, b) => b.reg - a.reg)[0])?.id || null;
}
export function rankFixes(h, dx = diagnose(h), auto = automaticity(h)) {
  const av = available(h, dx, auto);
  return Object.entries(av).map(([id, v]) => {
    const F = FIXES[id]; let gain = 0; for (const c in F.eff) gain += dx.p[c] * F.eff[c];
    const learned = h.learned[id] ?? 1; const cost = F.cost + (id === 'anchor' ? .3 * auto.mean + .1 * (h.plan.tried?.length || 0) : id === 'swap' ? .15 * auto.mean : 0);
    return { id, label: F.label, gain: gain * learned, cost, u: gain * learned - cost, ev: F.ev, ...v };
  }).sort((a, b) => b.u - a.u);
}

const copy = x => JSON.parse(JSON.stringify(x));
const planFields = h => copy({ plan: h.plan, behaviour: h.behaviour });

// Run after every check-in. Returns the state of play and, sometimes, one proposal.
export function think(h) {
  const auto = automaticity(h), s = success(h), dx = diagnose(h), ops = h.log.filter(isOpp), run = misses(h);
  const since = h.log.slice(h.plan.since || 0).filter(isOpp), out = { auto, p: s.p, dx, run, notes: [], proposal: null };
  const live = h.experiments.find(x => x.status === 'running'); let reversed = false;

  // 1. Judge a running experiment first
  if (live) {
    const after = counts(h.log.slice(live.at)), need = live.kind === 'grow' || live.kind === 'fade' ? 7 : 8;
    const failing = (after.n >= 4 && after.rate < .5) || ((live.kind === 'grow' || live.kind === 'fade') && run >= 3);
    if (after.n >= need || failing) {
      // Changes follow bad patches, and bad patches tend to end by themselves. Blending the
      // "before" rate with the longer record stops the engine from taking credit for that.
      const bef = live.before, pb = probBetter({ a: bef.fair.a + 1, b: bef.fair.b + 1 }, { a: after.a + 1, b: after.b + 1 });
      live.after = after; live.better = pb; live.ended = h.log[h.log.length - 1].d;
      if (live.kind === 'grow' || live.kind === 'fade') {
        const held = after.rate >= .7; live.status = held ? 'kept' : 'reversed';
        if (!held) { undo(h, live); h.plan.since = h.log.length; h.plan.fails = (h.plan.fails || 0) + 1; h.plan.hold = h.log.length + 8 + 7 * h.plan.fails; reversed = true; }
        out.notes.push(held ? `${live.label} worked: ${after.a} of ${after.n} since. It stays.` : `${live.label} was too soon: ${after.a} of ${after.n} since. I put it back as it was.`);
      } else {
        live.status = pb >= .85 ? 'helped' : pb >= .4 ? 'unclear' : 'no help';
        const f = { helped: 1.25, unclear: .8, 'no help': .4 }[live.status]; h.learned[live.kind] = clamp((h.learned[live.kind] ?? 1) * f, .15, 1.8);
        out.notes.push(live.status === 'helped' ? `“${live.label}” looks like it helped: ${after.a} of ${after.n} since, against ${bef.a} of ${bef.n} before.` : live.status === 'unclear' ? `“${live.label}” made no clear difference: ${after.a} of ${after.n} since, against ${bef.a} of ${bef.n} before. I will look elsewhere next.` : `“${live.label}” did not help: ${after.a} of ${after.n} since, against ${bef.a} of ${bef.n} before. I trust it less for you now.`);
      }
      h.events.push({ d: live.ended, kind: 'verdict', text: out.notes[out.notes.length - 1] });
    }
  }
  const running = h.experiments.some(x => x.status === 'running'), last5 = ops.slice(-5), m5 = last5.filter(e => e.r === 'miss').length;
  const settled = since.length >= 5, urgent = run >= 3;
  const illOnly = last5.filter(e => e.r === 'miss').every(e => e.why === 'away');
  const away = run >= 2 && ops.slice(-run).every(e => e.why === 'away');
  if (away) out.notes.push('You have been ill or away. That is not a problem with the plan, so I am leaving it alone. Pause it if you need longer.');

  // 2. Something is going wrong: change one thing
  if (!reversed && !away && !illOnly && ((m5 >= 2 && settled && !running) || (urgent && since.length >= 3)) && (s.p < .75 || urgent)) {
    const best = rankFixes(h, dx, auto).find(f => f.u > .02);
    if (best) {
      if (running && urgent) { const l = h.experiments.find(x => x.status === 'running'); l.status = 'no help'; l.after = counts(h.log.slice(l.at)); l.ended = ops[ops.length - 1].d; h.learned[l.kind] = clamp((h.learned[l.kind] ?? 1) * .5, .15, 1.8); }
      const c = dx.top.find(k => FIXES[best.id].eff[k]) || dx.top[0];
      out.proposal = { kind: best.id, label: best.label, cause: c, conf: dx.p[c], text: best.say, ev: best.ev, why: whyText(h, dx, c, m5, last5.length, run) };
    }
  }
  // 3. Going well: grow, then take supports away, then finish
  const lastEff = h.log.filter(e => isDone(e) && e.effort).slice(-6), eff = lastEff.length ? lastEff.reduce((a, e) => a + e.effort, 0) / lastEff.length : 3;
  const good = since.length >= 10 && counts(since.slice(-10)).rate >= .85, hold = (h.plan.hold || 0) > h.log.length;
  if (!reversed && !out.proposal && !running && !hold && good && s.p >= .8) {
    const R = rungs(h.behaviour);
    if (auto.mean >= .3 && !h.behaviour.whole && h.behaviour.kind === 'build' && h.plan.rung < h.plan.goal && eff <= 2.7)
      out.proposal = { kind: 'grow', label: 'Make it a little bigger', text: `Go up to “${R[h.plan.rung + 1].t}”. The old size becomes your bad-day version.`, ev: ['curve'], why: `You did ${counts(since.slice(-10)).a} of the last 10 and it feels easy.` };
    else if (auto.mean >= .7) {
      const S = h.plan.supports, k = ['reward', 'prep', 'reminder', 'backup'].find(x => S[x]);
      if (k) out.proposal = { kind: 'fade', which: k, label: { reward: 'Take the reward away', prep: 'Stop setting it up beforehand', reminder: 'Take the reminder down', backup: 'Drop the second chance' }[k], text: 'The habit looks strong enough to hold without it. If it slips, I will put it straight back.', ev: ['curve'], why: `I estimate it is ${pct(auto.mean)} automatic.` };
    }
  }
  if (out.proposal) { out.proposal.id = `${out.proposal.kind}-${h.log.length}`; if (h.declined?.includes(out.proposal.id)) out.proposal = null; }
  if (!h.done && auto.mean >= FULL && s.p >= .8) { h.done = h.log[h.log.length - 1]?.d; h.events.push({ d: h.done, kind: 'done', text: 'The keystone is in. By my estimate this habit now stands without support.' }); out.notes.push('The keystone is in.'); }
  return out;
}
function whyText(h, dx, c, m5, n5, run) {
  const w = Object.entries(dx.missWhy).sort((a, b) => b[1] - a[1])[0], R = h.behaviour.kind === 'break' ? REASONS_BREAK : REASONS;
  const lead = run >= 3 ? `That is ${run} misses in a row.` : `You missed ${m5} of the last ${n5}.`;
  const said = w ? ` You mostly said “${lower(R[w[0]] || REASONS[w[0]]).replace(/^i /, 'I ')}”.` : '';
  return `${lead}${said} My best guess: ${lower(CAUSES[c])} (${pct(dx.p[c])} likely).${dx.clues.length ? ' ' + dx.clues[0] : ''}`;
}

export function accept(h, prop, today) {
  const beforeAll = counts(h.log.slice(-10)), snap = planFields(h);
  const long = counts(h.log), n = beforeAll.n, mix = n ? .5 * beforeAll.rate + .5 * long.rate : .5;
  const before = { ...beforeAll, fair: { a: mix * n, b: (1 - mix) * n } };
  if (prop.kind === 'grow') h.plan.rung++;
  else if (prop.kind === 'fade') h.plan.supports[prop.which] = null;
  else { const f = rankFixes(h).find(x => x.id === prop.kind); if (!f) return false; f.set(h); }
  h.experiments.push({ kind: prop.kind, label: prop.label, text: prop.text, why: prop.why, cause: prop.cause, start: today, at: h.log.length, before, snap, status: 'running' });
  h.plan.since = h.log.length;
  h.events.push({ d: today, kind: 'change', text: `${prop.label}. ${prop.text}` });
  return true;
}
// Make one change directly, without the experiment bookkeeping. The casebook uses this.
export function apply(h, id) { const f = rankFixes(h).find(x => x.id === id); if (!f) return false; f.set(h); h.plan.since = h.log.length; return true; }
export function decline(h, prop) {
  (h.declined ??= []).push(prop.id); h.learned[prop.kind] = clamp((h.learned[prop.kind] ?? 1) * .5, .15, 1.8); h.plan.since = h.log.length;
  h.events.push({ d: h.log[h.log.length - 1]?.d, kind: 'declined', text: `You kept things as they were instead of: ${lower(prop.label)}.` });
}
function undo(h, x) { const since = h.plan.since, tried = h.plan.tried, fails = h.plan.fails; h.plan = x.snap.plan; h.behaviour = x.snap.behaviour; h.plan.since = since; h.plan.tried = tried; h.plan.fails = fails; }

// The size to do today, after weekday rules and restarts.
export function todayRung(h, d) {
  if (h.behaviour.whole) return h.plan.rung;
  if (h.plan.restart > 0) return 0;
  const w = h.plan.weekday?.[weekday(d)]; return w ?? h.plan.rung;
}
export function skipsLeft(h, d) {
  const wd = (weekday(d) + 6) % 7, start = addDays(d, -wd);
  return Math.max(0, h.plan.reserve - h.log.filter(e => e.r === 'skip' && e.d >= start && e.d <= d).length);
}
export const isScheduled = (h, d) => h.plan.days.includes(weekday(d));

export function record(h, entry) {
  const i = h.log.findIndex(e => e.d === entry.d), prev = [...h.log].reverse().find(e => e.d < entry.d && (isOpp(e)));
  const e = { ...entry, anchor: h.plan.anchor || h.plan.cue, rung: todayRung(h, entry.d) };
  if (isDone(e) && prev?.r === 'miss') e.back = true;
  if (i >= 0) h.log[i] = { ...h.log[i], ...e }; else { h.log.push(e); h.log.sort((a, b) => a.d < b.d ? -1 : 1); if (isDone(e) && h.plan.restart > 0) h.plan.restart--; }
  return e;
}
export { sentence };
