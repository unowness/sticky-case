// The end of a run, as in the old cartoons (the owner, 2026-12-17: «вид сверху, почти, то есть под углом небольшим. Почти сплошной фон … клетка … посередине экрана визуально, то есть
// от айленда, сидит персонаж», then over his marked frame: «Game Over крупнее и в стиле фона, слова друг под другом, круг под мерсом не рисуй, Play Again помельче», «фон пусть едет»).
// A floor of two near reds, seen from above and a little from the side, slides by; the words are painted on it. It lies in the dark, a lamp goes on, and he sits there, three stars going
// round his hat. Everything stands where the owner's layout of 2026-12-17 has it: the two words in steps, Play Again larger. One scene for both pages: the fight shows it when he falls, the map when the time is out. cut_beaten.py cuts him out of the painter's sheet.
import * as THREE from '../../vendor/three/three.module.js';
import { load } from './cel.js';
import { dyeWords, makeWord } from './letters.js';
import { PALETTES } from './palettes.js';

const PAL = PALETTES.fallen, MIDDLE = 450, HIM = [196.5, 616, 300];      // the middle of what is left of the screen under the island; his middle, his foot and his width, points
const EYE = 900, FLAT = 1.5, TILE = 92, TURN = -0.2;      // how high over the screen the eye stands (the nearer, the more the floor narrows); how much shorter than wide a tile looks; a tile; how the floor is turned
const SLIDE = [0.011, 0.022];      // how far the floor slides in a drawing, tiles («фон пусть едет», the owner, 2026-12-17)
// The words are painted on the floor, along its rows («Game Over крупнее и в стиле фона, слова друг под другом», the owner, 2026-12-17). A point of the floor, from the middle of the
// screen and along the tiles, put on the screen; the same the other way round is in the shader of the floor.
const FAR = EYE + MIDDLE, [C, S] = [Math.cos(TURN), Math.sin(TURN)], f = (v) => v.toFixed(4), lay = { glsl: `vec4 put(vec4 w) { vec2 q = vec2(w.x, -w.y), g = vec2(${f(C)} * q.x - ${f(S)} * q.y, ${f(S)} * q.x + ${f(C)} * q.y); float s = 1. - g.y / ${f(FAR * FLAT)}; return vec4(g.x + 196.5 * s, -(${f(FAR)} - ${f(EYE)} * s), w.z * s, s); }`,
  at: ([x, y]) => { const s = 1 - (S * x + C * y) / (FAR * FLAT); return [(C * x - S * y) / s + 196.5, FAR / s - EYE]; } };
// the floor under a point of the screen, along the tiles; a word from its left foot to its right one, so high on the screen
const under = ([x, y]) => { const s = FAR / (y + EYE), g = [(x - 196.5) * s, FAR * FLAT * (1 - s)]; return [C * g[0] + S * g[1], C * g[1] - S * g[0]]; };
const painted = (x0, x1, foot, cap) => { const a = under([x0, foot]), end = (v) => lay.at([v, a[1]])[0]; let b = a[0] + 200; for (let k = 0; k < 8; k++) b += (x1 - end(b)) * 1.2; const tall = under([x0, foot - cap]); return { from: a, to: [b, a[1]], cap: a[1] - tall[1], tall: 1.9, most: 2.6, lay }; };
const DARK = 0.42, wait = (ms) => new Promise((r) => setTimeout(r, ms));      // how much is seen before the light

// the bare torn sky of the fights in two other paints: what was light in it, what was dark
export async function skyOf(light, dark) {
  const { image } = await load('art/clocks-open.webp', false, true), n = document.createElement('canvas'); n.width = image.width; n.height = image.height; const x = n.getContext('2d', { willReadFrequently: true }); x.drawImage(image, 0, 0);
  const d = x.getImageData(0, 0, n.width, n.height), a = new THREE.Color(light), b = new THREE.Color(dark); for (let k = 0; k < d.data.length; k += 4) { const u = Math.max(0, Math.min(1, (d.data[k] + d.data[k + 1] - 130) / 90)); d.data[k] = (b.r + (a.r - b.r) * u) * 255; d.data[k + 1] = (b.g + (a.g - b.g) * u) * 255; d.data[k + 2] = (b.b + (a.b - b.b) * u) * 255; }
  x.putImageData(d, 0, 0); const map = new THREE.CanvasTexture(n); map.wrapS = THREE.MirroredRepeatWrapping; return { map, ratio: n.height / n.width };
}

