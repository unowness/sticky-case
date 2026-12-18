// A held shot: twelve beads of clay close in on a red ring over his face. Let go when they meet it (rules.js says how near is near).
import * as THREE from '../../vendor/three/three.module.js';
import { V, coil } from './clay.js';
import { SHOT } from './rules.js';

const R = 30, N = 12;
export function makeAim(ui) {
  const root = new THREE.Group(); root.visible = false; ui.root.add(root);
  const ring = new THREE.Group(); ui.put(coil(Array.from({ length: 24 }, (_, k) => V(Math.cos(k / 24 * 6.2832) * R, Math.sin(k / 24 * 6.2832) * R)), 3.6, true), ui.M.cup, ring); root.add(ring);
  const ball = new THREE.SphereGeometry(6, 12, 9), beads = Array.from({ length: N }, () => { const b = new THREE.Mesh(ball, ui.M.hp); root.add(b); return b; });
  return { hide() { root.visible = false; }, frame(ms, [x, y], beat) {
    root.visible = true; const t = ms / SHOT.close, late = Math.max(0, ms - SHOT.close - SHOT.fair) / 300, sharp = Math.abs(ms - SHOT.close) <= SHOT.sharp, r = t < 1 ? R + 92 * (1 - t) : R * (1 - Math.min(0.35, (t - 1) * 0.5)), h = (n) => Math.sin(beat * 91.7 + n) * Math.min(1, late) * 7;
    root.position.set(x + h(1), -y + h(2), 90); ring.scale.setScalar(sharp ? 1.22 : 1); beads.forEach((b, k) => { const a = k / N * 6.2832 + t * 0.9; b.position.set(Math.cos(a) * r, Math.sin(a) * r, 4); b.scale.setScalar(sharp ? 1.5 : 1); b.material = sharp ? ui.M.card : ui.M.hp; });
  } };
}
