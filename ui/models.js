// The fight's 3D models (owner: «Когда драка идет, это 3D-моделька против 3D-модельки»): the detective, each kind of
// foe, the suction dart, and a foe's flat shadow for the wall. On the map the same fighters are sprites (ui/sprites.js).
// Every model is a placeholder of a few low-poly parts until art/manifest.json names a file in its `fight` slot.
// Models face +z and stand on y = 0, 1 unit = 1 m. Parts are named where the fight moves them: the hero's armL, armR
// (his left is +x), legL, legR and gun; a foe's body.

import * as THREE from 'three';
import { WORLD, FIGHT } from '../core/palette.js';
import { TUNING } from '../core/tuning.js';

// Flat colour, no light: the fight's figures read as shapes (concept: «The fight model is the same flat silhouette»).
const lambert = (hex) => new THREE.MeshBasicMaterial({ color: hex });

function kit(group) {
  return (geo, material, x, y, z, name, parent = group) => {
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    if (name) mesh.name = name;
    parent.add(mesh);
    return mesh;
  };
}

// A fight model from the art slots, sized to its kind's height in TUNING, its feet on y = 0, centred, turned by the
// manifest's `turn` to face +z: a generated model comes at any scale (Weave's are 1 unit tall about the origin).
function fromArt(art, kind) {
  const slot = art.fighters && art.fighters[kind];
  const model = slot && slot.fight;
  if (!model) return null;
  const height = kind === 'hero' ? TUNING.hero.height : TUNING.enemies.kinds[kind].height;
  const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3());
  const k = height / (size.y || 1);
  const fit = new THREE.Matrix4().makeRotationY(slot.turn || 0)
    .multiply(new THREE.Matrix4().makeScale(k, k, k))
    .multiply(new THREE.Matrix4().makeTranslation(-centre.x, -box.min.y, -centre.z));
  const group = new THREE.Group();
  group.add(art.place(model, fit));
  group.userData.model = true;
  group.userData.kind = kind;
  return group;
}

// The detective: a black noir silhouette in a grey coat and a hat, white cartoon gloves, a black toy revolver in the
// right hand, a flashlight and a magnifying glass at the belt (owner: «черный силуэт, и на нем уже одежда, и
// экипировка»; «скорее серый плащ»; «увеличительное стекло, должен быть фонарик»). The hat is not decided.
export function heroModel(art) {
  const ready = fromArt(art, 'hero');
  if (ready) return ready;
  const group = new THREE.Group(), add = kit(group);
  const body = lambert(FIGHT.figure), coat = lambert(FIGHT.coat), coatDeep = lambert(FIGHT.figure);
  const hat = lambert(FIGHT.figure), gunMat = lambert(FIGHT.gun);
  const glove = lambert(FIGHT.glove);
  for (const [side, name] of [[1, 'legL'], [-1, 'legR']]) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.1, 0.52, 0);
    hip.name = name;
    add(new THREE.BoxGeometry(0.11, 0.5, 0.12), body, 0, -0.25, 0, null, hip);
    add(new THREE.BoxGeometry(0.13, 0.07, 0.24), body, 0, -0.5, 0.04, null, hip);
    group.add(hip);
  }
  add(new THREE.CylinderGeometry(0.2, 0.36, 0.95, 8), coat, 0, 0.78, 0, 'coat');       // the long coat, to the knees
  add(new THREE.CylinderGeometry(0.21, 0.21, 0.06, 8), coatDeep, 0, 0.92, 0, 'belt');
  add(new THREE.BoxGeometry(0.36, 0.12, 0.2), coatDeep, 0, 1.2, 0.02, 'collar');
  // At the belt: a flashlight on his left hip, a magnifying glass on his right.
  add(new THREE.CylinderGeometry(0.035, 0.045, 0.2, 6).rotateZ(Math.PI / 2), gunMat, 0.24, 0.9, 0.06, 'flashlight');
  add(new THREE.CircleGeometry(0.035, 8).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: WORLD.crystalCore }), 0.345, 0.9, 0.06);
  add(new THREE.TorusGeometry(0.07, 0.015, 5, 12).rotateY(Math.PI / 2), coatDeep, -0.24, 0.86, 0.06, 'magnifier');
  for (const [side, name] of [[1, 'armL'], [-1, 'armR']]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.25, 1.18, 0);
    shoulder.name = name;
    add(new THREE.BoxGeometry(0.1, 0.48, 0.12), coat, 0, -0.22, 0, null, shoulder);
    const hand = add(new THREE.IcosahedronGeometry(0.13, 1), glove, 0, -0.5, 0, null, shoulder);
    hand.scale.set(1, 1.1, 0.9);
    if (name === 'armR') {
      // A black police revolver, toy-sized so it reads; the barrel runs along the arm.
      const gun = new THREE.Group();
      gun.name = 'gun';
      add(new THREE.BoxGeometry(0.07, 0.36, 0.07), gunMat, 0, -0.74, 0.03, null, gun);
      add(new THREE.CylinderGeometry(0.085, 0.085, 0.12, 8), gunMat, 0, -0.58, 0.03, null, gun);
      add(new THREE.BoxGeometry(0.07, 0.07, 0.2), gunMat, 0, -0.54, -0.08, null, gun);
      shoulder.add(gun);
    }
    group.add(shoulder);
  }
  add(new THREE.IcosahedronGeometry(0.17, 1), body, 0, 1.38, 0, 'head');
  add(new THREE.CylinderGeometry(0.34, 0.34, 0.035, 12), hat, 0, 1.5, 0, 'brim');
  add(new THREE.CylinderGeometry(0.15, 0.18, 0.22, 8), hat, 0, 1.62, 0, 'crown');
  return group;
}

