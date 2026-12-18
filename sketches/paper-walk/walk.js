// The walk: the game's own world, way-finding and foes (core/), shown as Don't Starve shows its world: a flat ground in
// 3D, drawn cards standing on it. New here: things lie on the map, a tap sends the sleuth to one, he bends, it goes into
// a slot below. A caught sleuth falls into the drawn fight, a crystal opens a picture; both close with a tap.

import * as THREE from 'three';
import { TUNING } from '../../core/tuning.js';
import { makeWorld, pathDistance, isWalkable } from '../../core/world.js';
import { makeState, step, STEP } from '../../core/sim.js';
import { stream } from '../../core/rng.js';
import { makeClock } from '../../ui/clock.js';
import { makeLeaves } from '../../ui/leaves.js';
import { loadKit, el, settle } from '../ui-kit/kit.js';
import { makeScreen } from '../ui-kit/screens.js';
import { makeCards, shared } from './billboards.js';

const Q = new URLSearchParams(location.search);
const W = 393, H = 852, TAU = Math.PI * 2;
// Two cameras to choose from; guess: every number. `tall` metres of the world fit the screen's height at the hero;
// `at` is where on the screen his feet stand, a share from the top.
const CAMERAS = { low: { tilt: 31, tall: 8.6, at: 0.66 }, high: { tilt: 47, tall: 12.5, at: 0.6 } };
const FOV = 30;
const HERO = 1.75, POCKETS = 5;

// ---------- the world: the game's, closer together, since a phone shows a narrow strip of it ----------
const T = structuredClone(TUNING);
T.world.relief = 0;
Object.assign(T.forest, { trees: 330, treeSpacing: 1.5, clearing: 1.7, clearingEdge: 1.8, clearingCut: 0.26, piles: 62, pileClear: 1.9, looseRocks: 90, looseClear: 1.1, startClear: 3.4, grass: 2400 });
T.enemies.groups = [['gardener'], ['gardener'], ['gardener'], ['gardener']];
Object.assign(T.enemies, { aggroRadius: 4.2, leash: 9 });
const world = makeWorld(Number(Q.get('seed') || 7), T);
// Round a foe's camp the trees step back: he must be seen before he sees you.
world.trees = world.trees.filter((t) => {
  if (!world.camps.some((c) => Math.hypot(c.x - t.x, c.z - t.z) < 4.2)) return true;
  const k = Math.floor(t.z) * world.N + Math.floor(t.x); if (world.blockReason[k] === 3) world.blocked[k] = world.blockReason[k] = 0;
  return false;
});
const state = makeState(world, null, T);
const rnd = stream(world.seed, 'paper.look');

const LINES = {
  stone: 'A STONE. IT FITS THE HAND.', flask: 'A FLASK. STILL WARM.', skull: 'A SKULL. NOBODY ASKED FOR IT BACK.',
  coffee: 'COFFEE. IN A FOREST.', clock: 'A CLOCK. IT IS LATE.', baseball: 'A BASEBALL. NO BAT, NO BOY.',
};
const things = [];
{
  const r = stream(world.seed, 'paper.things'), kinds = ['stone', 'stone', 'flask', 'skull', 'stone', 'coffee', 'stone', 'clock', 'flask', 'baseball', 'stone', 'skull', 'stone', 'flask', 'stone', 'stone'];
  for (let k = 0, tries = 0; k < kinds.length && tries < 6000; tries++) {
    const x = r.range(3, world.N - 3), z = r.range(3, world.N - 3), home = Math.hypot(x - world.start.x, z - world.start.z);
    if (pathDistance(world, x, z) > 1.5 || !isWalkable(world, x, z) || home < 2 || (k < 4 && home > 9)) continue;
    if (things.some((t) => Math.hypot(t.x - x, t.z - z) < 2.6)) continue;
    things.push({ id: k, kind: kinds[k], x, z, phase: r.range(0, TAU) }); k++;
  }
}
const pockets = [];        // { kind, n }
let want = null;           // the thing he walks to
let bend = 0;              // seconds he stays bent over it

