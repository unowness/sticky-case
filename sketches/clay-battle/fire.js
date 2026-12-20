// A foe on fire: five tongues cut out of cels, ink, orange and yellow one on another, redrawn twelve times a second.
import * as THREE from '../../vendor/three/three.module.js';
import { FAR } from './frames.js';

const tongue = (k) => { const s = new THREE.Shape(); s.moveTo(0, -0.06 * k); s.bezierCurveTo(0.42, -0.02, 0.46, 0.34, 0.2, 0.56); s.bezierCurveTo(0.22, 0.72, 0.1, 0.84, 0.14, 1.04); s.bezierCurveTo(-0.14, 0.9, -0.1, 0.7, -0.16, 0.6); s.bezierCurveTo(-0.5, 0.34, -0.4, -0.02, 0, -0.06 * k); return new THREE.ShapeGeometry(s, 8); };
// where they sit on him, shares of his width and height from his feet; how tall, points (the camera's distance: frames.js)
const AT = [[-0.2, 0.2, 62], [0.14, 0.12, 78], [-0.04, 0.46, 54], [0.24, 0.5, 46], [-0.26, 0.62, 38]];

export function makeFire(scene, order) {
  const geo = tongue(1), inks = ['#1a0c12', '#ee5a24', '#ffd23c'].map((c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthTest: false, side: THREE.DoubleSide }));
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const all = AT.map(() => { const g = new THREE.Group(); inks.forEach((m, k) => { const t = new THREE.Mesh(geo, m); t.renderOrder = order + k; t.scale.setScalar([1.2, 1, 0.56][k]); t.position.y = [-0.1, 0, 0.02][k]; g.add(t); }); root.add(g); return g; });
  let seen = 0;
  return { frame(dt, beat, foe, on, flare) {      // `on` 0 or 1: is he burning; `flare`: the moment it bites
    seen += ((on ? 1 : 0) - seen) * (1 - Math.exp(-dt * 7)); root.visible = seen > 0.03; if (!root.visible) return;
    all.forEach((g, k) => { const [x, y, tall] = AT[k], h = (n) => { const v = Math.sin(beat * 12.9 + k * 78.2 + n) * 43758.5; return v - Math.floor(v); }, s = tall * FAR.foe * seen * (0.78 + h(1) * 0.45) * (1 + flare * 0.7); g.position.set(foe.g.position.x + x * foe.w + (h(2) - 0.5) * 5, foe.g.position.y + y * foe.h * foe.sy, 0); g.scale.set(s * (h(3) > 0.5 ? 0.62 : -0.62), s, 1); g.rotation.z = (h(4) - 0.5) * 0.3 - 0.08; });
  } };
}
