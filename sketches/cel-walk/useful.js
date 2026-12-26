// What can be tapped now and would do him good: a flask, a cup (the owner, 2026-12-24: «на здоровье и на кофе надо сделать какие-то индикаторы, чтобы по ним надо кликнуть, чтобы человек кликнул и в механику врубился»). The sign belongs
// to the thing: its pocket gets the pale rim the television has round its glass, and breathes, and the thing stands up in it; and what heals wears the tag it wears in the hand in a fight, the small red heart and
// how much (../clay-battle/bag.js), so that it is learned once: over the pocket, on its axis, where neither the thing nor the thumb covers it (the owner's layout, 2026-12-24). While the thing would do nothing for him the pocket is as it was: the rim comes only at the moment (walk.js, `wanted`).
import * as THREE from '../../vendor/three/three.module.js';
import { coil } from '../clay-battle/clay.js';
import { figure } from '../clay-battle/type.js';
import { COL, GRID, SIZE } from '../clay-battle/sizes.js';

export const TAG = COL.wide(2) / 2 + GRID.gap + SIZE.print / 2;      // from the middle of a pocket up to the middle of its tag: half the pocket, a gap, half the number
const RIM = 3.1, RISE = 3, BEAT = 1.5;      // half the thickness of the pale rim, how high the thing stands up in its pocket, points; seconds from one breath to the next
// `pockets`: each its group `g`; `r`: the half-width of one
export function makeUseful(ui, pockets, { r, calm }) {
  const line = Array.from({ length: 28 }, (_, n) => new THREE.Vector3(Math.cos(n / 28 * Math.PI * 2) * r, Math.sin(n / 28 * Math.PI * 2) * r * 0.96, 0)), geos = coil(line, RIM, true);
  const all = pockets.map((p) => {
    const ring = new THREE.Group(), tag = new THREE.Group(), heart = ui.heart.children[0].clone(); ui.put(geos, ui.M.knob, ring); ring.position.z = 3; heart.scale.setScalar(0.62); heart.position.set(-15, 0, 0); tag.add(heart); tag.position.set(0, TAG, 4); ring.visible = tag.visible = false; p.g.add(ring, tag);
    return { ring, tag, x: 0, n: 0, num: null };
  });
  return {
    all,
    // `wants(p)`: null, or how much health the thing in that pocket gives him now, 0 for one that does him another good. Answers how far each thing stands up
    frame(dt, time, wants) {
      return all.map((q, k) => {
        const n = wants(pockets[k]), on = n !== null; q.x += ((on ? 1 : 0) - q.x) * (calm ? 1 : 1 - Math.exp(-dt * 12)); const breath = calm ? 0.5 : 0.5 - 0.5 * Math.cos(time / BEAT * Math.PI * 2);
        if (on && n !== q.n) { q.n = n; if (q.num) q.tag.remove(q.num); q.num = n ? figure(`+${n}`, SIZE.print, { face: ui.M.face, rim: ui.M.ink, align: -1 }) : null; if (q.num) { q.num.position.x = -4; q.tag.add(q.num); } }
        q.ring.visible = q.x > 0.03; q.ring.scale.set(0.9 + q.x * (0.1 + 0.05 * breath), 0.9 + q.x * (0.1 + 0.05 * breath), q.x); q.tag.visible = q.x > 0.03 && !!q.n; q.tag.scale.setScalar(Math.max(0.001, q.x)); q.tag.rotation.z = calm ? 0 : Math.sin(time * 1.6) * 0.05;
        return q.x * RISE * (1 + breath);
      });
    } };
}
