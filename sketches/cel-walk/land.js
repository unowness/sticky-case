// The land: the game's own world (core/world.js), a lit path laid from the start to each camp, each camp the heart of a
// place (places.js), and the list of what stands where. Then the ground itself, dyed place by place in one shader.
import * as THREE from '../../vendor/three/three.module.js';
import { TUNING } from '../../core/tuning.js';
import { makeWorld, pathDistance, isWalkable } from '../../core/world.js';
import { stream } from '../../core/rng.js';
import { findPath } from '../../core/path.js';
import { PLACES, NAMES } from './places.js';
import { LYING, tour } from './run.js';

const TAU = Math.PI * 2, REACH = 9.5;      // a place ends this far from its camp, m; past it the country of the whole map begins again

// `base`: whose country the map is: he lives nearest to the start, and his colours lie wherever nobody else's do
export function makeLand(seed, base = 'garden') {
  const T = structuredClone(TUNING); T.world.relief = 0; T.world.size = 44;
  // He hurries (the owner, 2026-12-16: «Он должен ходить быстрее явно»): a step of 1.7 m, six drawings to it, so thirteen drawings a second, near the twelve of a film (walk_cycle.py). A foe who runs after him stays a little slower.
  T.hero.speed = 3.67; T.hero.turnRate = 14; T.enemies.chaseSpeed = 3.2;
  Object.assign(T.forest, { trees: 300, treeSpacing: 1.5, clearing: 1.7, clearingEdge: 1.2, clearingCut: 0.2, piles: 30, pileClear: 2.2, looseRocks: 30, looseClear: 1.3, startClear: 3, grass: 300 });
  T.enemies.groups = [['gardener'], ['gardener'], ['gardener'], ['gardener']]; Object.assign(T.enemies, { aggroRadius: 4.2, leash: 9 });
  const world = makeWorld(seed, T), { N, start } = world, r = stream(seed, 'cel.land');

  // Who lives where: the master of the map nearest to the start, the others round the sun.
  const order = [base, ...NAMES.filter((n) => n !== base)];
  const camps = [...world.camps].sort((a, b) => Math.hypot(a.x - start.x, a.z - start.z) - Math.hypot(b.x - start.x, b.z - start.z)); camps.forEach((c, k) => { c.place = order[k]; });
  const placeOf = (x, z) => { let best = base, d = REACH; for (const c of camps) { const q = Math.hypot(c.x - x, c.z - z); if (q < d) { d = q; best = c.place; } } return best; };

  // A path to every camp, winding a little, and from it a branch to each crystal: the lit way always leads somewhere.
  // Whatever stood on it or in a camp's yard steps back. The game's own paths stay as clearings in the wood.
  const wind = (a, c, most) => { const dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, bow = r.range(-most, most) * l, n = Math.ceil(l * 2); return Array.from({ length: n + 1 }, (_, k) => { const t = k / n, s = Math.sin(t * Math.PI) * bow + Math.sin(t * Math.PI * 3) * 0.5; return { x: a.x + dx * t - dz / l * s, z: a.z + dz * t + dx / l * s }; }); };
  const trails = camps.map((c) => wind(start, c, 0.16)), near = (c) => trails.slice(0, camps.length).flatMap((t) => t.slice(8)).reduce((m, p) => (Math.hypot(p.x - c.x, p.z - c.z) < Math.hypot(m.x - c.x, m.z - c.z) ? p : m)); for (const c of world.crystals) trails.push(wind(near(c.stand), c.stand, 0.1));
  const trail = (x, z) => { let d = 99; for (const t of trails) for (const p of t) d = Math.min(d, Math.hypot(p.x - x, p.z - z)); return d; }, yard = (x, z) => Math.min(...camps.map((c) => Math.hypot(c.x - x, c.z - z)));
  const pn = N * world.pathRes; for (let j = 0; j < pn; j++) for (let i = 0; i < pn; i++) { const x = (i + 0.5) / world.pathRes, z = (j + 0.5) / world.pathRes; world.pathDist[j * pn + i] = Math.min(trail(x, z), Math.max(0, yard(x, z) - 1.5)); }
  const clear = (o) => yard(o.x, o.z) > 5.8 && trail(o.x, o.z) > 1.9;
  world.trees = world.trees.filter(clear); world.rocks = world.rocks.filter(clear); world.lowRocksByCell = new Array(N * N);      // the floor is flat: nobody climbs a slab, and the old list pointed at rocks by number
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, x = i + 0.5, z = j + 0.5; if (world.blockReason[k] > 1 && (yard(x, z) < 5.4 || trail(x, z) < 1.4)) world.blocked[k] = world.blockReason[k] = 0; }

  // ---------- what stands ----------
  const look = stream(seed, 'cel.look'), cards = [], put = (name, x, z, height, o = {}) => cards.push({ name, x, z, height, phase: look.range(0, TAU), flip: look.chance(0.5) ? 1 : -1, ...o }), lit = (n, x, z) => `${n}.${placeOf(x, z)}`;
  for (const c of camps) {
    const home = Math.atan2(start.z - c.z, start.x - c.x);
    for (const [name, h, a, d, over] of PLACES[c.place].stands) {
      const x = c.x + Math.cos(home + a * Math.PI / 180) * d, z = c.z + Math.sin(home + a * Math.PI / 180) * d; if (x < 2 || z < 2 || x > N - 2 || z > N - 2) continue;
      put(name, x, z, h, { flip: over ? -1 : 1 }); const k = Math.floor(z) * N + Math.floor(x); world.blocked[k] = 1; world.blockReason[k] = 2;
    }
  }
  for (const t of world.trees) { const n = t.kind === 'tiers' ? (t.id % 4 ? 'fir' : 'stoop') : (t.id % 2 ? 'young' : 'claw'), h = { fir: 5.4, stoop: 3.7, young: 2.5, claw: 4.2 }[n]; put(lit(n, t.x, t.z), t.x, t.z, h * look.range(0.85, 1.15), { sway: h * 0.02, ...(n === 'stoop' ? { flip: 1 } : {}) }); }
  for (let k = 0; k < 300; k++) { const side = k % 4, a = look.range(-8, N + 8), b = look.range(-8, 1.2), [x, z] = [[a, b], [a, N - b], [b, a], [N - b, a]][side]; put(lit(look.pick(['fir', 'stoop', 'fir', 'young']), x, z), x, z, look.range(3.6, 6), { sway: 0.1 }); }      // past the walkable edge the forest closes
  for (const m of world.landmarks) put(lit({ tower: 'tower', grove: 'face', gate: 'arch' }[m.kind], m.x, m.z), m.x, m.z, 4.1, { flip: 1 });
  for (const q of world.rocks) {
    if (q.tag === 'tower' || q.tag === 'gate') continue; const on = (b, up) => b !== q && (up ? b.cy > q.cy + 0.35 : b.cy < q.cy - 0.35) && Math.hypot(b.x - q.x, b.z - q.z) < 0.4 * (up ? q.rx : b.rx); if (world.rocks.some((b) => on(b))) continue;
    const n = q.tag === 'pile' && world.rocks.some((b) => on(b, 1)) ? (q.id % 3 ? 'tower' : 'face') : q.low ? 'slab' : 'boulder'; put(lit(n, q.x, q.z), q.x, q.z, { tower: 2.7, face: 2.9, slab: 0.85, boulder: Math.max(1.1, q.rx * 1.5) }[n]);
  }
  for (const g of world.grass) if (pathDistance(world, g.x, g.z) > 1.1 && yard(g.x, g.z) > 1.8) put(lit('tuft', g.x, g.z), g.x, g.z, 0.55 + g.s * 0.3, { sway: 0.05, shadow: 0.5 });

  // ---------- what lies: beside the paths, the first of each kind not far from the start ----------
  const things = [], lie = stream(seed, 'cel.things'), kinds = LYING;
  for (let k = 0, tries = 0; k < kinds.length && tries < 9000; tries++) {
    const x = lie.range(3, N - 3), z = lie.range(3, N - 3), home = Math.hypot(x - start.x, z - start.z); if (pathDistance(world, x, z) > 1.3 || !isWalkable(world, x, z) || home < 1.8 || (k < 5 && home > 8)) continue;
    if (things.some((t) => Math.hypot(t.x - x, t.z - z) < 3) || yard(x, z) < 2.5) continue; things.push({ kind: kinds[k], x, z, phase: lie.range(0, TAU) }); k++;
  }

  // Where a weapon lies (armed.js): off the road, but in sight for whoever goes the shortest way through the three pictures (half a screen is 4.6 m), on ground he can walk to, away from the foes. Of the places that will do, the one that stands clear of the trees from most sides; its own stream, so nothing else moves
  const hide = stream(seed, 'cel.weapon'), tallOnes = cards.filter((c) => c.height > 1.4), SIDES = Array.from({ length: 8 }, (_, k) => [Math.sin(k * TAU / 8), Math.cos(k * TAU / 8)]), covered = (x, z, [sx, sz]) => tallOnes.some((c) => { const dx = c.x - x, dz = c.z - z, near = dx * sx + dz * sz; return near > 0.2 && near < c.height * 0.93 && Math.abs(dx * sz - dz * sx) < 0.4 + c.height * 0.16; });
  const { points } = tour(world), aside = (x, z) => { let d = 99; for (let k = 1; k < points.length; k++) { const a = points[k - 1], b = points[k], dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(a.x + dx * t - x, a.z + dz * t - z)); } return d; };
  let nook = null; for (let tries = 0, good = 0; tries < 6000 && good < 40; tries++) {
    const x = hide.range(3, N - 3), z = hide.range(3, N - 3), home = Math.hypot(x - start.x, z - start.z), off = pathDistance(world, x, z), loose = tries > 4000;
    if (home < 5 || home > (loose ? 22 : 15) || off < (loose ? 1.6 : 2.2) || yard(x, z) < 5.5 || !isWalkable(world, x, z) || aside(x, z) > 4 || aside(x, z) < 1.2 || tallOnes.some((c) => Math.hypot(c.x - x, c.z - z) < 1.3) || things.some((t) => Math.hypot(t.x - x, t.z - z) < 1.8) || world.crystals.some((c) => Math.hypot(c.x - x, c.z - z) < 3)) continue;
    const clearly = SIDES.reduce((n, s, k) => n + (covered(x, z, s) ? 0 : k === 1 ? 3 : 1), 0); if ((!nook || clearly > nook.clearly) && findPath(world, start, { x, z })) nook = { x, z, phase: hide.range(0, TAU), clearly }; good++;      // the second side is the one the camera begins from
  }
  if (nook) for (let k = cards.length - 1; k >= 0; k--) if (cards[k].name.startsWith('tuft') && Math.hypot(cards[k].x - nook.x, cards[k].z - nook.z) < 1.3) cards.splice(k, 1);      // no grass grows through it
  return { T, world, base, camps, placeOf, cards, things, nook };
}

