// The small things that are read at the edges of the map and of the fight: his heart, the trinkets he wears, his weapon, the cup, the stopwatch, all of them about one size to the eye (the owner, 2026-12-20: «Сделай все
// иконки слева одного размера примерно. Цифры здоровья можешь уменьшить и убрать их с черных плашек»). A size to the eye is neither the height nor the area alone: a lunchbox fills its square and a monocle is a ring on a
// chain, so it is taken half from the box round what is drawn and half from the paint in it.
import * as THREE from '../../vendor/three/three.module.js';
import { trinket } from '../clay-battle/kit.js';
import { makeThing } from '../clay-battle/things.js';
import { CARD, COL, GRID, wideLeaves } from '../clay-battle/sizes.js';

// EYE: the size to the eye of every one, points; MOST: no side of one is longer than a module is wide. ICON: what the clay ones are scaled by to meet it, measured on the screen (tools/frames.mjs).
export const EYE = 26.5, MOST = GRID.w, ICON = { timer: 0.58, cup: 0.54 };

// The sixteen pictures, each drawn anew into its square so large that all weigh the same there, whatever the column's own measure (kit.js: a square of `size` points, some of them shrunk by it)
export function even(art, size) {
  return Object.fromEntries(Object.entries(art).map(([id, t]) => {
    const N = 64, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = N; x.drawImage(t.image, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++;
    const { wide, tall, mid } = t.userData, own = trinket(art, id, 1).scale.x, eye = Math.sqrt(Math.sqrt(wide * tall) * Math.sqrt(n) / N), want = Math.min(EYE / eye, MOST / Math.max(wide, tall)), k = want / (size * own), side = t.image.width, full = document.createElement('canvas');
    const room = Math.max(1, k), px = Math.round(side * room); full.width = full.height = px; const w = side * k * (px / side) / room; full.getContext('2d').drawImage(t.image, (px - w) / 2 - mid[0] * w, (px - w) / 2 - mid[1] * w, w, w);
    const out = new THREE.CanvasTexture(full); Object.assign(out, { flipY: t.flipY, colorSpace: t.colorSpace, anisotropy: t.anisotropy, generateMipmaps: t.generateMipmaps, minFilter: t.minFilter, magFilter: t.magFilter }); Object.assign(out.userData, { wide: wide * k, tall: tall * k, mid: [0, 0] }); return [id, out];
  }));
}

// His health, a block like the time and in the same place on the map and in a fight: the heart of clay in a module and two leaves from the next one on, as large as those of the clock, red when it is low as the time is when it runs out (the
// owner, 2026-12-25: «здоровье надо вынести и сделать как таймер»; it was figures without leaves for five days, and on the glass of the set for one). `at`: the middle of the heart, `scale`: how large the clock's leaves are; `ends`: where
// the last leaf ends on the screen, `box`: what it covers there. Where it stands and floats is the page's own affair; here only the jump when he is hurt or healed, 1 to 0, and to which side it shakes.
export function makeHealth(ui, at, scale) {
  const ends = COL.a(2) + wideLeaves(2) * scale; ui.hp.children.find((o) => o !== ui.heart).position.x = (ends - at[0]) / scale - CARD.w / 2;
  return { ends, box: [at[0] - GRID.w / 2, 0, ends, at[1] + CARD.h * scale / 2], frame(jump, lean) { ui.hp.rotation.z = lean * jump * 0.12; ui.hp.scale.setScalar(scale * (1 + jump * 0.2)); } };
}

// The stopwatch before the time: the red on its dial is what is left of the time he came in with, and its hand goes round once while that runs out
export function makeWatch(colours) {
  const g = makeThing('timer', colours), red = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#000000' })), hand = new THREE.Group(); let now = -1; red.position.set(0, -5, 5.4); hand.position.set(0, -5, 7);
  const bar = new THREE.Mesh(new THREE.CapsuleGeometry(1.7, 13, 4, 8).translate(0, 6, 0), colours.digit), pin = new THREE.Mesh(new THREE.SphereGeometry(3.4, 12, 8), colours.digit); hand.add(bar, pin); g.add(red, hand);
  return { g, set(share) { const k = Math.round(Math.max(0, Math.min(1, share)) * 60) / 60; red.material.color.copy(colours.cup.color); if (k === now) return; now = k; red.geometry.dispose(); red.geometry = new THREE.CircleGeometry(16.5, 40, Math.PI / 2, k * Math.PI * 2); red.visible = k > 0; hand.rotation.z = k * Math.PI * 2; } };
}
