// Made-up people with hidden reasons for failing. They drive the opening scene, the lessons and the casebook,
// and they test the engine. The engine never sees anything in `who`: it only gets their check-ins.
import { buildHabit, rungs } from './plan.js';
import { think, accept, record, todayRung, skipsLeft, isScheduled, rankFixes, diagnose, apply } from './adapt.js';
import { stepA, addDays, weekday, isDone, clamp, automaticity, success } from './model.js';

export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const A = (id, time, reg = .9) => ({ id, time, reg });
const copy = x => JSON.parse(JSON.stringify(x));
export const START = '2026-01-05';
const CAUSE_KEYS = ['memory', 'cue', 'size', 'energy', 'friction', 'want', 'clash', 'slip'];
const anchorTime = h => h.profile.anchors.find(a => a.id === h.plan.anchor)?.time || '12:00';

// Chance that each hidden cause strikes today, given the plan in force.
export function hazards(h, who, st, d) {
  const S = h.plan.supports, H = who.hazard, rung = todayRung(h, d), m = rungs(h.behaviour)[rung].m, on = (x, e) => x ? 1 - e : 1, A = st.A, v = st.quirk;
  const badCue = who.bad ? (who.bad.includes(h.plan.anchor) ? 1 : .15) : 1, over = clamp(Math.log2((1 + m) / (1 + who.cap)) / 2 + .5, .03, 1.6);
  const wrongHalf = who.badHalf ? ((+anchorTime(h).slice(0, 2) < 14) === (who.badHalf === 'am') ? 1.2 : .25) : 1;
  const clash = who.badDay === undefined ? H.clash || .02 : who.badDay.includes(weekday(d)) ? H.clash : .02, plan = k => h.plan.coping.some(c => c.on === k);
  return {
    rung, over,
    memory: (H.memory || .02) * on(S.reminder, .65 * v[0]) * on(S.rehearse, .1) * (1 - .85 * A),
    cue: (H.cue || .02) * badCue * on(S.backup, .4 * v[1]),
    size: Math.min(.92, (H.size || .05) * over * 1.5) * on(plan('tired') && rung > 0, .15),
    energy: (H.energy || .03) * wrongHalf * (m > who.cap ? 1.4 : .8) * (1 - .5 * A) * on(plan('tired'), .2),
    friction: (H.friction || .02) * on(S.prep, .75 * v[2]) * (1 - .4 * A),
    want: (H.want || .02) * on(S.reward, .5 * v[3]) * on(plan('mood'), .25) * (1 - .6 * A) * (m > who.cap ? 1.2 : m <= 2 ? .75 : 1),
    clash: clash * on(S.backup, .5 * v[1]) * on(plan('time') || plan('people'), .2) * (m <= 2 ? .45 : 1),
    slip: st.miss ? (H.slip || .05) * (h.plan.restart ? .35 : 1) * on(plan('slip'), .35) : 0,
  };
}

