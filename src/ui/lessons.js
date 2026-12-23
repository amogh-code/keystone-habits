// Six lessons. Each one lets you find something out before it tells you.
import { EVIDENCE } from '../engine/evidence.js';
import { byId } from '../engine/behaviours.js';
import { rankAnchors, WEIGHTS, clock } from '../engine/plan.js';
import { curveAt, HUNDRED, CHAIN, chainCurve, chainA, block, chainWorst, SIZES, HALF, sizeLife, sizeRun, HOOKS } from '../engine/toys.js';
import { median, calm, esc } from './bits.js';
import { arch } from './arch.js';
import { icon, face, habitIcon } from './pics.js';

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const pc = x => `${Math.round(x * 100)}%`, small = () => innerWidth < 600;
export const study = k => { const e = EVIDENCE[k]; return `<div class="study"><p>${e.found}</p><p><strong>Weak point:</strong> ${e.limit}</p><p class="hint"><a href="${e.url}" target="_blank" rel="noopener">${e.cite}. ${e.title}</a></p></div>`; };
export const mini = (mean, label) => arch({ mean, scenery: false, title: label });
const poly = (xs, X, Y) => xs.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
const frame = (W, H, L, B, x0, x1, yl = ['Effort', '', 'Automatic']) => { const T = 14, R = 14, y = v => T + (1 - v) * (H - T - B); return { y, x: f => L + f * (W - L - R), g: [0, .5, 1].map((v, i) => `<path class="grid" d="M${L} ${y(v)}H${W - R}"/><text class="ax" x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${yl[i]}</text>`).join('') + `<text class="ax" x="${L}" y="${H - 8}">${x0}</text><text class="ax" x="${W - R}" y="${H - 8}" text-anchor="end">${x1}</text>` }; };
const folk = (n, label) => `<div class="crowd" role="img" aria-label="${n} of 100${label ? ' ' + label : ''}">${Array.from({ length: 100 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;

// ---------- 1. Train your hands ----------
const SYM = [
  ['Sun', '<circle cx="24" cy="24" r="9"/><path class="ln" d="M24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M33 33l5 5M38 10l-5 5M15 33l-5 5"/>'],
  ['Leaf', '<path d="M8 40C6 18 20 7 41 7c1 22-10 35-30 32z"/><path class="cut" d="M10 39 30 18"/>'],
  ['Drop', '<path d="M24 4c8 12 14 18 14 26a14 14 0 0 1-28 0c0-8 6-14 14-26z"/>'],
  ['Moon', '<path d="M31 5a20 20 0 1 0 12 28A17 17 0 0 1 31 5z"/>'],
];
const sym = i => `<svg class="sym s${i}" viewBox="0 0 48 48" aria-hidden="true">${SYM[i][1]}</svg>`;
function hands(el, finish, on) {
  const KEYS = ['d', 'f', 'j', 'k'], N1 = 40, N2 = 24, map = [0, 1, 2, 3], seq = (n, swap) => { const s = []; for (let i = 0; i < n; i++) { let v; do v = swap && Math.random() < .6 ? 1 + Math.floor(Math.random() * 2) : Math.floor(Math.random() * 4); while (v === s[i - 1] && (n > 30 || s[i - 2] === v)); s.push(v); } return s; };
  let log = [], phase = 0, q = [], i = 0, t0 = 0, lock = true, timer;
  const pairs = () => `<div class="pairs">${[0, 1, 2, 3].map(b => { const s = map.indexOf(b); return `<div class="${map[s] !== s ? 'moved' : ''}">${sym(s)}<span class="sr">${SYM[s][0]}</span><kbd>${KEYS[b].toUpperCase()}</kbd></div>`; }).join('')}</div>`;
  const intro = () => { el.innerHTML = `<p class="lead">See a symbol, hit its button. Fast.</p>${pairs()}<p class="hint">Use the keys D F J K, or tap.</p><button class="btn main" data-go>Start</button>`; $('[data-go]', el).onclick = () => run(1); };
  const pads = () => [0, 1, 2, 3].map(b => `<button class="pad" data-b="${b}" aria-label="Button ${KEYS[b].toUpperCase()}"><span class="who">${sym(map.indexOf(b))}</span><kbd>${KEYS[b].toUpperCase()}</kbd></button>`).join('');
  function run(p) {
    phase = p; i = 0; q = seq(p === 1 ? N1 : N2, p === 2); lock = true;
    el.innerHTML = `<div class="reflex"><div class="count"><i><u></u></i></div><div class="target" aria-live="assertive"></div><div class="pads ${p === 2 ? 'bare' : ''}">${pads()}</div><p class="hint fb"></p></div>`;
    $$('.pad', el).forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); hit(+b.dataset.b); }); b.addEventListener('click', e => { if (e.detail === 0) hit(+b.dataset.b); }); });
    timer = setTimeout(show, 700);
  }
  function show() { if (!el.isConnected) return; if (i >= q.length) return phase === 1 ? between() : result(); if (phase === 1 && i === 12) { $('.pads', el).classList.add('bare'); $('.fb', el).textContent = 'Labels gone. Keep going.'; } $('.target', el).innerHTML = sym(q[i]) + `<span class="sr" data-n="${i}">${SYM[q[i]][0]}</span>`; $('.count u', el).style.width = `${i / q.length * 100}%`; t0 = performance.now(); lock = false; }
  function hit(b) {
    if (lock) return; lock = true; const s = q[i], right = map[s], ok = b === right, rt = performance.now() - t0, moved = phase === 2 && (s === 1 || s === 2);
    log.push({ p: phase, s, ok, rt, moved, slip: moved && b === s }); $(`.pad[data-b="${b}"]`, el).classList.add(ok ? 'good' : 'bad'); if (!ok) $(`.pad[data-b="${right}"]`, el).classList.add('show');
    $('.fb', el).textContent = ok ? '' : moved && b === s ? 'That was the old button.' : 'Not that one.';
    i++; timer = setTimeout(() => { $$('.pad', el).forEach(x => x.classList.remove('good', 'bad', 'show')); $('.target', el).innerHTML = ''; timer = setTimeout(show, 160); }, ok ? 150 : 650);
  }
  function between() { map[1] = 2; map[2] = 1; el.innerHTML = `<h2>Leaf and Drop just swapped</h2><p class="lead">You know the new rule. Do your hands?</p>${pairs()}<button class="btn main" data-go>Go, fast</button>`; $('[data-go]', el).onclick = () => run(2); $('[data-go]', el).focus(); }
  function result() {
    const A = log.filter(x => x.p === 1), good = L => L.filter(x => x.ok && x.rt < 3000).map(x => x.rt), a1 = median(good(A.slice(-10))), mv = median(good(log.filter(x => x.moved))), slips = log.filter(x => x.slip).length, nm = log.filter(x => x.moved).length, ms = v => Number.isFinite(v) ? `${Math.round(v)} ms` : 'Too few';
    const W = small() ? 400 : 720, H = 230, top = Math.min(2500, Math.max(900, ...log.map(x => Math.min(x.rt, 2500)))), F = frame(W, H, 48, 28, 'First try', 'Last try', ['Fast', '', 'Slow']), X = k => F.x(k / (log.length - 1)), cost = slips > 0 || mv > a1 * 1.12;
    el.innerHTML = `<h2>${cost ? 'Your head knew. Your hands did not.' : 'You switched almost at once.'}</h2><figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Your speed on each try">${F.g}<rect class="after-swap" x="${X(N1 - .5)}" y="14" width="${W - 14 - X(N1 - .5)}" height="${H - 42}"/><text class="ax ink" x="${X(N1 - .5) + 8}" y="32">Swapped</text>${log.map((x, k) => `<circle class="pt ${x.slip ? 'slip' : x.ok ? '' : 'err'}" cx="${X(k).toFixed(1)}" cy="${F.y(Math.min(1, x.rt / top)).toFixed(1)}" r="${x.slip ? 6.5 : 4}"/>`).join('')}</svg></figure>
      <div class="facts"><div><b>${ms(a1)}</b><span>before the swap</span></div><div><b>${ms(mv)}</b><span>after it</span></div><div><b class="${slips ? 'red' : ''}">${slips} of ${nm}</b><span>slips back to the old button</span></div></div>${cost ? '' : '<p>Forty tries is very little. The real experiment took thousands.</p>'}`;
    finish('keys', 'A habit fires before you decide.', ['hands']);
  }
  on('keydown', e => { const b = KEYS.indexOf(e.key.toLowerCase()); if (b >= 0 && !e.repeat && !e.ctrlKey && !e.metaKey && $('.reflex', el)) { e.preventDefault(); hit(b); } });
  on('leave', () => clearTimeout(timer)); intro();
}

// ---------- 2. Draw the curve ----------
function curve(el, finish) {
  let guess = 21, pts = Array(29).fill(null);
  const shapes = [i => i / 28 * .95, i => .95 / (1 + Math.exp(-(i - 19) / 2)), i => .95 * (1 - Math.exp(-i / 6))];
  const W = small() ? 400 : 720, H = small() ? 300 : 340, F = frame(W, H, 76, 28, 'Day 1', 'Day 84'), X = i => F.x(i / 28);
  function one() {
    el.innerHTML = `<p class="lead">A glass of water after breakfast, every day. When does it start to run by itself?</p><div class="year" aria-hidden="true">${'<i></i>'.repeat(196)}</div><div class="dial"><input type="range" id="g" min="1" max="196" value="${guess}" aria-label="Your guess in days"><p><output id="g-o"></output> days</p></div><button class="btn main" data-go>Lock it in</button>`;
    const cells = $$('.year i', el), set = () => { $('#g-o', el).textContent = guess; cells.forEach((c, i) => c.classList.toggle('on', i < guess)); }; $('#g', el).oninput = e => { guess = +e.target.value; set(); }; set(); $('[data-go]', el).onclick = draw;
  }
  function draw() {
    el.innerHTML = `<p class="lead">How does it get there? Draw the line, left to right.</p><figure class="chart"><svg id="pad" class="draw" viewBox="0 0 ${W} ${H}" role="img" aria-label="Drawing area">${F.g}<circle class="start" cx="${X(0)}" cy="${F.y(0)}" r="9"/><path class="mine" d=""/></svg></figure><div class="check shapes"><span class="hint">Or pick a shape</span>${['Steady climb', 'Slow, then sudden', 'Fast, then flat'].map((l, k) => `<button class="shape" data-shape="${k}" aria-label="${l}"><svg viewBox="0 0 60 40"><path d="${poly(Array.from({ length: 29 }, (_, i) => shapes[k](i)), i => 5 + i / 28 * 50, v => 35 - v * 30)}"/></svg></button>`).join('')}</div><button class="btn main" data-go disabled>Show me the real one</button>`;
    const svg = $('#pad', el); let last = null, down = false;
    const paint = () => { const k = pts.map((v, i) => [i, v]).filter(p => p[1] !== null); $('.mine', el).setAttribute('d', k.map(([i, v], j) => `${j ? 'L' : 'M'}${X(i).toFixed(1)} ${F.y(v).toFixed(1)}`).join('')); $('[data-go]', el).disabled = k.length < 15; };
    const at = e => { const b = svg.getBoundingClientRect(), i = Math.max(0, Math.min(28, Math.round(((e.clientX - b.left) / b.width * W - X(0)) / (X(28) - X(0)) * 28))), v = Math.min(1, Math.max(0, 1 - ((e.clientY - b.top) / b.height * H - F.y(1)) / (F.y(0) - F.y(1)))); if (last && Math.abs(i - last[0]) > 1) { const s = Math.sign(i - last[0]); for (let j = last[0]; j !== i; j += s) pts[j] = last[1] + (v - last[1]) * (j - last[0]) / (i - last[0]); } pts[i] = v; last = [i, v]; paint(); };
    svg.addEventListener('pointerdown', e => { down = true; last = null; svg.setPointerCapture(e.pointerId); at(e); }); svg.addEventListener('pointermove', e => down && at(e)); ['pointerup', 'pointercancel'].forEach(n => svg.addEventListener(n, () => { down = false; }));
    $$('[data-shape]', el).forEach(b => b.onclick = () => { pts = pts.map((_, i) => shapes[+b.dataset.shape](i)); paint(); }); $('[data-go]', el).onclick = reveal; paint();
  }
  function reveal() {
    let l = pts.findIndex(v => v !== null); pts = pts.map((v, i) => { if (v !== null) { l = i; return v; } const n = pts.findIndex((x, j) => j > i && x !== null); return n < 0 || i < l ? pts[l] : pts[l] + (pts[n] - pts[l]) * (i - l) / (n - l); });
    const real = pts.map((_, i) => curveAt(i * 3)), early = pts.findIndex(v => v >= Math.max(...pts) / 2) / 28 < .3;
    el.innerHTML = `<h2>${early ? 'You saw it coming' : 'It climbs fastest at the start'}</h2><figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Your curve and the real one">${F.g}<path class="mine" d="${poly(pts, X, F.y)}"/><path class="line fat grow" pathLength="1" d="${poly(real, X, F.y)}"/><text class="ax ink" x="${X(8)}" y="${F.y(real[8]) - 14}" text-anchor="end">Real</text><text class="ax own" x="${X(24)}" y="${Math.min(H - 40, F.y(pts[24]) + (pts[24] > real[24] ? -14 : 26))}" text-anchor="end">You</text></svg></figure><p>Later on it feels as if nothing is happening. That is the flat part, and it is normal.</p>
      <h2>You said ${guess} days. Meet 100 people.</h2><div class="crowd wide" aria-hidden="true">${HUNDRED.map(() => '<i></i>').join('')}</div><div class="player"><input type="range" id="d" min="1" max="260" value="1" aria-label="Day"><b id="d-o"></b></div><p class="score" id="d-t" aria-live="polite"></p>`;
    const dots = $$('.crowd i', el), order = HUNDRED.map((d, i) => [(i * 37) % 100, d]), set = d => { let n = 0; order.forEach(([slot, x]) => { const on = x <= d; n += on; dots[slot].classList.toggle('on', on); }); $('#d-o', el).textContent = `Day ${d}`; $('#d-t', el).innerHTML = `<b>${n}</b> of 100 have a habit that runs by itself`; };
    const s = $('#d', el); let stop = false, d = 1; s.oninput = () => { stop = true; set(+s.value); }; set(1);
    const tick = () => { if (stop || !el.isConnected) return; d = Math.min(guess, d + Math.max(1, Math.round(guess / 40))); s.value = d; set(d); if (d < guess) setTimeout(tick, 40); }; calm() ? (s.value = guess, set(guess)) : setTimeout(tick, 900);
    finish('restart', 'Most people need months, not 21 days. The first weeks do the most.', ['curve', 'review'], 'The 100 people are drawn from a spread I fitted to the study’s range. They are not real individuals.');
  }
  one();
}

// ---------- 3. Break the chain ----------
function chain(el, finish) {
  const full = chainCurve([]), one = v => (v * 100).toFixed(1) + '%', worst = chainWorst(); let miss = new Set(), found = false;
  const opts = [['all', 0, 'Nothing'], ['half', full[29] / 2, 'Half'], ['most', full[29] * .85, 'Most of it'], ['none', chainCurve([30])[30], 'Nearly all']];
  el.innerHTML = `<p class="lead">Thirty days in a row. Then you miss one. What is left?</p><div class="arches four">${opts.map(([v, m, l]) => `<button class="archpick" data-v="${v}">${mini(m, l)}<b>${l}</b></button>`).join('')}</div>`;
  $$('.archpick', el).forEach(r => r.onclick = () => {
    const b = chainCurve([30])[30];
    el.innerHTML = `<h2>${r.dataset.v === 'none' ? 'Right. Nearly all of it' : 'Nearly all of it, in fact'}</h2><div class="arches three"><div>${mini(full[29], 'Day 30')}<b>${one(full[29])}</b><span>Day 30</span></div><div>${mini(b, 'After a miss')}<b>${one(b)}</b><span>After the miss</span></div><div class="zero"><b>0</b><span>What a streak counter says</span></div></div><p class="lead">So what does break a habit? You have ten misses. Do your worst.</p><div id="toy"></div>`; toy();
  });
  const W = small() ? 400 : 560, H = 230, F = frame(W, H, 76, 26, 'Day 1', 'Day 66'), X = i => F.x(i / (CHAIN - 1));
  function toy() {
    const t = $('#toy', el);
    t.innerHTML = `<div class="links" role="group" aria-label="Days">${Array.from({ length: CHAIN }, (_, i) => `<button data-i="${i}" aria-label="Day ${i + 1}" aria-pressed="false"></button>`).join('')}</div><div class="check"><button class="btn" data-p="spread">Spread out</button><button class="btn" data-p="start">All early</button><button class="btn" data-p="end">All late</button><button class="btn quiet" data-p="clear">Mend</button></div><div class="two wreck"><figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Automatic over 66 days">${F.g}<path class="proj" d="${poly(full, X, F.y)}"/><path class="line fat" d=""/></svg></figure><div class="live"></div></div><p class="score" aria-live="polite"></p><div class="after"></div>`;
    const paint = () => {
      $$('.links button', t).forEach((b, i) => { b.classList.toggle('x', miss.has(i)); b.setAttribute('aria-pressed', miss.has(i)); }); const c = chainCurve([...miss]), a = c.at(-1); $('.line', t).setAttribute('d', poly(c, X, F.y)); $('.live', t).innerHTML = mini(a, 'Day 66');
      $('.score', t).innerHTML = `<b>${pc(a)}</b> standing on day 66. ${miss.size < 10 ? `${10 - miss.size} ${miss.size === 9 ? 'miss' : 'misses'} left.` : a <= worst.a + .012 ? 'That is as bad as it gets.' : 'You can do worse. Try bunching them.'}`;
      if (miss.size === 10 && !found) { found = true; after(); }
    };
    $$('.links button', t).forEach(b => b.onclick = () => { const i = +b.dataset.i; miss.has(i) ? miss.delete(i) : miss.size < 10 && miss.add(i); paint(); });
    $$('[data-p]', t).forEach(b => b.onclick = () => { miss = new Set({ spread: Array.from({ length: 10 }, (_, k) => 3 + k * 6), start: block(4), end: block(56), clear: [] }[b.dataset.p]); paint(); }); paint();
  }
  function after() {
    $('.after', el).innerHTML = `<h2>Scattered misses heal. Long gaps hurt.</h2><p class="lead">So who comes back the day after a miss?</p><div class="two"><div>${folk(37)}<p class="score"><b>37</b> with no room for error</p></div><div>${folk(55)}<p class="score"><b>55</b> with two skips a week in reserve</p></div></div>`;
    finish('reserve', 'One miss costs almost nothing. Protect the day after.', ['curve', 'reserve'], 'The extra cost of a long gap is my own estimate. The study found that many misses add up, but did not measure gaps this way.');
  }
}

