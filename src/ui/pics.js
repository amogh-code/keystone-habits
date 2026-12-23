// Every picture that is not the arch: icons, faces, the bear, and one small figure per study.
// a = action blue, o = ochre, w = white stone with an edge, l / lo / lr = lines in blue, ochre, red, r = red.
const I = {
  // moments
  alarm: '<circle class="w" cx="24" cy="27" r="14"/><path class="l" d="M24 19v8l5 4M14 41l-3 4M34 41l3 4"/><path class="o" d="M6 17a8 8 0 0 1 12-7zM42 17a8 8 0 0 0-12-7z"/>',
  wake: '<path class="o" d="M12 33a12 12 0 0 1 24 0z"/><path class="lo" d="M24 9v6M9 16l4 4M39 16l-4 4M3 29h4M41 29h4"/><path class="l" d="M4 36h40M12 43h24"/>',
  brusham: '<g transform="rotate(-38 24 24)"><path class="w" d="M30 15h16v11H30z"/><path class="lt" d="M34 16v9M38 16v9M42 16v9"/><rect class="a" x="-3" y="25" width="50" height="7" rx="3.500"/></g>',
  coffee: '<path class="a" d="M8 19h26v14a9 9 0 0 1-9 9h-8a9 9 0 0 1-9-9z"/><path class="l" d="M34 23h4a4 4 0 0 1 0 10h-4"/><path class="lo" d="M16 13c-3-4 3-5 0-9M26 13c-3-4 3-5 0-9"/>',
  shower: '<path class="l" d="M10 44V12a7 7 0 0 1 14 0v3"/><path class="a" d="M13 24a11 11 0 0 1 22 0z"/><path class="lo" d="M17 30v3M24 30v3M31 30v3M17 39v3M24 39v3M31 39v3"/>',
  pray: '<path class="a" d="M4 28h40c-2 9-9 14-20 14S6 37 4 28z"/><path class="o" d="M24 4c6 8 8 11 8 15a8 8 0 0 1-16 0c0-4 2-7 8-15z"/>',
  breakfast: '<path class="w" d="M8 21C9 9 20 5 29 9c9 3 15 9 12 18-2 9-10 9-15 14C17 45 6 38 8 21z"/><circle class="o" cx="24" cy="24" r="8"/>',
  leave: '<path class="a" d="M8 4h32v40H8z"/><path class="w" d="M13 9h16l-3 35H13z"/><circle class="o" cx="23" cy="27" r="2.4"/>',
  deskstart: '<path class="a" d="M8 9h32v24H8z"/><path class="w" d="M12 13h24v16H12z"/><path class="a" d="M2 36h44l-3 6H5z"/>',
  lunch: '<circle class="w" cx="24" cy="25" r="13"/><circle class="o" cx="24" cy="25" r="6"/><path class="l" d="M5 8v9a3 3 0 0 0 5 0V8M7.500 19v22M42 8c-4 3-4 12-1 16v17"/>',
  workend: '<path class="l" d="M17 14V9h14v5"/><rect class="a" x="4" y="14" width="40" height="27" rx="3"/><path class="o" d="M20 24h8v7h-8z"/>',
  gethome: '<path class="a" d="M3 24 24 5l21 19-3 4-3-2v18H9V26l-3 2z"/><path class="o" d="M19 44V30h10v14z"/>',
  dinner: '<path class="a" d="M8 22h32v13a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7z"/><path class="l" d="M3 26h5M40 26h5M7 18h34"/><path class="lo" d="M18 12c-3-3 3-5 0-8M30 12c-3-3 3-5 0-8"/>',
  dishes: '<circle class="w" cx="21" cy="26" r="17"/><circle class="w" cx="21" cy="26" r="9"/><path class="a" d="M39 4c4 5 5 8 5 10a5 5 0 0 1-10 0c0-2 1-5 5-10z"/>',
  brushpm: '<g transform="translate(-2 6) rotate(-38 24 24)"><path class="w" d="M30 15h16v11H30z"/><path class="lt" d="M34 16v9M38 16v9M42 16v9"/><rect class="a" x="-3" y="25" width="50" height="7" rx="3.500"/></g><path class="o" d="M13 2a10 10 0 1 0 9 14A8 8 0 0 1 13 2z"/>',
  bed: '<path class="a" d="M2 10h5v16h37a2 2 0 0 1 2 2v14h-5v-6H7v6H2z"/><path class="w" d="M10 15h11a3 3 0 0 1 3 3v6H10z"/><path class="o" d="M26 24v-5h12a6 6 0 0 1 6 5z"/>',
  // habits
  book: '<path class="a" d="M2 10h20l2 3 2-3h20v31H27l-3 3-3-3H2z"/><path class="w" d="M6 7c8-2 14 0 18 4v28c-4-4-10-5-18-4zM42 7c-8-2-14 0-18 4v28c4-4 10-5 18-4z"/>',
  shoe: '<path class="a" d="M4 14c5 4 10 3 13-2l14 14c3 2 14 1 14 9v1H3V18z"/><path class="o" d="M3 36h42v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/><path class="cw" d="m21 22 5-4M26 27l5-4"/>',
  sit: '<circle class="o" cx="24" cy="9" r="6"/><path class="a" d="M17 18h14l3 13 9 6c2 5-2 7-6 6l-13-5-13 5c-4 1-8-1-6-6l9-6z"/>',
  guitar: '<path class="l" d="m27 21 15-15M38 5l6 6"/><path class="o" d="M20 18c4-3 9-1 10 2s5 5 1 10c-3 3-5 2-7 6-3 7-12 9-18 3s-4-15 3-18c4-2 5-1 7-3z"/><circle class="a" cx="20" cy="28" r="4.500"/>',
  weights: '<path class="l" d="M13 24h22"/><rect class="a" x="8" y="11" width="8" height="26" rx="2"/><rect class="a" x="32" y="11" width="8" height="26" rx="2"/><rect class="o" x="2" y="17" width="6" height="14" rx="2"/><rect class="o" x="40" y="17" width="6" height="14" rx="2"/>',
  talk: '<path class="a" d="M3 7h27v20H16l-7 7v-7H3z"/><path class="o" d="M34 16h11v19h-5v7l-7-7H20v-5h14z"/><path class="cw" d="M9 14h15M9 20h9"/>',
  stretch: '<circle class="o" cx="33" cy="9" r="5.500"/><path class="lb" d="M28 17 17 27l13 5M17 27 5 41M30 32l12 9M27 19l15 5"/>',
  cards: '<rect class="o" x="6" y="8" width="25" height="32" rx="3" transform="rotate(-9 18 24)"/><rect class="w" x="18" y="9" width="25" height="32" rx="3" transform="rotate(7 30 24)"/><path class="l" d="m25 26 4 4 8-9"/>',
  apple: '<path class="r" d="M24 15c5-5 18-3 18 10 0 10-8 19-13 19-2 0-3-1-5-1s-3 1-5 1C14 44 6 35 6 25c0-13 13-15 18-10z"/><path class="l" d="M24 14c0-5 2-8 5-10"/>',
  moon: '<path class="o" d="M30 4a20 20 0 1 0 14 28A17 17 0 0 1 30 4z"/><path class="lo" d="M38 8v6M35 11h6"/>',
  pencil: '<path class="o" d="m10 32 24-24 7 7-24 24z"/><path class="a" d="m34 8 4-4 7 7-4 4zM10 32l7 7-12 4z"/>',
  tick: '<rect class="w" x="6" y="6" width="36" height="36" rx="4"/><path class="lb" d="m14 25 7 7 14-16"/>',
  tooth: '<path class="w" d="M13 6c4 0 7 3 11 3s7-3 11-3c6 0 9 5 8 12-1 8-5 9-6 16-1 6-2 9-5 9-5 0-3-13-8-13s-3 13-8 13c-3 0-4-3-5-9-1-7-5-8-6-16C4 11 7 6 13 6z"/>',
  two: '<circle class="a" cx="16" cy="14" r="8"/><path class="a" d="M2 42c0-11 5-17 14-17s14 6 14 17z"/><circle class="o" cx="34" cy="17" r="7"/><path class="o" d="M33 42c0-7-1-11-4-15 9-3 17 3 17 15z"/>',
  coin: '<circle class="o" cx="24" cy="24" r="19"/><circle class="co" cx="24" cy="24" r="13"/><path class="co" d="M24 17v14"/>',
  phone: '<rect class="a" x="12" y="2" width="24" height="44" rx="4"/><path class="w" d="M15 8h18v29H15z"/><path class="r" d="M24 29c-9-6-6-13 0-9 6-4 9 3 0 9z"/>',
  cookie: '<circle class="o" cx="24" cy="24" r="19"/><circle class="a" cx="17" cy="18" r="3"/><circle class="a" cx="30" cy="16" r="2.500"/><circle class="a" cx="32" cy="29" r="3.500"/><circle class="a" cx="19" cy="32" r="3"/>',
  // changes
  reminder: '<path class="o" d="M7 9h34v23l-10 10H7z"/><path class="w" d="M41 32H31v10z"/><path class="cd" d="M14 20h20M14 28h12"/><circle class="r" cx="24" cy="9" r="4.500"/>',
  rehearse: '<path class="a" d="M4 6h40v28H24L13 44V34H4z"/><circle class="k" cx="14" cy="20" r="3.200"/><circle class="k" cx="24" cy="20" r="3.200"/><circle class="k" cx="34" cy="20" r="3.200"/>',
  anchor: '<path class="l" d="M22 46V4"/><path class="o" d="M10 8h26l8 7-8 7H10z"/><path class="w" d="M34 26H15l-7 6 7 6h19z"/>',
  shrink: '<rect class="gh" x="3" y="4" width="34" height="40" rx="2"/><rect class="o" x="27" y="28" width="18" height="16" rx="2"/><path class="l" d="m11 12 11 11M23 15v8h-8"/>',
  prep: '<path class="l" d="M16 17v-7h16v7"/><path class="o" d="M4 17h40v10H4z"/><path class="a" d="M4 27h40v15H4z"/><path class="w" d="M19 23h10v9H19z"/>',
  barrier: '<path class="l" d="M14 22v-7a10 10 0 0 1 20 0v7"/><rect class="a" x="7" y="21" width="34" height="24" rx="3"/><path class="o" d="M24 27a4 4 0 0 1 2 7l1 6h-6l1-6a4 4 0 0 1 2-7z"/>',
  reward: '<path class="lb" d="M8 30v-5a16 16 0 0 1 32 0v5"/><rect class="o" x="3" y="26" width="11" height="17" rx="4"/><rect class="o" x="34" y="26" width="11" height="17" rx="4"/>',
  backup: '<path class="lb" d="M38 15a17 17 0 1 0 3 12"/><path class="a" d="M43 5v14H29z"/><path class="o" d="M21 17h6v16h-6z"/><path class="o" d="m17 21 7-7v7z"/>',
  coping: '<path class="a" d="M3 25C4 12 13 5 24 5s20 7 21 20c-3-3-7-3-10 0-3-3-8-3-11 0-3-3-8-3-11 0-3-3-7-3-10 0z"/><path class="lo" d="M24 25v14a5 5 0 0 1-10 0"/>',
  weekday: '<path class="w" d="M4 9h40v34H4z"/><path class="a" d="M4 7h40v9H4z"/><path class="l" d="M14 3v6M34 3v6"/><path class="ln2" d="M11 23h5v5h-5zM32 23h5v5h-5zM11 33h5v5h-5zM22 33h5v5h-5zM32 33h5v5h-5z"/><path class="o" d="M20 21h9v9h-9z"/>',
  swap: '<path class="a" d="M4 14h26V6l14 12-14 12v-8H4z" transform="translate(0 -3)"/><path class="o" d="M44 36H22v-7L8 38l14 9v-6h22z"/>',
  restart: '<path class="l" d="M24 45V24"/><path class="a" d="M24 27C23 14 15 8 3 9c0 13 8 20 21 18z"/><path class="o" d="M24 21C25 10 32 5 45 5c0 12-8 18-21 16z"/><path class="l" d="M12 45h24"/>',
  wait: '<path class="w" d="M12 7h24c0 9-9 12-9 17s9 8 9 17H12c0-9 9-12 9-17s-9-8-9-17z"/><path class="o" d="M16 39c1-5 5-7 8-8 3 1 7 3 8 8zM19 15h10l-5 5z"/><path class="l" d="M9 5h30M9 43h30"/>',
  reserve: '<path class="a" d="M4 12h40v9a4 4 0 0 0 0 8v9H4v-9a4 4 0 0 0 0-8z"/><path class="cw" d="M31 14v4M31 23v4M31 32v4"/><path class="o" d="m16 17 2.500 5 5.500.700-4 4 1 5.500-5-2.700-5 2.700 1-5.500-4-4 5.500-.700z"/>',
  // reasons and causes
  forgot: '<path class="w" d="M14 34a9 9 0 0 1-3-17 11 11 0 0 1 20-5 11 11 0 0 1 8 20 9 9 0 0 1-9 2 9 9 0 0 1-16 0z"/><circle class="w" cx="11" cy="41" r="3"/><path class="l" d="M20 19a5 5 0 1 1 7 5c-1.500 1-2 1.500-2 3M25 32v.100"/>',
  nocue: '<path class="w" d="M24 6c8 0 11 6 11 13 0 9 3 11 6 15H7c3-4 6-6 6-15 0-7 3-13 11-13z"/><path class="o" d="M19 37h10a5 5 0 0 1-10 0z"/><path class="lr" d="M6 6l36 36"/>',
  size: '<path class="w" d="M4 21 8 8l13-6 17 4 7 13-6 8H10z"/><circle class="o" cx="24" cy="32" r="4.500"/><path class="l" d="M12 28v7l6 4h12l6-4v-7M24 39v3M24 42l-5 5M24 42l5 5"/>',
  tired: '<rect class="w" x="3" y="13" width="37" height="22" rx="3"/><path class="a" d="M42 20h3v8h-3z"/><path class="r" d="M7 17h7v14H7z"/>',
  kit: '<path class="l" d="M3 33c9 0 8-22 18-22s8 24 0 24-8-15 4-17 16 14 8 16-9-13-1-17 10 1 13 1"/><circle class="o" cx="45" cy="18" r="2.500"/><circle class="o" cx="3" cy="33" r="2.500"/>',
  mood: '<circle class="w" cx="24" cy="24" r="19"/><circle class="a" cx="17" cy="20" r="2.700"/><circle class="a" cx="31" cy="20" r="2.700"/><path class="l" d="M16 32h16"/>',
  time: '<circle class="w" cx="24" cy="24" r="19"/><path class="l" d="M24 12v12h8"/><path class="r" d="M24 5a19 19 0 0 1 13 5L24 24z" opacity=".55"/>',
  clash: '<path class="a" d="M3 10h26v20H3z"/><path class="o" d="M19 19h26v20H19z"/><path class="r" d="M19 19h10v11H19z"/>',
  slip: '<rect class="a" x="4" y="9" width="7" height="33" rx="1.500"/><rect class="a" x="16" y="9" width="7" height="33" rx="1.500" transform="rotate(14 23 42)"/><rect class="o" x="28" y="11" width="7" height="33" rx="1.500" transform="rotate(38 35 42)"/><path class="l" d="M2 44h44"/>',
  away: '<path class="w" d="M19 7a5 5 0 0 1 10 0v20a10 10 0 1 1-10 0z"/><path class="r" d="M22 15h4v14a6 6 0 1 1-4 0z"/>',
  bored: '<circle class="w" cx="24" cy="24" r="19"/><path class="l" d="M13 20h8M27 20h8"/><circle class="a" cx="24" cy="32" r="4"/>',
  eye: '<path class="w" d="M2 24c10-17 34-17 44 0-10 17-34 17-44 0z"/><circle class="a" cx="24" cy="24" r="8"/>',
  fire: '<path class="o" d="M24 2c2 10 14 14 14 28a14 14 0 0 1-28 0c0-7 4-9 6-14 2 3 3 4 4 7 3-6 5-12 4-21z"/><path class="w" d="M24 26c3 5 6 6 6 11a6 6 0 0 1-12 0c0-5 3-6 6-11z"/>',
  car: '<path class="r" d="M3 26c0-3 2-4 6-5l7-9c1-1 2-2 4-2h9c2 0 3 1 4 2l6 9c4 1 7 2 7 6v7H3z"/><path class="w" d="m15 21 5-7h4v7zM27 14h3l5 7h-8z"/><circle class="a" cx="13" cy="35" r="5.500"/><circle class="a" cx="35" cy="35" r="5.500"/>',
  no: '<circle class="lr" cx="24" cy="24" r="18"/><path class="lr" d="m11 37 26-26"/>',
  up: '<path class="r" d="M24 4 42 24H31v20H17V24H6z"/>', ok: '<path class="lb" d="m8 25 11 11 22-24"/>', bad: '<path class="lr" d="m11 11 26 26M37 11 11 37"/>',
  keys: '<rect class="w" x="2" y="14" width="19" height="22" rx="3"/><rect class="w" x="27" y="14" width="19" height="22" rx="3"/><circle class="o" cx="11.500" cy="24" r="4.500"/><path class="a" d="m36.500 18 5.500 10H31z"/>',
  many: '<rect class="w" x="3" y="3" width="18" height="18" rx="2"/><rect class="w" x="27" y="3" width="18" height="18" rx="2"/><rect class="w" x="3" y="27" width="18" height="18" rx="2"/><rect class="w" x="27" y="27" width="18" height="18" rx="2"/>',
  ifp: '<rect class="w" x="5" y="4" width="38" height="40" rx="3"/><path class="l" d="M13 15h22M13 24h22M13 33h12"/>',
  then: '<path class="lo" d="M5 24h34M28 12l12 12-12 12"/>', eq: '<path class="lo" d="M10 18h28M10 30h28"/>', plus: '<path class="lo" d="M24 9v30M9 24h30"/>', gt: '<path class="lo" d="m14 9 20 15-20 15"/>',
  bear: '<circle class="w" cx="12" cy="11" r="6.500"/><circle class="w" cx="36" cy="11" r="6.500"/><path class="w" d="M24 5c12 0 18 9 18 20s-7 19-18 19S6 36 6 25 12 5 24 5z"/><ellipse class="w" cx="24" cy="31" rx="9.500" ry="8"/><path class="k2" d="M20 26h8c0 3-2 5-4 5s-4-2-4-5z"/><circle class="k2" cx="16" cy="20" r="2.200"/><circle class="k2" cx="32" cy="20" r="2.200"/><path class="lk" d="M24 31v3"/>',
};
const SAME = { memory: 'forgot', cue: 'nocue', energy: 'tired', friction: 'kit', want: 'mood', people: 'two', chaos: 'away', prayeram: 'pray', prayerpm: 'pray' };
export const icon = (k, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 48 48" aria-hidden="true">${I[k] || I[SAME[k]] || I.tick}</svg>`;
const HAB = { read: 'book', run: 'shoe', walk: 'shoe', meditate: 'sit', breathe: 'sit', music: 'guitar', strength: 'weights', gym: 'weights', language: 'talk', yoga: 'stretch', breaks: 'stretch', recall: 'cards', floss: 'tooth', pray: 'pray', call: 'two', water: 'coffee', spend: 'coin', code: 'deskstart', journal: 'pencil', gratitude: 'pencil', scroll: 'phone', video: 'phone', game: 'phone', porn: 'phone', negative: 'forgot', order: 'cookie', snack: 'cookie', soda: 'coffee', caffeine: 'coffee', latebed: 'moon', snoozing: 'alarm', buy: 'coin' };
const DOM = { move: 'shoe', eat: 'apple', sleep: 'moon', mind: 'sit', learn: 'book', make: 'pencil', work: 'tick', care: 'tooth', home: 'gethome', people: 'two', money: 'coin', replace: 'swap' };
export const habitIcon = b => HAB[b.id] || DOM[b.domain] || 'tick';
const CUE = { bored: 'bored', stress: 'fire', inbed: 'bed', wakingup: 'wake', tasks: 'deskstart', afterdinner: 'dinner', lunchdone: 'lunch', gethome: 'gethome', homealone: 'gethome', seeit: 'eye', coffee: 'coffee', friends: 'two', tired: 'tired', tv: 'deskstart', onemore: 'backup', alarm: 'alarm' };
export const cueIcon = h => h.behaviour.kind === 'break' ? CUE[h.profile.cue] || 'eye' : h.plan.anchor;
export { CUE };

// Faces. One head, different hair, and a mouth that follows how things are going (-1 to 1).
const SK = ['#8a5a3c', '#a9714b', '#c68f68', '#e0b08c', '#f0c9a8', '#6b432c'], HR = ['#1f1a1c', '#3a2620', '#6b4128', '#b9b4b0', '#a5652e'];
const HAIR = {
  long: ['<path d="M32 50C30 18 46 12 60 12s30 6 28 38c0 18 4 30 8 38H24c4-8 8-20 8-38z"/>', '<path d="M37 48c2-16 12-20 23-26 8 8 20 10 23 26 4-22-6-34-23-34S33 26 37 48z"/>'],
  bun: ['<circle cx="60" cy="12" r="11"/>', '<path d="M36 50c-3-22 8-34 24-34s27 12 24 34c-3-12-10-18-24-18s-21 6-24 18z"/>'],
  short: ['', '<path d="M35 48c-4-24 9-34 26-34 16 0 28 10 24 34-2-9-5-13-9-16-10 3-23 2-30-3-4 5-9 9-11 19z"/>'],
  curly: ['<g><circle cx="38" cy="38" r="12"/><circle cx="82" cy="38" r="12"/><circle cx="44" cy="24" r="13"/><circle cx="76" cy="24" r="13"/><circle cx="60" cy="19" r="14"/><circle cx="35" cy="52" r="9"/><circle cx="85" cy="52" r="9"/></g>', '<g><circle cx="46" cy="30" r="8"/><circle cx="60" cy="27" r="9"/><circle cx="74" cy="30" r="8"/></g>'],
  bob: ['<path d="M31 62C26 22 42 13 60 13s34 9 29 49c-1 6-6 8-12 8H43c-6 0-11-2-12-8z"/>', '<path d="M37 46c6-4 26-6 34-20 6 4 11 12 12 20 4-20-6-31-23-31S33 26 37 46z"/>'],
  crop: ['', '<path d="M37 40c-2-17 9-25 23-25s25 8 23 25c-4-8-8-11-23-11s-19 3-23 11z"/>'],
  bald: ['', ''],
  scarf: ['<path d="M28 60C24 22 42 10 60 10s36 12 32 50c-1 14 6 20 8 30H20c2-10 9-16 8-30z"/>', '<path fill-rule="evenodd" d="M60 12c-22 0-30 16-28 40 1 18 6 34 14 44h28c8-10 13-26 14-44 2-24-6-40-28-40zm0 14c14 0 21 8 20 24-1 14-9 25-20 25s-19-11-20-25c-1-16 6-24 20-24z"/>'],
};
const FACE = {
  meera: ['long', 1, 0, 'o'], dev: ['short', 2, 0, 'a', 'glasses'], asha: ['bun', 0, 0, 'g'], kabir: ['curly', 1, 0, 'r'], lena: ['bob', 4, 3, 'a', 'glasses'], omar: ['crop', 2, 0, 'o', 'beard'],
  rosa: ['long', 3, 1, 'r'], tom: ['short', 4, 4, 'g'], lucia: ['bun', 3, 1, 'o'],
};
const ST = Object.keys(HAIR), TOP = ['a', 'o', 'g', 'r'];
const seeded = id => { let n = 7; for (const c of String(id)) n = (n * 131 + c.charCodeAt(0)) % 99991; return [ST[n % ST.length], (n >> 3) % 5, (n >> 5) % 5, TOP[(n >> 2) % 4], (n >> 6) % 3 === 0 ? 'glasses' : '']; };
export function face(id, mood = 0, label = '') {
  const [st, sk, hr, top, extra] = FACE[id] || seeded(id), skin = SK[sk], hair = st === 'scarf' ? 'var(--timber)' : HR[hr], q = 66 + 5 * mood, y = 66 - 2 * mood;
  return `<svg class="face" viewBox="8 0 104 116" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><g fill="${hair}">${HAIR[st][0]}</g><path class="top ${top}" d="M12 118c0-22 16-32 34-34h28c18 2 34 12 34 34z"/><path fill="${skin}" d="M50 68h20v18c0 6-4 9-10 9s-10-3-10-9z"/><path fill="#000" opacity=".13" d="M50 76c6 5 14 5 20 0v5c-5 6-15 6-20 0z"/><ellipse cx="60" cy="51" rx="23" ry="27" fill="${skin}"/>${extra === 'beard' ? `<path fill="${hair}" d="M37 52c1 18 9 28 23 28s22-10 23-28c-3 7-7 8-10 8-6-2-20-2-26 0-3 0-7-1-10-8z"/>` : ''}<g fill="${hair}">${HAIR[st][1]}</g><g fill="#1a1a20"><circle cx="51" cy="50" r="2.600"/><circle cx="69" cy="50" r="2.600"/></g><g fill="none" stroke="#1a1a20" stroke-width="2.200" stroke-linecap="round"><path d="M46 ${42 + mood}q5 ${-2 - mood} 9 ${-mood}M74 ${42 + mood}q-5 ${-2 - mood} -9 ${-mood}"/><path d="M52 ${y}Q60 ${q + 1} 68 ${y}" ${extra === 'beard' ? 'stroke="#fff"' : ''}/>${extra === 'glasses' ? '<path d="M43 50a8 7.500 0 1 0 16 0a8 7.500 0 1 0-16 0M61 50a8 7.500 0 1 0 16 0a8 7.500 0 1 0-16 0M59 49h2"/>' : ''}</g></svg>`;
}

// One figure per study. Curves, ranges and bars use the study's own numbers; picture rows show the direction only.
const row = (...ks) => `<div class="fig row">${ks.map(k => icon(k)).join('')}</div>`;
const bells = (lo, hi = lo) => { const W = 300, H = 104, f = (m, x) => Math.exp(-((x - m) ** 2) / 2), X = v => 90 + v * 42, p = m => { let d = `M${X(-2)} ${H - 6}`; for (let v = -2; v <= 4.6; v += .1) d += `L${X(v).toFixed(1)} ${(H - 6 - 80 * f(m, v)).toFixed(1)}`; return d; }; return `<svg class="fig" viewBox="0 0 ${W} ${H + 20}" role="img" aria-label="Two overlapping groups, shifted by ${lo}${hi > lo ? ` to ${hi}` : ''} standard deviations"><path class="b0" d="${p(0)}Z"/>${hi > lo ? `<path class="b1 thin" d="${p(lo)}Z"/>` : ''}<path class="b1" d="${p(hi)}Z"/><text x="${X(-1.1)}" y="${H + 14}" text-anchor="middle">Without</text><text x="${X(hi + 1.4)}" y="${H + 14}" text-anchor="middle">With</text></svg>`; };
const range = (lo, mid, hi, max = 340) => { const X = v => 10 + v / max * 280; return `<svg class="fig" viewBox="0 0 300 124" role="img" aria-label="From ${lo} to ${hi} days, typically ${mid}"><path class="rg" d="M${X(lo)} 62H${X(hi)}"/><circle class="rm" cx="${X(mid)}" cy="62" r="13"/><text x="${Math.max(12, X(lo))}" y="100" text-anchor="middle">${lo}</text><text x="${Math.min(298, X(hi) + 24)}" y="100" text-anchor="end">${hi} days</text><text class="big" x="${X(mid)}" y="38" text-anchor="middle">${mid}</text></svg>`; };
const bars = (a, b, la, lb, un = '%', max = Math.max(a, b)) => `<svg class="fig" viewBox="0 0 300 124" role="img" aria-label="${la} ${a}${un}, ${lb} ${b}${un}"><rect class="b0" x="0" y="8" width="${a / max * 220}" height="26"/><rect class="b1s" x="0" y="66" width="${b / max * 220}" height="26"/><text class="big" x="${a / max * 220 + 8}" y="30">${a}${un}</text><text class="big" x="${b / max * 220 + 8}" y="88">${b}${un}</text><text x="0" y="52">${la}</text><text x="0" y="110">${lb}</text></svg>`;
export const FIG = {
  ifthen: ['Naming the moment makes goals much likelier to happen.', bells(.65)], ifthen2: ['How much it helps depends on how you do it.', bells(.27, .66)],
  curve: ['There is no 21-day rule.', range(18, 66, 254)], review: ['More studies, the same story: it varies a lot.', range(4, 66, 335)],
  cue: ['A routine works as well as a clock.', row('breakfast', 'eq', 'time')], after: ['After an old habit beats before it.', row('brusham', 'then', 'tooth')],
  context: ['New surroundings shake habits loose.', row('gethome', 'then', 'slip')], tired: ['Tired people fall back on habit, good or bad.', row('tired', 'then', 'shoe', 'cookie')],
  negate: ['“I will not” makes it stronger.', row('no', 'cookie', 'then', 'up')], strong: ['A plan alone rarely beats a strong habit.', row('ifp', 'then', 'barrier')],
  monitor: ['Ticking it off helps.', bells(.4)], onegoal: ['One plan works. Five plans mostly do not.', row('tick', 'gt', 'many')],
  reserve: ['A couple of skips in reserve brings people back.', bars(37, 55, 'No room for error', 'Two skips a week')], comeback: ['Reward the return, not the streak.', bars(100, 127, 'Usual gym visits', 'Bonus for coming back', '')],
  flex: ['Any time beats one fixed time.', row('backup', 'gt', 'time')], bundle: ['Save a pleasure for it. It fades, though.', bars(100, 151, 'Usual early visits', 'Audiobooks kept at the gym', '')],
  woop: ['Picture the obstacle, then plan for it.', bells(.34)], hands: ['Hands keep the old answer after the rule changes.', row('keys', 'then', 'swap')],
  bear: ['Held-back thoughts come back harder.', row('no', 'bear', 'then', 'bear', 'bear', 'bear')], srbai: ['Four questions show how automatic it is.', row('forgot', 'forgot', 'forgot', 'forgot')],
};
export const ICONS = I, FACES = FACE;

// Pictures for the six lessons on the home page.
const key = (x, art, on) => `<g transform="translate(${x} 44)"><rect class="${on ? 'o' : 'w'}" width="44" height="50" rx="7"/><svg x="8" y="9" width="28" height="28" viewBox="0 0 48 48">${art}</svg></g>`;
export const ART = {
  hands: key(16, '<circle class="o" cx="24" cy="24" r="14"/>') + key(70, '<path class="a" d="M8 40C6 18 20 7 41 7c1 22-10 35-30 32z"/>') + key(124, '<path class="a" d="M24 4c8 12 14 18 14 26a14 14 0 0 1-28 0c0-8 6-14 14-26z"/>') + key(178, '<path class="a" d="M31 5a20 20 0 1 0 12 28A17 17 0 0 1 31 5z"/>') + '<path class="lo" d="M92 32c10-18 44-18 54 0M136 24l10 9 6-11M102 33l-10 1-1-11"/>',
  curve: '<path class="ax0" d="M24 16v92h196"/><path class="lb" d="M24 108C48 44 96 26 216 22"/><circle class="o" cx="24" cy="108" r="7"/><circle class="o" cx="70" cy="52" r="7"/><circle class="o" cx="216" cy="22" r="7"/>',
  chain: '<g class="ch"><rect x="6" y="50" width="52" height="28" rx="14"/><rect x="48" y="50" width="52" height="28" rx="14"/><path d="M130 50h-26a14 14 0 0 0 0 28h10" class="brk" transform="rotate(-9 110 64)"/><path d="M138 78h24a14 14 0 0 0 0-28h-10" class="brk" transform="rotate(9 160 64)"/><rect x="182" y="50" width="52" height="28" rx="14"/></g>',
  hook: '<path class="ax0" d="M10 24h220"/><path class="l" d="M60 24v16a12 12 0 1 0 12 12M180 24v16a12 12 0 1 0 12 12"/><path class="lo" d="M108 24v18l22 0"/><path class="l gone" d="M120 24v16a12 12 0 1 0 12 12"/><svg x="36" y="50" width="52" height="52" viewBox="0 0 48 48"><path class="a" d="M4 14c5 4 10 3 13-2l14 14c3 2 14 1 14 9v1H3V18z"/><path class="o" d="M3 36h42v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/></svg>'.replace('<path class="lo" d="M108 24v18l22 0"/>', ''),
  size: '<rect class="o" x="14" y="92" width="18" height="16" rx="2"/><rect class="w" x="42" y="80" width="32" height="28" rx="2"/><rect class="w" x="84" y="60" width="52" height="48" rx="2"/><rect class="w" x="146" y="22" width="82" height="86" rx="2"/>',
  dont: '<path class="w" d="M66 88a26 26 0 0 1-6-50 34 34 0 0 1 58-20 34 34 0 0 1 60 18 27 27 0 0 1 0 54 30 30 0 0 1-32 6 40 40 0 0 1-50 0 26 26 0 0 1-30-8z"/><circle class="w" cx="48" cy="104" r="8"/><circle class="w" cx="30" cy="116" r="4.500"/><svg x="90" y="24" width="62" height="62" viewBox="0 0 48 48">' + I.bear + '</svg>',
};
export const art = k => `<svg class="art" viewBox="0 0 240 124" aria-hidden="true">${ART[k]}</svg>`;
