import { ANCHORS, SIT, BREAK_CUES, REPLACE, byId, anchorById, after } from './behaviours.js';
import { clamp } from './model.js';

const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const clock = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };

const HOME = ['home', 'kitchen', 'bath', 'bed'];
function placeFit(b, a) {
  if (b === 'any' || a === 'any' || b === a) return 1;
  if (HOME.includes(b) && HOME.includes(a)) return .85;
  if (b === 'out') return a === 'desk' ? .6 : .75;
  if (b === 'gym') return a === 'desk' ? .9 : a === 'out' ? .8 : a === 'bed' ? .3 : .55;
  if (b === 'desk') return a === 'out' ? .1 : .65;
  return a === 'out' ? .05 : .15; // needs home, but the anchor is elsewhere
}
export function energyAt(min, chrono) { // rough daily energy curve, shifted by type
  const h = min / 60, peak = chrono === 'morning' ? 9 : chrono === 'evening' ? 18.5 : 11.5;
  return clamp(1 - Math.abs(h - peak) / 13 - (h >= 13 && h < 15.5 ? .12 : 0) - (h > 21.5 ? .15 : 0), .1, 1);
}

export const WEIGHTS = { reliable: .30, room: .20, place: .17, energy: .15, finish: .08, morning: .05, target: .05 };
export const FACTOR_TEXT = { reliable: 'How often it really happens', room: 'Free time after it', place: 'You are in the right place', energy: 'Your energy then', finish: 'Has a clear finish', morning: 'Early in the day', target: 'Matches what you asked for' };

// Score every moment in the person's day as a home for this behaviour.
export function rankAnchors(b, profile, rungMin = 5, taken = [], avoid = []) {
  const day = profile.anchors.map(a => ({ ...anchorById(a.id), ...a })).sort((x, y) => dayPos(x.time) - dayPos(y.time));
  const allowed = b.anchors ? day.filter(a => b.anchors.includes(a.id)) : day.filter(a => a.id !== 'alarm');
  const pool = allowed.length ? allowed : day;
  return pool.map(a => {
    const t = mins(a.time), i = day.indexOf(a), next = day[i + 1];
    const gap = next ? dayPos(next.time) - dayPos(a.time) : 90;
    // The gap to the next fixed event has to hold the anchor itself and the new habit.
    const own = { breakfast: 15, lunch: 25, dinner: 25, coffee: 8, shower: 5, brusham: 1, brushpm: 1, dishes: 5 }[a.id] ?? 2;
    const room = b.sit ? 1 : clamp((gap - own) / Math.max(4, rungMin * 1.3));
    let energy = 1 - b.energy * (1 - energyAt(t, profile.chrono)) * 1.6;
    if (b.energy > .6 && t > 21 * 60) energy -= .35;
    const full = b.energy >= .65 && ['breakfast', 'lunch', 'dinner'].includes(a.id) && rungMin > 0;
    let target = .5;
    if (profile.when) target = (profile.when === 'morning' && t < 720) || (profile.when === 'evening' && t >= 1020) || (profile.when === 'night' && (t >= 1230 || t < 180)) ? 1 : 0;
    if (b.win) target = (t / 60 >= b.win[0] && t / 60 <= b.win[1]) ? 1 : 0;
    const f = { reliable: a.reg ?? .9, room, place: placeFit(b.place, a.place), energy: clamp(energy), finish: a.end, morning: t < 720 ? 1 : clamp(1 - (t - 720) / 720), target };
    let score = 0; const parts = {};
    for (const k in WEIGHTS) { parts[k] = WEIGHTS[k] * f[k]; score += parts[k]; }
    // Deal-breakers scale the whole score instead of adding to it.
    if (f.place < .2) score *= .3; if (f.room < .35) score *= .55; if ((b.win || profile.when === 'night') && !target) score *= .6;
    if (full) score *= .65; // hard exercise on a full stomach
    if ((profile.when || b.win) && target) score *= 1.12;
    if (taken.includes(a.id)) score *= .7; if (avoid.includes(a.id)) score *= .5;
    return { id: a.id, label: a.label, time: a.time, score, f, parts, gap: Math.round(gap) };
  }).sort((x, y) => y.score - x.score);
}
const dayPos = t => (mins(t) - 240 + 1440) % 1440; // the day starts at 4 am

