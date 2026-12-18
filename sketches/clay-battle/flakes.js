// What is left of a burnt cel: flat scraps that let go of it, turn over and are carried up. One pool, sixty at most.
import * as THREE from '../../vendor/three/three.module.js';

const MOST = 60;
export function makeFlakes(scene, order) {
  const shape = new THREE.ShapeGeometry(new THREE.Shape([[-1, -0.5], [0.3, -0.9], [1, 0.2], [-0.1, 0.8]].map(([x, y]) => new THREE.Vector2(x, y))));
  const mesh = new THREE.InstancedMesh(shape, new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, side: THREE.DoubleSide }), MOST), live = [], o = new THREE.Object3D(), inks = [new THREE.Color(), new THREE.Color(), new THREE.Color()];
  mesh.renderOrder = order; mesh.frustumCulled = false; mesh.count = 0; scene.add(mesh);
  return {
    paint(colours) { colours.forEach((c, k) => inks[k].set(c)); },
    // `box`: left, top, width, height on the screen, points
    loose([x, y, w, h], n) { for (let k = 0; k < n && live.length < MOST; k++) live.push({ x: x + Math.random() * w, y: y + Math.random() * h, vx: -14 - Math.random() * 46, vy: -50 - Math.random() * 90, size: 2.5 + Math.random() * 6, a: Math.random() * 6, spin: 3 + Math.random() * 7, t: 0, life: 0.7 + Math.random() * 0.9, ink: Math.floor(Math.random() * 3) }); },
    frame(dt) {
      for (let k = live.length - 1; k >= 0; k--) { const f = live[k]; f.t += dt; if (f.t > f.life) { live.splice(k, 1); continue; } f.x += (f.vx + Math.sin(f.t * 5 + f.a) * 30) * dt; f.y += f.vy * dt; }
      mesh.count = live.length; live.forEach((f, k) => { const s = f.size * Math.min(1, (f.life - f.t) * 4); o.position.set(f.x, -f.y, 0); o.rotation.set(f.t * f.spin, 0, f.a + f.t * 2); o.scale.setScalar(s); o.updateMatrix(); mesh.setMatrixAt(k, o.matrix); mesh.setColorAt(k, inks[f.ink]); });
      mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    } };
}
