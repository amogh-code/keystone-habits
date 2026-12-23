// Made-up people with hidden reasons for failing. Used to test the engine and to run the demo.
// The engine never sees anything in `who`; it only gets the same check-ins a real person gives.
import { buildHabit, rungs } from './plan.js';
import { think, accept, record, todayRung, skipsLeft, isScheduled, rankFixes } from './adapt.js';
import { stepA, addDays, weekday, isDone, clamp, automaticity } from './model.js';

export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const A = (id, time, reg) => ({ id, time, reg });

export const PEOPLE = {
  forgetful: { name: 'Meera', line: 'A student who forgets', goal: 'Read before bed', behaviour: 'read', seed: 25,
    profile: { anchors: [A('wake', '07:30', .8), A('brusham', '07:45', .95), A('lunch', '13:00', .9), A('gethome', '18:00', .8), A('dinner', '20:30', .95), A('brushpm', '22:45', .8)], chrono: 'evening', when: 'evening', confidence: 8, freq: 0, enjoy: 4, killers: ['mood'], pleasure: 'my favourite tea' },
    who: { hazard: { memory: .42, size: .1, want: .06, energy: .06 }, k: .055, cap: 14 } },
  ambitious: { name: 'Dev', line: 'Starts too big and burns out', goal: 'Run 30 minutes every day', behaviour: 'run', quantity: { n: 30, unit: 'min' }, seed: 74,
    profile: { anchors: [A('wake', '06:30', .9), A('breakfast', '08:00', .9), A('deskstart', '09:30', .8), A('lunch', '13:00', .8), A('gethome', '18:30', .9), A('dinner', '20:30', .9)], chrono: 'morning', confidence: 10, freq: 1, enjoy: 5, killers: ['time'], pleasure: 'a podcast' },
    who: { hazard: { memory: .05, size: .5, energy: .12, slip: .3 }, k: .055, cap: 9 } },
  shifting: { name: 'Asha', line: 'A nurse whose days keep changing', goal: 'Meditate', behaviour: 'meditate', seed: 58,
    profile: { anchors: [A('wake', '06:00', .9), A('coffee', '06:20', .9), A('leave', '07:15', .9), A('gethome', '19:30', .85), A('dinner', '20:30', .8), A('brushpm', '22:00', .97)], chrono: 'neutral', confidence: 7, freq: 0, enjoy: 4, killers: ['time'], pleasure: 'quiet music' },
    who: { hazard: { memory: .08, cue: .5, size: .06 }, bad: ['wake', 'coffee', 'leave'], k: .06, cap: 12 } },
};

const anchorTime = h => h.profile.anchors.find(a => a.id === h.plan.anchor)?.time || '12:00';

// One day in the life. Returns the check-in this person would make.
export function live(h, who, st, d, r) {
  if (st.away > 0) { st.away--; return { d, r: 'miss', why: 'away' }; }
  if (r() < .006) { st.away = 1 + Math.floor(r() * 3); return { d, r: 'miss', why: 'away' }; }
  const S = h.plan.supports, H = who.hazard, rung = todayRung(h, d), m = rungs(h.behaviour)[rung].m, on = (x, e) => x ? 1 - e : 1, A = st.A;
  const v = st.quirk, badCue = who.bad?.includes(h.plan.anchor) ? 1 : who.bad ? .15 : 1;
  const over = clamp(Math.log2((1 + m) / (1 + who.cap)) / 2 + .5, .03, 1.6);
  const clash = who.badDay === weekday(d) ? .8 : (H.clash || 0);
  const hz = {
    memory: (H.memory || .03) * on(S.reminder, .65 * v[0]) * on(S.rehearse, .1) * (1 - .85 * A), cue: (H.cue || .02) * badCue * on(S.backup, .4 * v[1]),
    size: Math.min(.92, (H.size || .05) * over * 1.5), energy: (H.energy || .04) * (who.badHalf ? (+anchorTime(h).slice(0, 2) < 14) === (who.badHalf === 'am') ? 1.2 : .3 : 1) * (m > who.cap ? 1.4 : .8) * (1 - .5 * A), friction: (H.friction || .02) * on(S.prep, .75 * v[2]),
    want: (H.want || .03) * on(S.reward, .5 * v[3]) * (1 - .6 * A) * (m > who.cap ? 1.2 : .7), clash: clash * on(S.backup, .5 * v[1]) * (m <= 2 ? .45 : 1), slip: st.miss ? (H.slip || .05) * (h.plan.restart ? .35 : 1) : 0,
  };
  for (const c in hz) if (r() < hz[c]) {
    st.miss = true;
    const say = { memory: 'forgot', cue: 'nocue', size: r() < .5 ? 'tired' : r() < .5 ? 'mood' : 'time', energy: 'tired', friction: 'kit', want: 'mood', clash: r() < .6 ? 'time' : 'people', slip: r() < .6 ? 'slip' : 'mood' }[c];
    if (c === 'size' && rung > 0 && r() < .3) { st.miss = false; return { d, r: 'small', effort: 4, onCue: true }; }
    return { d, r: 'miss', why: r() < .85 ? say : ['mood', 'time', 'tired', 'forgot'][Math.floor(r() * 4)] };
  }
  st.miss = false;
  return { d, r: 'full', effort: clamp(Math.round(2 + 2.2 * (over - .5) + .6 * gauss(r)), 1, 5), onCue: r() > (H.cue && badCue === 1 ? .3 : .06) };
}