// Chance of managing a given size, before there is any evidence.
export function sizeOdds(b, m, prof) {
  const demand = .5 * Math.log2(1 + m) * (.55 + .75 * b.energy);
  const lift = 2.35 + .17 * ((prof.confidence ?? 6) - 5) + [0, .45, .95][prof.freq || 0] - .3 * Math.min(2, prof.killers?.length || 0) + .3 * ((prof.enjoy ?? 3) - 3) / 2;
  return 1 / (1 + Math.exp(-(lift - demand)));
}
export const rungs = b => [b.ladder.tiny, ...b.ladder.steps];
export function pickRung(b, prof, room = 999, goalRung = null) {
  if (b.whole) return { rung: rungs(b).length - 1, odds: [.92] };
  const r = rungs(b), odds = r.map(x => sizeOdds(b, x.m, prof));
  const cap = goalRung ?? r.length - 1; let best = 0;
  for (let i = 0; i <= cap; i++) if (odds[i] >= .8 && r[i].m <= Math.max(2, room)) best = i;
  return { rung: best, odds };
}
// Fit the ladder to a stated amount, so "read 40 pages" ends at 40 pages.
export function fitLadder(b, q) {
  if (!q || !b.ladder.make || b.ladder.unit !== q.unit) return { b, goal: null };
  const cur = b.ladder.steps.map(s => s.n), n = clamp(q.n, 1, q.unit === 'min' ? 240 : 20000);
  let ns = [...cur.filter(x => x < n * .8), n];
  if (n > cur[cur.length - 1] * 2) ns = [...new Set([...cur, Math.round(n / 2), n])];
  if (b.id === 'walk' && q.noun?.startsWith('step')) return { b, goal: null };
  if (q.noun && !b.ladder.steps[0].t.includes(q.noun.replace(/s$/, '').slice(0, 4))) return { b, goal: null };
  return { b: { ...b, ladder: { ...b.ladder, steps: ns.map(b.ladder.make) } }, goal: ns.length };
}

export const KILLERS = {
  forgot: 'I forgot', time: 'I ran out of time', tired: 'I was too tired', mood: 'I did not feel like it', kit: 'I did not have what I needed', people: 'Other people or plans got in the way', slip: 'I missed one day and then stopped', bored: 'It got boring',
};
export function coping(obstacle, h) {
  const tiny = h.behaviour.whole ? 'do it before anything else' : h.behaviour.kind === 'break' ? 'wait one minute before I decide' : `only ${rungs(h.behaviour)[0].t}`;
  const m = {
    forgot: ['I realise I have missed the moment', `${h.plan.backup ? `do it after ${after(h.plan.backup, 1)}` : 'do the small version right then'}`],
    time: ['I have less time than I hoped', tiny], tired: ['I feel too tired', tiny], mood: ['I do not feel like it', `${tiny}, and then decide whether to go on`],
    kit: ['something I need is missing', tiny], people: ['someone interrupts the plan', `say “give me two minutes” and ${tiny}`],
    slip: ['I missed last time', `${tiny} at the very next chance`], bored: ['it feels dull', 'change one thing about it, such as the place or the music'],
    pull: ['the pull feels too strong', 'wait one minute and watch it rise and fall before I decide'],
  }[obstacle] || ['something gets in the way', tiny];
  return { on: obstacle, if: m[0], then: m[1].replace(/^only only/, 'only') };
}

