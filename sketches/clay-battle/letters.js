// What is written over a stage, in the large pixels of the stage: after the SMAAAASH!! of EarthBound, fat letters on slab feet in a thick rim, drawn flat
// (the outlines are G in type.js). A word is of one colour, chosen for the ground it stands on, a pair for every place (`word` in palettes.js): the owner, 2026-12-17: «Не надо
// каждую букву цветной делать … под каждый фон должен быть подобран цвет текста». It begins with a capital and goes on small. Now and then a light runs over it and jumps off its corners.
// How high a word is comes from one scale (sizes.js): a role has one height, whatever the word's length.
import * as THREE from '../../vendor/three/three.module.js';
import { G } from './type.js';
import { bob } from './float.js';
import { GAMMA } from './gamma.js';
import { CLEAN } from './crt.js';

// ---------- the paints ----------
const names = ['face', 'low', 'rim'], DYE = Object.fromEntries([...names, 'ink', 'spent', 'rest'].map((n) => [n, new THREE.Color()]));
export function dyeWords(pal) { const { face, low, rim = '#fff6e0' } = pal.word; DYE.face.set(face); DYE.low.set(low); DYE.rim.set(rim); DYE.ink.set(pal.ink); DYE.spent.set(pal.word.spent || pal.rock?.[1] || pal.ink); DYE.rest.set(rim).lerp(DYE.ink, 0.5); }
// a sheet holds three nested masks, the dark behind (red), the rim (green), the face (blue)
// `lay`: how a word lies, if not upright on the glass: `glsl`, a function that puts a point of the word on the screen, and the same for a star in `at` (fallen.js paints words on its floor)
const paint = (map, lay) => new THREE.ShaderMaterial({ transparent: true, depthTest: false, side: THREE.DoubleSide, uniforms: { map: { value: map }, ink: { value: DYE.ink }, face: { value: null }, low: { value: null }, rim: { value: null }, flat_: { value: 0 }, pt: { value: new THREE.Vector3() }, glow: { value: -999 } },
  vertexShader: `varying vec2 u, p; ${lay?.glsl || 'vec4 put(vec4 w) { return w; }'} void main() { u = uv; vec4 w = modelMatrix * vec4(position, 1.); p = w.xy; gl_Position = projectionMatrix * viewMatrix * put(w); }`,
  fragmentShader: `#define PRINT ${PRINT}
    varying vec2 u, p; uniform sampler2D map; uniform vec3 ink, face, low, rim; uniform vec3 pt; uniform float flat_, glow; float at(float x, float y) { return texture2D(map, u + vec2(x, y) * pt.xy).b; }
    vec3 print() { if (pt.z < 50.) return face; if (PRINT == 1) return at(-.05, .045) < .5 ? rim : face; if (PRINT == 3) return at(.08, -.085) < .5 ? low : face;
      if (PRINT == 2) { float far = 1., near = 1.; for (int k = 0; k < 8; k++) { float a = float(k) * .7854; vec2 d = vec2(cos(a), sin(a)); near = min(near, at(d.x * .062, d.y * .062)); far = min(far, at(d.x * .1, d.y * .1)); } return near > .5 && far < .5 ? low : face; }
      float y = u.y / pt.y + u.x / pt.x * .55, tooth = abs(fract(y / .085) - .5) * 2., k = .02 + tooth * .085; return at(k, -k * .8) < .5 ? low : face; }
    void main() { vec3 m = texture2D(map, u).rgb; if (flat_ > .5) { if (m.b < .5) discard; gl_FragColor = vec4(face, 1.); return; } if (m.r < .5) discard;
    vec3 c = m.g < .5 ? ink : m.b < .5 ? rim : print(); float d = p.x - p.y * .55 - glow; if (m.b >= .5 && (abs(d) < 8. || abs(d - 17.) < 3.)) c = mix(c, vec3(1.), .92); else if (m.g >= .5 && abs(d) < 8.) c = mix(c, vec3(1.), .5); gl_FragColor = vec4(c, 1.); }` });