// The Gardener: very long and stooped, a coat buttoned to the chin, a crooked stovepipe hat grown over with ivy, no face
// under the brim but a far too wide crooked grin and one glinting lens (both kept pale, `keep`), enormous hedge shears
// held up before him. About 2.5 m to the top of the hat.
function gardenerModel() {
  const group = new THREE.Group(), add = kit(group);
  const ink = lambert(FIGHT.figure), pale = lambert(FIGHT.glove);
  for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.08, 0.9, 0.08), ink, sx * 0.1, 0.45, 0);
  const body = new THREE.Group(); body.name = 'body'; body.position.y = 0.88; body.rotation.x = 0.32; group.add(body); // the stoop
  add(new THREE.CylinderGeometry(0.17, 0.3, 0.95, 5), ink, 0, 0.45, 0, null, body);           // the coat, buttoned up
  add(new THREE.BoxGeometry(0.6, 0.1, 0.2), ink, 0, 0.9, 0, null, body);                      // hunched shoulders
  const head = new THREE.Group(); head.name = 'head'; head.position.set(0, 1.08, 0.08); body.add(head);
  add(new THREE.IcosahedronGeometry(0.16, 1), ink, 0, 0, 0, null, head);
  add(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 10), ink, 0, 0.12, 0, null, head);           // the brim
  const crown = add(new THREE.CylinderGeometry(0.15, 0.13, 0.5, 8), ink, 0.04, 0.38, 0, null, head);
  crown.rotation.z = -0.22; crown.rotation.x = -0.1;                                           // crooked
  for (const [x, y, z, r] of [[0.14, 0.3, 0.1, 0.07], [-0.05, 0.5, 0.12, 0.06], [0.12, 0.58, -0.05, 0.06], [-0.12, 0.22, 0.08, 0.05]])
    add(new THREE.IcosahedronGeometry(r, 0), ink, x, y, z, null, head);                         // ivy
  const grin = add(new THREE.TorusGeometry(0.2, 0.02, 3, 14, Math.PI * 0.9), pale, 0.02, 0.02, 0.15, null, head);
  grin.rotation.z = Math.PI * 1.05; grin.scale.y = 0.45; grin.userData.keep = true;             // wider than the head
  const lens = add(new THREE.CircleGeometry(0.05, 12), pale, 0.08, 0.06, 0.16, null, head);
  lens.userData.keep = true;
  for (const sx of [-1, 1]) {
    const arm = add(new THREE.BoxGeometry(0.07, 0.62, 0.07), ink, sx * 0.3, 0.62, 0.22, null, body);
    arm.rotation.x = -0.9; arm.rotation.z = sx * 0.2;
  }
  // The shears: two long blades from the hands, crossed at the pivot, held up and open.
  const shears = new THREE.Group(); shears.name = 'shears'; shears.position.set(0, 0.42, 0.5); shears.rotation.x = -0.5; body.add(shears);
  for (const sx of [-1, 1]) {
    const blade = add(new THREE.BoxGeometry(0.15, 1.35, 0.03), ink, sx * 0.1, 0.7, 0, null, shears);
    blade.rotation.z = -sx * 0.2;
    add(new THREE.BoxGeometry(0.05, 0.35, 0.05), ink, sx * 0.14, -0.1, 0, null, shears).rotation.z = sx * 0.3;
  }
  return group;
}