export function cueClause(h) {
  if (h.behaviour.kind === 'break') return BREAK_CUES[h.plan.cue]?.[0] || h.plan.cueText || 'I feel the pull';
  const a = h.plan.anchor;
  if (h.behaviour.sit && SIT[a]) return SIT[a];
  return anchorById(a)?.clause || h.plan.cueText || 'it is time';
}
export function action(h, rung = h.plan.rung) {
  const r = rungs(h.behaviour)[rung]; return r ? r.t : '';
}
export const sentence = h => `If ${cueClause(h)}, then I will ${action(h)}.`;

export function breakLadder(repl) {
  return { tiny: { t: `wait one minute, then ${repl}, and after that I can still choose`, m: 1 }, steps: [{ t: repl, m: 2 }, { t: `${repl}, and then start something else straight away`, m: 5 }], unit: null };
}

// Everything the person told us goes in; a complete plan with reasons comes out.
export function buildHabit(input, others = [], today) {
  const { goalText, profile } = input;
  let b = input.custom || byId(input.behaviourId), goal = null;
  const reasons = [];
  const say = (part, text, ev = []) => reasons.push({ part, text, ev });
  const h = { id: 'h' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), created: today, goalText, profile: { ...profile }, log: [], ratings: [], experiments: [], events: [], learned: {} };

  if (b.kind === 'break') {
    const fn = profile.fn || b.fn[0], repl = profile.replacement || REPLACE[fn][0], strength = profile.strength || 4, strong = strength >= 5;
    h.behaviour = { ...b, ladder: breakLadder(repl) };
    h.profile.a0 = 0; h.old = strength;
    h.plan = {
      cue: profile.cue || b.cues[0], fn, replacement: repl, alt: REPLACE[fn].filter(x => x !== repl), rung: 1, days: [0, 1, 2, 3, 4, 5, 6], p0: strong ? .55 : .7,
      supports: { reminder: null, prep: null, barrier: b.barriers[0], reward: null, backup: null, rehearse: true }, coping: [], reserve: 0,
    };
    say('cue', `You said it happens most ${lower(BREAK_CUES[h.plan.cue]?.[1] || 'at that moment')}. The plan starts at that moment, because that is where the old habit starts.`, ['context']);
    say('action', `It gives you something: “${FN(fn)}”. The replacement does a similar job, and the plan never says “I will not”, because plans worded that way tend to backfire.`, ['negate']);
    say('barrier', strong ? 'You rated this as very automatic. Plans alone did little for strong habits, so changing your surroundings is the main tool here and the plan is the second.' : 'This habit is not at full strength, so a plan can work. Making it slightly harder to reach helps further.', ['strong', 'context']);
    h.plan.coping.push(coping('pull', h), coping(strong ? 'tired' : 'mood', h));
  } else {
    const fit = fitLadder(b, input.quantity); b = fit.b; goal = fit.goal;
    h.behaviour = b; h.profile.a0 = [0, .08, .2][profile.freq || 0];
    const taken = others.map(o => o.plan.anchor);
    // Size and cue depend on each other: size once, rank, then size again for the room available.
    let size = pickRung(b, profile, 999, goal), rank = rankAnchors(b, profile, rungs(b)[size.rung].m, taken);
    const top = rank[0], room = b.sit ? 999 : Math.max(2, top.gap - 5);
    size = pickRung(b, profile, room, goal); rank = rankAnchors(b, profile, rungs(b)[size.rung].m, taken);
    const pick = profile.anchorChoice ? rank.find(r => r.id === profile.anchorChoice) || rank[0] : rank[0];
    const later = rank.filter(r => r.id !== pick.id && dayPos(r.time) > dayPos(pick.time) && r.score > .4);
    const days = profile.days?.length ? profile.days : [0, 1, 2, 3, 4, 5, 6];
    h.plan = {
      anchor: pick.id, rank, backup: later[0]?.id || null, rung: size.rung, goal: goal ?? rungs(b).length - 1, days, p0: clamp(size.odds[size.rung] ?? .85, .4, .92),
      supports: { reminder: null, prep: null, barrier: null, reward: null, backup: null, rehearse: true }, coping: [], reserve: b.whole ? 0 : days.length >= 6 ? 2 : 1,
    };
    const best = Object.entries(pick.parts).filter(([k]) => k !== 'finish').sort((x, y) => y[1] / WEIGHTS[y[0]] - x[1] / WEIGHTS[x[0]]);
    say('cue', `${pick.label} beat ${rank.length - 1} other moment${rank.length === 2 ? '' : 's'} in your day. ${relText(pick.f.reliable)}${pick.f.room >= .95 ? ` and leaves enough room afterwards.` : `, although the time after it is tight.`}`, ['cue', 'after']);
    if (b.whole) say('size', 'This one is never made smaller or bigger. Take exactly what was prescribed. Only the timing cue and the reminder are part of this plan.', []);
    else {
      const goalTxt = rungs(b)[h.plan.goal].t;
      say('size', size.rung < h.plan.goal ? `I put your odds of doing this on an ordinary day at about ${pct(size.odds[size.rung])}. For “${goalTxt}” they are nearer ${pct(size.odds[h.plan.goal])}. Start here, and go bigger once it feels easy.` : `You look ready for the full version, at about ${pct(size.odds[size.rung])} on an ordinary day.`, ['curve']);
    }
    // Supports are switched on by the specific way this person has failed before.
    const K = new Set(profile.killers || []), S = h.plan.supports;
    if (K.has('forgot') || !K.size) { S.reminder = `Put a note where you will see it ${b.sit ? `at ${after(pick.id)}` : `right after ${after(pick.id)}`}`; }
    if (K.has('kit') || (size.rung > 0 && b.energy >= .5)) S.prep = b.prep;
    if ((K.has('mood') || K.has('bored')) && profile.pleasure) S.reward = rewardText(b, profile.pleasure);
    if ((K.has('time') || K.has('people')) && h.plan.backup) S.backup = h.plan.backup;
    if (S.reminder) say('reminder', K.has('forgot') ? 'You said you forget, so a reminder goes exactly where the cue happens.' : 'A visible reminder covers the first weeks, before the cue does the job itself.', ['cue']);
    if (S.prep) say('prep', K.has('kit') ? 'Missing kit stopped you before, so that gets settled ahead of time.' : 'This takes some effort to start, so everything is ready before the moment comes.', ['tired']);
    if (S.reward) say('reward', 'Wanting to do it was the problem, so it comes paired with something you like. This tends to fade, so expect to drop it after a few weeks.', ['bundle']);
    if (S.backup) say('backup', `Your days get interrupted, so there is a second chance after ${after(S.backup)}.`, ['flex']);
    [...K].filter(k => k !== 'kit').slice(0, 2).forEach(k => h.plan.coping.push(coping(k, h)));
    if (!h.plan.coping.length) h.plan.coping.push(coping('tired', h));
    if (h.plan.reserve) say('reserve', `Allow yourself ${h.plan.reserve} skip${h.plan.reserve > 1 ? 's' : ''} a week. A skip is not a miss. People given a few recovered from bad days more often.`, ['reserve']);
  }
  say('coping', 'You named what gets in the way, so it has its own plan.', ['woop']);
  h.reasons = reasons; h.plan.since = 0;
  return h;
}
export function rewardText(b, pleasure) { return b.audio ? `Listen to ${pleasure} only while you do this` : `Have ${pleasure} right after, and only after`; }
const FN = f => ({ stimulation: 'it gives me something to do', comfort: 'it comforts me', escape: 'it takes my mind off things', connection: 'it connects me to people', mouth: 'I like the taste or the feel', hands: 'it keeps my hands busy', energy: 'it wakes me up', winding: 'it helps me switch off' }[f]);
export const lower = s => s ? s[0].toLowerCase() + s.slice(1) : s;
export const pct = x => `${Math.round(x * 100)}%`;
const relText = r => r >= .95 ? 'It happens every day' : r >= .75 ? 'It happens on most days' : 'It is not fully regular, but nothing in your day suits this better';
