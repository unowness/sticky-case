// The left edge of the map: his heart, the trinkets he wears, the cup, the alarm clock, all of them about one size to the eye (the owner, 2026-12-20: «Сделай все иконки слева одного размера примерно. Цифры здоровья
// можешь уменьшить и убрать их с черных плашек»). A size to the eye is neither the height nor the area alone: a lunchbox fills its square and a monocle is a ring on a chain, so it is taken half from the box round
// what is drawn and half from the paint in it. The fight may take both from here, so that the column stays the same there (docs/concept/roguelike.md).
import * as THREE from '../../vendor/three/three.module.js';
import { trinket } from '../clay-battle/kit.js';
import { makeWord } from '../clay-battle/letters.js';
import { SIZE } from '../clay-battle/sizes.js';

// EYE: the size to the eye of every one, points; MOST: no side of one is longer. ICON: what the clay ones are scaled by to meet it, measured on the screen (tools/frames.mjs).
export const EYE = 26.5, MOST = 34, ICON = { heart: 0.9, alarm: 0.54, cup: 0.54 };

// The sixteen pictures, each drawn anew into its square so large that all weigh the same there, whatever the column's own measure (kit.js: a square of `size` points, some of them shrunk by it)
export function even(art, size) {
  return Object.fromEntries(Object.entries(art).map(([id, t]) => {
    const N = 64, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = N; x.drawImage(t.image, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++;
    const { wide, tall, mid } = t.userData, own = trinket(art, id, 1).scale.x, eye = Math.sqrt(Math.sqrt(wide * tall) * Math.sqrt(n) / N), want = Math.min(EYE / eye, MOST / Math.max(wide, tall)), k = want / (size * own), side = t.image.width, full = document.createElement('canvas');
    const room = Math.max(1, k), px = Math.round(side * room); full.width = full.height = px; const w = side * k * (px / side) / room; full.getContext('2d').drawImage(t.image, (px - w) / 2 - mid[0] * w, (px - w) / 2 - mid[1] * w, w, w);
    const out = new THREE.CanvasTexture(full); Object.assign(out, { flipY: t.flipY, colorSpace: t.colorSpace, anisotropy: t.anisotropy, generateMipmaps: t.generateMipmaps, minFilter: t.minFilter, magFilter: t.magFilter }); Object.assign(out.userData, { wide: wide * k, tall: tall * k, mid: [0, 0] }); return [id, out];
  }));
}

// His health beside the heart: the figures alone, small, with the dark line every painted word has, for they lie on the land. `hp`: the heart's own group (clay.js), whose black leaves go.
export function makeHealth(ui) {
  for (const o of ui.hp.children) if (o !== ui.heart) o.visible = false; const all = {}; let now = null, face = null; const root = new THREE.Group(); root.scale.setScalar(1 / ICON.heart); ui.hp.add(root);
  const ink = (w) => { if (face) for (const l of w.letters) { const u = l.mat.uniforms; u.face.value = u.low.value = face; } };
  return {
    set(v) { const w = all[v] ||= makeWord({ root }, String(v), { from: [24, 13], to: [64, 10.2], cap: SIZE.print, align: -1, each: 30, order: 70, high: 6, glow: 0, air: 0 }); if (w === now) return; now?.hide(); now = w; ink(w); w.start(); },
    paint(pal) { face = new THREE.Color(pal.ui.hp); if (now) ink(now); },
    frame(dt, beat) { now?.frame(dt, beat, 0); },
  };
}
