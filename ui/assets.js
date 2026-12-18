// Art slots: final models and sprite sheets load here when art/manifest.json names a file; an empty slot keeps the
// procedural placeholder. Only named files are fetched, so an empty slot never prints a failed load.
//
// A world model (glTF .glb): tree, rock. Scale: 1 unit = 1 m, standing on y = 0, facing +z.
//   tree is authored 6 m tall; rock is a unit ball (radius 1) and is stretched to each rock's radii.
// A fighter (hero, gardener, snake, giant) has two roles: `map`, a sprite sheet (.png, one row of square frames, drawn
// facing right, `frames` given), and `fight`, a model (.glb) for the fight: a file, or { file, turn } with `turn` the
// degrees about the vertical that make it face +z. ui/models.js sizes a fight model to its kind's height.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function loadArt(base = 'art/') {
  const art = {
    tree: null, rock: null, fighters: {},
    place(model, matrix) {
      const copy = model.clone(true);
      copy.applyMatrix4(matrix);
      copy.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
      return copy;
    },
  };
  let manifest;
  try {
    manifest = await (await fetch(base + 'manifest.json')).json();
  } catch {
    return art; // no manifest: every slot is procedural
  }
  const loader = new GLTFLoader();
  const jobs = [];
  for (const [slot, file] of Object.entries(manifest.models || {})) {
    if (!file) continue;
    jobs.push(loader.loadAsync(base + file).then((gltf) => { art[slot] = gltf.scene; })
      .catch((e) => console.warn(`art slot ${slot}: ${file} did not load, the placeholder stays`, e)));
  }
  for (const [kind, roles] of Object.entries(manifest.fighters || {})) {
    const slot = (art.fighters[kind] = { map: null, fight: null, turn: 0 });
    const fight = typeof roles.fight === 'string' ? { file: roles.fight } : roles.fight || {};
    if (fight.file) {
      jobs.push(loader.loadAsync(base + fight.file).then((gltf) => { slot.fight = gltf.scene; slot.turn = ((fight.turn || 0) * Math.PI) / 180; })
        .catch((e) => console.warn(`fighter ${kind}: ${fight.file} did not load, the placeholder model stays`, e)));
    }
    if (roles.map && roles.map.file) {
      jobs.push(new THREE.TextureLoader().loadAsync(base + roles.map.file).then((texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.magFilter = THREE.NearestFilter;
        slot.map = { texture, frames: roles.map.frames || 1 };
      }).catch((e) => console.warn(`fighter ${kind}: ${roles.map.file} did not load, the placeholder sprite stays`, e)));
    }
  }
  await Promise.all(jobs);
  return art;
}