// ---------- the stage ----------
const kit = await loadKit(Q.get('kit') || 'd');
await document.fonts.load("400 30px 'Stand-in Black'");
const phone = el('div', `phone kit-${kit.id}${innerWidth > 600 ? ' framed' : ''}`), canvas = el('canvas', 'world');
phone.append(canvas); document.body.append(phone);
const fit = () => { phone.style.transform = `scale(${innerWidth > 600 ? Math.min(1, (innerHeight - 24) / H) : Math.min(innerWidth / W, innerHeight / H)})`; };
fit(); addEventListener('resize', fit);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, preserveDrawingBuffer: Q.has('play') });
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(W, H, false);
const scene = new THREE.Scene(); scene.background = shared.fogInk.value;
const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.5, 90);

const here = (p) => new URL(p, import.meta.url).href;
const art = await (await fetch(here('art.json'))).json();
const texture = async (file, repeat) => {
  const t = await new THREE.TextureLoader().loadAsync(here('art/' + file));
  t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.flipY = !!repeat;
  if (repeat) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  return t;
};
const [tProps, tHero, tThings, tFloor, tPath] = await Promise.all([texture('props.webp'), texture('sleuth.webp'), texture('things.webp'), texture('floor.jpg', 1), texture('path.jpg', 1)]);

// The ground: the forest floor, the trodden path with a torn edge, pools of light, the finger's mark.
const lamps = [];
const pathMap = (() => {
  const n = world.N * world.pathRes, a = new Uint8Array(n * n * 4);
  for (let k = 0; k < n * n; k++) a.fill(Math.min(255, world.pathDist[k] * 40), k * 4, k * 4 + 4);
  const t = new THREE.DataTexture(a, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
})();
const floor = { ...shared, floorInk: { value: tFloor }, pathInk: { value: tPath }, pathMap: { value: pathMap }, N: { value: world.N },
  lamps: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 0, 0)) }, mark: { value: new THREE.Vector4(0, 0, 9, 1) } };
const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160).rotateX(-Math.PI / 2).translate(world.N / 2, 0, world.N / 2), new THREE.ShaderMaterial({ uniforms: floor,
  vertexShader: 'varying vec2 g; varying float depth; void main() { vec4 w = modelMatrix * vec4(position, 1.); g = w.xz; vec4 v = viewMatrix * w; depth = -v.z; gl_Position = projectionMatrix * v; }',
  fragmentShader: /* glsl */`
uniform sampler2D floorInk, pathInk, pathMap; uniform float N, fogNear, fogFar, time; uniform vec3 fogInk; uniform vec4 lamps[12]; uniform vec4 mark;
varying vec2 g; varying float depth;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
void main() {
  vec2 torn = vec2(noise(g * 2.1), noise(g * 2.1 + 40.)) - .5;
  float d = texture2D(pathMap, (g + torn * .55) / N).r * 6.375 + (noise(g * 9.) - .5) * .16;
  // Each ink is laid twice, turned and shifted, and torn patches choose between the two: the sheet's repeat is not seen.
  vec2 t = mat2(.8, .6, -.6, .8) * g + vec2(3.7, 1.9);
  float patchy = smoothstep(.48, .52, noise(g * .42) * .8 + noise(g * 3.) * .2);
  vec3 f = mix(texture2D(floorInk, g / vec2(9., 4.5)).rgb, texture2D(floorInk, t / vec2(10.3, 5.1)).rgb, patchy);
  vec3 p = mix(texture2D(pathInk, g.yx / vec2(8., 4.)).rgb, texture2D(pathInk, t / vec2(8.7, 4.3)).rgb, patchy);
  f *= mix(1.12, .62, smoothstep(.8, 5., d));
  vec3 c = mix(p * .94, f, smoothstep(.86, .9, d));
  c = mix(c, c * .62, smoothstep(.82, .86, d) * (1. - smoothstep(.94, .97, d)));   // the edge the painter puts under a layer
  for (int k = 0; k < 12; k++) { vec4 l = lamps[k]; if (l.z <= 0.) continue;
    float a = atan(g.y - l.y, g.x - l.x), r = length(g - l.xy) / l.z + (noise(vec2(a * 2.2 + 7., l.x)) - .5) * .28;
    float lum = dot(c, vec3(.34)), fall = step(r, 1.) * .42 + step(r, .6) * .5;
    c = mix(c, lum * (l.w > .5 ? vec3(2.05, 1.8, .82) : vec3(1.5, 2., 1.85)), fall); }
  float m = length(g - mark.xy), ring = .34 - mark.z * .22;
  if (mark.z < .7 && abs(m - ring) < .035) c = mark.w > 0. ? vec3(.894, .917, .345) : vec3(.77, .24, .15);
  gl_FragColor = vec4(mix(c, fogInk, smoothstep(fogNear, fogFar, depth)), 1.);
}` }));
ground.renderOrder = -10; scene.add(ground);

