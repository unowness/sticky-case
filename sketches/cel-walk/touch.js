// One finger and what it means (the owner, 2026-12-20: «Нужно лучше определять клик в предмет. Отзывчивость интерфейса сделать получше»). Whatever can be pressed on the map's page, a button or a thing
// of the land, is found here, in one way: on the press itself, by where things stand at that moment, for a foe walks and the land goes under the finger while it is down. What is drawn under the finger
// wins; else the nearest one within reach, nearness counted in the thing's own size, so that a stone before a foe's feet can still be taken. The answer comes on the press (`felt`, and the give of the
// thing, below), the deed when the finger lifts (`act`), so that a stroke which begins on something is still a stroke.
// Buttons stay buttons for the keyboard and for a voice: a click that comes by itself goes to them as ever; the one that follows a finger is kept back, for the finger has been answered.
const LEAST = 22, SPARE = 7;      // half of the smallest target, 44 points across, and how far past it a finger may still miss
export const SLIP = 24, TURN = 15;      // a finger that lifts within SLIP of where it came down has pressed; past TURN the ground begins to go with it. Between the two lay a ring where a press was neither (12 to 24, until 2026-12-20)

// `land()`: the things of the land that can be pressed now: { key, at: [x, y], half: [w, h], spare, felt, let, act }, the middle and the half of what is drawn, points. `stroke`: what a finger does that found nothing
// or moves: down(p) (true: that was all, nothing more comes of this finger), move(p, last, from), end(p, from), tap(p), drop().
// A button may carry `drawn`, the half of what is painted in it (three quarters of its box, if not said), `felt` and `let`, called on the press and when it ends (true: it came to nothing), and `now`: it acts on the press.
export function makeTouch(phone, W, { land, stroke, calm }) {
  const fingers = new Map(), give = new Map(); let lead = null, done = -1e9;
  const point = (e) => { const b = phone.getBoundingClientRect(), k = W / b.width; return [(e.clientX - b.left) * k, (e.clientY - b.top) * k]; };
  const buttons = () => { const o = phone.getBoundingClientRect(), k = W / o.width; return [...phone.querySelectorAll(':scope > button')].filter((b) => b.offsetParent).map((b) => { const r = b.getBoundingClientRect(), half = [r.width * k / 2, r.height * k / 2]; return { key: b, at: [(r.left - o.left) * k + half[0], (r.top - o.top) * k + half[1]], half, drawn: b.drawn || half.map((v) => v * 0.75), felt: () => b.felt?.(), let: (no) => b.let?.(no), act: () => b.click(), now: b.now }; }); };
  // how far a press is from the middle of a box, 1 on its edge
  const far = (p, at, [w, h]) => Math.max(Math.abs(p[0] - at[0]) / w, Math.abs(p[1] - at[1]) / h), least = (list, f) => list.reduce((a, q) => { const d = f(q); return d < a[0] ? [d, q] : a; }, [1, null])[1];
  function find(p) { const b = buttons(); return least(b, (q) => far(p, q.at, q.drawn)) || least([...b, ...land()], (q) => far(p, q.at, q.half.map((v) => Math.max(v, LEAST) + (q.spare ?? SPARE)))); }
  const press = (key) => { const g = give.get(key) || { v: 0, s: 0 }; g.held = true; g.v = Math.max(g.v, calm ? 1 : 0.6); give.set(key, g); }, free = (f, no) => { if (!f.on) return; f.on = false; f.t.let?.(no); const g = give.get(f.t.key); if (g) g.held = false; };
  const drop = (f, no = true) => { free(f, no); fingers.delete(f.id); if (lead === f) { lead = null; if (f.turns) stroke.drop(); } };
  phone.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return; if (e.isPrimary) for (const f of [...fingers.values()]) drop(f);      // an old finger whose end was never told must not shut the page (until 2026-12-20 it did)
    const p = point(e), t = find(p), f = { id: e.pointerId, p, last: p, far: 0, t, on: !!t, spent: false, turns: false }; fingers.set(f.id, f); lead ||= f; try { phone.setPointerCapture(e.pointerId); } catch { /* a finger that is gone already */ } done = performance.now();
    if (!t) { f.spent = stroke.down(p) === true; return; } press(t.key); t.felt?.(); if (t.now) { f.spent = true; t.act(); }
  });
  phone.addEventListener('pointermove', (e) => {
    const f = fingers.get(e.pointerId); if (!f || (f.spent && !f.t)) return; const p = point(e); f.far = Math.max(f.far, Math.hypot(p[0] - f.p[0], p[1] - f.p[1])); if (f.far >= SLIP) free(f, true); if (f !== lead || f.far < TURN) return;
    if (!f.turns) { f.turns = true; f.last = p; return; } stroke.move(p, f.last, f.p); f.last = p;      // from here on, not from where it came down, or the ground would leap
  });
  phone.addEventListener('pointerup', (e) => {
    const f = fingers.get(e.pointerId); if (!f) return; const p = point(e), was = f.turns, slid = f.far >= SLIP; done = performance.now(); f.turns = false; drop(f, slid); if (was) stroke.end(p, f.p, slid); if (slid || f.spent) return; if (f.t) f.t.act(); else stroke.tap(f.p);
  });
  phone.addEventListener('pointercancel', (e) => { const f = fingers.get(e.pointerId); if (f) drop(f); });
  phone.addEventListener('click', (e) => { const b = e.isTrusted && e.target.closest('button'); if (!b) return; if (e.detail > 0 && performance.now() - done < 700) { e.stopPropagation(); e.preventDefault(); } else { b.felt?.(); b.let?.(); } }, true);      // a key or a voice presses: it is answered as a finger is
  return {
    find, get down() { return fingers.size > 0; },
    // how far something is pressed in: 1 under the finger, at once; let go, it springs back a little past its rest (0)
    give: (key) => give.get(key)?.v || 0,
    frame(dt) {
      for (const [key, g] of give) {
        if (calm) { if (!g.held) give.delete(key); continue; }
        if (g.held) { g.v += (1 - g.v) * (1 - Math.exp(-dt * 40)); g.s = 0; continue; } for (let n = 0; n < 2; n++) { g.s += (-g.v * 620 - g.s * 24) * dt / 2; g.v += g.s * dt / 2; } if (Math.abs(g.v) < 0.004 && Math.abs(g.s) < 0.1) give.delete(key);
      }
    },
  };
}
