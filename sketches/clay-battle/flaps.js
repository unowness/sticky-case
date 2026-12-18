// Black leaves that turn over, as on an old airport board or a bedside clock of the seventies, but only the leaves, no clock round them (the owner,
// 2026-12-17: «не прям, чтобы это часы были, а именно перекидные листы»). Every number that changes is written on them: the time, the health, the moves
// to the blow. A leaf falls forward over its middle; when a number leaps, the leaves run through the figures between.
// The last figure stands at x = 0, the others to the left of it, all in the columns of the screen (sizes.js).
import * as THREE from '../../vendor/three/three.module.js';
import { G } from './type.js';
import { CARD, SIZE } from './sizes.js';
import { LEAF } from './palettes.js';

const { w: CW, h: CH, gap: GAP, colon: COLON } = CARD, [INK, EDGE, PALE, HOT] = LEAF, PX = 4, R = 4, faces = {};      // points; PX: pixels of a leaf a point
const FALL = 0.26, RUN = 0.07;      // seconds a leaf takes by itself, and when many fall one after another
// one leaf with its figure, drawn once: the crease across the middle, two notches where it hangs
function face(c, hot) {
  const key = `${c}${hot}`; if (faces[key]) return faces[key]; const H = CH * PX, w = CW * PX, n = document.createElement('canvas'); n.width = w; n.height = H; const x = n.getContext('2d');
  x.fillStyle = INK; x.beginPath(); x.roundRect(0, 0, w, H, R * PX); x.fill(); x.strokeStyle = EDGE; x.lineWidth = PX * 1.5; x.beginPath(); x.roundRect(PX * 0.75, PX * 0.75, w - PX * 1.5, H - PX * 1.5, R * PX); x.stroke();
  if (c !== ' ') { const g = G[c], s = SIZE.figure * PX, dx = (w - g.w * s) / 2, X = (v) => dx + v * s, Y = (v) => (H + s) / 2 - v * s, way = (q) => { x.moveTo(X(q[0][0]), Y(q[0][1])); for (const p of q.slice(1)) p.length > 2 ? x.bezierCurveTo(...p.map((v, k) => (k % 2 ? Y : X)(v))) : x.lineTo(X(p[0]), Y(p[1])); x.closePath(); };
    x.fillStyle = x.strokeStyle = hot ? HOT : PALE; x.lineJoin = 'round'; for (const l of g.line || []) { x.lineWidth = s * 0.2; x.beginPath(); x.moveTo(X(l[0][0]), Y(l[0][1])); for (const [a, b, d, e, p, q] of l.slice(1)) x.bezierCurveTo(X(a), Y(b), X(d), Y(e), X(p), Y(q)); x.stroke(); }
    for (const q of [g.p, g.more, g.also]) if (q?.length) { x.beginPath(); way(q); x.fill(); } x.fillStyle = INK; for (const q of g.holes || (g.hole ? [g.hole] : [])) { x.beginPath(); way(q); x.fill(); } }
  x.fillStyle = '#060509'; x.fillRect(0, H / 2 - PX * 0.85, w, PX * 1.7); for (const a of [0, w - PX * 2.4]) x.fillRect(a, H / 2 - PX * 3, PX * 2.4, PX * 6);
  const t = new THREE.CanvasTexture(n); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return faces[key] = t;
}
// the upper or the lower half of a leaf, hung on the crease
const half = (up) => { const g = new THREE.PlaneGeometry(CW, CH / 2).translate(0, (up ? 1 : -1) * CH / 4, 0), uv = g.attributes.uv; for (let k = 0; k < 4; k++) uv.setY(k, uv.getY(k) / 2 + (up ? 0.5 : 0)); return g; }, UP = half(true), LOW = half(false), DOT = [new THREE.CircleGeometry(4, 18), new THREE.CircleGeometry(2.4, 14)];