// The scenery: every rock, tree and tuft of the game's world gets a drawing.
const props = makeCards(scene, tProps, art.props.size, art.props.cells, 5200);
{
  const flip = () => (rnd.chance(0.5) ? 1 : -1), put = (name, x, z, o) => props.add({ name, x, z, phase: rnd.range(0, TAU), flip: flip(), tone: rnd.range(0.86, 1.08), ...o });
  const near = [...world.trees].filter((t) => !world.landmarks.some((m) => Math.hypot(m.x - t.x, m.z - t.z) < 6)).sort((a, b) => pathDistance(world, a.x, a.z) - pathDistance(world, b.x, b.z));
  const special = new Map(near.slice(0, 60).filter((_, k) => k % 6 === 2).map((t, k) => [t.id, k % 3 === 2 ? 'sign' : 'hedge-man']));
  for (const t of world.trees) {
    const s = special.get(t.id);
    if (s) { put(s, t.x, t.z, { height: s === 'sign' ? 1.9 : 1.75, sway: s === 'sign' ? 0 : 0.03, tone: 1.1 }); continue; }
    const name = t.kind === 'tiers' ? (t.id % 3 ? 'fir' : 'fir-lean') : (t.id % 2 ? 'fir-young' : 'dead');
    put(name, t.x, t.z, { height: t.height * (name === 'fir-young' ? 0.55 : name === 'dead' ? 0.75 : 1), sway: t.height * 0.02 });
  }
  // Past the walkable edge the forest closes.
  for (let k = 0; k < 420; k++) {
    const side = k % 4, a = rnd.range(-9, world.N + 9), b = rnd.range(-9, 1.4), [x, z] = [[a, b], [a, world.N - b], [b, a], [world.N - b, a]][side];
    put(rnd.pick(['fir', 'fir-lean', 'fir', 'fir-young']), x, z, { height: rnd.range(4, 7.5), sway: 0.1 });
  }
  const gate = world.landmarks.find((m) => m.kind === 'gate'), tower = world.landmarks.find((m) => m.kind === 'tower');
  put('gate', gate.x, gate.z, { height: 4.2, flip: 1 }); put('tower', tower.x, tower.z, { height: 5.2, flip: 1 });
  for (const r of world.rocks) {
    if (r.tag === 'tower' || r.tag === 'gate') continue;
    const under = world.rocks.some((b) => b !== r && b.cy < r.cy - 0.35 && Math.hypot(b.x - r.x, b.z - r.z) < 0.4 * b.rx);
    if (under) continue;
    const over = r.tag === 'pile' && world.rocks.some((b) => b !== r && b.cy > r.cy + 0.35 && Math.hypot(b.x - r.x, b.z - r.z) < 0.4 * r.rx);
    if (over) put('tower', r.x, r.z, { height: r.rx * 2.6 });
    else if (r.low) put('slab', r.x, r.z, { height: r.rx * 0.95 });
    else if (r.tag === 'loose') put(r.id % 2 ? 'grave' : 'boulder', r.x, r.z, { height: r.id % 2 ? 1.35 : 1.15 });
    else put('boulder', r.x, r.z, { height: r.rx * 1.7 });
  }
  for (const g of world.grass) {
    const far = pathDistance(world, g.x, g.z), name = g.tone > 0.93 && far > 1.4 ? 'fern' : g.tone > 0.45 ? 'grass' : 'tuft';
    put(name, g.x, g.z, { height: name === 'fern' ? 0.7 * g.s : name === 'grass' ? 0.5 * g.s : 0.36 * g.s, sway: 0.09, tone: 0.95 + g.tone * 0.35, shadow: 0 });
  }
  // Lanterns by the path, the only warm thing in the wood: they lead the eye along it.
  for (const line of world.paths) for (let k = 5; k < line.length - 2; k += 9) {
    const a = line[k], b = line[k + 1], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, x = a.x - ((b.z - a.z) / l) * 1.15, z = a.z + ((b.x - a.x) / l) * 1.15;
    if (!isWalkable(world, x, z) || lamps.length > 8 || lamps.some((m) => Math.hypot(m[0] - x, m[1] - z) < 6)) continue;
    put('lantern', x, z, { height: 2.1, flip: 1, tone: 1.25 }); lamps.push([x, z, 1.7, 1]);
  }
  for (const c of world.crystals) lamps.push([c.x, c.z, 1.5, 0]);
  lamps.slice(0, 12).forEach((l, k) => floor.lamps.value[k].set(...l));
}
const actors = makeCards(scene, tHero, art.sleuth.size, art.sleuth.cells, 1);
const foes = makeCards(scene, tProps, art.props.size, art.props.cells, 8);
const loose = makeCards(scene, tThings, art.things.size, art.things.cells, 32);
const leaves = makeLeaves(world, scene); leaves.flat('#071719');

