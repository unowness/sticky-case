// The foes on the map: one sprite per party, its first foe (the rest are met in the fight). Sprites always face the
// camera and turn to where they walk; two frames of idle on the puppet clock. Positions come from state.

import * as THREE from 'three';
import { standHeight } from '../core/world.js';
import { spriteFigure, showFrame } from './sprites.js';

export function makeEnemies(scene, sheets, world) {
  const figures = new Map();

  function figure(e) {
    if (figures.has(e.id)) return figures.get(e.id);
    const root = new THREE.Group();
    const body = spriteFigure(sheets[e.kind], e.kind);
    root.add(body); // its long shadow comes from the stage's light (ui/sprites.js)
    root.userData.body = body;
    scene.add(root);
    figures.set(e.id, root);
    return root;
  }

  return function draw(enemies, clock, alpha, camera, visible) {
    const alive = new Set();
    for (const e of enemies) {
      alive.add(e.id);
      const root = figure(e), x = e.px + (e.x - e.px) * alpha, z = e.pz + (e.z - e.pz) * alpha;
      const pose = clock.pose(e.id, { x, y: standHeight(world, x, z), z, facing: e.facing });
      root.visible = visible;
      root.position.set(pose.x, pose.y, pose.z);
      showFrame(root.userData.body, Math.floor(clock.world * 3 + e.id.length), pose.facing, camera);
    }
    for (const [id, root] of figures) if (!alive.has(id)) { scene.remove(root); figures.delete(id); }
  };
}
