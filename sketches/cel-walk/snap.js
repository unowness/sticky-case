// A photograph that has not been taken yet, as it hangs over the grass and turns (the owner, 2026-12-24: «Пусть хотя бы на карте вместо
// кристаллов какие-то модели фото крутятся»). It is the game's own card (photo.js), with a real edge, so that it does not vanish when it is seen from the side.
// On its face the picture is still coming up out of the milk: blots of its own colours, so that no two are alike and none says what it is. Its back is the same white rim round a grey-violet square: a card from every side,
// and lighter than the empty places under the clock, whose squares are dark. A line of ink goes round it, as round everything drawn here: the paths are as pale as its rim.
import * as THREE from '../../vendor/three/three.module.js';
import { GAMMA } from '../clay-battle/gamma.js';
import { CARD, FRONT, SEEN } from './photo.js';

// EVERY NUMBER of it, each a guess until he has seen it. `wide`: m, in the grass; `up`: m, its middle over the ground; `bob`: m, how far it rises and sinks; `lean`: how far it lies back towards the eye, which looks down from above; `thick`: of the card's 300 points;
// `spin`: radians a second; `haste`: how much sooner it goes by when it is seen from the side (0: evenly, 0.5: it stands still when it faces him); `blur`: which halving of the picture is shown, 0 is the picture itself; `milk`: how much of it is still white; `line`: points, the ink round it
export const SNAP = { wide: 1.3, up: 1.8, bob: 0.12, lean: 0.62, thick: 30, spin: 1.1, haste: 0.34, blur: 5.6, milk: 0.24, line: 9 };

const [W, H] = CARD, PIC = SEEN[2] + 4, MID = [SEEN[0] + SEEN[2] / 2 - W / 2, H / 2 - SEEN[1] - SEEN[2] / 2], face = new THREE.PlaneGeometry(W, H), inside = new THREE.PlaneGeometry(PIC, PIC), slab = new THREE.BoxGeometry(W - 8, H - 8, SNAP.thick);
const rim = new THREE.MeshBasicMaterial({ map: FRONT, alphaTest: 0.5 }), edge = new THREE.MeshBasicMaterial({ color: '#b9b4c4' }), back = new THREE.MeshBasicMaterial({ color: '#a59db2' }), ink = new THREE.MeshBasicMaterial({ color: GAMMA.ink, side: THREE.BackSide }), hull = new THREE.BoxGeometry(W + SNAP.line * 2, H + SNAP.line * 2, SNAP.thick + SNAP.line * 2);
const rising = (map) => new THREE.ShaderMaterial({ uniforms: { map: { value: map } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 u; uniform sampler2D map; void main() { gl_FragColor = vec4(mix(textureLod(map, u, ${SNAP.blur.toFixed(2)}).rgb, vec3(.86, .9, .84), ${SNAP.milk.toFixed(2)}), 1.); }` });

// `map`: its picture. `g` stands where it is put, in points of the card; `turn(a)` turns it about its own middle, slowly while a face is seen and quickly past its edge
export function makeSnap(map) {
  const g = new THREE.Group(), card = new THREE.Group(), put = (geo, m, x, y, z, about = 0) => { const a = new THREE.Mesh(geo, m); a.position.set(x, y, z); a.rotation.y = about; card.add(a); }, d = SNAP.thick / 2; g.name = 'a photograph to take'; g.add(card);
  put(slab, edge, 0, 0, 0); put(inside, rising(map), ...MID, d + 1); put(face, rim, 0, 0, d + 3); put(inside, back, -MID[0], MID[1], -d - 1, Math.PI); put(face, rim, 0, 0, -d - 3, Math.PI); put(hull, ink, 0, 0, 0);
  return { g, turn(a) { card.rotation.y = a - SNAP.haste * Math.sin(2 * a); } };
}
// where it hangs this frame; `give`: how far a finger has pressed it in
export function hangSnap({ g, turn }, c, { time, yaw, give = 0 }) {
  g.position.set(c.x, SNAP.up + Math.sin(time * 1.6 + c.x) * SNAP.bob, c.z); g.rotation.set(-SNAP.lean, yaw, 0.07, 'YXZ'); g.scale.setScalar(SNAP.wide / W * (1 - 0.18 * give)); turn(time * SNAP.spin + c.x);
}