// How a face is filled, a way for each gamma. 1: a cheap print, the paint has slipped off its line and the paper shows at one side. 2: a sign of the thirties, a thin line
// engraved along the middle of every stroke. 3: a cel, as the figures are: one tone and one hard shadow along the side away from the light. 4: the inker's black, brushed into every stroke in feathers. A word under 50 points, the name of a foe too, is flat in all of them: its strokes are two or three pixels wide.
const PRINT = GAMMA.print, dye = (mat) => { for (const n of names) mat.uniforms[n].value = DYE[n]; };
// a letter that has gone out: its face takes the dark, half of its rim stays, so that the name can still be read
export function putOut(l, out) { if (l.dead === out) return; l.dead = out; if (out) { const u = l.mat.uniforms; u.face.value = u.low.value = DYE.spent; u.rim.value = DYE.rest; } else dye(l.mat); }

// ---------- the letters ----------
const FORM = 1.2, TALLEST = 1.5, NARROW = 0.8;      // how much higher than wide a letter is drawn; how far it may be drawn out, pressed together
const CELL = 150, PAD = 62, GAP = 0.1, LEAN = 0.03, sheets = {}, geos = {};
function sheet(c) {
  if (sheets[c]) return sheets[c]; const g = G[c], w = Math.ceil(g.w * CELL + PAD * 2), h = CELL + PAD * 2, X = (x) => PAD + x * CELL, Y = (y) => PAD + (1 - y) * CELL, whole = document.createElement('canvas'); whole.width = w; whole.height = h; const all = whole.getContext('2d'); all.fillRect(0, 0, w, h); all.globalCompositeOperation = 'lighter';
  const path = (x, q) => { if (!q.length) return; x.moveTo(X(q[0][0]), Y(q[0][1])); for (const n of q.slice(1)) n.length > 2 ? x.bezierCurveTo(...n.map((v, k) => (k % 2 ? Y : X)(v))) : x.lineTo(X(n[0]), Y(n[1])); x.closePath(); };
  for (const [pen, colour] of [[44, '#f00'], [27, '#0f0'], [0, '#00f']]) {
    const n = document.createElement('canvas'); n.width = w; n.height = h; const x = n.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'butt'; x.fillStyle = x.strokeStyle = colour;
    for (const l of g.line || []) { x.beginPath(); x.moveTo(X(l[0][0]), Y(l[0][1])); for (const [a, b, d, e, p, q] of l.slice(1)) x.bezierCurveTo(X(a), Y(b), X(d), Y(e), X(p), Y(q)); x.lineWidth = CELL * (g.pen || 0.2) + pen; x.stroke(); }
    for (const q of [g.p, g.more, g.also]) if (q) { x.beginPath(); path(x, q); x.fill(); if (pen) { x.lineWidth = pen; x.stroke(); } } if (pen) for (const q of g.plug || []) { x.beginPath(); path(x, q); x.fill(); }
    if (!pen) { x.globalCompositeOperation = 'destination-out'; for (const q of g.holes || (g.hole ? [g.hole] : [])) { x.beginPath(); path(x, q); x.fill(); } } all.drawImage(n, 0, 0);
  }
  const map = new THREE.CanvasTexture(whole); map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter; return sheets[c] = { w: w / CELL, h: h / CELL, map };
}
// one sign as a sheet of paper: the middle of the letter at x = 0, of a capital at y = 0; heights of a capital
const cut = (c, tall) => geos[c + tall] ||= new THREE.PlaneGeometry(sheet(c).w, sheet(c).h * tall), sign = (c, tall = 1, lay) => { const q = sheet(c), m = new THREE.Mesh(cut(c, tall), paint(q.map, lay)); m.frustumCulled = !lay; m.material.uniforms.pt.value.set(1 / q.w, 1 / q.h, 0); return m; };
// where every letter of a row begins and how wide the row is, in heights; `close`: 1 is side by side
function row(chars, close = 1) { let x = 0; const at = chars.map((c, k) => { const a = x; x += (G[c].w + GAP) * (k < chars.length - 1 ? close : 1); return a; }); return { at, wide: x - GAP }; }
export const wideOf = (text, size, close = 1) => row([...text], close).wide * size;