// `set('1:07', hot)`; a figure's place is kept by a blank leaf: ' 9'
export function makeFlaps() {
  const g = new THREE.Group(), cells = []; let shown = '', hue = false;
  const mat = (o) => new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, ...o }), leaf = (geo, z) => { const m = new THREE.Mesh(geo, mat()); m.position.z = z; return m; }, kindOf = (t) => t.replace(/[\d ]/g, '0');
  const cell = (x) => {
    const c = { g: new THREE.Group(), now: ' ', hot: false, line: [], t: -1, s: FALL }; c.g.position.x = x; for (const k of [2, 1]) { const m = new THREE.Mesh(LOW, mat({ map: face(' ', false), color: k === 2 ? '#8a8690' : '#b8b4be' })); m.position.set(0, -k * 1.4, -k); c.g.add(m); }      // more leaves wait under the last one
    c.top = leaf(UP, 0); c.low = leaf(LOW, 0); c.fall = leaf(UP, 1); c.lie = leaf(LOW, 1); c.g.add(c.top, c.low, c.fall, c.lie); g.add(c.g); c.put = (d, hot) => { c.now = d; c.hot = hot; c.top.material.map = c.low.material.map = face(d, hot); c.fall.visible = c.lie.visible = false; }; c.put(' ', false); return c;
  };
  function build(text) {
    for (const o of [...g.children]) g.remove(o); cells.length = 0; let x = 0; const all = [...text].reverse();
    all.forEach((c, k) => { if (c === ':') return; cells.unshift(cell(x)); const colon = all[k + 1] === ':'; if (colon) for (const y of [-7, 7]) DOT.forEach((d, n) => { const m = new THREE.Mesh(d, new THREE.MeshBasicMaterial({ color: n ? PALE : INK })); m.position.set(x - CW / 2 - COLON / 2, y, 2 + n); g.add(m); }); x -= CW + (colon ? COLON : GAP); });
  }
  return { g, get busy() { return cells.some((c) => c.t >= 0); },
    // returns how many leaves are going to fall
    set(text, hot = false) {
      text = String(text); const first = !shown, num = (t) => Number(t.replace(/\D/g, '')) || 0, leap = !first && Math.abs(num(text) - num(shown)) > 1, dir = num(text) < num(shown) ? -1 : 1; if (text === shown && hot === hue) return 0; const fresh = kindOf(text) !== kindOf(shown); if (fresh) build(text); let falls = 0; shown = text; hue = hot;
      [...text].filter((c) => c !== ':').forEach((d, k) => {
        const c = cells[k]; if (fresh) return c.put(d, hot); const was = c.line.at(-1)?.[0] ?? c.now; if (was === d) { if (c.hot !== hot && !c.line.length) c.put(d, hot); return; }
        if (leap && was !== ' ' && d !== ' ') { const way = (dir * (Number(d) - Number(was)) + 10) % 10; for (let q = Math.max(1, way - 3); q < way; q++) c.line.push([String((Number(was) + dir * q + 10) % 10), hot, RUN]); } c.line.push([d, hot, leap ? RUN * 2 : FALL]); falls += c.line.length;
      }); return falls;
    },
    frame(dt) {
      for (const c of cells) {
        if (c.t < 0 && c.line.length) { const [d, hot, s] = c.line[0]; c.t = 0; c.s = s; c.fall.material.map = c.low.material.map; c.top.material.map = c.lie.material.map = face(d, hot); c.fall.visible = true; c.lie.visible = false; }
        if (c.t < 0) continue; c.t += dt / c.s; const u = Math.min(1, c.t), a = u * u * Math.PI; if (u >= 1) { const [d, hot] = c.line.shift(); c.put(d, hot); c.t = -1; continue; }
        const first = a < Math.PI / 2; c.fall.visible = first; c.lie.visible = !first; c.fall.rotation.x = a; c.lie.rotation.x = a - Math.PI; c.fall.material.color.setScalar(1 - Math.sin(a) * 0.35); c.lie.material.color.setScalar(0.65 + (1 - Math.sin(a)) * 0.35);
      }
    } };
}