// ---------- the camera: it follows, and turns by eighths ----------
let camName = CAMERAS[Q.get('cam')] ? Q.get('cam') : 'low';
let yaw = Math.PI * 0.25, yawTo = yaw;
const focus = new THREE.Vector3(state.hero.x, 0, state.hero.z), cam = { ...CAMERAS[camName] };
const fwd = { x: 0, z: -1 };
shared.light.value.set(-Math.cos(yaw) * 0.75 + Math.sin(yaw) * 0.66, Math.sin(yaw) * 0.75 + Math.cos(yaw) * 0.66).normalize();
const v3 = new THREE.Vector3();
function aimCamera(dt) {
  const c = CAMERAS[camName], k = 1 - Math.exp(-dt * 7);
  for (const n in c) cam[n] += (c[n] - cam[n]) * k;
  yaw += (yawTo - yaw) * (1 - Math.exp(-dt * 9));
  const tilt = cam.tilt * Math.PI / 180, dist = cam.tall / 2 / Math.tan(FOV / 2 * Math.PI / 180);
  fwd.x = -Math.sin(yaw); fwd.z = -Math.cos(yaw);
  // Look past him, so that his feet stand at `at` of the screen's height.
  const down = (cam.at - 0.5) * cam.tall / Math.sin(tilt);
  const ax = focus.x + fwd.x * down, az = focus.z + fwd.z * down;
  camera.position.set(ax - fwd.x * dist * Math.cos(tilt), dist * Math.sin(tilt), az - fwd.z * dist * Math.cos(tilt));
  camera.lookAt(ax, 0, az); camera.updateMatrixWorld();
  shared.right.value.set(Math.cos(yaw), 0, -Math.sin(yaw));
  shared.tall.value = 1 / Math.cos(tilt) * 0.96;
  shared.fogNear.value = dist + 5; shared.fogFar.value = dist + (cam.tilt > 40 ? 17 : 23);
}
const project = (x, y, z) => { v3.set(x, y * shared.tall.value, z).project(camera); return { x: (v3.x * 0.5 + 0.5) * W, y: (0.5 - v3.y * 0.5) * H }; };
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const onGround = (sx, sy) => { ray.setFromCamera(new THREE.Vector2(sx / W * 2 - 1, 1 - sy / H * 2), camera); return ray.ray.intersectPlane(plane, new THREE.Vector3()); };