// ---------- 4. Find the hook ----------
const WHY = { Rosa: 'Her mornings are regular but packed. Arriving home is just as regular, with room after it.', Tom: 'He is freshest early, and running straight after a meal is a bad idea.', Lucia: 'Her evenings are free, but they only happen half the time. Lunch always does.' };
function hook(el, finish) {
  let k = 0, right = 0; const mins = t => t.split(':').reduce((h, x) => h * 60 + +x, 0);
  const show = () => {
    const H = HOOKS[k], A = H.profile.anchors, R = rankAnchors(byId(H.behaviour), H.profile, H.min), best = R[0], ic = habitIcon(byId(H.behaviour)), top = Math.max(...R.map(r => r.score));
    el.innerHTML = `<div class="ask-who">${face(H.name.toLowerCase(), 0)}<div><p class="lead"><strong>${H.name} wants to ${H.goal}.</strong><br>Which moment should it hang on?</p><ul class="key"><li><span class="bells"><i class="on"></i><i class="on"></i><i></i></span>How often it happens</li><li><span class="gapbar"><u style="width:70%"></u></span>Free time after it</li><li><span class="bat"><u style="width:70%"></u></span>Energy then</li></ul></div></div>
      <div class="rail">${A.map((a, i) => { const r = R.find(x => x.id === a.id), gap = A[i + 1] ? mins(A[i + 1].time) - mins(a.time) : 60, n = Math.round(a.reg * 10); return `<button class="mo" data-a="${a.id}" aria-label="${a.label}, ${clock(a.time)}. Happens ${n} days in 10. ${gap >= 120 ? 'Plenty of' : gap + ' minutes'} free after it. Energy ${pc(r.parts.energy / WEIGHTS.energy)}."><time>${clock(a.time)}</time>${icon(a.id)}<b>${a.label}</b><span class="bells">${Array.from({ length: 10 }, (_, j) => `<i class="${j < n ? 'on' : ''}"></i>`).join('')}</span><span class="gapbar"><u style="width:${Math.min(100, gap / 1.2)}%"></u></span><span class="bat"><u style="width:${r.parts.energy / WEIGHTS.energy * 100}%"></u></span><span class="peg"><svg viewBox="0 0 24 30"><path d="M12 0v10a7 7 0 1 0 7 7"/></svg></span><span class="hung"></span></button>`; }).join('')}</div><div class="out"></div>`;
    $$('.mo', el).forEach(b => b.onclick = () => {
      const mine = R.find(r => r.id === b.dataset.a), ok = mine.id === best.id; right += ok; $('.hung', b).innerHTML = icon(ic, ok ? 'hold' : 'fall');
      $$('.mo', el).forEach(x => { x.disabled = true; x.classList.toggle('best', x.dataset.a === best.id); x.classList.toggle('mine', x === b); const r = R.find(y => y.id === x.dataset.a); x.insertAdjacentHTML('beforeend', `<span class="tower" style="--w:${(r.score / top * 100).toFixed(0)}%"><u></u><em>${Math.round(r.score * 100)}</em></span>`); if (!ok && x.dataset.a === best.id) $('.hung', x).innerHTML = icon(ic, 'hold late'); });
      $('.out', el).innerHTML = `<h2>${ok ? 'It holds' : `It slips. ${best.label} holds better`}</h2><p class="lead">${WHY[H.name]}</p>${k < HOOKS.length - 1 ? '<button class="btn main" data-go>Next person</button>' : ''}`;
      if (k < HOOKS.length - 1) { $('[data-go]', el).onclick = () => { k++; show(); scrollTo(0, 0); }; $('[data-go]', el).focus({ preventScroll: true }); } else finish('anchor', 'Hang it on something that always happens. Free time is the trap.', ['cue', 'after'], `You found ${right} of ${HOOKS.length}. The scores come from my planner. Research supports the ingredients, but the exact weights are my judgement.`);
    });
  }; show();
}

