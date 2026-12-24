// What stands at the edge of the screen and points at a thing out of sight (signs.js says where): a white glove of clay with one finger out, its cuff in the colour of the country (the owner, sheet 1091, 2026-12-24: «беру S1·A», over a plain
// arrow, 5e2c1d6). Before it a small photograph turned on a drop, mostly its own grey back («На указателях фотки некрасиво нарисовал. Надо как-то переделать указатели»); now it is seen in the grass, not twice.
// The way out (gate.js) has a glove with a cuff in the paper's white, and the door itself stands over its foot: the hand reaches out of the door.
// A line of ink goes round it, as round everything drawn here: it is as pale as some of the paths.
import * as THREE from '../../vendor/three/three.module.js';
import { V, clay, coil, knead } from '../clay-battle/clay.js';
import { GAMMA } from '../clay-battle/gamma.js';

// EVERY NUMBER, points. `back`: how far the hand is drawn back, so that it turns about its own middle; `flip`: how far to a side it must point before the thumb changes sides; `ink`: the line round it; `door`: how far back from its middle the door stands
export const POINTER = { back: 7, flip: 0.16, ink: 1.5, door: 23 };

const line = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { ink: { value: new THREE.Color(GAMMA.ink) } }, vertexShader: `void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * ${POINTER.ink.toFixed(2)}, 1.); }`, fragmentShader: 'uniform vec3 ink; void main() { gl_FragColor = vec4(ink, 1.); }' });
const add = (g, geo, m, x = 0, y = 0, z = 0, round = true) => { for (const k of round ? [m, line] : [m]) { const q = new THREE.Mesh(geo, k); q.position.set(x, y, z); g.add(q); } };
// the door, upright, over the foot of the hand
const withDoor = (g, icon) => { if (!icon) return () => {}; const at = new THREE.Group(); at.add(icon); g.add(at); return (a) => at.position.set(Math.sin(a) * POINTER.door, -Math.cos(a) * POINTER.door, 14); };

// It points up, along +y. `paint`: the clay of its cuff; `icon`: the door, or nothing. Answers with `g`, and `aim(angle)`, which turns it; the door stays upright
let hand, white, ink;
export function makePointer({ paint, icon }) {
  const g = new THREE.Group(), turn = new THREE.Group(), way = new THREE.Group(); let side = 1; white ||= clay(GAMMA.me.glove, { dent: 0.22 }); ink ||= new THREE.MeshBasicMaterial({ color: GAMMA.ink });
  hand ||= { palm: knead(new THREE.SphereGeometry(13, 22, 16).scale(1, 0.94, 0.62), 0.7, 12), point: coil([V(-6.5, 4, 1), V(-7, 17, 2), V(-6.5, 30, 1)], 5.6), thumb: coil([V(-9, -5, 2), V(-17, 2, 3), V(-19, 10, 3)], 4.7), curled: [[1.5, 5.2], [8, 4.8]].map(([x, r]) => coil([V(x, 5, 1), V(x + 0.5, 12, 4), V(x + 0.5, 9, 8)], r)), cuff: coil([V(-9, -14, 0), V(0, -16, 2), V(9, -14, 0)], 5.6), seams: [-5, 1, 7].map((x) => coil([V(x, -6, 8.6), V(x, 1, 8.8)], 0.9, false, false)) };
  add(turn, hand.palm, white); for (const geos of [hand.point, hand.thumb, ...hand.curled]) for (const q of geos) add(turn, q, white); for (const q of hand.cuff) add(turn, q, paint); for (const s of hand.seams) for (const q of s) add(turn, q, ink, 0, 0, 0, false); turn.position.y = -POINTER.back; way.position.z = -4; way.add(turn); g.add(way); const door = withDoor(g, icon);
  // the thumb stays above when the finger lies on its side
  return { g, aim(a) { const x = Math.sin(a); if (Math.abs(x) > POINTER.flip) side = x < 0 ? 1 : -1; way.rotation.z = a; turn.scale.x = side; door(a); } };
}