// One made-up life. Luck is fixed per day, so two plans for the same person meet the same good and bad days.
export class Life {
  constructor(P, luck = P.seed) {
    this.P = P; this.who = P.who; this.luck = luck; this.i = 0; const r = rng(P.seed * 31 + 7);
    this.st = { A: 0, miss: false, away: 0, run: 0, quirk: [0, 1, 2, 3].map(() => clamp(1 + .3 * gauss(r), .3, 1.4)) };
    this.h = buildHabit({ goalText: P.goal || '', behaviourId: P.behaviour, profile: copy(P.profile), quantity: P.quantity }, [], START);
    P.setup?.(this.h); this.anchor = this.h.plan.anchor;
  }
  today() { return addDays(START, this.i); }
  day() {
    const { h, who, st } = this, d = this.today(), r = rng(this.luck * 7919 + this.i * 104729), u = CAUSE_KEYS.map(() => r()), x = [r(), r(), r(), r()], g = gauss(r); this.i++;
    if (h.plan.anchor !== this.anchor) { st.A *= .6; this.anchor = h.plan.anchor; }
    if (!isScheduled(h, d)) return null;
    let e;
    if (st.away > 0) { st.away--; e = { d, r: 'miss', why: 'away' }; }
    else if (x[0] < .006) { st.away = 1 + Math.floor(x[1] * 3); e = { d, r: 'miss', why: 'away' }; }
    else {
      const hz = hazards(h, who, st, d), c = CAUSE_KEYS.find((k, i) => u[i] < hz[k]);
      if (c === 'size' && hz.rung > 0 && x[1] < .3) e = { d, r: 'small', effort: 4, onCue: true };
      else if (c) {
        const say = { memory: 'forgot', cue: 'nocue', size: x[2] < .5 ? 'tired' : x[2] < .75 ? 'mood' : 'time', energy: 'tired', friction: 'kit', want: 'mood', clash: x[2] < .6 ? 'time' : 'people', slip: x[2] < .6 ? 'slip' : 'mood' }[c];
        // People do not always know, or say, the real reason.
        e = { d, r: 'miss', why: x[3] < .85 ? say : ['mood', 'time', 'tired', 'forgot'][Math.floor((x[3] - .85) / .15 * 4)], hidden: c };
      } else e = { d, r: 'full', effort: clamp(Math.round(2 + 2.2 * (hz.over - .5) + .6 * g), 1, 5), onCue: x[1] > (who.hazard.cue > .2 && (!who.bad || who.bad.includes(h.plan.anchor)) ? .3 : .06) };
    }
    st.miss = e.r === 'miss';
    if (e.r === 'miss' && (e.why === 'away' || e.why === 'people') && skipsLeft(h, d) > 0) e = { d, r: 'skip', hidden: e.hidden };
    e = record(h, e); st.run = isDone(e) ? 0 : st.run + 1; st.A = stepA(st.A, who.k, e, st.run);
    if (this.i % 7 === 0) h.ratings.push({ d, s: clamp(1 + 6 * st.A + g, 1, 7) });
    return e;
  }
}
export const doneRate = (log, from = 0) => { const o = log.filter(e => isDone(e) || e.r === 'miss').slice(from); return o.length ? o.filter(isDone).length / o.length : 0; };

// policy: 'engine' follows its own proposals, 'static' never changes, 'random' changes something at random at the same moments
export function simulate(P, { days = 84, policy = 'engine', onDay } = {}) {
  const L = new Life(P), h = L.h, r2 = rng(P.seed + 99); let changes = 0;
  for (let i = 0; i < days; i++) {
    const e = L.day(); if (!e) continue; let t = null, taken = null;
    if (policy !== 'static') {
      t = think(h);
      if (t.proposal) {
        if (policy === 'random' && !['grow', 'fade'].includes(t.proposal.kind)) { const f = rankFixes(h); const x = f[Math.floor(r2() * f.length)]; if (x) t.proposal = { ...t.proposal, kind: x.id, label: x.label, text: x.say }; }
        if (accept(h, t.proposal, e.d)) { taken = t.proposal; changes++; }
      }
    }
    onDay?.({ i, d: e.d, e, h, t, taken, trueA: L.st.A });
  }
  return { h, all: doneRate(h.log), first: doneRate(h.log.filter((e, i) => i < 28)), late: doneRate(h.log, 28), A: L.st.A, est: automaticity(h), changes };
}

// ---------- The casebook: five decisions, two weeks apart ----------
export const ROUND = 14, ROUNDS = 6;
export function options(h) { return rankFixes(h); }
export function engineChoice(h) { const s = success(h), dx = diagnose(h); if (s.p >= .85) return null; const f = rankFixes(h, dx).find(x => x.u > .02); return f ? f.id : null; }
// Play one life. choose(h, round) returns the id of a fix or null; an array of ids replays someone's decisions.
export function playCase(P, choose, luck) {
  const L = new Life(P, luck);
  for (let k = 0; k < ROUNDS; k++) {
    for (let i = 0; i < ROUND; i++) L.day();
    if (k < ROUNDS - 1) { const id = Array.isArray(choose) ? choose[k] : choose(L.h, k); if (id) apply(L.h, id); }
  }
  return { A: L.st.A, late: doneRate(L.h.log, 14), h: L.h };
}

