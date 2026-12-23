// Drives the built page like a person would: plans habits, checks in for weeks, breaks things on purpose.
import { chromium } from 'playwright'; import assert from 'node:assert/strict'; import { mkdirSync } from 'node:fs';
const OUT = process.env.SHOTS || ''; if (OUT) mkdirSync(OUT, { recursive: true });
const base = new URL('../docs/index.html', import.meta.url).href, b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); const errs = []; let n = 0;
const ok = (name, v) => { assert.ok(v, name); n++; console.log('ok', name); };
const ctx = async (o = {}) => { const c = await b.newContext({ viewport: { width: 1360, height: 850 }, acceptDownloads: true, ...o }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.at = (d, h = '') => p.goto(`${base}?today=${d}${h}`); return p; };
const shot = (p, k, full = true) => OUT && p.screenshot({ path: `${OUT}/${k}.png`, fullPage: full });
const day = i => new Date(Date.UTC(2026, 0, 5 + i)).toISOString().slice(0, 10);
const fits = async (p, k) => ok(`${k}: no sideways scroll`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));

const only = process.argv[2]; // desk, phone or extra; everything when left out
for (const [size, o] of [['desk', {}], ['phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, colorScheme: 'dark' }]]) {
  if (only && only !== size) continue;
  const p = await ctx(o), s = k => shot(p, `${size}-${k}`);
  await p.at(day(0)); await p.waitForTimeout(size === 'desk' ? 2500 : 600); await fits(p, size + ' home'); await s('home');
  await p.fill('#goal0', 'Read 20 pages every night'); await p.keyboard.press('Enter'); await p.waitForSelector('#goal'); ok('reads the goal', await p.isChecked('input[value=read]')); await s('b1');
  await p.click('.nav .main'); await p.check('input[name=anchor][value=coffee]'); await fits(p, size + ' day'); await s('b2');
  await p.click('.nav .main'); for (const k of ['time', 'mood', 'people']) await p.check(`input[value=${k}]`); await p.click('.chip:has(input[value=kit])'); ok('stops at three', !(await p.isChecked('input[value=kit]'))); await p.fill('#plea', 'my favourite tea'); await s('b3');
  await p.click('.nav .main'); { const t = (await p.innerText('.site .inscription')).replace(/\s+/g, ' '); ok('plan has an if-then: ' + t, /If (I have|I) .* then I will/.test(t)); }; await s('b4');
  await p.click('[data-act=start]'); await p.waitForSelector('dialog[open]'); for (let i = 0; i < 3; i++) await p.click('#yes'); await p.click('#no'); await s('t0');
  // eight weeks of check-ins with a hidden weakness: forgets, until a reminder is added
  let changes = 0, rated = 0;
  for (let i = 0; i < 56; i++) {
    if (i) { await p.at(day(i), '#/today'); await p.waitForSelector('.today'); }
    if (await p.$('#rate')) { for (let q = 0; q < 4; q++) await p.check(`#rate input[name=q${q}][value="${Math.min(7, 2 + (i / 9 | 0))}"]`, { force: true }); await p.click('#rate .main'); rated++; }
    const miss = i < 24 ? i % 3 === 1 : i % 11 === 4;
    if (miss) { await p.click('[data-act=miss]'); if (i === 1) await s('why'); await p.click('[data-act=why][data-v=forgot]'); } else { await p.click('[data-act=did]'); if (i === 0) await s('effort'); await p.click(`[data-act=effort][data-v="${1 + i % 2}"]`); }
    if (await p.$('.proposal')) { if (!changes) await s('proposal'); { const t = await p.innerText('.proposal h2'); await p.click('[data-act=accept]'); changes++; if (process.env.V) console.log(i, t, await p.innerText('.notes').catch(() => '-'), '|', await p.evaluate(() => { const h = JSON.parse(localStorage['keystone-v1']).habits[0]; return h.experiments.length + ' ' + h.log.length; })); } }
  }
  ok('it adapted', changes >= 2); ok('weekly ratings were taken', rated >= 6); await fits(p, size + ' today'); await s('t56');
  await p.click('nav a[href="#/progress"]'); await fits(p, size + ' progress'); await p.hover('.chart svg'); ok('chart tooltip', await p.isVisible('.tip')); await s('progress');
  await p.click('nav a[href="#/reasoning"]'); await p.waitForSelector('.exp'); await fits(p, size + ' reasoning'); { const k = (await p.$$('.exp li')).length; ok(`experiments listed ${k} ${changes}`, k === changes); }; await s('reasoning');
  await p.click('nav a[href="#/evidence"]'); await p.waitForSelector('.ev'); await fits(p, size + ' evidence'); await s('evidence');
  await p.click('nav a[href="#/demo"]'); await p.waitForTimeout(700); await p.fill('#seek', '60'); await fits(p, size + ' demo'); await s('demo'); await p.evaluate(() => { const e = document.querySelector('#seek'); e.value = e.max; e.dispatchEvent(new Event('input', { bubbles: true })); }); ok('demo ends with the keystone', (await p.$$('#d-arch .arch.done')).length === 1); await p.waitForTimeout(500); await s('demo-end');
  await p.click('nav a[href="#/data"]'); await p.waitForSelector('[data-act=export]'); await s('data'); const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=export]')]); const file = await dl.path();
  await p.click('[data-act=wipe]'); await p.click('#yes'); await p.waitForSelector('#goal0'); ok('wiped', true); await p.at(day(56), '#/data'); await p.setInputFiles('#import', file); await p.waitForSelector('.today'); ok('backup restores', (await p.innerText('.cap')).includes('stones') || (await p.innerText('.cap')).includes('keystone'));
  await p.at(day(56), '#/data'); await p.setInputFiles('#import', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"v":1,"habits":[{}]}') }); await p.waitForTimeout(100); ok('rejects a bad file', (await p.innerText('#toast')).includes('not a Keystone backup'));
}
if (!only || only === 'extra') { // a habit to replace, plus the guard rails
  const p = await ctx(); await p.at(day(0), '#/new'); await p.fill('#goal', 'stop scrolling instagram in bed'); ok('reads a habit to stop', await p.isChecked('input[value=scroll]')); await p.click('.nav .main'); await p.check('input[value=inbed]', { force: true }); await p.fill('#str', '6'); await shot(p, 'break-cue'); await p.click('.nav .main'); await p.check('input[name=repl][value=own]'); await p.fill('#replo', 'not touch my phone'); ok('refuses a “not” plan', await p.isDisabled('.nav .main') && await p.isVisible('#neg')); await p.fill('#replo', 'read one page of my book'); await p.click('.nav .main'); await shot(p, 'break-plan'); await p.click('[data-act=start]'); await p.click('#no'); await p.click('[data-act=nocue]'); ok('logs a day the moment never came', (await p.innerText('.logged')).includes('did not come up'));
  await p.click('[data-act=another]'); ok('warns about a second habit', (await p.innerText('dialog')).includes('second habit')); await p.click('#yes'); await p.fill('#goal', 'eat 500 calories a day'); ok('declines unsafe goals', await p.isDisabled('.nav .main') && await p.isVisible('.notice')); await shot(p, 'safety');
  await p.fill('#goal', 'water my plants'); await p.fill('#goal', 'practise <b>juggling</b> 10 minutes'); ok('own words are escaped', !(await p.$('#preview b b, .own b'))); await p.click('.nav .main'); await p.click('.nav .main'); await p.click('.nav .main'); await p.click('[data-act=start]'); await p.click('#no'); await p.click('[data-act=skip]'); ok('skip works', (await p.innerText('.logged')).includes('skip'));
  await p.click('[data-act=redo]'); await p.click('[data-act=pause]'); ok('pauses', (await p.innerText('.panel')).includes('Paused')); await p.click('[data-act=resume]'); const [ics] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=ics]')]); ok('calendar file', ics.suggestedFilename().endsWith('.ics')); await p.click('[data-act=retire]'); await p.click('#yes'); ok('removes one habit', (await p.$$('.tabs [data-act=habit]')).length === 1);
}
if (!only || only === 'extra') { const c = await b.newContext(); await c.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(base); ok('opens with storage blocked', await p.isVisible('#goal0')); }
assert.deepEqual(errs, []); console.log(`${n} checks passed, no page errors`); await b.close();