// ---------- 5. How small ----------
function sizeLesson(el, finish) {
  const tried = new Map(), W = 400, H = 220, name = m => m === 1 ? '1 minute' : `${m} minutes`; let all = null;
  el.innerHTML = `<div class="ask-who">${face('dev', .6)}<p class="lead"><strong>Dev will exercise every day.</strong><br>How big should the first stone be?</p></div><div class="stones-row" role="radiogroup" aria-label="Minutes a day">${SIZES.map(m => `<label><input type="radio" name="s" value="${m}"><i style="--s:${(1.4 + Math.sqrt(m) * .62).toFixed(2)}"></i><span>${m}<span class="sr"> minutes</span></span></label>`).join('')}</div><p class="hint">Minutes a day</p><div id="s-out" aria-live="polite"></div>`;
  $$('input', el).forEach(r => r.onchange = () => one(+r.value));
  function one(m) {
    const L = sizeLife(m, false, 11), R = sizeRun(m); tried.set(m, R); const o = $('#s-out', el), hrs = Math.round(R.min / 60);
    o.innerHTML = `<h2>Half a year at ${name(m)} a day</h2><div class="wall ${calm() ? '' : 'roll'}" role="img" aria-label="${L.days.filter(Boolean).length} of ${HALF} days done">${L.days.map((x, i) => `<i class="${x ? 'in' : ''}" style="--i:${i}"></i>`).join('')}</div>
      <div class="facts big"><div>${face('dev', R.rate * 2 - 1)}<b>${pc(R.rate)}</b><span>of days done</span></div><div>${mini(R.A, 'Automatic')}<b>${pc(R.A)}</b><span>automatic</span></div><div>${icon('weights')}<b>${hrs} ${hrs === 1 ? 'hour' : 'hours'}</b><span>of exercise</span></div></div>${tried.size < 3 ? `<p class="lead">Try ${3 - tried.size} more. Look for the strongest habit, then for the most exercise.</p>` : all ? '' : '<button class="btn main" data-go>Compare them all</button>'}<div class="cmp"></div>`;
    if (all) compare(); else if (tried.size >= 3) $('[data-go]', o).onclick = e => { e.target.remove(); compare(); };
  }
  function compare() {
    const first = !all; all ??= SIZES.map(m => [m, sizeRun(m), sizeRun(m, true)]); const n = SIZES.length - 1, top = Math.max(...all.flatMap(a => [a[1].min, a[2].min])) * 1.08, F = frame(W, H, 44, 26, '1 minute', '60 minutes', ['0%', '', '100%']), G = frame(W, H, 44, 26, '1 minute', '60 minutes', ['0 h', '', `${Math.round(top / 60)} h`]);
    $('.cmp', el).innerHTML = `<div class="two"><figure class="chart"><h3>How automatic</h3><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Automatic by starting size">${F.g}<path class="line fat" d="${poly(all.map(a => a[1].A), i => F.x(i / n), F.y)}"/></svg></figure><figure class="chart"><h3>How much exercise</h3><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Hours by starting size">${G.g}<path class="line fat" d="${poly(all.map(a => a[1].min / top), i => G.x(i / n), G.y)}"/><path class="line fat alt" d="${poly(all.map(a => a[2].min / top), i => G.x(i / n), G.y)}"/></svg><p class="keys"><span><i></i>Never changes size</span><span><i class="alt"></i>Starts there, then grows</span></p></figure></div>
      <h2>Small sticks. Big adds up. Growing does both.</h2><div class="arches three pair">${[[1, 2, 'Start at 2 and grow'], [6, 1, 'Start at 30 and insist']].map(([i, j, l]) => `<div>${mini(all[i][j].A, l)}<b>${Math.round(all[i][j].min / 60)} hours</b><span>${l}<br>${pc(all[i][j].rate)} of days done</span></div>`).join('')}</div>`;
    if (first) finish('shrink', 'Start small enough for your worst day. Then grow.', ['curve', 'tired'], 'Dev is made up, and so is his capacity. This shows how the trade-off works. It cannot tell you your number.');
  }
}