// ---------- the interface: the kit's modules ----------
const at = (n, style) => { n.classList.add('at'); Object.assign(n.style, style); return n; };
const ui = { lines: ['THE WIND IS UP TO SOMETHING.'], mood: '' };
function say(text) { if (ui.lines[ui.lines.length - 1] === text) return; ui.lines = [...ui.lines, text].slice(-2); drawStrip(); }
function drawStrip() {
  const n = ui.lines.length;
  ui.strip?.remove();
  ui.strip = at(kit.plate(365, n > 1 ? 66 : 44, { cls: 'strip' }, ui.lines.map((t, k) => el('div', `beat one${k < n - 1 ? ' was' : ''}`, el('i'), el('span', '', t)))), { left: '14px', top: '66px', pointerEvents: 'none' });
  phone.append(ui.strip);
}
function drawMood(mood) {
  if (ui.mood === mood) return; ui.mood = mood; ui.tv?.remove();
  ui.tv = at(kit.tv(84, mood), { left: '14px', top: '138px', pointerEvents: 'none' }); phone.append(ui.tv);
}
ui.slots = el('div', 'slots-row'); phone.append(ui.slots);
function drawPockets() {
  ui.slots.replaceChildren(...Array.from({ length: POCKETS }, (_, k) => {
    const p = pockets[k], key = kit.key(66, p ? 'ready' : 'off', p && kit.thing(p.kind, p.kind === 'clock' ? 36 : 34));
    if (p && p.n > 1) key.append(el('span', 'n', String(p.n)));
    return key;
  }));
}
const pin = (...kids) => { const n = el('div', 'pin', kit.tape({ skin: 'tape-press' }, ...kids)); n.style.visibility = 'hidden'; phone.append(n); settle(n); return n; };
const pins = { look: pin(kit.thing('crystal', 23), 'look closer') };
const hint = at(kit.tape({ tilt: 1 }, 'drag sideways · turn'), { left: '14px', bottom: '116px', pointerEvents: 'none' });
drawStrip(); drawMood('calm'); drawPockets(); phone.append(hint); settle(phone);
const iris = el('div', 'iris'); phone.append(iris);

// Another screen over the walk: the fight he is caught in, the picture a crystal opens.
let over = null, irisT = 1, fight = null;
const readyFight = () => (fight ||= makeScreen(kit, 'fight', { live: 2 }));
async function openOver(kind) {
  if (over) return;
  over = el('div', 'over');
  const inside = kind === 'fight' ? await readyFight() : Object.assign(new Image(), { src: here('../../docs/concept/chain/pass-13/scene-case.png') });
  fight = null;
  const back = el('div', 'back', kit.tape({ tilt: -1.5 }, kind === 'fight' ? 'back to the walk' : 'step back'));
  if (kind === 'fight') inside.querySelector('.at.tape:not(.is-tape-press)')?.remove();
  over.append(inside, back); phone.append(over, iris); settle(over);
  irisT = 0;
}
function closeOver() {
  over?.remove(); over = null;
  if (state.mode === 'poi') commands.push({ type: 'close' });
  if (state.mode === 'battle') { state.enemies = state.enemies.filter((e) => e.camp !== state.battle.camp); state.battle = null; state.mode = 'map'; say('HE IS GONE. THE SHEARS ARE NOT.'); }
}

// ---------- the finger ----------
const commands = [];
let press = null;
phone.addEventListener('pointerdown', (e) => { press = { x: e.clientX, y: e.clientY, yaw: yawTo, turned: false }; phone.setPointerCapture?.(e.pointerId); });
phone.addEventListener('pointermove', (e) => {
  if (!press || over) return;
  const dx = e.clientX - press.x;
  if (!press.turned && Math.abs(dx) > 14) { press.turned = true; hint.remove(); }
  if (press.turned) yawTo = press.yaw - dx / W * Math.PI * 0.9;
});
const release = (e) => {
  if (!press) return;
  const p = press; press = null;
  if (over) { closeOver(); return; }
  if (p.turned) { yawTo = Math.round(yawTo / (Math.PI / 4)) * (Math.PI / 4); return; }
  const box = phone.getBoundingClientRect(), s = W / box.width;
  tap((e.clientX - box.left) * s, (e.clientY - box.top) * s);
};
phone.addEventListener('pointerup', release); phone.addEventListener('pointercancel', () => { press = null; });

