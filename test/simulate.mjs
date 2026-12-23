// node test/simulate.mjs engine|random|static [people]: how made-up people do over 12 weeks.
import * as S from '../src/engine/sim.js';
const N = +process.argv[3] || 300, m = a => a.reduce((x, y) => x + y, 0) / a.length, policy = process.argv[2] || 'engine', R = [];
for (let i = 1; i <= N; i++) { const P = S.randomPerson(i); R.push([P, S.simulate(P, { policy })]); }
const by = {}; R.forEach(([p, r]) => { (by[p.main] ??= []).push(r.late); });
console.log(policy, 'weeks 1-4', m(R.map(x => x[1].first)).toFixed(3), 'weeks 5-12', m(R.map(x => x[1].late)).toFixed(3), 'automatic', m(R.map(x => x[1].A)).toFixed(3), 'below half', R.filter(x => x[1].late < .5).length, 'interval covers truth', m(R.map(x => +(x[1].A >= x[1].est.lo && x[1].A <= x[1].est.hi))).toFixed(2), Object.entries(by).map(([k, v]) => k + ' ' + m(v).toFixed(2)).join(' '));
