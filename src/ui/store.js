const KEY = 'keystone-v1';
let mem = null;
export const blank = () => ({ v: 1, habits: [], active: null, theme: null });
export function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (valid(s)) return s; } catch { /* storage blocked or empty */ } return mem || blank(); }
export function save(s) { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }
export const valid = s => !!s && s.v === 1 && Array.isArray(s.habits) && s.habits.every(h => h && typeof h.id === 'string' && h.plan && Array.isArray(h.plan.days) && h.behaviour?.ladder?.tiny && Array.isArray(h.behaviour.ladder.steps) && Array.isArray(h.log) && Array.isArray(h.ratings) && Array.isArray(h.experiments) && h.profile && Array.isArray(h.profile.anchors || []));
export function today() {
  const q = new URLSearchParams(location.search).get('today'); if (/^\d{4}-\d\d-\d\d$/.test(q || '')) return q;
  const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
