import test from 'node:test'; import assert from 'node:assert/strict';
import { BEHAVIOURS, BREAKS, REPLACE, BREAK_CUES, ANCHORS, OUTCOMES, byId, anchorById } from '../src/engine/behaviours.js';
import { EVIDENCE } from '../src/engine/evidence.js';
import { buildHabit, rankAnchors, sentence, rungs, pickRung, coping } from '../src/engine/plan.js';
import { automaticity, forecast, success, probBetter, addDays, weakDay, FULL } from '../src/engine/model.js';
import { think, accept, record, diagnose, rankFixes, skipsLeft, FIXES, todayRung, decline } from '../src/engine/adapt.js';
import { PEOPLE, simulate, randomPerson } from '../src/engine/sim.js';

const D0 = '2026-01-05';
const prof = (o = {}) => ({ anchors: ['wake', 'brusham', 'breakfast', 'lunch', 'gethome', 'dinner', 'brushpm'].map(id => ({ id, time: anchorById(id).time, reg: .9 })), chrono: 'neutral', confidence: 7, freq: 0, enjoy: 3, killers: ['tired'], pleasure: 'a podcast', ...o });
const mk = (id = 'read', o = {}, x = {}) => buildHabit({ goalText: 'g', behaviourId: id, profile: prof(o), ...x }, [], D0);
const feed = (h, seq, start = D0) => { let t; [...seq].forEach((c, i) => { const d = addDays(start, i); record(h, c === 'x' ? { d, r: 'miss', why: 'forgot' } : c === 't' ? { d, r: 'miss', why: 'tired' } : c === 'a' ? { d, r: 'miss', why: 'away' } : c === 's' ? { d, r: 'skip' } : { d, r: 'full', effort: 2, onCue: true }); t = think(h); }); return t; };

