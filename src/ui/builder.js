import { ANCHORS, DEFAULT_ANCHORS, BREAK_CUES, FUNCTIONS, REPLACE, byId } from '../engine/behaviours.js';
import { readGoal, customBehaviour, SAFETY_TEXT } from '../engine/parse.js';
import { buildHabit, rungs, KILLERS, WEIGHTS, FACTOR_TEXT, clock, pct, sizeOdds } from '../engine/plan.js';
import { automaticity, forecast } from '../engine/model.js';
import { arch } from './arch.js';
import { esc, say, cites, supportsOf, spanText } from './bits.js';

export const newDraft = (text = '', last) => ({
  step: 0, text, read: text ? readGoal(text) : null, pick: null, own: null, force: null,
  anchors: last?.anchors?.length ? Object.fromEntries(ANCHORS.map(a => { const l = last.anchors.find(x => x.id === a.id); return [a.id, { on: !!l, time: l?.time || a.time, reg: l?.reg ?? .9 }]; })) : Object.fromEntries(ANCHORS.map(a => [a.id, { on: DEFAULT_ANCHORS.includes(a.id), time: a.time, reg: .9 }])),
  days: [1, 2, 3, 4, 5, 6, 0], chrono: last?.chrono || 'neutral', freq: 0, confidence: 7, enjoy: 3, killers: [], pleasure: last?.pleasure || '', cue: null, fn: null, strength: 4, replacement: null, replOwn: '', anchorChoice: null, rungChoice: null,
});
const DAYSETS = { 7: [1, 2, 3, 4, 5, 6, 0], 6: [1, 2, 3, 4, 5, 6], 5: [1, 2, 3, 4, 5], 4: [1, 2, 4, 6], 3: [1, 3, 5], 2: [2, 5], 1: [6] };
export function setText(d, text) {
  d.text = text; d.read = readGoal(text); d.pick = d.read.candidates[0] || null; d.own = d.read.phrase || ''; d.force = null; d.anchorChoice = d.rungChoice = d.replacement = d.cue = d.fn = null;
  if (!d.pick) d.pick = 'own';
  d.days = DAYSETS[d.read.freq] || DAYSETS[7];
}
export const kindOf = d => d.pick === 'own' ? (d.force || d.read?.kind || 'build') : byId(d.pick)?.kind || 'build';
const customBreak = name => ({ id: 'customb', name: name[0]?.toUpperCase() + name.slice(1), domain: 'replace', kind: 'break', place: 'any', energy: .2, hard: 1.3, kw: [], fn: ['stimulation', 'escape', 'comfort', 'hands'], cues: ['bored', 'stress', 'tasks', 'inbed', 'homealone', 'gethome'], barriers: ['Put one extra step between you and it, such as another room, a lock or a sign-out', 'Spend that time somewhere you have never done it'] });
export const behaviourOf = d => d.pick !== 'own' ? byId(d.pick) : kindOf(d) === 'break' ? customBreak(stripStop(d.own || 'this')) : customBehaviour(d.own || 'do it', d.read?.quantity);
const stripStop = s => s.replace(/^(stop|quit|avoid|reduce|give up|less|cut down on|cut out|no more)\s+/, '') || s;
export const negated = s => /\b(not|no|never|don't|dont|stop|avoid|quit|without)\b|n't\b|n’t\b/i.test(s || '');

export function makeHabit(d, others, today) {
  const b = behaviourOf(d), own = d.pick === 'own';
  const profile = kindOf(d) === 'break'
    ? { cue: d.cue || b.cues[0], fn: d.fn || b.fn[0], strength: d.strength, replacement: d.replacement === 'own' ? (d.replOwn.trim() && !negated(d.replOwn) ? d.replOwn.trim().replace(/^i will /i, '').replace(/[.!]+$/, '') : REPLACE[d.fn || b.fn[0]][0]) : d.replacement, killers: [], anchors: [] }
    : { anchors: ANCHORS.filter(a => d.anchors[a.id].on).map(a => ({ id: a.id, time: d.anchors[a.id].time || a.time, reg: d.anchors[a.id].reg })), chrono: d.chrono, freq: d.freq, confidence: d.confidence, enjoy: d.enjoy, killers: d.killers, pleasure: d.pleasure.trim().slice(0, 60), days: d.days, when: d.read?.time, anchorChoice: d.anchorChoice };
  if (kindOf(d) === 'build' && !profile.anchors.length) profile.anchors = [{ id: 'lunch', time: '13:00', reg: .9 }];
  const h = buildHabit({ goalText: d.text, behaviourId: b.id, custom: own ? b : null, profile, quantity: d.read?.quantity }, others, today);
  if (d.rungChoice !== null && rungs(h.behaviour)[d.rungChoice]) { h.plan.rung = d.rungChoice; h.plan.goal = Math.max(h.plan.goal, d.rungChoice); h.plan.p0 = Math.min(.92, Math.max(.4, sizeOdds(h.behaviour, rungs(h.behaviour)[d.rungChoice].m, profile))); const r = h.reasons.find(r => r.part === 'size'); if (r) r.text = `You chose this size yourself. My starting guess is about ${pct(h.plan.p0)} on an ordinary day.`; }
  return h;
}

const radio = (name, v, cur, label, sub = '') => `<label class="opt"><input type="radio" name="${name}" value="${esc(v)}" ${String(cur) === String(v) ? 'checked' : ''}><span><strong>${label}</strong>${sub ? `<small>${sub}</small>` : ''}</span></label>`;
const chip = (name, v, on, label) => `<label class="chip"><input type="checkbox" name="${name}" value="${v}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
const rchip = (name, v, cur, label) => `<label class="chip"><input type="radio" name="${name}" value="${v}" ${String(cur) === String(v) ? 'checked' : ''}><span>${label}</span></label>`;
const D = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']];
export const STEPS = { build: ['The action', 'Your day', 'What usually goes wrong', 'Your plan'], break: ['The habit', 'When it happens', 'What to do instead', 'Your plan'] };

function stepGoal(d) {
  const r = d.read, sf = r?.safety && SAFETY_TEXT[r.safety];
  let body = '';
  if (sf) body = `<div class="notice" role="alert"><h2>${sf.title}</h2><p>${sf.body}</p>${sf.link ? `<p><a class="btn" href="${sf.link[0]}" target="_blank" rel="noopener">${sf.link[1]}</a></p>` : ''}</div>`;
  else if (r && d.text.trim()) {
    const list = r.candidates.map(id => byId(id));
    body = `${r.outcome ? `<p class="lead">${r.outcome} Choose one.</p>` : list.length ? `<p class="lead">${list.length > 1 ? 'I read that as one of these. Choose the one you would be glad to repeat.' : 'I read that as this. Change it if I am wrong.'}</p>` : `<p class="lead">I do not have this one in my library, so I will build it from your own words.</p>`}
      ${r.notes.map(n => `<p class="note">${n}</p>`).join('')}
      <fieldset class="opts"><legend class="sr">Which action?</legend>${list.map(b => radio('pick', b.id, d.pick, b.name, b.kind === 'break' ? 'A habit to replace' : b.why)).join('')}${radio('pick', 'own', d.pick, 'Use my own words', 'For anything not listed here')}</fieldset>
      ${d.pick === 'own' ? `<div class="own"><label for="own">Finish the sentence: “I will …”</label><input id="own" data-in="own" value="${esc(d.own)}" maxlength="80" autocomplete="off"><div class="chips" role="radiogroup" aria-label="Start or stop">${rchip('force', 'build', kindOf(d), 'I want to do this')}${rchip('force', 'break', kindOf(d), 'I want to stop this')}</div></div>` : ''}`;
  }
  return `<label class="q" for="goal">What do you want to do, or stop doing?</label><input id="goal" class="big" data-in="text" value="${esc(d.text)}" maxlength="140" placeholder="Read before bed" autocomplete="off"><div id="goal-out">${body}</div>`;
}
const stepDay = d => `<h2 class="q">Which of these happen in your day?</h2><p class="lead">A new habit needs something solid to attach to. Pick the moments you have, set rough times, and be honest about how regular they are.</p>
  <div class="moments">${ANCHORS.map(a => { const x = d.anchors[a.id]; return `<div class="moment ${x.on ? 'on' : ''}"><label><input type="checkbox" name="anchor" value="${a.id}" ${x.on ? 'checked' : ''}><span>${a.label}</span></label>${x.on ? `<input type="time" data-t="${a.id}" value="${x.time}" aria-label="Time: ${a.label}"><select data-reg="${a.id}" aria-label="How regular: ${a.label}">${[[1, 'Every day'], [.8, 'Most days'], [.45, 'It varies']].map(([v, l]) => `<option value="${v}" ${(x.reg >= .95 ? 1 : x.reg >= .7 ? .8 : .45) === v ? 'selected' : ''}>${l}</option>`).join('')}</select>` : ''}</div>`; }).join('')}</div>
  <h3 class="q3">Which days?</h3><div class="chips">${D.map(([v, l]) => chip('day', v, d.days.includes(v), l)).join('')}</div>
  <h3 class="q3">When do you have the most energy?</h3><div class="chips" role="radiogroup">${rchip('chrono', 'morning', d.chrono, 'Morning')}${rchip('chrono', 'neutral', d.chrono, 'Around midday')}${rchip('chrono', 'evening', d.chrono, 'Evening')}</div>`;
const stepRisk = d => `<h2 class="q">What stopped you last time?</h2><p class="lead">Pick up to three. Each one switches on a different part of the plan. If this is your first try, pick what you expect.</p>
  <div class="chips tall">${Object.entries(KILLERS).map(([k, l]) => chip('killer', k, d.killers.includes(k), l)).join('')}</div>
  <h3 class="q3">How often do you do it now?</h3><div class="chips" role="radiogroup">${rchip('freq', 0, d.freq, 'Never or rarely')}${rchip('freq', 1, d.freq, 'Now and then')}${rchip('freq', 2, d.freq, 'Most weeks')}</div>
  <h3 class="q3"><label for="conf">How sure are you that you will do it? <output id="conf-o">${d.confidence}</output> out of 10</label></h3><input id="conf" type="range" min="0" max="10" value="${d.confidence}" data-in="confidence">
  <h3 class="q3">While you are doing it, is it enjoyable?</h3><div class="chips" role="radiogroup">${rchip('enjoy', 1, d.enjoy, 'Not really')}${rchip('enjoy', 3, d.enjoy, 'It is fine')}${rchip('enjoy', 5, d.enjoy, 'I like it')}</div>
  <h3 class="q3"><label for="plea">Something you enjoy that could go with it (optional)</label></h3><input id="plea" data-in="pleasure" value="${esc(d.pleasure)}" maxlength="60" placeholder="a favourite podcast" autocomplete="off">`;
const stepCue = d => { const b = behaviourOf(d), all = [...b.cues, ...Object.keys(BREAK_CUES).filter(k => !b.cues.includes(k) && k !== 'alarm')]; return `<h2 class="q">When does it happen most?</h2><p class="lead">The plan starts at the moment the old habit starts. If there are several, pick the most common one.</p>
  <div class="chips tall" role="radiogroup">${all.map(k => rchip('cue', k, d.cue || b.cues[0], BREAK_CUES[k][1])).join('')}</div>
  <h3 class="q3"><label for="str">How automatic is it? <output id="str-o">${d.strength}</output> out of 7</label></h3><p class="hint">1 means you decide each time. 7 means you are doing it before you notice.</p><input id="str" type="range" min="1" max="7" value="${d.strength}" data-in="strength">`; };
const stepRepl = d => { const b = behaviourOf(d), fn = d.fn || b.fn[0], all = [...b.fn, ...Object.keys(FUNCTIONS).filter(k => !b.fn.includes(k))], cur = d.replacement || REPLACE[fn][0]; return `<h2 class="q">What does it give you?</h2><p class="lead">A replacement only lasts if it does the same job.</p>
  <div class="chips tall" role="radiogroup">${all.map(k => rchip('fn', k, fn, FUNCTIONS[k])).join('')}</div>
  <h3 class="q3">So when it comes up, I will…</h3><fieldset class="opts"><legend class="sr">Replacement</legend>${REPLACE[fn].map(r => radio('repl', r, cur, esc(r[0].toUpperCase() + r.slice(1)))).join('')}${radio('repl', 'own', cur, 'Something of my own')}</fieldset>
  ${cur === 'own' ? `<div class="own"><label for="replo">I will …</label><input id="replo" data-in="replOwn" value="${esc(d.replOwn)}" maxlength="80" placeholder="text my sister" autocomplete="off"><p class="note" id="neg" ${negated(d.replOwn) ? '' : 'hidden'}>Say what you will do, not what you will avoid. Plans with “not” in them tend to make the habit stronger. <a href="#/evidence/negate">The study</a></p></div>` : ''}`; };

export function planView(h, d) {
  const br = h.behaviour.kind === 'break', a = automaticity(h), f = forecast(h, a, h.plan.p0), R = rungs(h.behaviour);
  const REASON = { cue: 'Why this moment', action: 'Why a replacement', size: 'Why this size', barrier: 'Change your surroundings', reminder: 'Reminder', prep: 'Set-up', reward: 'Reward', backup: 'Second chance', reserve: 'Skips', coping: 'Obstacle plan' };
  const sup = Object.fromEntries(supportsOf(h).map(s => [s.k, s.text])), S = h.plan.supports;
  const detail = { barrier: S.barrier, reminder: S.reminder, prep: S.prep, reward: S.reward, backup: sup.backup, coping: h.plan.coping.map(c => `If ${c.if}, then I will ${c.then}.`).join(' ') };
  return `<h2 class="q">Here is your plan</h2><p class="lead">It should stand by itself in ${spanText(f)}. People differ a lot, so this is loose. It tightens as you check in.</p>
  <dl class="reasons">${h.reasons.map(r => `<div><dt>${REASON[r.part]}</dt><dd>${detail[r.part] ? `<strong>${esc(detail[r.part])}${/[.!]$/.test(detail[r.part]) ? '' : '.'}</strong> ` : ''}${esc(r.text)} ${cites(r.ev)}</dd></div>`).join('')}</dl>
  ${br ? '' : `<details class="more"><summary>Change the moment or the size</summary>
    <h3 class="q3"><label for="achoice">Moment</label></h3><select id="achoice">${h.plan.rank.map(r => `<option value="${r.id}" ${r.id === h.plan.anchor ? 'selected' : ''}>${r.label}, ${clock(r.time)} (scores ${Math.round(r.score * 100)})</option>`).join('')}</select>
    ${h.behaviour.whole ? '' : `<h3 class="q3"><label for="rchoice">Starting size</label></h3><select id="rchoice">${R.map((r, i) => `<option value="${i}" ${i === h.plan.rung ? 'selected' : ''}>${esc(r.t[0].toUpperCase() + r.t.slice(1))}</option>`).join('')}</select>`}
    ${rankTable(h.plan.rank)}</details>`}`;
}
export function rankTable(rank) {
  const ks = Object.keys(WEIGHTS);
  return `<div class="scroll"><table class="rank"><caption>How each moment scored, out of 100</caption><thead><tr><th scope="col">Moment</th><th scope="col">Score</th>${ks.map(k => `<th scope="col">${FACTOR_TEXT[k]}</th>`).join('')}</tr></thead><tbody>${rank.slice(0, 6).map(r => `<tr><th scope="row">${r.label}</th><td><b>${Math.round(r.score * 100)}</b></td>${ks.map(k => `<td>${Math.round(r.parts[k] * 100)}<small>/${Math.round(WEIGHTS[k] * 100)}</small></td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="hint">Deal-breakers, such as being in the wrong place or having no time, cut the total further.</p>`;
}

export function builderView(d, others, today) {
  const kind = d.read ? kindOf(d) : 'build', steps = STEPS[kind], ok = canNext(d), h = ok ? makeHabit(d, others, today) : null;
  const body = d.step === 0 ? stepGoal(d) : kind === 'build' ? [null, stepDay, stepRisk][d.step]?.(d) : [null, stepCue, stepRepl][d.step]?.(d);
  return `<section class="build"><div class="form"><ol class="steps">${steps.map((s, i) => `<li class="${i === d.step ? 'now' : i < d.step ? 'past' : ''}">${i < d.step ? `<button data-act="step" data-v="${i}">${s}</button>` : `<span ${i === d.step ? 'aria-current="step"' : ''}>${s}</span>`}</li>`).join('')}</ol>
    <div class="body">${d.step === 3 ? planView(h, d) : body}</div>
    <div class="nav">${d.step ? '<button class="btn quiet" data-act="back">Back</button>' : ''}<button class="btn main" data-act="${d.step === 3 ? 'start' : 'next'}" ${ok ? '' : 'disabled'}>${d.step === 3 ? 'Start building' : 'Continue'}</button></div></div>
    <aside class="site" id="preview">${preview(d, h)}</aside></section>`;
}
export function preview(d, h) {
  return `<p class="inscription ${h ? '' : 'empty'}">${h ? (d.step >= 1 ? say(h) : `<span class="if"><b>If</b> …,</span> <span class="then"><b>then</b> I will ${esc(kindOf(d) === 'break' ? 'do something else' : rungs(h.behaviour)[h.plan.rung].t)}.</span>`) : '<span class="if"><b>If</b> …,</span> <span class="then"><b>then</b> I will ….</span>'}</p>${arch({ mean: 0, pier: Math.min(6, d.step * 2), supports: d.step >= 2 && h ? supportsOf(h) : [], title: 'Foundations' })}`;
}
export function canNext(d) {
  if (!d.read || !d.text.trim() || d.read.safety) return false;
  if (d.pick === 'own' && !(d.own || '').trim()) return false;
  if (d.pick === 'own') { const s = readGoal(d.own).safety; if (s) return false; }
  if (d.step >= 1 && kindOf(d) === 'build' && (!ANCHORS.some(a => d.anchors[a.id].on) || !d.days.length)) return false;
  if (d.step >= 2 && kindOf(d) === 'break' && d.replacement === 'own' && (!d.replOwn.trim() || negated(d.replOwn))) return false;
  return true;
}
