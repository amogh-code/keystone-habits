const KEY = 'keystone-v2'; let mem = null;
const blank = () => ({ v: 2, done: {}, cases: {}, plan: null, theme: null });
const ok = s => s?.v === 2 && typeof s.done === 'object' && s.done && typeof s.cases === 'object' && s.cases;
const goodPlan = h => !!h?.plan && Array.isArray(h.plan.days) && Array.isArray(h.plan.coping) && !!h.behaviour?.ladder?.tiny && Array.isArray(h.behaviour.ladder.steps);
export function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (ok(s)) { if (!goodPlan(s.plan)) s.plan = null; return { ...blank(), ...s }; } } catch { /* storage blocked or empty */ } return mem || blank(); }
export function save(s) { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }
export { blank };
export function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
