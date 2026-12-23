// Small models behind the lessons. Each one is a cut-down piece of the main engine.
import { stepA, clamp } from './model.js';
import { rng } from './sim.js';
import { anchorById } from './behaviours.js';
export const K_AVG = 1 - Math.exp(-3 / 66);

// Lesson 2: the average curve and how much people vary around it.
export const curveAt = (day, k = K_AVG) => 1 - Math.exp(Math.log(1 - k) * day);
const probit = p => { // inverse normal (Acklam)
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572], c = [-.007784894002430293, -.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [.007784695709041462, .3224671290700398, 2.445134137142996, 3.754408661907416];
  if (p < .02425) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > .97575) return -probit(1 - p);
  const q = p - .5, r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
};
export const HUNDRED = Array.from({ length: 100 }, (_, i) => Math.round(66 * Math.exp(.55 * probit((i + .5) / 100))));

// Lesson 3: 66 days, some of them missed.
export const CHAIN = 66;
export function chainCurve(missed) { const M = new Set(missed); let A = 0, run = 0; return Array.from({ length: CHAIN }, (_, i) => { const miss = M.has(i); run = miss ? run + 1 : 0; return A = stepA(A, K_AVG, { r: miss ? 'miss' : 'full' }, run); }); }
export const chainA = missed => chainCurve(missed).at(-1);
export const block = (from, n = 10) => Array.from({ length: n }, (_, i) => from + i);
export function chainWorst() { let best = null; for (let s = 0; s + 10 <= CHAIN; s++) { const a = chainA(block(s)); if (!best || a < best.a) best = { a, from: s }; } return best; }

// Lesson 5: one busy person, half a year, one starting size. Averaged over many versions of their luck.
export const HALF = 182;
export const SIZES = [1, 2, 5, 10, 15, 20, 30, 45, 60];
export function sizeLife(m0, grow, luck) {
  const r = rng(luck * 7919 + 3), k = .036; let A = 0, run = 0, m = m0, since = 0, last = [], total = 0; const days = [];
  for (let i = 0; i < HALF; i++) {
    // What feels like a lot shrinks as the habit grows, because starting stops being the hard part.
    const over = clamp(Math.log2((1 + m) / (9 * (1 + 2.2 * A * A))) / 2 + .45, .03, 2.2), hz = [.07 * (1 - .7 * A), Math.min(.95, .5 * over), run ? .22 : 0], hit = hz.map(h => r() < h).some(Boolean);
    run = hit ? run + 1 : 0; A = stepA(A, k, { r: hit ? 'miss' : 'full' }, run); if (!hit) total += m; days.push(hit ? 0 : m); last.push(!hit); since++;
    if (grow && since >= 10) { const ok = last.slice(-10).filter(Boolean).length, j = SIZES.indexOf(m); if (ok >= 9 && A > .3 && m < 30) { m = SIZES[j + 1]; since = 0; } else if (ok <= 6 && m > m0) { m = SIZES[j - 1]; since = 0; } }
  }
  return { A, total, days, end: m };
}
export function sizeRun(m, grow = false, n = 120) { let A = 0, min = 0, d = 0; for (let i = 1; i <= n; i++) { const x = sizeLife(m, grow, i); A += x.A; min += x.total; d += x.days.filter(Boolean).length / HALF; } return { A: A / n, min: min / n, rate: d / n }; }

// Lesson 4: three people looking for a hook.
const D = (...xs) => xs.map(([id, time, reg]) => ({ id, time, reg, label: anchorById(id).label }));
export const HOOKS = [
  { name: 'Rosa', behaviour: 'yoga', min: 10, goal: 'stretch for 10 minutes at home', answer: 'gethome', profile: { chrono: 'neutral', anchors: D(['wake', '06:30', .95], ['breakfast', '06:40', .95], ['leave', '06:55', .95], ['lunch', '13:00', .6], ['gethome', '17:30', .95], ['dinner', '19:00', .8]) },
    note: 'Her mornings are regular, but there is no gap in them. Out of the house by 6:55 leaves no room for ten minutes. Arriving home is just as regular, and the time after it is free.' },
  { name: 'Tom', behaviour: 'run', min: 25, goal: 'run for 20 minutes', answer: 'wake', profile: { chrono: 'morning', anchors: D(['wake', '06:45', .9], ['breakfast', '07:45', .9], ['lunch', '13:00', .9], ['dinner', '19:30', .9], ['brushpm', '22:30', .95]) },
    note: 'Tom is at his best early, and hard exercise straight after a meal is a bad idea. That rules out breakfast, lunch and dinner. Late evening is regular, but he has nothing left by then.' },
  { name: 'Lucia', behaviour: 'recall', min: 8, goal: 'answer 20 flashcards', answer: 'lunch', profile: { chrono: 'evening', anchors: D(['breakfast', '08:00', .4], ['deskstart', '09:30', .5], ['lunch', '13:00', .97], ['gethome', '18:00', .45], ['dinner', '20:30', .5]) },
    note: 'Her evenings have the most free time and she has more energy then, so they are tempting. But they only go to plan about half the time. Lunch happens every day, and a hook that is not there cannot hold anything.' },
];