function tap(sx, sy) {
  let best = null, bestD = 40;
  const offer = (p, act) => { const d = Math.hypot(p.x - sx, p.y - sy); if (d < bestD) { bestD = d; best = act; } };
  for (const t of things) offer(project(t.x, 0.2, t.z), () => { want = t; commands.push({ type: 'tapGround', x: t.x, z: t.z }); });
  for (const c of world.crystals) offer(project(c.x, 1.1, c.z), () => { want = null; commands.push({ type: 'tapCrystal', id: c.id }); });
  for (const f of state.enemies) offer(project(f.x, 1.1, f.z), () => { want = null; commands.push({ type: 'tapEnemy', id: f.id }); });
  if (best) return best();
  const g = onGround(sx, sy); want = null;
  if (g) commands.push({ type: 'tapGround', x: Math.max(0, Math.min(world.N - 0.01, g.x)), z: Math.max(0, Math.min(world.N - 0.01, g.z)) });
}

function pick(t) {
  let slot = pockets.findIndex((p) => p.kind === t.kind);
  if (slot < 0 && pockets.length >= POCKETS) { say('POCKETS FULL.'); return; }
  if (slot < 0) { pockets.push({ kind: t.kind, n: 0 }); slot = pockets.length - 1; }
  bend = 0.42;
  setLater(0.2, () => {
    things.splice(things.indexOf(t), 1);
    const from = project(t.x, 0.2, t.z), fly = el('div', 'flying', kit.thing(t.kind, 34)), x1 = 14 + slot * 74.75 + 33, y1 = H - 36 - 33;
    phone.append(fly);
    flights.push({ node: fly, from, to: { x: x1, y: y1 }, t: 0, done: () => { pockets[slot].n++; drawPockets(); say(LINES[t.kind]); } });
  });
}
const flights = [], later = [];
const setLater = (s, f) => later.push({ s, f });