// the same letters in one ink, without a rim, the foot at y = 0, the middle at x = 0: the number on a place that waits for its picture
export function printed(text, cap, colour) {
  const g = new THREE.Group(), all = [...String(text)], h = cap / FORM, { at, wide } = row(all), ink = new THREE.Color(colour);
  all.forEach((c, k) => { const m = sign(c, FORM), u = m.material.uniforms; u.flat_.value = 1; u.face.value = u.low.value = u.rim.value = ink; m.material.depthTest = true; m.scale.set(h, h, 1); m.position.set((at[k] + G[c].w / 2 - wide / 2) * h, cap / 2, 0); g.add(m); }); return g;
}

// ---------- a word ----------
const star = (r) => new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 8 }, (_, k) => { const a = k / 8 * Math.PI * 2, q = k % 2 ? r * 0.17 : k % 4 ? r * 0.62 : r; return new THREE.Vector2(Math.sin(a) * q, Math.cos(a) * q); }))), BIG = star(1.28), FINE = star(1);
// the star a light makes where it leaves a letter: white in an ink line, one point large
export function makeSpark(order) { const g = new THREE.Group(), a = new THREE.Mesh(BIG, new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, side: THREE.DoubleSide })), b = new THREE.Mesh(FINE, a.material.clone()); a.material.color = DYE.ink; b.material.color.set('#ffffff'); a.renderOrder = order; b.renderOrder = order + 0.1; g.add(a, b); g.visible = false; return g; }
// A word is a row of letters that jump in one by one, along a line from the foot of the first (`from`) to the foot of the last (`to`).
// `cap`: the height of its capital, points, a step of the scale. `tall`: how much higher than wide its letters are drawn; a word too long for its line is drawn taller, up to
// TALLEST, then narrower, down to NARROW, never lower. A shorter word stands by `align`: -1 at the start of the line, 0 in its middle, 1 at the end. `burst`: how much too large a letter
// lands. `close`: how near letters stand. `air`: how much it floats (float.js). `glow`: seconds between two lights that run over it, 0 for none. `land(k)`: a letter has come down.
// `ui` is whatever has a `root` to hang them in, points with y down as minus.
// `clean`: a word that is read or pressed: drawn on the glass after the screen's filter (crt.js, CLEAN), never pixelated nor lined
export function makeWord(ui, text, { from, to, cap, tall: least = FORM, align = 0, each = 55, order = 60, burst = 1.7, close = 1, high = 80, glow = 2.6, land = null, most = TALLEST, lay = null, air = 1, clean = false }) {
  const root = new THREE.Group(); root.name = text; root.visible = false; ui.root.add(root); const chars = [...text], line = to[0] - from[0], { at, wide } = row(chars, close);
  const tall = Math.max(least, Math.min(most, cap * wide / line)), fit = cap / tall, sx = Math.max(NARROW, Math.min(1, line / (wide * fit))), x0 = from[0] + (line - wide * fit * sx) * (align + 1) / 2, all = [];
  chars.forEach((c, k) => {
    if (c === ' ') return; const x = x0 + (at[k] + G[c].w / 2) * fit * sx, u = (x - from[0]) / line, g = sign(c, tall, lay); g.material.uniforms.pt.value.z = cap; g.renderOrder = order + k * 0.02; dye(g.material); root.add(g);
    all.push({ g, mat: g.material, k, s: fit, w: G[c].w * fit * sx, h: cap, x, y: from[1] + (to[1] - from[1]) * u - cap / 2, lean: k % 2 ? -LEAN : LEAN, down: false });
  });
  const sparks = [0, 1, 2].map(() => { const g = makeSpark(order + 0.6); root.add(g); return { g, l: null, t: 9 }; });
  if (clean) root.traverse((o) => o.layers.set(CLEAN));
  let t = -1, off = Infinity, light = 9, lit = 0; const first = all[0], last = all.at(-1), left0 = first.x - first.w, right0 = last.x + last.w + last.h, RUN = 0.62;
  const hub = [(from[0] + to[0]) / 2, cap / 2 - (from[1] + to[1]) / 2]; let big = 1, bigTo = 1;
  return { root, letters: all, length: all.length * each, box: { x0: first.x - first.w / 2, x1: last.x + last.w / 2 }, get on() { return t >= 0; }, get going() { return off < Infinity; },
    start() { t = 0; off = Infinity; root.visible = true; light = -(all.length * each / 1000 + 0.16); lit++; for (const l of all) l.down = false; for (const q of sparks) { q.t = 9; q.g.visible = false; } }, stop() { if (off === Infinity) off = t; }, hide() { t = -1; root.visible = false; },
    grow(v, now) { bigTo = v; if (now) big = v; },      // larger or smaller round its own middle
    // `shake`: how hard the letters tremble while they stand, points
    frame(dt, beat, shake) {
      if (t < 0) return; t += dt * 1000; let left = 0; const b = bob(text, air), z0 = big += (bigTo - big) * (1 - Math.exp(-dt * 12)), c = Math.cos(b.turn) * z0, s = Math.sin(b.turn) * z0; root.rotation.z = b.turn; root.scale.setScalar(z0); root.position.set(hub[0] - hub[0] * c + hub[1] * s + b.x, hub[1] - hub[0] * s - hub[1] * c + b.y, 0);      // round its own middle
      // the light: twelve steps a second, from one end to the other, a star where it leaves a letter
      if (glow && off === Infinity) { light += dt; if (light > RUN + glow) { light = 0; lit++; } const u = Math.floor(light * 24) / 24 / RUN, at = u < 0 || u > 1 ? -999 : left0 + (right0 - left0) * u; for (const l of all) l.mat.uniforms.glow.value = at + (root.position.x || 0); if (u >= 0 && u < 1) sparks.forEach((q, n) => { const l = all[(lit * 5 + n * Math.ceil(all.length / 3)) % all.length]; if (q.l !== `${lit}` && at > l.x + l.w / 2 + l.h * 0.4) { q.l = `${lit}`; q.t = 0; q.at = [l.x + l.w * 0.46, l.y - l.h * 0.46]; q.s = Math.max(9, Math.min(26, l.h * 0.26)); if (lay) q.at = lay.at(q.at); } }); } else if (glow) for (const l of all) l.mat.uniforms.glow.value = -999;
      for (const q of sparks) { q.t += dt; const k = Math.sin(Math.min(1, q.t / 0.42) * Math.PI); q.g.visible = k > 0.05 && off === Infinity && q.t < 0.42; if (q.g.visible) { q.g.position.set(q.at[0], -q.at[1], high); q.g.scale.setScalar(q.s * k); q.g.rotation.z = q.t * 1.6; } }
      all.forEach((l) => {
        const k = l.k, a = (t - k * each) / 120, o = Math.max(0, (t - off - k * 28) / 220), h = (n) => Math.sin(beat * 91.7 + k * 37.1 + n), pop = a < 0 ? 0 : a < 0.5 ? burst - a * (burst - 1) * 0.86 : a < 1 ? 0.92 : 1; l.g.visible = a > 0 && o < 1; if (l.g.visible) left++; if (a > 0.5 && !l.down) { l.down = true; land?.(k, l); }
        l.g.position.set(l.x + h(1) * shake, -(l.y + h(2) * shake) - o * o * 90, high); l.g.rotation.z = l.lean + h(3) * 0.012 * shake + o * (k % 2 ? 0.5 : -0.5); const z = Math.max(0.001, l.s * pop * (1 - o * 0.35)); l.g.scale.set(z * sx, z, 1);
      }); if (off < Infinity && !left) this.hide();
    } };
}