// ---------- 6. Don't ----------
const FIXES = [
  { bad: 'I will not check my phone in bed.', pic: ['bed', 'phone'], opts: [['In bed, I will not touch my phone.', ['bed', 'no', 'phone'], 'The phone is still in it.'], ['I will use my phone less.', ['forgot', 'phone'], 'When? Nothing sets this off.'], ['In bed, I will read one page.', ['bed', 'then', 'book'], '', 1]] },
  { bad: 'I will stop stress snacking.', pic: ['fire', 'cookie'], opts: [['When stressed, I will make tea.', ['fire', 'then', 'coffee'], '', 1], ['When stressed, I will ignore the biscuits.', ['fire', 'no', 'cookie'], 'Ignoring means thinking of them first.'], ['I will be stronger.', ['forgot', 'weights'], 'A wish. There is nothing to do.']] },
  { bad: 'I will never skip the gym again.', pic: ['weights', 'slip'], opts: [['I will try to go more often.', ['forgot', 'weights'], 'There is no moment to start from.'], ['After work, I will put on my gym shoes.', ['workend', 'then', 'shoe'], '', 1], ['If I want to skip, I will not.', ['mood', 'no', 'slip'], 'This one rehearses the skipping.']] },
];
function dont(el, finish, on) {
  const T = 20, count = [0, 0]; let r = 0, id, k = 0, first = 0; on('leave', () => clearInterval(id));
  const bears = n => n ? `<div class="bears">${icon('bear').repeat(Math.min(n, 24))}</div>` : '<div class="bears none">No bears</div>';
  const intro = () => {
    el.innerHTML = r === 0 ? `<div class="bigbear">${icon('bear')}</div><p class="lead">For ${T} seconds, do <strong>not</strong> think of a white bear. If you do, hit the button.</p><button class="btn main" data-go>Start</button>`
      : `<h2>${count[0]} ${count[0] === 1 ? 'bear' : 'bears'} got in</h2>${bears(count[0])}<p class="lead">Again, with one change. If the bear turns up, hit the button, then think of a <strong>red car</strong>.</p><div class="bigbear">${icon('bear')}${icon('then')}${icon('car')}</div><button class="btn main" data-go>Start again</button>`; $('[data-go]', el).onclick = go;
  };
  function go() {
    let left = T; el.innerHTML = `<div class="think"><svg class="cloud" viewBox="0 0 420 230" aria-hidden="true"><path d="M112 178a50 50 0 0 1-12-96A66 66 0 0 1 212 42a66 66 0 0 1 116 36 52 52 0 0 1 2 104 58 58 0 0 1-62 12 78 78 0 0 1-98 0 50 50 0 0 1-58-16z"/><circle cx="82" cy="200" r="14"/><circle cx="52" cy="220" r="8"/></svg><div class="in"></div><p class="tick" aria-hidden="true">${left}</p></div><button class="pad wide">It got in</button><p class="hint">Space bar works too.</p>`; const b = $('.pad', el), box = $('.in', el); b.focus();
    b.onclick = () => { count[r]++; box.innerHTML = icon(r ? 'car' : 'bear', 'pop'); if (r) { box.innerHTML = icon('bear', 'pop'); const c = box.firstChild; setTimeout(() => { if (c.isConnected) box.innerHTML = icon('car', 'pop'); }, 350); } else { const c = box.firstChild; setTimeout(() => c.isConnected && c.remove(), 900); } };
    id = setInterval(() => { if (!el.isConnected) return clearInterval(id); $('.tick', el).textContent = --left; if (left <= 0) { clearInterval(id); r++; r < 2 ? intro() : mid(); } }, 1000);
  }
  function mid() {
    const [a, b] = count;
    el.innerHTML = `<h2>${b < a ? 'Fewer bears with a car to hand' : 'The car did not keep the bear out'}</h2><div class="two"><div><h3>“Don’t think of it”</h3>${bears(a)}</div><div><h3>“Think of a car”</h3>${bears(b)}</div></div><p>${b < a ? 'Practice may explain some of it.' : 'It did not in 1987 either.'} In the real experiment the difference came afterwards: the held-back bear flooded in, and the red car shrank the flood.</p><p class="lead">Habit plans with “not” in them backfire too. Fix three.</p><button class="btn main" data-go>Fix the first</button>`; $('[data-go]', el).onclick = fix;
  }
  function fix() {
    const f = FIXES[k]; let tries = 0; el.innerHTML = `<div class="badplan">${icon('no')}${f.pic.map(p => icon(p)).join('')}<p class="broken">${f.bad}</p></div><p class="lead">Which one will work?</p><div class="planpick">${f.opts.map((o, i) => `<button class="opt" data-o="${i}"><span class="pic">${o[1].map(p => icon(p)).join('')}</span><strong>${o[0]}</strong><small></small></button>`).join('')}</div><div class="out"></div>`;
    $$('.opt', el).forEach(b => b.onclick = () => {
      const o = f.opts[+b.dataset.o], s = $('small', b); tries++; if (!o[3]) { s.textContent = o[2]; b.classList.add('no'); b.disabled = true; return; }
      if (tries === 1) first++; s.textContent = 'A moment, then one thing to do.'; b.classList.add('yes'); $$('.opt', el).forEach(x => x.disabled = true); k++;
      if (k < FIXES.length) { $('.out', el).innerHTML = '<button class="btn main" data-go>Next</button>'; $('[data-go]', el).onclick = fix; $('[data-go]', el).focus({ preventScroll: true }); } else finish('ifp', 'Plan what you will do, never what you won’t.', ['bear', 'negate', 'ifthen'], `You fixed ${first} of ${FIXES.length} on the first try. White bears are thoughts, not habits. The study on habit plans is separate, and it was about eating.`);
    });
  }
  intro();
}

