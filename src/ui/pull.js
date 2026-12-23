// The opening: pull out the timber. An unfinished arch falls down. A finished one does not.
import { calm } from './bits.js';
const G = 2100, FLOOR = 540;
export function mountPull(svg, stands, onDone) {
  const timber = svg.querySelector('.centring'), stones = [...svg.querySelectorAll('.lstone')], group = svg.querySelector('.stones'); let grab = null, x = 0, y = 0, gone = false, raf = 0, dead = false;
  const put = (e, dx, dy, r, c) => e.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})${r ? ` rotate(${r.toFixed(1)} ${c[0]} ${c[1]})` : ''}`);
  const sp = v => window.Amogh ? window.Amogh.spring(v) : { to() {}, stop() {} };
  const sx = sp({ from: 0, to: 0, stiffness: 120, damping: 11, onUpdate: v => { x = v; if (!gone) put(timber, x, y); } }), sy = sp({ from: 0, to: 0, stiffness: 120, damping: 11, onUpdate: v => { y = v; if (!gone) put(timber, x, y); if (Math.hypot(x, y) > 95) drop(); } });
  const scale = () => 680 / svg.getBoundingClientRect().width;
  function drop() {
    if (gone || dead) return; gone = true; grab = null; sx.stop(); sy.stop(); timber.removeAttribute('tabindex'); svg.classList.add('pulled');
    if (calm()) return onDone();
    const B = stones.map((s, i) => { const b = s.querySelector('path').getBBox(), c = [b.x + b.width / 2, b.y + b.height / 2]; return { s, c, h: Math.min(b.width, b.height) / 2, dx: 0, dy: 0, r: 0, vx: (400 - c[0]) * .35 + (i % 2 ? 40 : -40), vy: 0, vr: (c[0] < 400 ? 1 : -1) * (70 + i * 22), wait: .12 + i * .05 }; }), T = { x, y, vx: x * 2 + 60, vy: 60, r: 0 }; let last = performance.now(), t = 0;
    if (stands) sp({ from: 9, to: 0, stiffness: 90, damping: 5, onUpdate: v => !dead && put(group, 0, v) });
    const step = now => {
      if (dead) return; const dt = Math.min(.03, (now - last) / 1000); last = now; t += dt;
      T.vy += G * dt; T.x += T.vx * dt; T.y += T.vy * dt; T.r += 16 * dt; put(timber, T.x, T.y, T.r, [400, 330]);
      if (!stands) for (const b of B) { if (t < b.wait) continue; b.vy += G * dt; b.dx += b.vx * dt; b.dy += b.vy * dt; b.r += b.vr * dt; const floor = FLOOR - b.h - b.c[1]; if (b.dy > floor) { b.dy = floor; if (b.vy > 160) { b.vy *= -.28; b.vr *= .5; } else b.vy = b.vr = 0; b.vx *= .62; } put(b.s, b.dx, b.dy, b.r, b.c); }
      if (t < (stands ? 1.5 : 1.9)) raf = requestAnimationFrame(step); else onDone();
    }; raf = requestAnimationFrame(step);
  }
  timber.addEventListener('pointerdown', e => { if (gone) return; e.preventDefault(); grab = { x: e.clientX, y: e.clientY, far: 0 }; timber.setPointerCapture(e.pointerId); });
  timber.addEventListener('pointermove', e => { if (!grab) return; const k = scale(), dx = (e.clientX - grab.x) * k, dy = (e.clientY - grab.y) * k; grab.far = Math.max(grab.far, Math.hypot(dx, dy)); sx.to(dx * .8); sy.to(dy * .8); if (calm() && grab.far > 90) drop(); });
  const up = () => { if (!grab) return; const tap = grab.far < 6; grab = null; if (tap) return drop(); sx.to(0); sy.to(0); };
  timber.addEventListener('pointerup', up); timber.addEventListener('pointercancel', up); timber.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop(); } });
  return () => { dead = true; cancelAnimationFrame(raf); sx.stop(); sy.stop(); };
}