// ---------- the ground ----------
const vec = (h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };
export function makeGround({ world, camps, base }, ink, shared) {
  const n = world.N * world.pathRes, a = new Uint8Array(n * n * 4); for (let k = 0; k < n * n; k++) a.fill(Math.min(255, world.pathDist[k] * 40), k * 4, k * 4 + 4);
  const map = new THREE.DataTexture(a, n, n); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  const flat = (key) => NAMES.flatMap((p) => PLACES[p][key].map(vec)), at = NAMES.map((p) => camps.find((c) => c.place === p));
  const uniforms = { ...shared, ink: { value: ink }, pathMap: { value: map }, N: { value: world.N }, floorPaint: { value: flat('floor') }, pathPaint: { value: flat('path') }, leaf: { value: NAMES.map((p) => vec(PLACES[p].grass)) },
    camp: { value: at.map((c) => new THREE.Vector2(c?.x ?? -99, c?.z ?? -99)) }, mark: { value: new THREE.Vector4(0, 0, 9, 1) }, gems: { value: Array.from({ length: 4 }, () => new THREE.Vector3(0, 0, 0)) } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(140, 140).rotateX(-Math.PI / 2).translate(world.N / 2, 0, world.N / 2), new THREE.ShaderMaterial({ uniforms,
    vertexShader: 'varying vec2 g; varying float depth; void main() { vec4 w = modelMatrix * vec4(position, 1.); g = w.xz; vec4 v = viewMatrix * w; depth = -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: /* glsl */`
uniform sampler2D ink, pathMap; uniform float N, fogNear, fogFar; uniform vec3 fogInk, floorPaint[16], pathPaint[16], leaf[4], gems[4]; uniform vec2 camp[4]; uniform vec4 mark; varying vec2 g; varying float depth;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
vec3 dye(vec3 p[16], int k, float t) { t *= 3.; return t < 1. ? mix(p[k], p[k + 1], t) : t < 2. ? mix(p[k + 1], p[k + 2], t - 1.) : mix(p[k + 2], p[k + 3], t - 2.); }
void main() {
  vec2 torn = vec2(noise(g * 2.1), noise(g * 2.1 + 40.)) - .5;
  // whose country it is, the border torn like paper
  int own = ${NAMES.indexOf(base)}; float near = ${REACH.toFixed(1)}; vec2 q = g + torn * .7 + (vec2(noise(g * .33 + 9.), noise(g * .33 + 70.)) - .5) * 3.; for (int k = 0; k < 4; k++) { float l = distance(q, camp[k]); if (l < near) { near = l; own = k; } }
  float d = texture2D(pathMap, (g + torn * .6) / N).r * 6.375;
  vec3 f = texture2D(ink, g / vec2(7., 9.)).rgb, p = texture2D(ink, (g.yx + 3.) / vec2(6., 7.8)).rgb;
  vec3 c = mix(dye(floorPaint, own * 4, f.r), leaf[own], step(.5, f.b) * .9); c *= mix(1., .74, smoothstep(1.9, 2., d + torn.x * .8));      // off the path it is a tone darker: the eye stays on the way
  if (d < .86) c = floorPaint[own * 4] * .8; if (d < .76) c = dye(pathPaint, own * 4, p.g);
  for (int k = 0; k < 4; k++) if (gems[k].z > 0.) { float l = distance(g + torn * .16, gems[k].xy) / gems[k].z; if (l < 1.) c = mix(c, vec3(.93, .99, .96), l < .62 ? .82 : .4); }      // the crystal's light, two hard rings
  float m = length(g - mark.xy), ring = .86 - mark.z * 1.1; if (mark.z < .6 && abs(m - ring) < .07) c = mark.w > 0. ? vec3(1., .98, .9) : vec3(.88, .28, .16);
  gl_FragColor = vec4(mix(c, fogInk, smoothstep(fogNear, fogFar, depth)), 1.);
}` })); mesh.renderOrder = -10;
  return { mesh, uniforms };
}
