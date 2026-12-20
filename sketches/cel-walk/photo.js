// A Polaroid: a prop of clay, rendered by the painter (cut_photo.py; «надо зарендерить это как пропс», the owner, 2026-12-17), with a square picture that comes up out of the milk. The same card lies large before the eye, small in its
// slot under the clock, in the album at the end of a map and in the gallery. Every one is a piece of evidence (cut_evidence.py) with its number and its headline (run.js);
// when all nine are in, each turns into a ninth of one portrait (`turn`).
import * as THREE from '../../vendor/three/three.module.js';
import { load } from '../clay-battle/cel.js';
import { printed } from '../clay-battle/letters.js';
import { SIZE } from '../clay-battle/sizes.js';

export const CARD = [300, 356], GRID = 0.35; const PIC = 249, TYPE = '"Courier New", Courier, monospace', EM = 0.6, frame = new THREE.PlaneGeometry(...CARD), inside = new THREE.PlaneGeometry(PIC, PIC);      // GRID: the size of a card that lies among nine
// Nine cards, three for a map, the first map at the top, so that they are counted as one reads (the owner's marks, 2026-12-17: 1, 2, 3 on the upper row), with air at both sides of the screen («им чуть-чуть полей бы побольше»); the middle column hangs lower. `n`: the number of the piece of evidence.
const LEAN = [-0.06, 0.035, -0.03, 0.05, -0.045, 0.06, -0.025, 0.055, -0.05];
export const pile = (n) => { const k = n % 3, row = Math.floor(n / 3); return { x: 196.5 + (k - 1) * 118, y: 316 + row * 139 + (k === 1 ? 12 : 0), lean: LEAN[n] }; };
export const [FRONT, BACK] = await Promise.all(['front', 'back'].map((n) => load(`../cel-walk/art/photo-${n}.webp`)));
const white = new THREE.MeshBasicMaterial({ map: FRONT, transparent: true, alphaTest: 0.3 });

// What stands on the foot of a card is typed on a machine, not painted (the owner, 2026-12-17: «надпись на фотографиях … печатным моноширинным … помельче»), and large enough to be read (the same day: «Тексты на фотках слишком маленькие»): every sign `EM` of its height wide.
// `pt`: its height, in points of the card; `em`: the step from one sign to the next, for a narrow card a little closer.
export function typed(text, pt, colour, em = EM) {
  const K = 8, n = document.createElement('canvas'), w = Math.ceil(text.length * pt * em + 4), h = Math.ceil(pt * 1.4); n.width = w * K; n.height = h * K; const x = n.getContext('2d'); x.scale(K, K); x.font = `700 ${pt}px ${TYPE}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = x.strokeStyle = colour; [...text].forEach((c, k) => x.fillText(c, w / 2 + (k - (text.length - 1) / 2) * pt * em, h / 2));      // no outline: on bold letters it filled the eyes of the e (the critic, 2026-12-17)
  const t = new THREE.CanvasTexture(n); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
}

// `no`, `line`: what is printed on its foot; `size`: how large the card will lie, so that its print has its true height; on a card of the grid, and on one without a number, the headline stands alone
export function makePhoto(map, { no, line, size = 1 } = {}) {
  const g = new THREE.Group(), small = size === GRID || !no; g.name = `photograph ${no || line}`; const add = (geo, m, x, y, z) => { const a = new THREE.Mesh(geo, m); a.position.set(x, y, z); g.add(a); return a; };
  add(frame, white, 0, 0, 0.8);
  const ink = new THREE.ShaderMaterial({ uniforms: { map: { value: map }, dev: { value: 1 }, cut: { value: new THREE.Vector3(0, 0, 1) } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    // first the darks come, then the colour; the shores of the sheet are the last
    fragmentShader: 'varying vec2 u; uniform sampler2D map; uniform float dev; uniform vec3 cut; void main() { vec3 c = texture2D(map, u * cut.z + cut.xy).rgb, milk = vec3(.56, .63, .58); float y = dot(c, vec3(.3, .59, .11)), rim = length(u - .5) * .35, a = smoothstep(0., .62, dev - rim * .6), b = smoothstep(.3, 1., dev - rim); vec3 grey = mix(milk, vec3(y * .8 + .1) * vec3(.9, 1., .94), a); gl_FragColor = vec4(mix(grey, c, b), 1.); }' });
  add(inside, ink, 0, 28, 0); const says = new THREE.Group(); g.add(says);
  if (line) for (const [text, pt, y, ink, em] of small ? [[line, 13, -137, '#17131c', 0.57]] : [[line, 26, -122, '#17131c', 0.57], [`Evidence No. ${no}`, 16, -152, '#a8231f']]) { const a = typed(text, pt / size, ink, em); a.position.set(0, y, 1.6); says.add(a); }
  return { g, set dev(v) { ink.uniforms.dev.value = v; }, turn(all, col, row) { ink.uniforms.map.value = all; ink.uniforms.cut.value.set(col / 3, (2 - row) / 3, 1 / 3); says.visible = false; } };
}

// a place that waits for its picture: the back of a card in the paint of the place, with the number
export function emptyPlace(n, dark, light) {
  const g = new THREE.Group(); g.name = `empty place ${n}`; g.add(new THREE.Mesh(frame, new THREE.MeshBasicMaterial({ map: BACK, color: new THREE.Color(dark).multiplyScalar(2.9), transparent: true, alphaTest: 0.3 }))); const t = printed(n, SIZE.figure / GRID, light); t.position.set(0, -24, 2); g.add(t); return g;
}
