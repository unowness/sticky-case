// Drifting leaves: the wind made visible. One pool, capped by TUNING.wind.leaves (AGENTS.md, Architecture 4: one
// particle pool with caps). Each leaf is a pure function of the puppet clock's world time, so the leaves step with the
// world and cost nothing to save. They live in a box that wraps around the camera's target.

import * as THREE from 'three';
import { TUNING } from '../core/tuning.js';
import { WORLD } from '../core/palette.js';
import { stream } from '../core/rng.js';
import { groundHeight } from '../core/world.js';

export function makeLeaves(world, scene) {
  const W = TUNING.wind, count = W.leaves, box = 22;
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute([-0.07, 0, 0, 0.07, 0, 0, 0, 0.03, 0.12, 0, -0.01, -0.05], 3));
  shape.setIndex([0, 1, 2, 1, 0, 3]);
  shape.computeVertexNormals();
  const mesh = new THREE.InstancedMesh(shape, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), count);
  mesh.frustumCulled = false;
  const r = stream(world.seed, 'look.leaves');
  const colours = WORLD.leaves.map((c) => new THREE.Color(c));
  const leaves = [];
  for (let i = 0; i < count; i++) {
    leaves.push({ ox: r.range(0, box), oz: r.range(0, box), h: r.range(0.2, 3.5), p: r.range(0, 6.28), s: r.range(0.7, 1.3), v: r.range(0.7, 1.3) });
    mesh.setColorAt(i, colours[i % colours.length]);
  }
  scene.add(mesh);

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pos = new THREE.Vector3(), scale = new THREE.Vector3();
  const dir = new THREE.Vector2(0.8, 0.6).normalize(); // the wind blows toward +x, +z: across the screen

  // A look may draw every leaf in one flat ink, unlit (the fight in acid), and clear the leaves within `radius` m of a point
  // (its close camera, where one leaf would fill the screen); null brings back the lit, coloured leaves everywhere.
  const lit = { material: mesh.material, instanceColor: mesh.instanceColor };
  let flatInk = null, flatMaterial = null, clearAt = null, clearR2 = 0;
  draw.flat = (ink, at = null, radius = 0) => {
    clearAt = ink ? at : null; clearR2 = radius * radius;
    if (ink === flatInk) return;
    flatInk = ink;
    if (ink && !flatMaterial) flatMaterial = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false });
    if (ink) flatMaterial.color.set(ink);
    mesh.material = ink ? flatMaterial : lit.material;
    mesh.instanceColor = ink ? null : lit.instanceColor;
  };
  return draw;

  function draw(centre, time, wind, gust) {
    const x0 = centre.x - box / 2, z0 = centre.z - box / 2;
    leaves.forEach((leaf, i) => {
      const travel = time * W.leafSpeed * leaf.v * wind + gust * 1.4 * leaf.v; // a gust pushes, then lets go
      const x = x0 + (((leaf.ox + dir.x * travel - x0) % box) + box) % box;
      const z = z0 + (((leaf.oz + dir.y * travel - z0) % box) + box) % box;
      const y = groundHeight(world, x, z) + leaf.h + Math.sin(time * 1.3 + leaf.p) * 0.35;
      e.set(time * 2.1 + leaf.p, time * 1.4 + leaf.p * 2, time * 1.7);
      const cleared = clearAt && (x - clearAt.x) ** 2 + (y - clearAt.y) ** 2 + (z - clearAt.z) ** 2 < clearR2;
      m.compose(pos.set(x, y, z), q.setFromEuler(e), scale.setScalar(leaf.s * (wind > 0 && !cleared ? 1 : 0)));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }
}