const day = [A('wake', '07:00'), A('brusham', '07:15', .95), A('breakfast', '08:00'), A('leave', '09:00', .85), A('lunch', '13:00'), A('gethome', '18:15', .85), A('dinner', '20:15'), A('brushpm', '22:30', .92)];
const prof = o => ({ anchors: day, chrono: 'neutral', confidence: 7, freq: 0, enjoy: 3, killers: [], pleasure: 'a favourite podcast', ...o });
const strip = (...ks) => h => { for (const k of ks) h.plan.supports[k] = null; h.plan.coping = []; };
const size = (n, ...ks) => h => { strip(...ks)(h); h.plan.rung = Math.min(n, rungs(h.behaviour).length - 1); };
const at = (id, f) => h => { f?.(h); h.plan.anchor = id; };

// What each person says about themselves is only a clue, and sometimes a misleading one.
export const CASES = [
  { id: 'meera', name: 'Meera', role: 'Student, 20', goal: 'Read before bed', says: 'I just don’t have any discipline.', behaviour: 'read', seed: 3, profile: prof({ when: 'night', chrono: 'evening' }), setup: size(2, 'reminder', 'prep'),
    who: { hazard: { memory: .66, want: .06 }, k: .042, cap: 14 }, truth: 'Nothing was wrong with her discipline. She forgot. Discipline cannot help with something you did not think of.' },
  { id: 'dev', name: 'Dev', role: 'Accountant, 41', goal: 'Run every day', says: 'I am all in this time. Half an hour, every single morning.', behaviour: 'run', seed: 5, profile: prof({ chrono: 'morning', confidence: 10, freq: 1 }), setup: at('wake', size(4, 'reminder', 'prep')),
    who: { hazard: { size: .42, slip: .3, memory: .04 }, k: .04, cap: 9 }, truth: 'The run was too big for an ordinary morning. Being very motivated on day one hid that.' },
  { id: 'asha', name: 'Asha', role: 'Nurse, 34', goal: 'Meditate', says: 'My shifts change every week. Mornings are never the same.', behaviour: 'meditate', seed: 9, profile: prof({ anchors: day.map(a => ({ ...a, reg: ['wake', 'brusham', 'breakfast', 'leave', 'lunch'].includes(a.id) ? .45 : .9 })) }), setup: at('breakfast', size(2, 'reminder', 'prep')),
    who: { hazard: { cue: .52, memory: .05 }, bad: ['wake', 'brusham', 'breakfast', 'leave', 'lunch'], k: .045, cap: 14 }, truth: 'Breakfast was the problem. On half her days it did not happen, so nothing ever set the habit off.' },
  { id: 'kabir', name: 'Kabir', role: 'Designer, 28', goal: 'Practise guitar', says: 'I think I am just lazy.', behaviour: 'music', seed: 4, profile: prof({ chrono: 'evening' }), setup: at('dinner', size(2, 'reminder', 'prep')),
    who: { hazard: { friction: .5, want: .08 }, k: .042, cap: 16 }, truth: 'The guitar lived in its case, in a cupboard, with the amp cable somewhere else. That was not laziness. It was a cupboard.' },
  { id: 'lena', name: 'Lena', role: 'Teacher, 52', goal: 'Strength training', says: 'I do want to. I am finished by the evening, though.', behaviour: 'strength', seed: 7, profile: prof({ chrono: 'morning' }), setup: at('gethome', size(3, 'reminder', 'prep')),
    who: { hazard: { energy: .5, size: .08 }, badHalf: 'pm', k: .042, cap: 6 }, truth: 'It was the right habit at the wrong hour. She had the energy for it, just not at six in the evening.' },
  { id: 'omar', name: 'Omar', role: 'Father of two, 38', goal: 'Practise Spanish', says: 'It goes fine, and then it doesn’t. I can’t see a pattern.', behaviour: 'language', seed: 6, profile: prof({}), setup: at('dinner', size(2, 'reminder', 'prep')),
    who: { hazard: { clash: .93, memory: .08 }, badDay: [2, 4], k: .042, cap: 16 }, truth: 'There was a pattern. Tuesdays and Thursdays are football practice, and he spends them driving.' },
];
const NAMES = ['Ines', 'Ravi', 'Tomas', 'Yuki', 'Farah', 'Jonas', 'Priya', 'Sam', 'Nadia', 'Leo', 'Zara', 'Mateo', 'Anya', 'Noor', 'Felix', 'Tara'];
const TALK = { forgot: 'It keeps slipping my mind.', time: 'There is never enough time.', tired: 'I am always tired.', mood: 'I never feel like it.', kit: 'It is a hassle to get going.', people: 'Something always comes up.' };
const GOALS = { walk: 'Walk', read: 'Read', meditate: 'Meditate', strength: 'Strength training', study: 'Study', journal: 'Write a journal', language: 'Practise a language', music: 'Practise music' };
const TRUTH = { memory: 'It slipped their mind.', cue: 'The moment they hung it on was not reliable.', size: 'It was too big for an ordinary day.', energy: 'It sat at the wrong time for their energy.', friction: 'It was too awkward to start.', want: 'They did not want it enough yet.', clash: 'Something else needed that time.', slip: 'One miss kept turning into several.' };

