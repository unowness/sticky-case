// What he throws. One thing lies big under the thumb; the next three wait their turn at the foot of the screen, the nearer the larger, and roll up from behind the drum, where the rest are (the owner's layout, 2026-12-17).
// A flick throws it; a tap on one that can be drunk drinks it (rules.js), and a tag at its side tells how much health is in it.
import * as THREE from '../../vendor/three/three.module.js';
import { PALETTES } from './palettes.js';
import { figure } from './type.js';
import { SIZE } from './sizes.js';
import { THINGS } from './rules.js';
import { clayColours, makeThing } from './things.js';
import { bob } from './float.js';
import { FRAME } from './frames.js';

export const WAITING = FRAME.wait.length;
// Or the waiting things circle the thing in the hand on a ring seen in perspective (the owner, 2026-12-19: «предметы … как орбита разложить», asked:
// «Вокруг камня, в перспективе», «Медленно кружат»): in front of it larger and over it, behind it smaller and half hidden; the one in front at the moment
// of a throw goes into the hand. The tilted ring is the default since he took it («всё нравится», 2026-12-19); ?queue=ring the level one,
// ?queue=rows the fixed places of FRAME.wait. `at`: the ring's middle from the hand's, pt; `a`, `b`: its half widths;
// `tilt`: radians; `near`, `far`: sizes in front and behind; `z`: how far before and behind the hand, pt; `speed`: radians a second.
export const ORBIT = {
  orbit: { at: [0, 4], a: 68, b: 46, tilt: -0.5, near: 1, far: 0.6, z: [90, -80], speed: 0.3 },      // wider, and round the middle of the thing itself (the owner's layout, 2026-12-24)
  ring: { at: [-12, 2], a: 56, b: 36, tilt: 0, near: 1, far: 0.6, z: [90, -80], speed: 0.3 },
};
export const SHOWN_AT = 2.9;      // where on the ring a thing stands still while an arrow points at it (hints.js), radians: in front, at the inner side, clear of the hand, under its caption
// from the middle of the hand to a place on the ring, for a right hand
export const onRing = (o, th) => { const lx = o.a * Math.cos(th), ly = o.b * Math.sin(th), c = Math.cos(o.tilt), s = Math.sin(o.tilt); return [o.at[0] + lx * c - ly * s, o.at[1] + lx * s + ly * c]; };
const TAU = Math.PI * 2, round = (v) => v - TAU * Math.round(v / TAU);
const HALF = FRAME.hand[2] / 26, BIG = { stone: HALF, flask: HALF * 0.81, skull: HALF * 0.93, clock: HALF * 0.84, coffee: HALF * 0.89 }, SMALL = 0.72, DEEP = -110;      // HALF: a stone as wide as its place (things.js draws it 26 points from the middle to the edge); `DEEP`: behind the drum

