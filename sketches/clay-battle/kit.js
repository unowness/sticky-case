// The trinkets he wears (trinkets.js), drawn: each is a solid thing sculpted in the clay of the flask and the coffee and photographed under the game's own lamp, once for each
// colouring of Settings (docs/concept/rogue/art/sculpt; the owner, 2026-12-22: «перерисуй в 3D все тринкеты»). The painter's pictures they replaced are in the history, 4e69665. On the map they lie in one row at the top, under the clock, each floating in its own time (float.js); when one
// bends a rule it jumps, so that the player learns which one did it (Slay the Spire's relics flash the same way).
import * as THREE from '../../vendor/three/three.module.js';
import { load } from './cel.js';
import { GAMMA_NAME } from './gamma.js';
import { IDS } from './trinkets.js';
import { GUN_IDS } from './guns.js';
import { bob, still } from './float.js';
import { GRID } from './sizes.js';

// How large one is, the gap between two outlines, points; in a fight the gaps are even between what is drawn, not between middles: the shoes are wide, the star is narrow (frame-critic, 2026-12-19); on the map each stands in the middle of its own module of the grid (sizes.js). On the map they lie in one row with his weapon under the
// clock, ending at the edge everything there ends at (the owner's layout, 2026-12-24), so the row grows to the left and a new one never moves those he has. In a fight there is no row: he struck it out of his layout; the one that works comes up
// by itself, over the thing in his hand, for as long as it jumps. They hang at the glass's own depth, so that a point here is a point of the screen, and float half as far as the rest.
export const BELT = { size: 30.6, gap: GRID.gap };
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

// `line`: where their middles stand, down. The row of the map: `cell(k)`, the middle of the k-th place, one to a module of the grid (the owner, 2026-12-25). The fight: `axis`, the middle of the thing in his hand, over which the ones that work now stand; the rest are not seen.
const JUMP = { row: 0.7, alone: 1.1 };      // seconds of a jump
export function makeKit(ui, art, { line, cell = null, axis = 0 }) {
  const g = new THREE.Group(); g.name = 'trinkets'; ui.root.add(g); let list = []; const each = cell ? JUMP.row : JUMP.alone;
  const drawn = (id) => BELT.size * (FIT[id] || 1), broad = (id) => drawn(id) * art[id].userData.wide;
  // the middles of what is drawn, from the right, for these ids
  const middles = (ids) => { if (cell) return ids.map((_, k) => cell(k)); let x = axis + (ids.reduce((s, id) => s + broad(id) + BELT.gap, 0) - BELT.gap) / 2; return ids.map((id) => { const w = broad(id), c = x - w / 2; x -= w + BELT.gap; return c; }); };
  // the k-th place: the one worn there, or `id` coming to it
  const at = (k, id) => [middles([...list.slice(0, k).map((q) => q.id), id || list[k].id])[k], line], out = () => (cell ? list : list.filter((q) => q.hop > 0));
  return {
    g, line, top: line - GRID.h / 2, bottom: line + GRID.h / 2, get worn() { return list.map((q) => q.id); },
    // the row as it is now; what was there before keeps its place
    set(worn) {
      for (const q of list) if (!worn.includes(q.id)) g.remove(q.m); const was = Object.fromEntries(list.map((q) => [q.id, q]));
      list = worn.map((id, k) => was[id] || { id, x: null, m: (() => { const m = trinket(art, id, BELT.size); m.visible = !!cell; g.add(m); return m; })(), hop: 0, k }); list.forEach((q, k) => { q.k = k; });
    },
    // where one stands (the middle of what is drawn), for what flies to it and for the finger; `id`: the one coming there. `left`: where the row begins
    place: (k, id) => at(k, id), get left() { const k = list.length - 1; return k < 0 ? cell(0) + GRID.w / 2 + BELT.gap : at(k)[0] - broad(list[k].id) / 2; },
    // it did something: it jumps up, out of the row, where no neighbour stands
    flash(id) { const q = list.find((p) => p.id === id); if (q) q.hop = 1; return !!q; },
    frame(dt) {
      const seen = out(), xs = middles(seen.map((q) => q.id));
      for (const q of list) {
        const k = seen.indexOf(q), h = q.hop = Math.max(0, q.hop - dt / each); q.m.visible = !!cell || h > 0; if (k < 0) { q.x = null; continue; }
        q.x = q.x === null || still ? xs[k] : q.x + (xs[k] - q.x) * (1 - Math.exp(-dt * 12)); const [mx, my] = art[q.id].userData.mid, size = drawn(q.id), air = bob(`trinket ${q.id}`), up = h > 0 ? Math.sin((1 - h) * Math.PI) * 11 : 0, there = cell ? 1 : Math.min(1, (1 - h) * 9, h * 6);      // `there`: by itself it grows out of nothing and goes the same way
        q.m.position.set(q.x - mx * size + air.x / 2, -(line - my * size) + air.y / 2 + up, 0); q.m.scale.setScalar(Math.max(0.001, size * there * (1 + Math.sin(Math.min(1, (1 - h) * 2.2) * Math.PI) * 0.45 * (h > 0 ? 1 : 0)))); q.m.rotation.z = air.turn * 4 + (h > 0 ? Math.sin((1 - h) * 18) * 0.25 * h : 0);
      }
    },
  };
}
