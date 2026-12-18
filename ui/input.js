// The finger: a press that stays put and lets go quickly is a tap. A tap picks a crystal or an enemy within a
// finger's reach on screen, else the ground under it. Taps become commands; the step reads them (core/sim.js).

import { TUNING } from '../core/tuning.js';

export function attachInput(surface, view, targets, push) {
  let down = null;
  surface.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  surface.addEventListener('pointerup', (e) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), held = performance.now() - down.t;
    down = null;
    if (moved > TUNING.input.tapMaxMove || held > TUNING.input.tapMaxMs) return;
    const rect = surface.getBoundingClientRect();
    tap(e.clientX - rect.left, e.clientY - rect.top);
  });
  surface.addEventListener('pointercancel', () => { down = null; });

  function tap(sx, sy) {
    let best = null, bestD = TUNING.input.hitRadius;
    for (const t of targets()) {
      const p = t.sx !== undefined ? { x: t.sx, y: t.sy } : view.project(t.x, t.y, t.z);
      const d = Math.hypot(p.x - sx, p.y - sy);
      if (d < bestD) { bestD = d; best = t; }
    }
    if (best) return best.onPick ? best.onPick() : push(best.command);
    const ground = view.pickGround(sx, sy);
    if (ground) push({ type: 'tapGround', x: ground.x, z: ground.z });
  }
  return { tap };
}