// ---------- the frame ----------
const clock = makeClock('puppet', T);
const DIRS = { row: 'front', flip: 1 };
let acc = 0, byHand = false;
function facing(dirX, dirZ) {
  const r = dirX * Math.cos(yaw) - dirZ * Math.sin(yaw), f = dirX * fwd.x + dirZ * fwd.z;
  return { r, f };
}
function rules(dt) {
  played += dt; while (tour.length && tour[0][0] <= played) tour.shift()[1]();
  acc += dt;
  while (acc >= STEP) {
    acc -= STEP;
    if (over) continue;
    if (bend > 0) { bend -= STEP; state.t += STEP; state.hero.px = state.hero.x; state.hero.pz = state.hero.z; continue; }
    step(state, world, commands.splice(0), STEP, T);
    for (const e of state.events) {
      if (e.type === 'chase') { say('HE HAS SEEN YOU. RUN.'); readyFight(); }
      if (e.type === 'battleStart') openOver('fight');
      if (e.type === 'poiOpen') openOver('poi');
    }
    if (want && state.mode === 'map') {
      const d = Math.hypot(want.x - state.hero.x, want.z - state.hero.z);
      if (d < 0.5) { const t = want; want = null; state.hero.path = []; pick(t); } else if (!state.hero.path.length && state.hero.moving === false && !commands.length) want = null;
    }
  }
}
function draw(dt, quiet = false) {
  for (const l of [...later]) if ((l.s -= dt) <= 0) { later.splice(later.indexOf(l), 1); l.f(); }
  for (const f of [...flights]) {
    f.t = Math.min(1, f.t + dt / 0.42);
    const e = Math.round(f.t * 10) / 10, k = e * e, x = f.from.x + (f.to.x - f.from.x) * k, y = f.from.y + (f.to.y - f.from.y) * k - Math.sin(e * Math.PI) * 90;
    f.node.style.transform = `translate(${x - 17}px, ${y - 17}px) rotate(${e * 300}deg)`;
    if (f.t >= 1) { f.node.remove(); flights.splice(flights.indexOf(f), 1); f.done(); }
  }
  // The other screen opens through a hole that grows in six hard steps, the way old cartoons cut.
  if (irisT < 1) { irisT = Math.min(1, irisT + dt / 0.45); const r = Math.ceil(irisT * 6) / 6 * 1100;
    Object.assign(iris.style, { visibility: irisT < 1 ? 'visible' : 'hidden', width: r + 'px', height: r + 'px', margin: `${-r / 2}px 0 0 ${-r / 2}px` }); }
  if (over) { if (!quiet && byHand) over.querySelector('.scene')?.step?.(dt); return; }
  const alpha = acc / STEP;
  clock.tick(state, alpha);
  const live = { x: state.hero.px + (state.hero.x - state.hero.px) * alpha, z: state.hero.pz + (state.hero.z - state.hero.pz) * alpha };
  const follow = 1 - Math.exp(-dt * 6);
  focus.x += (live.x - focus.x) * follow; focus.z += (live.z - focus.z) * follow;
  aimCamera(dt);
  shared.time.value = clock.world; shared.gust.value = clock.gust;

  // The sleuth: which of three drawn sides, then which of four steps.
  const h = clock.hero(state.hero, alpha), d = facing(Math.sin(h.facing), Math.cos(h.facing));
  if (h.moving || bend > 0) { if (Math.abs(d.r) > Math.abs(d.f) * (DIRS.row === 'side' ? 0.8 : 1.15)) { DIRS.row = 'side'; DIRS.flip = d.r < 0 ? -1 : 1; } else { DIRS.row = d.f > 0 ? 'back' : 'front'; DIRS.flip = 1; } }
  const frame = Math.floor(h.walked / 0.46) % 4, name = bend > 0 ? 'bend' : h.moving ? `${DIRS.row}-${frame}` : `${DIRS.row}-stand`;
  const [, , cw, ch] = art.sleuth.cells[name], px = HERO / 466;   // one scale for every frame: the drawing's own
  const breath = h.moving || bend > 0 ? 1 : 1 + 0.012 * Math.round(Math.sin(clock.world * 2.4));
  actors.put(0, { x: h.x, z: h.z, lift: h.moving && frame % 2 ? 0.05 : 0, name, height: ch * px * breath, width: cw * px, anchor: art.sleuth.anchor[name] / cw, flip: DIRS.flip, tone: 1.22, solid: true });
  const sp = project(h.x, 0.95, h.z), dpr = renderer.getPixelRatio();
  v3.set(h.x, 0, h.z).applyMatrix4(camera.matrixWorldInverse);
  shared.heroAt.value.set(sp.x * dpr, (H - sp.y) * dpr, -v3.z); shared.hole.value = 92 * dpr;

  // The Gardeners: one drawing each, rocked from foot to foot like a puppet on a stick.
  let closest = 99;
  state.enemies.forEach((e, k) => {
    const now = { x: e.px + (e.x - e.px) * alpha, y: 0, z: e.pz + (e.z - e.pz) * alpha, facing: e.facing }, p = clock.pose(e.id, now);
    const moving = Math.hypot(e.x - e.px, e.z - e.pz) > 1e-4, run = e.chasing ? 2 : 1, beat = Math.floor(clock.world * 3 * run + k) % 2;
    const r = facing(Math.sin(e.facing), Math.cos(e.facing)).r;
    if (Math.abs(r) > 0.25) e.flip = r < 0 ? -1 : 1;
    foes.put(k, { x: p.x, z: p.z, lift: moving && beat ? 0.1 : 0, name: 'gardener', height: 2.35, flip: e.flip || 1, lean: moving ? (beat ? 0.07 : -0.07) * run * 0.8 : 0.015 * Math.round(Math.sin(clock.world * 2 + k)), tone: 1.3, solid: true });
    closest = Math.min(closest, Math.hypot(e.x - state.hero.x, e.z - state.hero.z));
  });
  foes.trim(state.enemies.length);
  drawMood(closest < 6.5 ? 'scared' : 'calm');

  let n = 0;
  for (const t of things) loose.put(n++, { x: t.x, z: t.z, name: t.kind, height: t.kind === 'stone' ? 0.36 : 0.44, lift: 0.03 + (Math.sin(clock.world * 2 + t.phase) > 0.6 ? 0.07 : 0), tone: 1.12, solid: true });
  for (const c of world.crystals) loose.put(n++, { x: c.x, z: c.z, name: 'crystal', height: 1.15, lift: 0.7 + Math.sin(clock.world * 1.6 + c.x) * 0.09, tone: 1.35, shadow: 0.4, solid: true });
  loose.trim(n);

  const m = state.marker;
  floor.mark.value.set(m ? m.x : 0, m ? m.z : 0, m ? state.t - m.at : 9, m && m.ok ? 1 : 0);
  leaves({ x: focus.x + fwd.x * 3, z: focus.z + fwd.z * 3 }, clock.world, clock.wind, clock.gust);

  // What can be done is named on the place itself.
  const c = world.crystals.map((q) => ({ q, d: Math.hypot(q.x - h.x, q.z - h.z) })).sort((a, b) => a.d - b.d)[0];
  const place = (node, on, x, y, z, down = 0) => { node.style.visibility = on && !over ? 'visible' : 'hidden'; if (on) { const p = project(x, y, z); node.style.transform = `translate(${Math.max(80, Math.min(W - 80, p.x))}px, ${Math.max(190, p.y + down)}px)`; } };
  const above = project(c.q.x, 2.25, c.q.z), me = project(h.x, 0.95, h.z), hidesMe = Math.abs(above.x - me.x) < 120 && above.y > me.y - 80 && above.y - 34 < me.y + 80;
  place(pins.look, c.d < 6.5, c.q.x, hidesMe ? 0 : 2.25, c.q.z, hidesMe ? 44 : 0);
  if (!quiet) renderer.render(scene, camera);
}

