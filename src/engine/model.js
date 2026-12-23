// Two running estimates about one person and one habit:
//  1. how automatic the habit is (a posterior over learning speed, driven by the log and weekly ratings)
//  2. how likely they are to do it next time (a recency-weighted Beta estimate)
export const DAY = 864e5;
export const toDate = d => new Date(d + 'T12:00:00Z');
export const addDays = (d, n) => new Date(toDate(d).getTime() + n * DAY).toISOString().slice(0, 10);
export const diffDays = (a, b) => Math.round((toDate(b) - toDate(a)) / DAY);
export const weekday = d => toDate(d).getUTCDay();
export const isDone = e => e.r === 'full' || e.r === 'small';
export const isOpp = e => e.r === 'full' || e.r === 'small' || e.r === 'miss';
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export const FULL = .95;              // "complete" = 95% of the plateau, as in Lally et al.
const K0 = 1 - Math.exp(-3 / 66);     // speed that reaches 95% after 66 repetitions
const SD = .55;                       // spread that reproduces roughly 18 to 254 days across people
const KEEP_ON_MOVE = .6;              // share of progress kept when the cue moves
const N = 61;

const GRID = Array.from({ length: N }, (_, i) => { const z = -2.6 + 5.2 * i / (N - 1); return { z, w: Math.exp(-z * z / 2) }; });

export function stepA(A, k, e, run) {
  if (isDone(e)) return A + k * (e.r === 'small' ? .8 : 1) * (e.onCue === false ? .5 : 1) * (1 - A);
  if (e.r === 'nocue') return A;
  if (e.r === 'pause') return A * .997;
  // One gap costs almost nothing; long runs of gaps cost more.
  return A * (1 - Math.min(.04, .003 * run));
}

export function automaticity(h) {
  const base = h.profile.a0 || 0, hard = h.behaviour.hard || 1;
  const ks = GRID.map(g => K0 / hard * Math.exp(SD * g.z));
  const As = new Float64Array(N).fill(base), lw = GRID.map(g => Math.log(g.w));
  const ratings = [...(h.ratings || [])].sort((a, b) => a.d < b.d ? -1 : 1);
  let ri = 0, run = 0, anchor = h.log[0]?.anchor, peak = base; const curve = [];
  const rate = () => {
    const x = (ratings[ri].s - 1) / 6;
    for (let i = 0; i < N; i++) lw[i] -= (x - As[i]) ** 2 / (2 * .17 ** 2);
    ri++;
  };
  const summary = () => {
    const mx = Math.max(...lw); let s = 0, m = 0; const w = lw.map(v => Math.exp(v - mx));
    for (let i = 0; i < N; i++) { s += w[i]; m += w[i] * As[i]; }
    const idx = [...Array(N).keys()].sort((a, b) => As[a] - As[b]); let c = 0, lo = null, hi = null;
    for (const i of idx) { c += w[i] / s; if (lo === null && c >= .1) lo = As[i]; if (hi === null && c >= .9) hi = As[i]; }
    return { mean: m / s, lo, hi: hi ?? 1, w: w.map(v => v / s) };
  };
  for (const e of h.log) {
    while (ri < ratings.length && ratings[ri].d < e.d) rate();
    run = e.r === 'miss' || e.r === 'skip' ? run + 1 : 0;
    if (e.anchor && anchor && e.anchor !== anchor) for (let i = 0; i < N; i++) As[i] *= KEEP_ON_MOVE;
    if (e.anchor) anchor = e.anchor;
    for (let i = 0; i < N; i++) As[i] = stepA(As[i], ks[i], e, run);
    const s = summary(); peak = Math.max(peak, s.mean); curve.push({ d: e.d, m: s.mean, lo: s.lo, hi: s.hi, r: e.r });
  }
  while (ri < ratings.length) rate();
  const s = summary();
  peak = Math.max(peak, s.mean);
  if (curve.length) Object.assign(curve[curve.length - 1], { m: s.mean, lo: s.lo, hi: s.hi });
  return { mean: s.mean, lo: s.lo, hi: s.hi, peak, curve, ks, As, w: s.w };
}

// Days until complete, at the current rate of doing it. Quantiles over learning speed.
export function forecast(h, auto, p) {
  const perWeek = h.plan.days.length, need = auto.As.map((A, i) => {
    let n = 0; const k = auto.ks[i], gain = k * Math.max(.05, p), loss = .003 * (1 - p);
    while (A < FULL && n < 1500) { A += gain * (1 - A) - loss * A; n++; }
    return n;
  });
  const idx = need.map((n, i) => i).sort((a, b) => need[a] - need[b]);
  const q = t => { let c = 0; for (const i of idx) { c += auto.w[i]; if (c >= t) return Math.round(need[i] * 7 / perWeek); } return 1500; };
  return { lo: q(.15), mid: q(.5), hi: q(.85) };
}

// Chance of doing it next time. Older days fade with a half-life of 12 opportunities.
export function success(h, from = 0, prior = h.plan.p0 ?? .75) {
  const ops = h.log.slice(from).filter(isOpp); let a = prior * 4, b = (1 - prior) * 4;
  ops.forEach((e, i) => { const w = .5 ** ((ops.length - 1 - i) / 12); isDone(e) ? a += w : b += w; });
  return { p: a / (a + b), a, b, n: ops.length };
}

// Raw Beta counts without fading, used to compare before and after a change.
export function counts(entries) { let a = 0, b = 0; entries.filter(isOpp).forEach(e => isDone(e) ? a++ : b++); return { a, b, n: a + b, rate: a + b ? a / (a + b) : null }; }

const lg = x => { // log-gamma
  const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, .1208650973866179e-2, -.5395239384953e-5];
  let y = x, t = x + 5.5; t -= (x + .5) * Math.log(t); let s = 1.000000000190015; for (const c of g) s += c / ++y;
  return -t + Math.log(2.5066282746310005 * s / x);
};
const pdf = (x, a, b) => Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) + lg(a + b) - lg(a) - lg(b));
export function probBetter(before, after) { // P(rate after > rate before), by integration
  const M = 200; let cdf = 0, tot = 0;
  for (let i = 0; i < M; i++) { const x = (i + .5) / M, q = pdf(x, before.a, before.b) / M; tot += pdf(x, after.a, after.b) / M * (cdf + q / 2); cdf += q; }
  return clamp(tot);
}

// Is one weekday clearly worse than the rest?
export function weakDay(h) {
  const ops = h.log.filter(isOpp).slice(-42), by = Array.from({ length: 7 }, () => ({ a: 0, b: 0 }));
  ops.forEach(e => isDone(e) ? by[weekday(e.d)].a++ : by[weekday(e.d)].b++);
  const A = by.reduce((s, x) => s + x.a, 0), Bb = by.reduce((s, x) => s + x.b, 0); let worst = null;
  by.forEach((x, d) => {
    if (x.a + x.b < 3 || x.b < 2) return;
    const oa = A - x.a, ob = Bb - x.b; if (oa + ob < 8) return;
    const p = probBetter({ a: x.a + 1, b: x.b + 1 }, { a: oa + 1, b: ob + 1 });
    if (p > .95 && (!worst || p > worst.p)) worst = { day: d, p, done: x.a, of: x.a + x.b };
  });
  return worst;
}
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