export function randomPerson(seed) {
  const r = rng(seed * 2654435761), main = CAUSE_KEYS[Math.floor(r() * CAUSE_KEYS.length)], second = CAUSE_KEYS[Math.floor(r() * CAUSE_KEYS.length)];
  const hazard = Object.fromEntries(CAUSE_KEYS.map(c => [c, .02 + .05 * r()])); hazard[main] += .3 + .25 * r(); hazard[second] += .1 * r();
  if (main === 'slip') hazard[second === 'slip' ? 'memory' : second] += .15; // a spiral needs something to start it
  const ids = Object.keys(GOALS), behaviour = ids[Math.floor(r() * ids.length)], killers = Object.keys(TALK), k = killers[Math.floor(r() * killers.length)];
  const chrono = ['morning', 'neutral', 'evening'][Math.floor(r() * 3)], bad = ['wake', 'brusham', 'breakfast', 'leave'].filter(() => r() < .75), half = r() < .5 ? 'am' : 'pm';
  return { id: 'r' + seed, name: NAMES[Math.floor(r() * NAMES.length)], role: '', goal: GOALS[behaviour], says: TALK[k], behaviour, seed, main, truth: TRUTH[main],
    profile: { ...prof({}), chrono, confidence: 5 + Math.floor(r() * 6), freq: Math.floor(r() * 2), enjoy: 2 + Math.floor(r() * 4), killers: [k] },
    who: { hazard, bad: main === 'cue' ? bad : null, badHalf: main === 'energy' ? half : null, k: .0445 * Math.exp(.5 * gauss(r)), cap: 4 + 16 * r() } };
}
// A fresh case for the casebook: a random person whose plan starts with the weakness in place.
export function randomCase(seed) {
  const P = randomPerson(seed), spot = { cue: P.who.bad?.[0], energy: P.who.badHalf === 'am' ? 'breakfast' : 'dinner' }[P.main];
  return { ...P, setup: at(spot || 'gethome', size(2, 'reminder', 'prep', 'reward', 'backup')) };
}
// The person in the opening scene.
export const HERO = { ...CASES[1], seed: 5, profile: { ...CASES[1].profile, pleasure: 'a podcast' } };