export const LESSONS = [
  { id: 'hands', title: 'Grow a habit', sub: 'In your own hands', mins: 3, run: hands },
  { id: 'curve', title: 'Draw the curve', sub: 'How long it really takes', mins: 3, run: curve },
  { id: 'chain', title: 'Break the chain', sub: 'What a missed day costs', mins: 3, run: chain },
  { id: 'hook', title: 'Find the hook', sub: 'Where a habit will hold', mins: 3, run: hook },
  { id: 'size', title: 'Pick a stone', sub: 'How small to start', mins: 3, run: sizeLesson },
  { id: 'dont', title: 'Don’t think of a bear', sub: 'Why “I won’t” backfires', mins: 3, run: dont },
];
export function lessonView(i) { const L = LESSONS[i]; return `<section class="lesson wrap"><p class="crumb"><a href="#/">All lessons</a><span class="where" role="img" aria-label="Lesson ${i + 1} of ${LESSONS.length}">${LESSONS.map((_, j) => `<i class="${j < i ? 'past' : j === i ? 'now' : ''}"></i>`).join('')}</span></p><h1>${L.title}</h1><div class="stage" id="stage"></div><div id="take"></div></section>`; }
export function mountLesson(i, onDone) {
  const stage = $('#stage'), offs = [], on = (ev, fn) => { if (ev === 'leave') return offs.push(fn); document.addEventListener(ev, fn); offs.push(() => document.removeEventListener(ev, fn)); };
  const finish = (pic, text, ev, note) => { const nx = LESSONS[i + 1]; $('#take').innerHTML = `<div class="take">${icon(pic)}<div><h2>${esc(text)}</h2><div class="check"><a class="btn main" href="#/${nx ? 'lesson/' + nx.id : 'cases'}">${nx ? `Next: ${nx.title}` : 'Open the casebook'}</a><a class="btn quiet" href="#/">See the arch</a></div><details class="more"><summary>The research, and its limits</summary>${ev.map(study).join('')}${note ? `<p>${note}</p>` : ''}</details></div></div>`; onDone(LESSONS[i].id); };
  LESSONS[i].run(stage, finish, on); return () => offs.forEach(f => f());
}