export function randomPerson(seed) {
  const r = rng(seed), causes = ['memory', 'cue', 'size', 'energy', 'friction', 'want', 'clash', 'slip'], main = causes[Math.floor(r() * causes.length)], second = causes[Math.floor(r() * causes.length)];
  const hazard = Object.fromEntries(causes.map(c => [c, .02 + .05 * r()])); hazard[main] += .3 + .25 * r(); hazard[second] += .1 * r();
  const ids = ['walk', 'read', 'meditate', 'strength', 'study', 'journal', 'language', 'music'], base = PEOPLE.forgetful.profile, bad = ['wake', 'brusham', 'coffee', 'breakfast', 'leave'].filter(() => r() < .75);
  const killers = ['forgot', 'time', 'tired', 'mood', 'kit', 'people'];
  return { behaviour: ids[Math.floor(r() * ids.length)], seed, main,
    profile: { ...base, when: null, chrono: ['morning', 'neutral', 'evening'][Math.floor(r() * 3)], anchors: [A('wake', '07:00', .9), A('brusham', '07:15', .95), A('breakfast', '08:00', .9), A('leave', '09:00', .85), A('lunch', '13:00', .9), A('gethome', '18:15', .85), A('dinner', '20:15', .9), A('brushpm', '22:30', .92)], confidence: 5 + Math.floor(r() * 6), freq: Math.floor(r() * 2), enjoy: 2 + Math.floor(r() * 4),
      // What people say stopped them last time is only sometimes the real cause.
      killers: [killers[Math.floor(r() * killers.length)]] },
    who: { hazard, bad: main === 'cue' ? bad : null, badHalf: main === 'energy' ? (r() < .5 ? 'am' : 'pm') : null, k: .0445 * Math.exp(.5 * gauss(r)), cap: 4 + 16 * r() } };
}

// policy: 'engine' follows the proposals, 'static' never changes, 'random' changes something at random at the same moments
export function simulate(P, { days = 84, policy = 'engine', start = '2026-01-05', onDay } = {}) {
  const r = rng(P.seed * 7919 + 1), r2 = rng(P.seed + 99), st = { A: 0, miss: false, away: 0, quirk: [0, 1, 2, 3].map(() => clamp(1 + .35 * gauss(r), .2, 1.4)) };
  const h = buildHabit({ goalText: P.goal || '', behaviourId: P.behaviour, profile: JSON.parse(JSON.stringify(P.profile)), quantity: P.quantity }, [], start);
  let run = 0, prevAnchor = h.plan.anchor, changes = 0;
  for (let i = 0; i < days; i++) {
    const d = addDays(start, i); if (!isScheduled(h, d)) continue;
    let e = live(h, P.who, st, d, r);
    if (e.r === 'miss' && (e.why === 'away' || e.why === 'people') && skipsLeft(h, d) > 0) e = { d, r: 'skip' };
    if (h.plan.anchor !== prevAnchor) { st.A *= .6; prevAnchor = h.plan.anchor; }
    e = record(h, e); run = isDone(e) ? 0 : run + 1; st.A = stepA(st.A, P.who.k, e, run);
    if (i % 7 === 6) h.ratings.push({ d, s: clamp(1 + 6 * st.A + gauss(r), 1, 7) });
    let t = null, taken = null;
    if (policy !== 'static') {
      t = think(h);
      if (t.proposal) {
        if (policy === 'random' && !['grow', 'fade'].includes(t.proposal.kind)) { const f = rankFixes(h); const x = f[Math.floor(r2() * f.length)]; if (x) t.proposal = { ...t.proposal, kind: x.id, label: x.label, text: x.say }; }
        if (accept(h, t.proposal, d)) { taken = t.proposal; changes++; }
      }
    }
    onDay?.({ i, d, e, h, t, taken, trueA: st.A });
  }
  const ops = h.log.filter(e => e.r !== 'skip' && e.r !== 'pause'), late = ops.slice(28), rate = L => L.filter(isDone).length / L.length;
  const vol = late.filter(isDone).reduce((s, e) => s + rungs(h.behaviour)[Math.min(e.r === 'small' ? 0 : e.rung, rungs(h.behaviour).length - 1)].m, 0);
  return { h, all: rate(ops), late: rate(late), first: rate(ops.slice(0, 28)), A: st.A, est: automaticity(h), changes, vol };
}
