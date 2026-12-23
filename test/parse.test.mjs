import test from 'node:test'; import assert from 'node:assert/strict';
import { readGoal, toPhrase, customBehaviour } from '../src/engine/parse.js';
import { rungs } from '../src/engine/plan.js';
const top = [
  ['I want to read more books', 'read', 'build'], ['read 20 pages every night', 'read', 'build'], ['stop scrolling instagram at night', 'scroll', 'break'],
  ['quit smoking', 'smoke', 'break'], ['go to the gym 4 times a week', 'gym', 'build'], ['stop skipping the gym', 'gym', 'build'], ['get fit', 'walk', 'build'],
  ['lose 10 kg', 'walk', 'build'], ['drink more water', 'water', 'build'], ['drink less alcohol', 'alcohol', 'break'], ['learn spanish', 'language', 'build'],
  ['meditate for 10 minutes', 'meditate', 'build'], ['floss', 'floss', 'build'], ['sleep earlier', 'winddown', 'build'], ['wake up at 6am', 'wakefixed', 'build'],
  ['stop biting my nails', 'nails', 'break'], ['study for my jee exam', 'study', 'build'], ['read books instead of scrolling', 'read', 'build'], ['excercise daily', 'walk', 'build'],
  ['save money', 'spend', 'build'], ['practice guitar', 'music', 'build'], ['less sugar', 'snack', 'break'], ['stop ordering from swiggy', 'order', 'break'], ['cut down on coffee', 'caffeine', 'break'],
  ['take my vitamins', 'meds', 'build'], ['call my mom more often', 'call', 'build'], ['be more productive', 'firsttask', 'build'], ['stop watching netflix all night', 'video', 'break'], ['write my novel', 'write', 'build'], ['i want to journal', 'journal', 'build'],
  ['stop procrastinating', 'firsttask', 'build'], ['stop staying up late', 'latebed', 'break'], ['do push ups', 'strength', 'build'], ['stop overthinking', 'negative', 'break'], ['eat healthier', 'fruitveg', 'build'],
];
for (const [g, id, kind] of top) test(`reads “${g}” as ${id}`, () => { const r = readGoal(g); assert.equal(r.candidates[0], id, r.candidates.join()); assert.equal(r.kind, kind); });
test('pulls out amounts and frequency', () => {
  assert.deepEqual(readGoal('run 30 minutes 3 times a week').quantity, { n: 30, unit: 'min' }); assert.equal(readGoal('run 3 times a week').freq, 3);
  assert.equal(readGoal('study for 2 hours').quantity.n, 120); assert.equal(readGoal('read 20 pages every night').time, 'night');
});
test('unsafe goals are not planned', () => {
  for (const [g, k] of [['stop eating', 'eating'], ['eat 500 calories a day', 'eating'], ['i want to hurt myself', 'crisis'], ['quit my antidepressants', 'medstop'], ['stop using xanax', 'drugs']]) { const r = readGoal(g); assert.equal(r.safety, k, g); assert.equal(r.candidates.length, 0); }
  for (const g of ['stop eating junk food', 'eat healthy', 'take my medicine daily', 'cut down on sugar', 'stop eating at night', 'eat 1800 calories']) assert.equal(readGoal(g).safety, null, g);
});
test('unknown goals use the person’s own words', () => {
  assert.equal(toPhrase('i want to start running my shop every day'), 'run my shop');
  assert.equal(toPhrase('i want to water my plants daily'), 'water my plants');
  const b = customBehaviour('practise juggling for 40 minutes', { n: 40, unit: 'min' }); assert.match(rungs(b).at(-1).t, /practise juggling for 40 minutes/);
  const c = customBehaviour('solve 20 puzzles'); assert.deepEqual(rungs(c).map(r => r.t), ['solve 2 puzzles', 'solve 5 puzzles', 'solve 10 puzzles', 'solve 20 puzzles']);
});
