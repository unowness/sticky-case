// The middle of the drum, that swells at his blow and is held (dodge.js; slip.js puts it up): the thing under the thumb is the button, so nothing is laid over the picture. A cake of clay with the dent of a thumb in it, its ridges
// inked in the grooves. The owner, 2026-12-24: «там вмятина такая, будто бы это иконка отпечатка пальца»; the paint, the same day: «цвет отпечатку сделай другой именно кнопку»: yellow, which none of the drums is and none of
// the darts. And: «я думаю там кнопка не должна на патроны залезать»: it is never wider than the clay between the chambers (drums.js `room`), its black rim too. What a press may miss it by is dodge.js `reach`, and that is wider. It hangs on the drum and not on what turns in it, so it is always upright.
import * as THREE from '../../vendor/three/three.module.js';
import { clay } from './clay.js';

const PAINT = '#f0c92c', TAU = Math.PI * 2, step = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const HIGH = 34, FACE = 23;      // clear of the drum's own middle, held down too; how high the drum's face is
export const HUB = { rest: 0.2, rim: 0.1, clear: 2.6 };      // `rest`: the drum's own middle when nothing happens, a share of its radius; `rim`: the black round the button, a share of it; `clear`: points it keeps from the chambers
// the ridges of a thumb: hairpins one inside another, open below, broken here and there; 1 in a groove, 0 on a ridge. x, y: shares of the dent, 1 at its edge
const RIDGE = 0.3, groove = (x, y) => { const top = 0.12, u = x * 0.92, d = y > top ? Math.hypot(u, (y - top) * 0.86) : Math.abs(u) + (top - y) * (top - y) * 0.1, k = d / RIDGE, n = Math.floor(k), f = k - n, a = Math.atan2(y - top, x);
  const gap = n > 0 && Math.abs(Math.sin(a * 0.5 + n * 2.1)) < 0.07; return gap ? 0 : step(0.3, 0.42, f) * step(0.98, 0.86, f); };

export function makeHub(ui, [, , dr], drums) {
  const R = 30, full = () => (drums.room - HUB.clear) / (R * (1 + HUB.rim)), g = Object.assign(new THREE.Group(), { name: 'hub' }), cake = clay(PAINT, { dent: 0.2 }), ink = new THREE.Color('#120e18'), bare = new THREE.Color('#ffffff'); cake.vertexColors = true; ui.drum.add(g); g.position.z = HIGH; g.visible = false;
  // a round rim, a hollow where a thumb goes
  const N = 54, S = 220, at = [], col = [], idx = [], c = new THREE.Color(); for (let i = 0; i <= N; i++) for (let k = 0; k <= S; k++) { const t = i / N, a = k / S * TAU, x = Math.cos(a) * t, y = Math.sin(a) * t, e = Math.hypot(x / 0.66, y / 0.8), side = t > 0.88 ? Math.sqrt(Math.max(0, 1 - ((t - 0.88) / 0.12) ** 2)) : 1;
    const line = groove(x / 0.66, y / 0.8) * step(1, 0.93, e); at.push(x * R, y * R, 12 * side - step(1.06, 0.55, e) * 7 - line * 1.6); c.copy(bare).lerp(ink, line * 0.9); col.push(c.r, c.g, c.b); }
  for (let i = 0; i < N; i++) for (let k = 0; k < S; k++) { const a = i * (S + 1) + k, b = a + S + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); ui.mesh(geo, cake, g);
  const wall = new THREE.CylinderGeometry(R, R * 0.96, 14, 48, 1, true); wall.rotateX(Math.PI / 2); wall.setAttribute('color', new THREE.Float32BufferAttribute(Array(wall.attributes.position.count * 3).fill(1), 3)); ui.mesh(wall, cake, g, 0, 0, -7);
  const back = new THREE.Mesh(new THREE.CircleGeometry(R * (1 + HUB.rim), 48), new THREE.MeshBasicMaterial({ color: '#0b0a14' })); back.position.z = -13; g.add(back);
  // the drum leans and is seen from aside, so what stands on its middle would be seen over the chambers beside it: it is moved along the line of sight, and is seen in the middle
  const eye = new THREE.Vector3(), centre = () => { ui.drum.updateWorldMatrix(true, false); ui.drum.worldToLocal(eye.setFromMatrixPosition(ui.camera.matrixWorld)); const k = (HIGH + 6 - FACE) / (eye.z - FACE); g.position.x = eye.x * k; g.position.y = eye.y * k; };
  // `k`: how wide it is now, 1: up to the chambers, 0: not there; `deep`: a thumb lies in it
  return { g, get rest() { return dr * HUB.rest / (R * full()); }, get wide() { return R * (1 + HUB.rim) * g.scale.x; }, paint(p) { back.material.color.set(p.ink); }, set(k, deep = 0) { g.visible = k > 0; if (k > 0) { centre(); g.scale.set(k * full(), k * full(), 1); g.position.z = HIGH - deep * 3; } } };
}