// ---------- the scripted walk, for the film ----------
const script = [];
if (Q.has('play')) {
  const go = (x, z) => commands.push({ type: 'tapGround', x, z });
  const thing = (k) => { const near = [...things].sort((a, b) => Math.hypot(a.x - state.hero.x, a.z - state.hero.z) - Math.hypot(b.x - state.hero.x, b.z - state.hero.z))[k]; if (near) { want = near; go(near.x, near.z); } };
  Object.assign(window, { walkApi: { go, thing, turn: (k) => { yawTo += k * Math.PI / 4; hint.remove(); }, state, world, things, crystal: (id) => commands.push({ type: 'tapCrystal', id }), foe: (k = 0) => commands.push({ type: 'tapEnemy', id: state.enemies[k].id }), close: closeOver, cam: (n) => { camName = n; } } });
}

// ?play=tour: a tap every few seconds, the same every time.
const tour = (() => {
  const a = window.walkApi; if (Q.get('play') !== 'tour') return [];
  const foe = () => { const h = state.hero, k = state.enemies.map((e, i) => [Math.hypot(e.x - h.x, e.z - h.z), i]).sort((p, q) => p[0] - q[0])[0][1]; want = null; a.foe(k);
    const e = state.enemies[k]; yawTo = Math.round(Math.atan2(h.x - e.x, h.z - e.z) / (Math.PI / 4)) * (Math.PI / 4); while (yawTo - yaw > Math.PI) yawTo -= TAU; while (yawTo - yaw < -Math.PI) yawTo += TAU; };
  return [[0.4, () => a.thing(0)], [2.4, () => a.thing(0)], [4.2, () => a.turn(1)], [5.4, () => a.thing(0)], [7.4, () => a.turn(-1)], [8.0, foe]];
})();
let played = 0;

// The choices beside the phone, on a computer.
const choice = (names, get, set) => { const row = el('div', ''); const paint = () => row.replaceChildren(...names.map(([id, label]) => { const b = el('button', get() === id ? 'on' : '', label); b.onclick = () => { set(id); paint(); }; return b; })); paint(); return row; };
if (!Q.has('play')) document.body.append(el('div', 'settings',
  choice([['low', 'Камера ниже'], ['high', 'Камера выше']], () => camName, (v) => { camName = v; }),
  choice([['c', 'Глина'], ['d', 'Мультфильм'], ['e', 'Пиксель']], () => kit.id, (v) => { Q.set('kit', v); Q.set('cam', camName); location.search = Q; })));

let last = performance.now();
window.clipStep = (dt, quiet = false) => { byHand = true; for (let left = dt; left > 1e-6; left -= 1 / 30) { const s = Math.min(left, 1 / 30); rules(s); draw(s, quiet || left - s > 1e-6); } };   // a frame's picture is drawn once, at its end
const loop = (now) => { if (byHand) return; const dt = Math.min(0.1, (now - last) / 1000); last = now; rules(dt); draw(dt); requestAnimationFrame(loop); };
draw(0.5); requestAnimationFrame(loop);
window.sketchReady = true;
window.walkState = () => ({ x: state.hero.x, z: state.hero.z, pockets, mode: state.mode, yaw, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles });
