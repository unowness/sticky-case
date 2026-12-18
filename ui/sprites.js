// The map's sprites (owner: «когда по карте бегает, это бегает спрайт детектива»): the detective and every kind of foe
// as flat cartoon figures that always face the camera, mirrored to face where they walk. Placeholders are painted here
// on canvas, two frames each, until art/manifest.json names a sheet in a fighter's `map` slot (one row of square frames,
// drawn facing right). In a fight the same fighters are 3D models (ui/models.js).

import * as THREE from 'three';
import { WORLD } from '../core/palette.js';

const SIZE = 128;

function sheet(draw, frames = 2) {
  const c = document.createElement('canvas');
  c.width = SIZE * frames; c.height = SIZE;
  const g = c.getContext('2d');
  g.lineJoin = g.lineCap = 'round';
  for (let f = 0; f < frames; f++) { g.save(); g.translate(f * SIZE, 0); draw(g, f); g.restore(); }
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { texture, frames };
}

// The Gardener: a long stooped black shape, a crooked stovepipe hat in ivy, a far too wide pale grin and one glinting
// lens under the brim, hedge shears held up before him.
function gardener(g, f) {
  const bob = f ? 3 : 0, ink = WORLD.tree;
  g.fillStyle = g.strokeStyle = ink;
  g.lineWidth = 7;
  g.beginPath(); g.moveTo(58, 92); g.lineTo(54, 126); g.moveTo(70, 92); g.lineTo(74, 126); g.stroke();          // legs
  g.beginPath(); g.moveTo(46, 98); g.lineTo(52, 50 + bob); g.lineTo(80, 46 + bob); g.lineTo(82, 98); g.closePath(); g.fill(); // the coat, stooped
  g.beginPath(); g.ellipse(76, 40 + bob, 11, 10, 0, 0, Math.PI * 2); g.fill();                                // head, pushed forward
  g.fillRect(62, 30 + bob, 30, 4);                                                                               // brim
  g.save(); g.translate(77, 30 + bob); g.rotate(0.22); g.fillRect(-9, -26, 18, 26); g.restore();                 // the crooked crown
  for (const [x, y, r] of [[70, 14, 4], [84, 8, 4], [80, 22, 3]]) { g.beginPath(); g.arc(x, y + bob, r, 0, Math.PI * 2); g.fill(); } // ivy
  g.lineWidth = 5;
  g.beginPath(); g.moveTo(60, 62 + bob); g.lineTo(92, 70 + bob); g.stroke();                                    // arms out
  g.lineWidth = 4;                                                                                                // the shears, open
  g.beginPath(); g.moveTo(90, 72 + bob); g.lineTo(122, 34 - bob); g.moveTo(90, 72 + bob); g.lineTo(124, 52); g.stroke();
  g.strokeStyle = g.fillStyle = WORLD.bone;
  g.lineWidth = 2.5;
  g.beginPath(); g.arc(77, 38 + bob, 11, 0.25 * Math.PI, 0.95 * Math.PI); g.stroke();                          // the grin, too wide
  g.beginPath(); g.arc(81, 36 + bob, 2.5, 0, Math.PI * 2); g.fill();                                           // the lens
}