export async function makeFallen(W, H, phone, calm = false) {
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(0, W, 0, -H, -200, 200), root = new THREE.Group(); scene.add(root); scene.background = new THREE.Color(PAL.ink);
  // the floor, one sheet: `on` is how much of its paint is seen, `way` how far it has slid
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.ShaderMaterial({ depthTest: false, uniforms: { a: { value: new THREE.Color(PAL.floor[0]) }, b: { value: new THREE.Color(PAL.floor[1]) }, ink: { value: new THREE.Color(PAL.ink) }, on: { value: DARK }, way: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 p; void main() { p = vec2(uv.x, 1. - uv.y) * vec2(' + W + '., ' + H + '.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 p; uniform vec3 a, b, ink; uniform float on; uniform vec2 way; void main() { float s = ${(EYE + MIDDLE).toFixed(1)} / (p.y + ${EYE.toFixed(1)}); vec2 g = vec2((p.x - ${(W / 2).toFixed(1)}) * s, ${(FAR * FLAT).toFixed(1)} * (1. - s)); g = mat2(${Math.cos(TURN).toFixed(4)}, ${(-Math.sin(TURN)).toFixed(4)}, ${Math.sin(TURN).toFixed(4)}, ${Math.cos(TURN).toFixed(4)}) * g / ${TILE.toFixed(1)} + vec2(.5) - way; float c = mod(floor(g.x) + floor(g.y), 2.);
      vec3 k = mix(ink, c > .5 ? b : a, on); gl_FragColor = vec4(k, 1.); }` })); floor.position.set(W / 2, -H / 2, 0); root.add(floor);
  const shade = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: PAL.ink, transparent: true, depthTest: false })); shade.position.set(HIM[0] + 4, -(HIM[1] - 58), 0); shade.scale.set(HIM[2] * 0.2, 30, 1); shade.renderOrder = 5; root.add(shade);
  const cel = await load('art/sleuth-sits.webp'); cel.repeat.set(0.5, 1); const size = [HIM[2], HIM[2] * cel.image.height / (cel.image.width / 2)], him = new THREE.Mesh(new THREE.PlaneGeometry(...size).translate(0, size[1] / 2, 0), new THREE.MeshBasicMaterial({ map: cel, transparent: true, alphaTest: 0.5, depthTest: false })); him.position.set(HIM[0], -HIM[1], 0); him.renderOrder = 100; him.name = 'sleuth'; root.add(him);
  const five = new THREE.Shape(Array.from({ length: 10 }, (_, k) => { const a = k * Math.PI / 5, r = k % 2 ? 0.45 : 1; return new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r); })), geo = new THREE.ShapeGeometry(five), stars = [0, 1, 2].map(() => { const g = new THREE.Group(); for (const [c, s, z] of [[PAL.ink, 26, 0], [PAL.star, 17, 1]]) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, depthTest: false, transparent: true })); m.scale.setScalar(s); m.position.z = z; g.add(m); } root.add(g); return g; });
  const behind = { root }, words = [makeWord(behind, 'Game', { ...painted(28.6, 300, 193.7, 84), each: 70, order: 50 }), makeWord(behind, 'Over', { ...painted(126, 389, 282.6, 85), each: 70, order: 55 }), makeWord(behind, 'Play Again', { ...painted(67.5, 353, 762.4, 59.4), each: 45, order: 60 })], day = new THREE.Color('#ffffff'), night = new THREE.Color(PAL.ink).lerp(new THREE.Color(PAL.floor[0]), 0.25);
  const again = document.createElement('button'); again.setAttribute('aria-label', 'Play again'); Object.assign(again.style, { left: '0', top: '640px', width: `${W}px`, height: '150px', display: 'none', zIndex: 9 }); phone.append(again);      // above the drum, the stone and the pockets: «Play» lay under the drum's own square
  let on = false, t = 0, lit = false; const u = floor.material.uniforms, light = (v) => { lit = v; u.on.value = v ? 1 : DARK; him.material.color.copy(v ? day : night); shade.visible = v; for (const s of stars) s.visible = v; }; light(false);
  return { scene, camera, PAL, light, get on() { return on; }, press: () => again.click(),
    // it comes up out of the snow, and stays until the button is pressed
    async show(play = () => {}) {
      dyeWords(PAL); t = 0; on = true; light(false); await wait(calm ? 0 : 620); light(true); play('light'); await wait(520); words[0].start(); play('word', 'game'); await wait(340); words[1].start(); play('word', 'over'); await wait(820); words[2].start(); play('word', 'again');
      again.style.display = ''; const key = (e) => { if (e.key === 'Enter' || e.key === ' ') again.click(); }; addEventListener('keydown', key); await new Promise((done) => { again.onclick = done; }); removeEventListener('keydown', key); again.style.display = 'none'; play('menu'); words[2].stop(); await wait(180);
    },
    hide() { on = false; again.style.display = 'none'; for (const q of words) q.hide(); },
    frame(dt, beat) {
      if (!on) return; t += dt; if (!calm) u.way.value.set(beat * SLIDE[0] % 2, beat * SLIDE[1] % 2); for (const q of words) q.frame(dt, beat, calm ? 0 : 0.5); cel.offset.x = !calm && Math.floor(t / 0.75) % 2 ? 0.5 : 0; if (!lit) return;
      stars.forEach((s, k) => { const a = (calm ? 0 : beat * 0.16) + k * Math.PI * 2 / 3, near = Math.sin(a); s.position.set(HIM[0] + 2 + Math.cos(a) * 120, -(HIM[1] - size[1] - 2 + near * 22), 0); s.scale.setScalar(0.8 + near * 0.22); s.rotation.z = Math.sin(a * 2) * 0.3; s.renderOrder = near > 0 ? 110 : 90; s.children.forEach((m, n) => { m.renderOrder = s.renderOrder + n; }); });
    } };
}
