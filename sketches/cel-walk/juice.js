// How hard the offer of three trinkets answers (the owner, 2026-12-20: «Больше вот этого джуса анимированного»): how the three come, what the one under the finger does, how the taken one flies to the column and what
// the column says to it, how the other two go. The owner took the strongest of three on sheet 1047 («беру S2·C»; the other two are in git, 61ef2f7). It takes no longer than the offer took before it: from the tap to the map a
// third of a second (FLY), the stop of the blow included; what is still in the air then, stars, the shake of the column, ends over the map he already walks. CALM is the same offer for whoever asked for less motion: it only
// comes, is taken and goes.
// A hand is written down as poses: where a thing is against its own place, at a share of its way: [right, down, how wide, how high, turn]. pick.js lays the things, this file moves them.
import * as THREE from '../../vendor/three/three.module.js';
import { mix } from '../clay-battle/gamma.js';
import { most, under } from './back.js';

export const FLY = 0.34;
const PI = Math.PI, smooth = (u) => u * u * (3 - 2 * u), part = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));
const sink = (o) => [0, o * 30, 1 - o, 1 - o, 0], pop = (u) => { const s = u < 0.6 ? u / 0.6 * 1.12 : 1.12 - (u - 0.6) / 0.4 * 0.12; return [0, 0, s, s, 0]; };
// the way to the column: [right, down, size, turn] at a share of it, from [x, y] to [tx, ty, as small as it ends]
const way = (x, y, [tx, ty, small], k, up, big) => [x + (tx - x) * k, y + (ty - y) * k - Math.sin(k * PI) * up, 1 + (small - 1) * k + Math.sin(k * PI) * big];
// after a blow a flat thing is pressed wide and springs up once
const slap = (u, k) => { const a = Math.sin(u * PI * 2) * (1 - u) * k; return [1 + a, 1 - a]; };

// `come`, `step`: how long one comes, from one to the next, seconds (none can be taken before it is whole); `land`: at what share of it it strikes; `stop`: how long the taken one stands struck, a share of FLY; `held`: what the pressed thing does, how far the
// other two step back; `rays`: how far they reach; `ghosts`: how many prints it leaves; `apart`: how many times faster than a word of the map the name of the taken one falls apart, and the names of the two others: the map opens under them, and nothing but the taken thing is to be
// followed there; `gone`: in what share of FLY the two others are out of the screen; `stars`, `crumbs`: what flies, where one lands before him, and in the column; `shake`: points; `sounds`: names of sounds.js
const CALM = { come: 0.26, step: 0.07, land: 0, enter: pop, held: () => [1, 0, 0], aside: 0, press: 0.1, stop: 0, fly: (o, q) => way(q.x, q.y, q.to, smooth(o), 60, 0).concat(0), apart: [1, 1], gone: 1, leave: sink, sounds: { felt: 'glint' } };
const FULL = { come: 0.26, step: 0.07, land: 0.5, enter: (u) => { const a = part(u, 0, 0.5), b = part(u, 0.5, 1), [w, h] = slap(b, 0.34), s = 1 + 2.7 * (1 - a) ** 1.4; return u < 0.5 ? [0, -30 * (1 - a), s, s, (1 - a) * 0.8] : [0, 0, w, h, 0]; }, held: (g, t) => [1 + 0.34 * g, 10 * g, Math.sin(t * 46) * 0.1 * g], aside: 0.2, press: 0.14, stop: 0.2, struck: 1.45,
    fly: (o, q) => way(q.x, q.y, q.to, o * o * o * 0.5 + o * o * 0.5, -70, 0.75).concat(-PI * 6 * o), apart: [3, 5], gone: 0.4, leave: (o, side, up) => [(side > 0 ? 1.3 : up < 0 ? -1.1 : -0.3) * 620 * o * (0.4 + o), (up < 0 ? -0.1 : up) * 420 * o * (0.5 + o), 1 - 0.25 * o, 1 - 0.25 * o, side * 5 * o], idle: 18, rays: 150, ghosts: 8, down: { ring: 92, stars: 5, crumbs: 6, kick: 1, shake: 5 }, burst: { ring: 150, stars: 12, shake: 7 }, got: { stars: 16, crumbs: 7, ring: 52, chain: true, heart: 1, shove: 190, set: 1, shake: 4 }, sounds: { felt: 'grab', down: 'stuck', gone: 'throw', got: 'crit' } };