// A stone snake: a chain of mossy round stones rearing up into a blunt head with two pale eyes. About 1 m.
function snakeModel() {
  const group = new THREE.Group(), add = kit(group);
  const stone = lambert(WORLD.snake), moss = lambert(WORLD.snakeMoss), eye = new THREE.MeshBasicMaterial({ color: WORLD.bone });
  const body = new THREE.Group(); body.name = 'body'; group.add(body);
  const chain = [[0, 0.16, -0.75, 0.17], [0.12, 0.2, -0.45, 0.2], [0.08, 0.25, -0.12, 0.22], [-0.04, 0.42, 0.08, 0.2], [-0.06, 0.66, 0.16, 0.18], [-0.02, 0.88, 0.2, 0.16]];
  for (const [x, y, z, r] of chain) {
    add(new THREE.IcosahedronGeometry(r, 1), stone, x, y, z, null, body);
    add(new THREE.IcosahedronGeometry(r * 0.62, 0), moss, x, y + r * 0.55, z - r * 0.1, null, body);
  }
  add(new THREE.IcosahedronGeometry(0.21, 1), stone, 0, 1.02, 0.34, 'head', body).scale.set(1, 0.8, 1.3);
  for (const s of [-1, 1]) add(new THREE.IcosahedronGeometry(0.05, 0), eye, s * 0.1, 1.1, 0.5, null, body);
  return group;
}

// The leaf giant: a heap of leaf clumps on bark legs, two pale eyes. About 3.2 m.
function giantModel() {
  const group = new THREE.Group(), add = kit(group);
  const leaf = lambert(WORLD.giant), lit = lambert(WORLD.giantLit), bark = lambert(WORLD.giantBark);
  add(new THREE.CylinderGeometry(0.18, 0.26, 1.1, 6), bark, -0.4, 0.55, 0);
  add(new THREE.CylinderGeometry(0.18, 0.26, 1.1, 6), bark, 0.4, 0.55, 0);
  const body = new THREE.Group(); body.name = 'body'; body.position.y = 1.1; group.add(body);
  add(new THREE.IcosahedronGeometry(0.95, 0), leaf, 0, 0.75, 0, null, body);
  add(new THREE.IcosahedronGeometry(0.7, 0), lit, -0.45, 1.35, 0.15, null, body);
  add(new THREE.IcosahedronGeometry(0.65, 0), leaf, 0.5, 1.4, -0.1, null, body);
  add(new THREE.IcosahedronGeometry(0.55, 0), lit, 0, 1.85, 0.1, null, body);
  for (const s of [-1, 1]) {
    const arm = add(new THREE.CylinderGeometry(0.12, 0.16, 1.2, 5), bark, s * 1.05, 0.8, 0.1, null, body);
    arm.rotation.z = s * 0.5;
    add(new THREE.IcosahedronGeometry(0.38, 0), lit, s * 1.35, 0.25, 0.15, null, body);
  }
  const eye = new THREE.MeshBasicMaterial({ color: WORLD.bone });
  add(new THREE.IcosahedronGeometry(0.09, 0), eye, -0.2, 1.9, 0.6, null, body);
  add(new THREE.IcosahedronGeometry(0.09, 0), eye, 0.2, 1.9, 0.6, null, body);
  return group;
}

const MAKERS = { gardener: gardenerModel, snake: snakeModel, giant: giantModel };

export function foeModel(kind, art) {
  const ready = fromArt(art, kind);
  if (ready) return ready;
  // A placeholder foe is one black shape, read by its outline alone.
  const model = MAKERS[kind](), ink = lambert(FIGHT.figure);
  model.traverse((o) => { if (o.isMesh && !o.userData.keep) o.material = ink; }); // the grin and the lens stay pale
  return model;
}

// A foe's shadow for the wall: its model in one flat dark colour, pressed flat. Turned to show the outline a player
// knows it by: the snake in profile, the others from the front.
const SHADOW_TURN = { gardener: 0, snake: Math.PI / 2, giant: 0 };
export function shadowOf(kind, art) {
  const flat = foeModel(kind, art);
  const ink = new THREE.MeshBasicMaterial({ color: FIGHT.shadow, transparent: true, depthWrite: false });
  flat.traverse((o) => { if (o.isMesh) { o.material = ink; o.castShadow = false; } });
  flat.rotation.y = SHADOW_TURN[kind] || 0;
  const holder = new THREE.Group();
  holder.add(flat);
  holder.scale.z = 0.02;
  holder.userData = { ink, height: TUNING.enemies.kinds[kind].height };
  return holder;
}

// A suction dart: a stick with a red rubber cup, toy-sized on purpose (a real one would vanish at this distance).
export function dartModel() {
  const dart = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: WORLD.dartStick }));
  const cup = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.12, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: WORLD.dartCup }));
  cup.position.z = 0.28;
  dart.add(stick, cup);
  dart.visible = false;
  return dart;
}