// A stone snake: a coil of round stones with moss on top, a blunt head with two eyes, low to the ground.
function snake(g, f) {
  const line = WORLD.outline, sway = f ? 4 : -4;
  const stones = [[22, 108, 13], [40, 112, 15], [60, 108, 16], [78, 100 + sway * 0.5, 15], [92, 86 + sway, 14]];
  for (const [x, y, r] of stones) {
    g.lineWidth = 6; g.strokeStyle = line; g.fillStyle = WORLD.snake;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = WORLD.snakeMoss;
    g.beginPath(); g.arc(x, y - r * 0.35, r * 0.6, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  }
  g.lineWidth = 6; g.strokeStyle = line; g.fillStyle = WORLD.snake;
  g.beginPath(); g.ellipse(104, 70 + sway, 18, 14, -0.3, 0, Math.PI * 2); g.fill(); g.stroke(); // head
  g.fillStyle = WORLD.bone;
  g.beginPath(); g.arc(100, 64 + sway, 5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(112, 62 + sway, 5, 0, Math.PI * 2); g.fill();
  g.fillStyle = line;
  g.beginPath(); g.arc(101, 65 + sway, 2.5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(113, 63 + sway, 2.5, 0, Math.PI * 2); g.fill();
}


// The detective: a black noir silhouette in a grey coat and a hat, a white glove, facing right; frame 1 is a step.
function hero(g, f) {
  const line = WORLD.outline, step = f ? 9 : 3;
  g.lineWidth = 12; g.strokeStyle = line;
  const leg = (x1, x2) => { g.beginPath(); g.moveTo(x1, 92); g.lineTo(x2, 123); g.stroke(); };
  leg(60, 60 - step); leg(69, 69 + step);
  g.lineWidth = 6; g.strokeStyle = line; g.fillStyle = WORLD.heroCoat;
  g.beginPath(); g.moveTo(50, 46); g.lineTo(78, 46); g.lineTo(86, 100); g.lineTo(42, 100); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = WORLD.heroCoatDeep; g.fillRect(47, 70, 36, 6);
  g.lineWidth = 11; g.strokeStyle = line;                      // the arm, reaching forward
  g.beginPath(); g.moveTo(74, 52); g.lineTo(93, 68 - step * 0.3); g.stroke();
  g.lineWidth = 6; g.strokeStyle = WORLD.heroCoat; g.stroke();
  g.lineWidth = 5; g.strokeStyle = line; g.fillStyle = WORLD.heroGlove;
  g.beginPath(); g.arc(96, 70 - step * 0.3, 7, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = WORLD.heroBody; g.strokeStyle = line;          // the head, a black silhouette
  g.beginPath(); g.arc(65, 34, 12, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = WORLD.heroHat;                                 // the hat: a wide brim, a tall crown
  g.beginPath(); g.ellipse(66, 25, 24, 5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.rect(55, 8, 21, 17); g.fill(); g.stroke();
}

// The leaf giant: a heap of leaf clumps on two bark legs, two pale eyes, facing right.
function giant(g, f) {
  const line = WORLD.outline, sway = f ? 2 : -2;
  g.lineWidth = 14; g.strokeStyle = line;
  for (const x of [50, 78]) { g.beginPath(); g.moveTo(x, 84); g.lineTo(x, 124); g.stroke(); }
  g.lineWidth = 8; g.strokeStyle = WORLD.giantBark;
  for (const x of [50, 78]) { g.beginPath(); g.moveTo(x, 86); g.lineTo(x, 122); g.stroke(); }
  g.lineWidth = 6; g.strokeStyle = line;
  for (const [x, y, r, lit] of [[64, 66, 34, false], [42, 44, 22, true], [86, 46, 20, false], [64, 24, 18, true], [22, 74, 13, true], [106, 74, 13, true]]) {
    g.fillStyle = lit ? WORLD.giantLit : WORLD.giant;
    g.beginPath(); g.arc(x + sway, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.fillStyle = WORLD.bone;
  for (const x of [70, 82]) { g.beginPath(); g.arc(x + sway, 36, 4, 0, Math.PI * 2); g.fill(); }
}

const PAINTERS = { hero, gardener, snake, giant };
const HEIGHTS = { hero: 1.85, gardener: 2.4, snake: 1.3, giant: 3.7 }; // a frame's side in metres on the map

// Every fighter's map sheet: the art slot's when there is one, else the painted placeholder.
export function mapSheets(art) {
  const out = {};
  for (const kind of Object.keys(PAINTERS)) {
    const slot = art.fighters && art.fighters[kind] && art.fighters[kind].map;
    out[kind] = slot || sheet(PAINTERS[kind]);
  }
  return out;
}

// A sprite standing on its feet, showing one frame of its sheet: an upright card turned to the camera every frame and
// stretched up by the camera's tilt, so on screen it is the flat drawing and to the light it is a standing figure that
// throws the stage's long shadow. A mesh rather than a THREE.Sprite: its depth for the light reads the same frame.
const card = new THREE.PlaneGeometry(1, 1).translate(0, 0.48, 0);
export function spriteFigure(entry, kind) {
  const map = entry.texture.clone();
  map.repeat.set(1 / entry.frames, 1);
  map.needsUpdate = true;
  const sprite = new THREE.Mesh(card, new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }));
  sprite.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5, side: THREE.DoubleSide });
  sprite.castShadow = true;
  sprite.scale.set(HEIGHTS[kind], HEIGHTS[kind], 1);
  sprite.userData.sheet = entry;
  sprite.userData.height = HEIGHTS[kind];
  return sprite;
}

// Show `frame`, mirrored when the figure heads left on screen (sheets are drawn facing right).
const ahead = new THREE.Vector3(), turn = new THREE.Quaternion(), look = new THREE.Vector3();
export function showFrame(sprite, frame, facing, camera) {
  const s = sprite.userData.sheet, map = sprite.material.map;
  look.set(0, 0, -1).applyQuaternion(camera.quaternion);
  const level = Math.max(0.5, Math.hypot(look.x, look.z));
  sprite.rotation.set(0, Math.atan2(-look.x, -look.z), 0);
  sprite.scale.y = sprite.userData.height / level;
  ahead.set(Math.sin(facing), 0, Math.cos(facing)).applyQuaternion(turn.copy(camera.quaternion).invert());
  const right = ahead.x >= 0, k = frame % s.frames;
  map.repeat.x = (right ? 1 : -1) / s.frames;
  map.offset.x = (k + (right ? 0 : 1)) / s.frames;
}