// ---------- what flies ----------
// One pool for the whole offer: stars and crumbs of clay, each with a line of ink round it, drawn on the stage, behind the clay of the interface, so that nothing lies on a word's face. Rings, rays, prints of the thing that flies.
const MOST = 48, shape = (list) => new THREE.ShapeGeometry(new THREE.Shape(list.map(([x, y]) => new THREE.Vector2(x, y)))), STAR = shape(Array.from({ length: 8 }, (_, k) => { const a = k / 8 * PI * 2, r = k % 2 ? 0.3 : k % 4 ? 0.72 : 1; return [Math.sin(a) * r, Math.cos(a) * r]; })), CRUMB = shape([[-0.8, -0.45], [0.2, -0.75], [0.85, 0.1], [0.1, 0.75], [-0.6, 0.5]]);
// twelve rays, every second one shorter, each a wedge with an ink of its own: [its middle, radians, how far it reaches]
const BEAMS = Array.from({ length: 12 }, (_, k) => [(k + 0.375) / 12 * PI * 2, k % 2 ? 0.72 : 1]), RAYS = new THREE.BufferGeometry(); RAYS.setIndex(BEAMS.flatMap((_, k) => [0, 1, 2, 0, 2, 3].map((v) => k * 4 + v)));
RAYS.setAttribute('position', new THREE.Float32BufferAttribute(BEAMS.flatMap(([a, far]) => [[-0.21, 0.2], [-0.01, far], [0.01, far], [0.21, 0.2]].flatMap(([b, q]) => [Math.cos(a + b) * q, Math.sin(a + b) * q, 0])), 3)); RAYS.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(BEAMS.length * 12), 3));
const CROWN = shape(Array.from({ length: 32 }, (_, k) => { const a = k / 32 * PI * 2, r = k % 2 ? 0.76 : k % 4 ? 0.9 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; }));
// a picture in one flat paint: the white of a blow, the print it leaves behind
const flat = (map) => new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { map: { value: map }, ink: { value: new THREE.Color('#fff') }, a: { value: 1 } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D map; uniform vec3 ink; uniform float a; void main() { if (texture2D(map, u).a < .4) discard; gl_FragColor = vec4(ink, a); }' });

// `held`: less motion
export function makeJuice({ ui, over, held }) {
  const hand = held ? CALM : FULL, live = [], rings = [], prints = [], root = new THREE.Group(), o = new THREE.Object3D(), inks = { star: [new THREE.Color(), new THREE.Color()], crumb: [new THREE.Color(), new THREE.Color()], ink: new THREE.Color(), ray: new THREE.Color(), low: new THREE.Color() }, tone = new THREE.Color(); over.root.add(root);
  const simple = (m) => Object.assign(m, { transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }), pool = (geo) => { const m = new THREE.InstancedMesh(geo, simple(new THREE.MeshBasicMaterial()), MOST * 2); m.frustumCulled = false; m.count = 0; m.renderOrder = 5.8; root.add(m); return m; }, meshes = { star: pool(STAR), crumb: pool(CRUMB) };
  const rays = new THREE.Mesh(RAYS, simple(new THREE.MeshBasicMaterial({ vertexColors: true }))); rays.renderOrder = 5.4; rays.visible = false; root.add(rays); const crown = new THREE.Mesh(CROWN, simple(new THREE.MeshBasicMaterial())); crown.renderOrder = 5.45; crown.visible = false; root.add(crown); const hoop = new THREE.RingGeometry(0.86, 1, 40), plane = new THREE.PlaneGeometry(1, 1); let shake = 0, shove = 0, shoved = 0, t = 0;
  const any = (a, b) => a + Math.random() * (b - a);
  function spray(kind, n, x, y, fast, [from, to] = [0, PI * 2], weight = 900) { for (let k = 0; k < n && live.length < MOST; k++) { const a = from + (to - from) * (k + any(0.1, 0.9)) / n, v = fast * any(0.55, 1.1); live.push({ kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: kind === 'star' ? any(8, 17) : any(3.5, 8), a: any(0, 6), spin: any(-9, 9), t: 0, life: any(0.32, 0.62), weight, ink: k % 2 }); } }
  function ring(x, y, r) { let q = rings.find((p) => p.t >= 1); if (!q) { q = { m: new THREE.Mesh(hoop, simple(new THREE.MeshBasicMaterial())) }; q.m.renderOrder = 5.5; root.add(q.m); rings.push(q); } Object.assign(q, { t: 0, r, n: rings.indexOf(q) }); q.m.material.color.copy(inks.star[0]); q.m.position.set(x, -y, 0); }
  const burst = (what, x, y) => { if (!what) return; if (what.ring) ring(x, y, what.ring); if (what.stars) spray('star', what.stars, x, y, 130 + what.stars * 20); if (what.crumbs) spray('crumb', what.crumbs, x, y, 250, [PI, PI * 2]); if (what.shake) shake = Math.max(shake, what.shake); };
  return {
    hand, get busy() { return live.length > 0 || shake > 0.2; }, flat, burst,
    // the inks of the place: a star is of its moon and its word, a crumb of the clay he sees everywhere; the rays are of the sky they stand on, lit by its moon (of the moon's own
    // paint so dark a light is mud), nearly twice as light as it; `low`: one that points at the words is no lighter than the words allow (back.js)
    paint(pal) { inks.star[0].set(pal.moon); inks.star[1].set(pal.word.face); inks.crumb[0].set(pal.ui.drum); inks.crumb[1].set(pal.ui.stone); inks.ink.set(pal.ink); const lit = mix(pal.sky[0], pal.moon, 0.4), top = most(pal); inks.low.set(under(lit, top)); inks.ray.set(under(lit, 1.8 * (top * 0.66 + 0.05) - 0.05)); crown.material.color.set(pal.moon); },
    // behind the one that is pressed: a lit crown, as far as the words begin, and the rays; `g`: how far it is pressed
    shine(x, y, g) { rays.visible = crown.visible = !!hand.rays && g > 0.05; if (!rays.visible) return; crown.position.set(x, -y, 0); crown.scale.setScalar(54 * (0.7 + 0.3 * g)); crown.rotation.z = Math.floor(t * 12) / 12 * 1.2; rays.position.set(x, -y, 0); rays.scale.setScalar(hand.rays * (0.5 + 0.5 * g) * (1 + 0.05 * Math.sin(t * 30))); rays.rotation.z = -Math.floor(t * 24) / 24 * 1.6;
      const c = RAYS.attributes.color; BEAMS.forEach(([a], k) => { tone.copy(inks.ray).lerp(inks.low, part(Math.cos(a + rays.rotation.z), 0.1, 0.3)); for (let v = 0; v < 4; v++) c.setXYZ(k * 4 + v, tone.r, tone.g, tone.b); }); c.needsUpdate = true; },
    // a print of a picture where it is now, smaller than it and half seen through, in one flat ink: it shrinks to nothing in a tenth of a second, so that three of them tail off behind the thing and none is taken for it
    print(map, x, y, size, turn) { let q = prints.find((p) => p.t >= 1); if (!q) { if (prints.length >= 10) return; q = { m: new THREE.Mesh(plane, flat(map)) }; q.m.renderOrder = 5.6; root.add(q.m); prints.push(q); } q.t = 0; q.size = size; const u = q.m.material.uniforms; u.map.value = map; u.ink.value = inks.star[1]; u.a.value = 0.45; q.m.position.set(x, -y, 0); q.m.rotation.z = turn; },
    // the column has caught it: it is knocked aside and swings back, those he wore already jump one after another from the new one up, his heart and the television feel it
    answer(worn, id, at, { kit, later, heart, set, play }) {
      const g = hand.got; if (!g) return; play(hand.sounds.got); burst(g, ...at); if (g.shove) shoved -= g.shove; if (g.heart) heart(g.heart); if (g.set) set(g.set); if (g.chain) worn.filter((w) => w !== id).reverse().forEach((w, k) => later(0.05 + k * 0.05, () => kit.flash(w)));
    },
    clear() { live.length = 0; for (const q of [...rings, ...prints]) { q.t = 1; q.m.visible = false; } rays.visible = crown.visible = false; shake = 0; },
    // `seen`: the map or the offer is on the screen, not Settings
    frame(dt, seen, kit) {
      root.visible = seen; t += dt; shake *= Math.exp(-dt * 14); if (shake < 0.2) shake = 0; const n = Math.floor(t * 30), sx = shake * Math.sin(n * 2.3), sy = shake * Math.cos(n * 3.1); ui.root.position.set(sx, sy, 0); over.root.position.set(sx, sy, 0);
      for (let k = 0; k < 2; k++) { shoved += (-shove * 900 - shoved * 22) * dt / 2; shove += shoved * dt / 2; } kit.g.position.x = shove;
      for (const q of rings) { q.t = Math.min(1, q.t + dt / 0.24); const u = 1 - (1 - q.t) ** 2; q.m.visible = q.t < 1; q.m.scale.setScalar(Math.max(0.01, q.r * (0.4 + 0.6 * u))); q.m.material.opacity = 1 - u ** 3; }
      for (const q of prints) { q.t = Math.min(1, q.t + dt / 0.1); q.m.visible = q.t < 1; q.m.scale.setScalar(Math.max(0.01, q.size * (1 - q.t))); }
      const count = { star: 0, crumb: 0 }; for (let k = live.length - 1; k >= 0; k--) { const f = live[k]; f.t += dt; if (f.t >= f.life) { live.splice(k, 1); continue; } f.vx *= Math.exp(-dt * 3.2); f.vy = f.vy * Math.exp(-dt * 3.2) + f.weight * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
      for (const f of live) { const m = meshes[f.kind], s = f.size * Math.min(1, (f.life - f.t) * 7); o.position.set(f.x, -f.y, 0); o.rotation.z = f.a + f.t * f.spin; for (const [more, ink] of [[2.6, inks.ink], [0, inks[f.kind][f.ink]]]) { o.scale.setScalar(s + more); o.updateMatrix(); m.setMatrixAt(count[f.kind], o.matrix); m.setColorAt(count[f.kind]++, ink); } }
      for (const k in meshes) { const m = meshes[k]; m.count = count[k]; if (!m.count) continue; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    },
  };
}
