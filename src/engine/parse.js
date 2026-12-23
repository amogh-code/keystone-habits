import { BEHAVIOURS, BREAKS, OUTCOMES, byId, T, C } from './behaviours.js';

const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9'.:\s-]/g, ' ').replace(/\s+/g, ' ').trim();

function near(a, b) { // one typo allowed in longer words
  if (a === b) return 1;
  if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return 0;
  let i = 0, j = 0, e = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++e > 1) return 0;
    if (a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; }
    else if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return e + (a.length - i) + (b.length - j) <= 1 ? .8 : 0;
}
function phraseHit(words, phrase) {
  const p = phrase.split(' ');
  for (let i = 0; i + p.length <= words.length; i++) {
    let s = 1;
    for (let j = 0; j < p.length && s; j++) s *= near(words[i + j], p[j]);
    if (s) return { s: s * (1 + .6 * (p.length - 1)), at: i };
  }
  return null;
}

const NEG = /\b(stop|quit|quitting|less|reduce|cut|avoid|no more|give up|giving up|don't|dont|do not|kick|break|too much|too many|limit|without|control|addicted|addiction|get rid of|never)\b/;
const DOUBLE = /\b(skip|skipping|missing|avoiding|putting off|forgetting|neglecting|being lazy about|procrastinating (on|about|with)?)\b/;

const SAFETY = [
  ['crisis', /\b(kill myself|suicide|suicidal|self[- ]?harm|cutting myself|cut myself|hurt myself|hurting myself|end my life|want to die|don't want to (live|be alive))\b/],
  ['eating', /\b(purge|purging|throw(ing)? up|vomit(ing)?|laxatives?|starv(e|ing)|(stop|quit|not|avoid) eat(ing)?( (anything|food|at all|completely|entirely|altogether|for .*))*$|eat(ing)? nothing|under (\d{1,3}|1000) cal\w*|(\b[3-9]\d{2}\b) cal\w*( a day)?|anorexi\w*|bulimi\w*|size zero)\b/],
  ['drugs', /\b(heroin|cocaine|meth|opioids?|oxycodone|fentanyl|xanax|benzos?|valium|painkillers|drugs?)\b/],
  ['medstop', /\b(stop|quit|come off|skip|reduce)\b.*\b(medication|medicine|meds|antidepressants?|insulin|ssri|tablets?|pills?)\b/],
];
export const SAFETY_TEXT = {
  crisis: { title: 'This needs a person, not a plan', body: 'What you typed sounds painful, and a habit tool is the wrong help for it. If you might act on it, call your local emergency number now. You can find a free, confidential line in your country at findahelpline.com. In India, Tele-MANAS is on 14416, any hour.', link: ['https://findahelpline.com', 'Find a helpline'] },
  eating: { title: 'I will not build this one', body: 'Plans to eat very little, or to undo eating, can hurt you quickly, and this tool would make them stronger. A doctor or an eating disorder service can help with what sits behind it. If you would like, start with something that looks after you, such as a daily walk or a regular breakfast.', link: ['https://findahelpline.com', 'Find someone to talk to'] },
  drugs: { title: 'Get medical support for this one', body: 'Stopping some drugs suddenly can be dangerous, and good treatment works far better than a plan made alone. Please speak to a doctor or a local drug service first. I can help with a habit that supports recovery, such as a daily walk or calling someone.', link: null },
  medstop: { title: 'Speak to your prescriber first', body: 'Changing or stopping a prescribed medicine suddenly can be risky. That decision belongs with the person who prescribed it. I can help you take it reliably, or build a habit alongside it.', link: null },
};

export function readGoal(text) {
  const t = norm(text || '');
  const words = t.split(' ').filter(Boolean);
  const out = { text: (text || '').trim(), kind: 'build', candidates: [], notes: [], outcome: null, quantity: null, freq: null, time: null, safety: null };
  if (!words.length) return out;
  for (const [id, re] of SAFETY) if (re.test(t)) { out.safety = id; return out; }

  const neg = NEG.test(t), dbl = DOUBLE.test(t);
  // quantities
  let m;
  if ((m = t.match(/(\d+(?:\.\d+)?)\s*-?\s*(hours?|hrs?|h)\b/))) out.quantity = { n: Math.round(+m[1] * 60), unit: 'min' };
  else if ((m = t.match(/(\d+)\s*-?\s*(minutes?|mins?|m)\b/))) out.quantity = { n: +m[1], unit: 'min' };
  else if ((m = t.match(/(\d+)(k)?\s+(steps?|pages?|words?|push[- ]?ups?|squats?|pull[- ]?ups?|flash ?cards?|cards?|reps?|glasses|problems?|questions?|lines?|sit[- ]?ups?|crunches|chapters?)\b/))) out.quantity = { n: +m[1] * (m[2] ? 1000 : 1), unit: 'count', noun: m[3] };
  const NUM = { once: 1, one: 1, twice: 2, two: 2, three: 3, four: 4, five: 5, six: 6, 'every day': 7, daily: 7, everyday: 7 };
  if ((m = t.match(/\b(\d|one|two|three|four|five|six)\s*(?:x|times|days)\s*(?:a|per|each|every)?\s*week/))) out.freq = +m[1] || NUM[m[1]];
  else if ((m = t.match(/\b(once|twice) (?:a|per) week/))) out.freq = NUM[m[1]];
  else if (/\b(every day|everyday|daily|each day|a day|every (morning|night|evening))\b/.test(t)) out.freq = 7;
  else if (/\bweekdays?\b/.test(t)) out.freq = 5;
  if (/\b(morning|mornings|breakfast|wake)\b/.test(t)) out.time = 'morning';
  else if (/\b(night|nights|bed|bedtime)\b/.test(t)) out.time = 'night';
  else if (/\b(evening|evenings|dinner)\b/.test(t)) out.time = 'evening';

  // Score every behaviour
  const scored = [];
  for (const b of [...BEHAVIOURS, ...BREAKS]) {
    let s = 0, at = 99;
    for (const k of b.kw) { const h = phraseHit(words, k); if (h) { s = Math.max(s, h.s) + (s ? .15 : 0); at = Math.min(at, h.at); } }
    if (!s) continue;
    // "read more instead of scrolling": what comes after "instead of" is the thing to drop
    const isBreak = b.kind === 'break';
    if (isBreak) s *= neg && !dbl ? 1.5 : (dbl ? .4 : .75);
    else s *= neg && !dbl ? .45 : 1.1;
    scored.push({ id: b.id, s, at, direct: true });
  }
  const instead = t.match(/\b(instead of|rather than)\b/);
  if (instead) for (const c of scored) { const b = byId(c.id); c.s *= b.kind === 'build' ? 2 : .5; }

  // Outcome goals contribute behaviours too
  let best = null;
  for (const o of OUTCOMES) for (const k of o.kw) { const h = phraseHit(words, k); if (h && (!best || h.s > best.s)) best = { ...h, o }; }
  scored.sort((a, b) => b.s - a.s);
  const directTop = scored[0];
  const breakWins = directTop && byId(directTop.id).kind === 'break' && neg && !dbl;
  if (best && !breakWins && (!directTop || best.s >= directTop.s * .85)) {
    out.outcome = best.o.why;
    best.o.ids.forEach((id, i) => {
      const e = scored.find(c => c.id === id), v = best.s * (1 - .08 * i);
      if (e) e.s = Math.max(e.s, v) + .1; else scored.push({ id, s: v, at: 99, direct: false });
    });
  }
  scored.sort((a, b) => b.s - a.s || a.at - b.at);
  const top = scored[0];
  out.kind = top ? byId(top.id).kind : (neg && !dbl ? 'break' : 'build');
  out.candidates = scored.filter(c => c.s >= top.s * .45).slice(0, 5).map(c => c.id);
  if (scored.filter(c => c.direct && c.s >= top.s * .6 && c.at < 99).length > 1 && /\b(and|also|plus)\b/.test(t)) out.notes.push('You named more than one habit. Detailed plans work best one at a time, so choose the one that matters most.');
  if (dbl && neg) out.notes.push('I read this as a habit you want to keep up, not one you want to stop.');
  out.phrase = toPhrase(t);
  return out;
}

const IRR = { running: 'run', swimming: 'swim', getting: 'get', sitting: 'sit', writing: 'write', making: 'make', taking: 'take', practicing: 'practise', practising: 'practise', using: 'use', having: 'have', giving: 'give', waking: 'wake', cutting: 'cut', putting: 'put', baking: 'bake', planning: 'plan', cycling: 'cycle', dancing: 'dance', driving: 'drive', being: 'be' };
export function toPhrase(t) {
  let p = norm(t).replace(/^(please |so |ok |hey )+/, '')
    .replace(/^(i'd|i would|i) (really |just )*(want|like|need|wish|have|love|hope|plan|am trying|'m trying|try) to /, '').replace(/^(want|need|trying|try|help me|i should|i must|i will|to|my goal is to|goal:?) (to )?/, '')
    .replace(/^(start|begin|get into|get better at|be better at|keep|do more|make time for|build a habit of|get in the habit of|remember to) /, '')
    .replace(/\s*\b(every ?day|daily|each day|every (morning|night|evening)|in the (morning|evening)|at night|more often|more|regularly|consistently|(\d|once|twice|two|three|four|five) ?(x|times|days)? (a|per) week)\b/g, '')
    .replace(/\s+/g, ' ').trim();
  const w = p.split(' ');
  if (IRR[w[0]]) w[0] = IRR[w[0]];
  else if (/^[a-z]{3,}ing$/.test(w[0]) && !/^(bring|sing|ring|swing|string|spring|thing|morning|evening|nothing|something)$/.test(w[0])) w[0] = w[0].replace(/([bdgmnprt])\1ing$/, '$1').replace(/ing$/, '');
  return w.join(' ').slice(0, 80);
}

// Something the library does not know: build a behaviour around the person's own words.
export function customBehaviour(phrase, quantity) {
  const p = phrase.trim().replace(/[.!]+$/, '') || 'do it';
  let ladder;
  const cm = p.match(/^(.*?)(\d+)\s+(.*)$/);
  if (cm && quantity?.unit !== 'min') {
    const n = +cm[2], fmt = `${cm[1]}{n} ${cm[3]}`, steps = [...new Set([.1, .25, .5, 1].map(f => Math.max(1, Math.round(n * f))))];
    ladder = steps.length > 1 ? C(fmt, steps, Math.min(1, 20 / n)) : T(p, [5, 10, 20, 30], `get set up to ${p}`);
  } else {
    const base = p.replace(/\s*(for )?\d+\s*-?\s*(minutes?|mins?|hours?|hrs?)\b/, '').trim() || p;
    const cap = quantity?.unit === 'min' ? quantity.n : 30;
    ladder = T(base, [...new Set([5, 10, 20, 30, cap].filter(x => x <= cap))].sort((a, b) => a - b), `get everything ready to ${base}, and start`);
    if (!ladder.steps.length) ladder.steps = [ladder.make(cap)];
  }
  return { id: 'custom', name: p[0].toUpperCase() + p.slice(1), domain: 'own', kw: [], ladder, kind: 'build', place: 'any', energy: .4, hard: 1.2, prep: 'Set out what you need the night before', why: 'Your own words, turned into steps.' };
}
export { norm };
