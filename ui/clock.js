// The frame clock for drawing: world time as the puppet sees it, and the hero's pose as the clock holds it.
// One clock for every world animation (AGENTS.md, Architecture 4): wind, leaves, crystals, the walk, enemies.
// Page time (the camera, the finger, windows) is never held.
//
// A feel preset (TUNING.feel) sets `keysPerSecond` and `hold`. Each key interval the world is held still for `hold` of
// it, then eases to the next key: hold 1 is a hard stop-motion step, 0.55 a soft one, keysPerSecond 0 is no stepping.

import { TUNING } from '../core/tuning.js';
import { STEP } from '../core/sim.js';

const smooth = (x) => x * x * (3 - 2 * x);
const lerpAngle = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

export function makeClock(feel = TUNING.defaultFeel, T = TUNING) {
  let key = -1, held = null, ease = 1, stepping = false;
  const holds = new Map(); // id -> { key, pose }: every held figure, snapshotted when a new key starts
  const live = (h, alpha) => ({
    x: h.px + (h.x - h.px) * alpha, y: h.py + (h.y - h.py) * alpha, z: h.pz + (h.z - h.pz) * alpha,
    facing: h.facing, walked: h.walked, moving: h.moving,
  });
  return {
    feel: T.feel[feel] ? feel : T.defaultFeel,
    world: 0, wind: 0, gust: 0,
    names: Object.keys(T.feel),
    set(name) { if (T.feel[name]) { this.feel = name; key = -1; held = null; holds.clear(); } },
    next() { const n = this.names; this.set(n[(n.indexOf(this.feel) + 1) % n.length]); return this.feel; },

    tick(state, alpha) {
      const t = state.t + (state.mode === 'map' ? alpha * STEP : 0);
      const f = T.feel[this.feel];
      stepping = !!f.keysPerSecond;
      if (!f.keysPerSecond) {
        this.world = t; held = null; ease = 1;
      } else {
        const k = f.keysPerSecond, now = Math.floor(t * k), frac = t * k - now;
        if (now !== key) { key = now; held = live(state.hero, alpha); }
        ease = f.hold >= 1 ? 0 : frac < f.hold ? 0 : smooth((frac - f.hold) / (1 - f.hold));
        this.world = (now + ease) / k;
      }
      const W = T.wind;
      this.wind = W.strength;
      // A gust every few seconds: a swell, then calm.
      const g = Math.max(0, Math.sin((this.world / W.gustPeriod) * Math.PI * 2));
      this.gust = g * g * g * 0.9 * W.strength;
    },

    // Any figure as the clock shows it: { x, y, z, facing } held at the last key, eased toward the live one.
    pose(id, now) {
      if (!stepping) return now;
      let h = holds.get(id);
      if (!h || h.key !== key) { h = { key, pose: { ...now } }; holds.set(id, h); }
      const p = h.pose;
      return { ...now, x: p.x + (now.x - p.x) * ease, y: p.y + (now.y - p.y) * ease, z: p.z + (now.z - p.z) * ease,
        facing: lerpAngle(p.facing ?? 0, now.facing ?? 0, ease) };
    },

    // The hero as the clock shows him: the pose held at the last key, eased toward the live one.
    hero(h, alpha) {
      const now = live(h, alpha);
      if (!held) return now;
      return {
        x: held.x + (now.x - held.x) * ease, y: held.y + (now.y - held.y) * ease, z: held.z + (now.z - held.z) * ease,
        facing: lerpAngle(held.facing, now.facing, ease), walked: held.walked + (now.walked - held.walked) * ease,
        moving: now.moving || held.moving,
      };
    },
  };
}
