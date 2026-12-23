// The trinkets he wears (trinkets.js), drawn: each is a solid thing sculpted in the clay of the flask and the coffee and photographed under the game's own lamp, once for each
// colouring of Settings (docs/concept/rogue/art/sculpt; the owner, 2026-12-22: «перерисуй в 3D все тринкеты»). The painter's pictures they replaced are in the history, 4e69665. On the map and in a fight they stand in one column under his heart, in the order he took them, each floating in its own time (float.js); when one
// bends a rule it jumps, so that the player learns which one did it (Slay the Spire's relics flash the same way).
import * as THREE from '../../vendor/three/three.module.js';
import { load } from './cel.js';
import { GAMMA_NAME } from './gamma.js';
import { IDS } from './trinkets.js';
import { GUN_IDS } from './guns.js';
import { bob } from './float.js';

// where the column stands: the heart's own axis (frames.js FRAME.hp [32, 197]) and the top edge of the first; how large one is, the gap between two outlines, points. One under
// another below the heart, the same on the map and in the fight (the owner on sheet 1041, 2026-12-20: «Вертикально под сердечком расставь»). Spaced by equal gaps between what
// is drawn, not by an even step of middles: the shoes are low, the star is tall (frame-critic, 2026-12-19). The heart ends at 211: the column begins nearly two gaps below.
// They hang at the glass's own depth, so that a point here is a point of the screen, and float half as far as the rest, for the last stands over his hand (frame-critic, 2026-12-20).
export const COLUMN = { at: [32, 226], size: 34, gap: 8 };
// what fills its square from rim to rim is drawn smaller, so that each stands in as much air as the magnifier (in a dent of the offer the lunchbox led the squint)
const FIT = { lunch: 0.8, coin: 0.8, loader: 0.8 };
// how much of its square a picture covers across and down, and how far the middle of that lies from the square's (right, down): read once from its alpha
function span(t) { const N = 64, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(t.image, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data; let a = N, b = -1, e = N, f = -1;
  for (let i = 0; i < N * N; i++) if (d[i * 4 + 3] > 40) { const px = i % N, py = (i - px) / N; a = Math.min(a, px); b = Math.max(b, px); e = Math.min(e, py); f = Math.max(f, py); }
  return b < a ? { wide: 1, tall: 1, mid: [0, 0] } : { wide: (b - a + 1) / N, tall: (f - e + 1) / N, mid: [(a + b + 1) / 2 / N - 0.5, (e + f + 1) / 2 / N - 0.5] }; }
const pictures = (ids) => Promise.all(ids.map(async (id) => { const t = await load(`art/kit/${GAMMA_NAME}/${id}.webp`, false, true); Object.assign(t.userData, span(t)); return [id, t]; })).then(Object.fromEntries); let all = null, guns = null;
export const kitArt = () => (all ||= pictures(IDS)), gunArt = () => (guns ||= pictures(GUN_IDS));      // the weapons (guns.js) are photographed the same way and lie beside them; only the map shows them (../cel-walk/armed.js)
const plane = new THREE.PlaneGeometry(1, 1);
// one trinket on its own: a flat picture `size` points across (less for what fills its square); the same picture lies in the offer (../cel-walk/pick.js)
export function trinket(art, id, size) { const m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map: art[id], transparent: true, alphaTest: 0.04, depthWrite: false })); m.scale.setScalar(size * (FIT[id] || 1)); m.name = `trinket ${id}`; return m; }

// The column is the same for both hands: a left hand swaps only the controls (DECISIONS.md, 2026-12-18), and the column is read.
export function makeKit(ui, art, col = COLUMN) {
  const g = new THREE.Group(); g.name = 'trinkets'; ui.root.add(g); let list = [];
  const drawn = (id) => col.size * (FIT[id] || 1), tall = (id) => drawn(id) * art[id].userData.tall;
  // the middles of what is drawn, top to bottom, for these ids
  const middles = (ids) => { let y = col.at[1]; return ids.map((id) => { const h = tall(id), c = y + h / 2; y += h + col.gap; return c; }); };
  // the k-th place: the one worn there, or `id` coming to it
  const at = (k, id) => [col.at[0], middles([...list.slice(0, k).map((q) => q.id), id || list[k].id])[k]];
  return {
    g, get worn() { return list.map((q) => q.id); },
    // the column as it is now; what was there before keeps its place
    set(worn) {
      for (const q of list) if (!worn.includes(q.id)) g.remove(q.m); const was = Object.fromEntries(list.map((q) => [q.id, q]));
      list = worn.map((id, k) => was[id] || { id, m: (() => { const m = trinket(art, id, col.size); g.add(m); return m; })(), hop: 0, k }); list.forEach((q, k) => { q.k = k; });
    },
    // where one stands (the middle of what is drawn), for what flies to it and for the finger; `id`: the one coming there. `right`, `bottom`: where the column ends
    place: (k, id) => at(k, id), right: col.at[0] + col.size / 2, bottom: () => { const k = list.length - 1; return k < 0 ? col.at[1] - col.gap : at(k)[1] + tall(list[k].id) / 2; },
    // it did something: it jumps, out of the column, where no neighbour stands
    flash(id) { const q = list.find((p) => p.id === id); if (q) q.hop = 1; return !!q; },
    frame(dt) {
      for (const q of list) {
        q.hop = Math.max(0, q.hop - dt / 0.7); const [x, y] = at(q.k), [mx, my] = art[q.id].userData.mid, size = drawn(q.id), air = bob(`trinket ${q.id}`), h = q.hop, out = h > 0 ? Math.sin((1 - h) * Math.PI) * 11 : 0;
        q.m.position.set(x - mx * size + air.x / 2 + out, -(y - my * size) + air.y / 2, 0); q.m.scale.setScalar(size * (1 + Math.sin(Math.min(1, (1 - h) * 2.2) * Math.PI) * 0.45 * (h > 0 ? 1 : 0))); q.m.rotation.z = air.turn * 4 + (h > 0 ? Math.sin((1 - h) * 18) * 0.25 * h : 0);
      }
    },
  };
}