test('every behaviour gives a complete, grammatical plan', () => {
  for (const b of BEHAVIOURS) { const h = mk(b.id, { killers: ['forgot', 'tired'] }), s = sentence(h); assert.match(s, /^If (I|my) .+, then I will .+\.$/, b.id); assert.doesNotMatch(s, /undefined|null|NaN|\{n\}/, b.id); assert.ok(h.plan.rung < rungs(h.behaviour).length); assert.ok(h.plan.coping.length); }
  for (const b of BREAKS) for (const cue of b.cues) for (const fn of b.fn) { assert.ok(BREAK_CUES[cue], cue); const h = mk(b.id, { cue, fn, strength: 6 }), s = sentence(h); assert.doesNotMatch(s, /undefined|null/); assert.doesNotMatch(s, /\bnot\b|n't|n’t|\bnever\b/, 'plans never negate: ' + s); }
});
test('data points at things that exist', () => {
  for (const o of OUTCOMES) for (const i of o.ids) assert.ok(byId(i), i);
  for (const b of BEHAVIOURS) for (const a of b.anchors || []) assert.ok(anchorById(a), b.id + ' ' + a);
  for (const f of Object.values(FIXES)) for (const e of f.ev) assert.ok(EVIDENCE[e], e);
  for (const id of ['read', 'scroll', 'meds']) for (const r of mk(id, { killers: ['forgot', 'kit', 'mood', 'people'] }).reasons) for (const e of r.ev) assert.ok(EVIDENCE[e], e);
});
test('habits go where they fit', () => {
  assert.ok(['brushpm', 'brusham'].includes(mk('floss').plan.anchor)); assert.ok(['breakfast', 'lunch', 'dinner'].includes(mk('fruitveg').plan.anchor));
  assert.notEqual(mk('run', { chrono: 'evening' }).plan.anchor, 'brushpm'); assert.equal(mk('winddown').plan.anchor === 'wake', false);
  const ev = mk('read', { when: 'evening' }).plan.anchor; assert.ok(['gethome', 'dinner', 'brushpm'].includes(ev), ev); assert.ok(['dinner', 'brushpm'].includes(mk('read', { when: 'night' }).plan.anchor));
});
test('an unreliable moment loses to a reliable one', () => {
  const p = prof(); p.anchors.find(a => a.id === mk('meditate').plan.anchor).reg = .3; const before = mk('meditate').plan.anchor; assert.notEqual(rankAnchors(byId('meditate'), p, 5)[0].id, before);
});
test('confidence and past failures move the starting size', () => {
  const lo = mk('run', { confidence: 2, killers: ['time', 'tired'] }).plan.rung, hi = mk('run', { confidence: 10, freq: 2, killers: [] }).plan.rung; assert.ok(hi > lo, `${lo} ${hi}`);
});
test('medicine is never resized', () => { const h = mk('meds'); const t = feed(h, 'ttttttt'); assert.equal(todayRung(h, addDays(D0, 9)), h.plan.rung); assert.ok(!rankFixes(h).some(f => f.id === 'shrink')); assert.equal(h.plan.reserve, 0); });

test('automaticity follows the published curve', () => {
  const h = mk('read'); h.behaviour.hard = 1; for (let i = 0; i < 66; i++) record(h, { d: addDays(D0, i), r: 'full', onCue: true });
  const a = automaticity(h); assert.ok(a.mean > .85 && a.mean < .97, a.mean); const c = a.curve; assert.ok(c[9].m - c[0].m > c[65].m - c[56].m, 'early days count most');
  const f = forecast(mk('read'), automaticity(mk('read')), .95); assert.ok(f.mid > 55 && f.mid < 90, f.mid); assert.ok(f.lo < 50 && f.hi > 110);
});
test('one miss costs almost nothing, many cost more', () => {
  const run = s => { const h = mk('read'); [...s].forEach((c, i) => record(h, { d: addDays(D0, i), r: c === 'x' ? 'miss' : 'full', onCue: true })); return automaticity(h).mean; };
  const clean = run('.'.repeat(30)), one = run('.'.repeat(15) + 'x' + '.'.repeat(14)), many = run('.'.repeat(15) + 'x'.repeat(10) + '.'.repeat(5)); assert.ok(clean - one < .02, clean - one); assert.ok(clean - many > .06);
});
test('weekly ratings pull the estimate', () => { const a = mk(), b = mk(); feed(a, '.'.repeat(21)); feed(b, '.'.repeat(21)); a.ratings = [{ d: addDays(D0, 20), s: 6.5 }]; b.ratings = [{ d: addDays(D0, 20), s: 1.5 }]; assert.ok(automaticity(a).mean > automaticity(b).mean + .1); });
test('comparison maths', () => { assert.ok(probBetter({ a: 2, b: 8 }, { a: 8, b: 2 }) > .98); assert.ok(Math.abs(probBetter({ a: 5, b: 5 }, { a: 5, b: 5 }) - .5) < .02); });
test('finds a weak weekday', () => { const h = mk(); for (let i = 0; i < 28; i++) record(h, { d: addDays(D0, i), r: i % 7 === 2 ? 'miss' : 'full', why: 'time' }); assert.equal(weakDay(h).day, 3); });

test('forgetting leads to a memory fix, tiredness to a smaller or better timed plan', () => {
  const h = mk('read', { killers: ['mood'] }); h.plan.supports.reminder = null; const t = feed(h, '.x.xx'); assert.equal(diagnose(h).top[0], 'memory'); assert.equal(t.proposal.kind, 'reminder');
  const g = mk('run', { confidence: 10, killers: [] }); g.plan.rung = 3; const u = feed(g, '.t.tt'); assert.ok(['shrink', 'anchor'].includes(u.proposal.kind), u.proposal.kind);
});
test('illness never changes the plan', () => { const h = mk(); const t = feed(h, '....aaaa'); assert.equal(t.proposal, null); assert.ok(t.notes.some(n => /ill or away/.test(n))); });
test('changes one thing at a time and judges it', () => {
  const h = mk('read', { killers: ['mood'] }); h.plan.supports.reminder = null; let t = feed(h, '.x.xx'); accept(h, t.proposal, addDays(D0, 4)); t = feed(h, '.x..', addDays(D0, 5)); assert.equal(t.proposal, null, 'waits for the result');
  feed(h, '.....', addDays(D0, 9)); assert.notEqual(h.experiments[0].status, 'running'); assert.ok(h.experiments[0].after.n >= 8);
});
test('grows when easy, and backs off if that was too soon', () => {
  const h = mk('read', { confidence: 5 }); const r0 = h.plan.rung; let t = feed(h, '.'.repeat(14)); assert.equal(t.proposal.kind, 'grow'); accept(h, t.proposal, addDays(D0, 13)); assert.equal(h.plan.rung, r0 + 1);
  feed(h, 'tttt', addDays(D0, 14)); assert.equal(h.plan.rung, r0); assert.equal(h.experiments[0].status, 'reversed');
});
test('declining is respected and remembered', () => { const h = mk('read', { killers: ['mood'] }); h.plan.supports.reminder = null; const t = feed(h, '.x.xx'); decline(h, t.proposal); assert.equal(think(h).proposal, null); assert.ok(h.learned.reminder < 1); });
test('skips run out and refill weekly', () => { const h = mk(); feed(h, 'ss'); assert.equal(skipsLeft(h, addDays(D0, 2)), 0); assert.equal(skipsLeft(h, addDays(D0, 7)), 2); });
test('editing a past day replaces it', () => { const h = mk(); feed(h, '..x'); record(h, { d: addDays(D0, 2), r: 'full' }); assert.equal(h.log.length, 3); assert.equal(h.log[2].r, 'full'); });
test('a habit survives being saved and loaded at any point', () => { const h = mk(); feed(h, '..x.xx'); const g = JSON.parse(JSON.stringify(h)); assert.deepEqual(think(g).auto.mean, think(h).auto.mean); assert.deepEqual(think(g).proposal && JSON.stringify(think(g).proposal), think(h).proposal && JSON.stringify(think(h).proposal)); });

test('break habits: strong habits lean on surroundings', () => { const h = mk('scroll', { strength: 7, cue: 'inbed', fn: 'winding' }); assert.ok(h.plan.supports.barrier); assert.match(h.reasons.find(r => r.part === 'barrier').text, /surroundings/); const t = feed(h, '.x.xx'); assert.equal(t.proposal.kind, 'barrier'); });
test('demo people finish, and do better than with a fixed plan', () => { for (const k in PEOPLE) { const a = simulate(PEOPLE[k]), b = simulate(PEOPLE[k], { policy: 'static' }); assert.ok(a.h.done, k); assert.ok(a.late > b.late, k); } });
test('across 60 made-up people the engine beats leaving the plan alone', () => { let e = 0, s = 0; for (let i = 1; i <= 60; i++) { e += simulate(randomPerson(i)).late; s += simulate(randomPerson(i), { policy: 'static' }).late; } assert.ok(e / 60 > s / 60 + .05, `${e / 60} ${s / 60}`); });
