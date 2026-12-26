// What can be touched is clay. The things he picks up are models of the same clay as the television and the drum: the same
// model lies in the grass, flies into the tray, is turned over before the eye and is thrown in a fight. About 50 points across.
import * as THREE from '../../vendor/three/three.module.js';
import { GAMMA } from './gamma.js';
import { V, block, clay, coil, creased, knead, stoneGeo } from './clay.js';

const turned = (pts, n = 24) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
const ball = (r, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 18, 14); g.scale(sx, sy, sz); g.translate(x, y, z); return g; };
const faced = (g) => { const f = g.toNonIndexed(); f.computeVertexNormals(); return f; };

// each part: its form, the colour of the interface it is made of
const PARTS = {
  stone: () => [[stoneGeo(26), 'stone']],
  flask: () => [[knead(turned([[0.01, -24], [13, -23], [21, -14], [22, -5], [17, 5], [8, 12], [7, 20]]), 1, 16), 'cup'], [knead(turned([[7, 13], [6.4, 24], [10, 26], [9, 29], [5, 29]]), 0.5, 8), 'knob'], [knead(turned([[0.01, 38], [5, 37], [6, 28], [0.01, 27]]), 0.6, 6), 'wood'], [ball(4, -9, -2, 17, 1, 1.6, 0.6), 'hp']],
  skull: () => [[knead(ball(23, 0, 6, 0, 1, 0.95, 1.02), 1.4, 16), 'hp'], [knead(block(27, 18, 24, 6), 1, 12).translate(0, -17, 3), 'hp'], ...[-1, 1].map((s) => [ball(7.4, s * 9.5, 3, 19, 1, 1.15, 0.6), 'digit']), [ball(3.4, 0, -8, 22, 0.8, 1.3, 0.7), 'digit'], ...[-7, 0, 7].map((x) => [coil([V(x, -18, 15), V(x, -25, 14)], 1.2, false, false)[0], 'digit'])],
  clock: () => { const ring = Array.from({ length: 24 }, (_, k) => V(Math.cos(k / 24 * 6.2832) * 23, Math.sin(k / 24 * 6.2832) * 23)), disc = new THREE.CylinderGeometry(23, 23, 9, 30, 2).rotateX(Math.PI / 2), ear = Array.from({ length: 12 }, (_, k) => V(Math.cos(k / 12 * 6.2832) * 6, 33 + Math.sin(k / 12 * 6.2832) * 6));
    return [[knead(disc, 0.8, 14), 'knob'], ...coil(ring, 4.4, true).map((g) => [g, 'card']), ...coil(ear, 2, true).map((g) => [g, 'card']), ...coil([V(0, 0, 7), V(-9, 9, 7)], 2.3, false, false).map((g) => [g, 'digit']), ...coil([V(0, 0, 7), V(7, 14, 7)], 2, false, false).map((g) => [g, 'digit']), ...[0, 1, 2, 3].map((k) => [ball(2.2, Math.cos(k * 1.5708) * 16, Math.sin(k * 1.5708) * 16, 5.5), 'hub'])]; },
  // the sign before the time that is left, a stopwatch: a crown on its neck, a small button beside it (the owner, 2026-12-25: «иконку таймера сделай как таймер а не как будильник»). What is left of the time and the hand are laid on
  // its dial by whoever shows it (../cel-walk/column.js makeWatch).
  timer: () => { const ring = Array.from({ length: 24 }, (_, k) => V(Math.cos(k / 24 * 6.2832) * 21, Math.sin(k / 24 * 6.2832) * 21 - 5)); return [[knead(new THREE.CylinderGeometry(21, 21, 9, 30, 2).rotateX(Math.PI / 2), 0.5, 14).translate(0, -5, 0), 'hp'], ...coil(ring, 4.8, true).map((g) => [g, 'rim']),
    [knead(new THREE.CylinderGeometry(3.6, 3.6, 8, 14, 1).translate(0, 22.5, 0), 0.3, 8), 'rim'], [knead(block(17, 8, 11, 3), 0.5, 9).translate(0, 29.5, 0), 'rim'], [knead(block(9, 7, 9, 2.5), 0.4, 9).rotateZ(-0.78).translate(20, 15.5, 0), 'rim']]; },
  // a diner's mug, tipped a little towards the eye, so that one sees what is in it; plain, its red band taken off (the owner, 2026-12-20: «убери у кружки красную полоску в центре»)
  coffee: () => { const tip = (g) => g.rotateX(0.42).translate(-5, -1, 0); return [[tip(knead(turned([[0.01, -22], [15, -22], [18.5, -18], [20.5, 8], [21.5, 19], [20, 22], [17.6, 20], [17, 12], [0.01, 12]], 30), 0.9, 16)), 'hp'], [tip(new THREE.CylinderGeometry(17.6, 17.6, 2, 26).translate(0, 14.5, 0)), 'brew'],
    ...coil([V(18, 12, 0), V(31, 13, 0), V(35, 1, 0), V(28, -11, 0), V(17, -10, 0)], 4.1).map((g) => [tip(g), 'hp'])]; },
  crystal: () => [[faced(new THREE.CylinderGeometry(0.1, 20, 22, 6, 1).translate(0, 18, 0)), 'ice'], [faced(new THREE.CylinderGeometry(20, 0.1, 38, 6, 1).translate(0, -12, 0)), 'ice']],
};
const cache = {};
// `glow`: a light of its own, for the crystal, which is the only lamp in the wood
export function clayColours(ui) {
  const m = {}; for (const n of ['stone', 'cup', 'knob', 'hp', 'digit', 'card', 'hub']) m[n] = clay(ui[n], n === 'stone' ? { dent: 0.6 } : n === 'cup' ? { shine: 60, specular: '#999999', dent: 0.3 } : { dent: 0.3 });
  m.rim = clay(ui.card, { dent: 0.3, shine: 40, specular: '#888888' }); m.wood = clay('#b98a52', { dent: 0.4 }); m.brew = clay('#4a2412', { dent: 0.1, shine: 60, specular: '#8a6a50' }); m.ice = clay('#bfeeee', { shine: 80, specular: '#ffffff', dent: 0.12 }); m.ice.emissive = new THREE.Color('#4a8a9a'); m.ice.flatShading = true; return m;
}
export function makeThing(kind, colours) {
  const g = new THREE.Group(); for (const [geo, c] of cache[kind] ||= PARTS[kind]()) g.add(new THREE.Mesh(geo, colours[c])); return g;
}
// A round place for a thing: a ring and a hollow. `r`: its radius. In the pockets of the map and where he takes one thing of a beaten foe.
export const HOLLOW = GAMMA.ui.hollow;
export function makeDent(ui, r, x, y, hollow) {
  const g = ui.spot(x, y, 0), ring = Array.from({ length: 26 }, (_, n) => V(Math.cos(n / 26 * 6.2832) * r, Math.sin(n / 26 * 6.2832) * r * 0.96)); ui.put(coil(ring, r * 0.108, true), ui.M.hub, g); ui.mesh(new THREE.CircleGeometry(r, 30), hollow, g, 0, 0, -2); return g;
}