// `at`: the middle of the thing in the hand; `wait`: where the next ones lie, and how large; `side` -1 for a right hand
// `orbit`: an entry of ORBIT, or none for the fixed places of `wait`
export function makeBag(ui, [cx, cy], wait, side, orbit = null) {
  const colours = clayColours(PALETTES.night.ui); let list = [], made = 0, phase = 0, was = 0;
  const slot = (k) => (k ? wait[k - 1] : [cx, cy, 1]);
  const item = (kind) => { const g = new THREE.Group(), turn = makeThing(kind, colours); g.add(turn); g.visible = false; ui.root.add(g); return { kind, g, turn, x: 0, y: 0, s: 0, lie: 0, no: ++made }; };
  // the tag: a small red heart and what it gives, under the thing in the hand, clear of those that wait
  const tag = new THREE.Group(), says = {}; tag.visible = false; ui.root.add(tag); { const h = ui.heart.children[0].clone(); h.scale.setScalar(0.62); h.position.set(-15, 0, 0); tag.add(h); for (const kind of Object.keys(THINGS)) if (THINGS[kind].drink) { const n = says[kind] = figure(`+${THINGS[kind].drink}`, SIZE.print, { face: ui.M.face, rim: ui.M.ink, align: -1 }); n.position.x = -4; tag.add(n); } }
  // a place on the ring: where, how near (1 in front, -1 behind)
  const ring = (th) => { const [x, y] = onRing(orbit, th); return [cx - side * x, cy + y, Math.sin(th)]; };
  return { slot, tag, orbit, colours, size0: (kind) => BIG[kind], kinds: () => list.map((t) => t.kind), get first() { return list[0]; }, get size() { return list.length; },
    where: (k) => (list[k] && k <= WAITING ? [list[k].x, list[k].y, orbit ? Math.sin(list[k].th ?? 0) : 1] : null),
    fill(kinds) { for (const t of list) ui.root.remove(t.g); list = kinds.map(item); },
    take() { const t = list.shift(); if (orbit && list.length > 1) { let j = 0; list.forEach((q, i) => { if (i < WAITING && Math.sin(q.th ?? 0) > Math.sin(list[j].th ?? 0)) j = i; }); [list[0], list[j]] = [list[j], list[0]]; } return t; },      // out of the hand, into the air; on the ring the one in front comes next
    drop(t) { ui.root.remove(t.g); },
    put(t) { [t.x, t.y] = [cx, cy]; list.unshift(t); },                                     // and back into it (the boomerang)
    choose(k) { if (!list[k]) return false; const th = list[k].th; [list[0], list[k]] = [list[k], list[0]]; list[k].th = th; return true; },      // the one that was in the hand takes its place on the ring
    // `thirst`: he is not whole, so drinking is of use; `hates`: the kind the foe cannot stand: it trembles now and then and is a little larger, on the ring too
    // `back`: how far the finger has carried the thing in the hand; `away`: 0 here, 1 under the edge of the screen
    // `halt`: which one the ring brings to SHOWN_AT and holds there, 0 none
    frame(dt, back, held, away, beat, thirst, hates, halt = 0) {
      const at = list[0], eye = ui.camera.position, drink = thirst && !held && at && THINGS[at.kind].drink; tag.visible = !!drink && away < 0.05; if (drink) { for (const k in says) says[k].visible = k === at.kind; const f = 1 - 70 / eye.z; tag.position.set(eye.x + (cx - eye.x) * f, eye.y + (-(cy + FRAME.says) - eye.y) * f, 70); tag.rotation.z = Math.sin(beat * 1.6) * 0.05; }
      const go = 1 - Math.exp(-dt * 13), glide = 1 - Math.exp(-dt * 4), circling = list.slice(1, WAITING + 1).length; phase += (beat - was) * (orbit?.speed || 0); was = beat; if (halt) phase = SHOWN_AT - (halt - 1) * TAU / circling;
      list.forEach((t, k) => {
        const waits = k, seen = k <= WAITING, deep = !orbit && k >= WAITING;
        let [x, y, large, z, tilt = 0] = slot(Math.min(k, WAITING)), behind = deep || (k > 0 && z !== undefined);
        if (orbit && waits) { if (!seen) [x, y, large, z, behind] = [cx, cy, 0, orbit.z[1], true]; else { const want = k ? phase + (k - 1) * TAU / circling : t.th ?? phase; if (t.th === undefined) t.th = want; t.th += round(want - t.th) * glide; const [ox, oy, d] = ring(t.th), n = (d + 1) / 2; [x, y, large, z, tilt, behind] = [ox, oy, orbit.far + (orbit.near - orbit.far) * n, orbit.z[1] + (orbit.z[0] - orbit.z[1]) * n, 0.25, true]; } }
        const size = !seen && !orbit ? 0 : waits ? SMALL * large : BIG[t.kind], b = bob(`thing${t.no}`, held && !k ? 0 : 1); if (!t.s && !t.g.visible) [t.x, t.y] = [x, y];
        t.x += (x - t.x) * go; t.y += (y - t.y) * go; t.s += (size - t.s) * go; t.lie += ((k ? tilt : 0) - t.lie) * go; t.g.visible = t.s > 0.02; const hand = waits ? [0, 0] : back;
        const zz = deep ? DEEP : waits ? (z ?? 20) : held ? 60 : 30;
        const f = 1 - zz / eye.z; t.g.position.set(t.x + hand[0] + b.x, -(t.y + hand[1]) + b.y - away * 260, zz); if (behind) { t.g.position.x += (t.g.position.x - eye.x) * (f - 1); t.g.position.y += (t.g.position.y - eye.y) * (f - 1); }      // farther from the eye, and yet seen where it was put
        const feared = t.kind === hates && !(held && !k); t.g.rotation.z = b.turn * 2 + (feared && beat && Math.sin(beat * 2.4) > 0.35 ? Math.sin(beat * 62) * 0.15 : 0); t.g.scale.setScalar(Math.max(0.001, t.s * (feared ? 1.12 : 1)));
        t.turn.rotation.set(0.1 + t.lie + hand[1] * 0.006, -0.2 + hand[0] * 0.006 + Math.sin(beat * 0.7 + k) * 0.12, 0.1 + (k ? Math.sin(beat * 0.9 + k * 2) * 0.08 : 0));
      });
    } };
}
