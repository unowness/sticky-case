// The stone forest's space: relief, paths, boulder piles, trees, grass, flowers, crystals, enemy camps, and the walk
// grid that says where the hero can stand. Pure data from one seed; no drawing, no DOM (AGENTS.md, Architecture 1).
//
// The half-body rule (the owner's words in DECISIONS.md): a rock that fills the band of the body above half its height
// blocks the cell; a lower rock is walked over, and the hero stands on its top.

import { stream } from './rng.js';
import { TUNING } from './tuning.js';

const TAU = Math.PI * 2;

// ---------- noise ----------
export function valueNoise(rng, cells) {
  const n = cells + 2;
  const lattice = new Float32Array(n * n);
  for (let i = 0; i < lattice.length; i++) lattice[i] = rng.next();
  const smooth = (t) => t * t * (3 - 2 * t);
  return function at(u, v) { // u, v in lattice units
    const i = Math.floor(u), j = Math.floor(v);
    const fu = smooth(u - i), fv = smooth(v - j);
    const g = (a, b) => lattice[Math.min(n - 1, Math.max(0, b)) * n + Math.min(n - 1, Math.max(0, a))];
    const top = g(i, j) * (1 - fu) + g(i + 1, j) * fu;
    const bottom = g(i, j + 1) * (1 - fu) + g(i + 1, j + 1) * fu;
    return top * (1 - fv) + bottom * fv;
  };
}

function segmentDistance(px, pz, a, b) {
  const dx = b.x - a.x, dz = b.z - a.z;
  const len2 = dx * dx + dz * dz || 1;
  let t = ((px - a.x) * dx + (pz - a.z) * dz) / len2;
  t = Math.max(0, Math.min(1, t));
  const x = a.x + dx * t - px, z = a.z + dz * t - pz;
  return Math.sqrt(x * x + z * z);
}

// ---------- queries other layers use ----------
export function groundHeight(world, x, z) {
  const N = world.N;
  const cx = Math.max(0, Math.min(N - 1e-4, x)), cz = Math.max(0, Math.min(N - 1e-4, z));
  const i = Math.floor(cx), j = Math.floor(cz), fx = cx - i, fz = cz - j;
  const H = world.H, w = N + 1;
  const a = H[j * w + i], b = H[j * w + i + 1], c = H[(j + 1) * w + i], d = H[(j + 1) * w + i + 1];
  return (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz;
}

export function pathDistance(world, x, z) {
  const r = world.pathRes, n = world.N * r;
  const i = Math.max(0, Math.min(n - 1, Math.floor(x * r))), j = Math.max(0, Math.min(n - 1, Math.floor(z * r)));
  return world.pathDist[j * n + i];
}

// A rock's top and bottom above the ground at (x, z), or null when (x, z) is outside it. `grow` widens the footprint.
function rockSpan(world, rock, x, z, grow = 0) {
  const dx = (x - rock.x) / (rock.rx + grow), dz = (z - rock.z) / (rock.rz + grow);
  const d = dx * dx + dz * dz;
  if (d >= 1) return null;
  const half = rock.ry * Math.sqrt(1 - Math.min(1, (x - rock.x) ** 2 / rock.rx ** 2 + (z - rock.z) ** 2 / rock.rz ** 2));
  const ground = groundHeight(world, x, z);
  return { top: rock.cy + half - ground, bottom: rock.cy - half - ground };
}

// Where the hero's feet are at (x, z): the ground, or the top of a low rock he walks over.
export function standHeight(world, x, z) {
  const ground = groundHeight(world, x, z);
  const i = Math.floor(x), j = Math.floor(z);
  if (i < 0 || j < 0 || i >= world.N || j >= world.N) return ground;
  let lift = 0;
  for (const id of world.lowRocksByCell[j * world.N + i] || []) {
    const span = rockSpan(world, world.rocks[id], x, z);
    if (span && span.top > lift) lift = span.top;
  }
  return ground + lift;
}

// The half-body rule for one rock and one cell: the rock blocks when, at the point of the cell's inner square nearest
// its middle, it fills the band of the body between half its height and the top of the head.
export function rockBlocks(world, rock, i, j, T = TUNING) {
  const inset = 0.15;
  const x = Math.max(i + inset, Math.min(i + 1 - inset, rock.x));
  const z = Math.max(j + inset, Math.min(j + 1 - inset, rock.z));
  const span = rockSpan(world, rock, x, z, T.hero.radius * 0.5);
  return !!span && span.top > world.stepOver && span.bottom < T.hero.height;
}

export function cellIndex(world, x, z) {
  const i = Math.floor(x), j = Math.floor(z);
  if (i < 0 || j < 0 || i >= world.N || j >= world.N) return -1;
  return j * world.N + i;
}

export function isWalkable(world, x, z) {
  const c = cellIndex(world, x, z);
  return c >= 0 && !world.blocked[c];
}

// ---------- generation ----------
export function makeWorld(seed = TUNING.seed, T = TUNING) {
  const N = T.world.size;
  const rng = (name) => stream(seed, 'world.' + name);
  const centre = { x: N / 2, z: N / 2 };
  const world = {
    seed, N,
    H: new Float32Array((N + 1) * (N + 1)),
    paths: [], rocks: [], trees: [], grass: [], flowers: [], crystals: [], camps: [],
    blocked: new Uint8Array(N * N),
    blockReason: new Uint8Array(N * N), // 0 open, 1 edge, 2 rock, 3 tree
    lowRocksByCell: new Array(N * N),
    pathRes: 2, pathDist: null,
    start: null,
    stepOver: T.hero.height * T.rules.stepOverFraction,
  };

  // 1. Landmarks: the three most interesting spots, spread around the centre. Each gets a crystal.
  const lr = rng('landmarks');
  const kinds = ['tower', 'grove', 'gate'];
  const turn0 = lr.range(0, TAU);
  const landmarks = kinds.map((kind, k) => {
    const a = turn0 + (k * TAU) / kinds.length + lr.range(-0.3, 0.3);
    const d = N * lr.range(0.28, 0.33);
    return { kind, x: centre.x + Math.cos(a) * d, z: centre.z + Math.sin(a) * d, angle: a };
  });

  // 2. Relief: two octaves of value noise, a rise under the gate, a hollow under the grove.
  const hillA = valueNoise(rng('relief.a'), Math.ceil(N / T.world.reliefCell));
  const hillB = valueNoise(rng('relief.b'), Math.ceil((N * 2) / T.world.reliefCell));
  for (let j = 0; j <= N; j++) {
    for (let i = 0; i <= N; i++) {
      let h = hillA(i / T.world.reliefCell, j / T.world.reliefCell) * 0.75 + hillB((i * 2) / T.world.reliefCell, (j * 2) / T.world.reliefCell) * 0.25;
      h *= T.world.relief;
      for (const m of landmarks) {
        const d2 = (i - m.x) ** 2 + (j - m.z) ** 2;
        if (m.kind === 'gate') h += 0.9 * Math.exp(-d2 / 30);
        if (m.kind === 'grove') h -= 0.35 * Math.exp(-d2 / 18);
      }
      world.H[j * (N + 1) + i] = h;
    }
  }

  // 3. The start: near the centre.
  const sr = rng('start');
  world.start = { x: centre.x + sr.range(-1.5, 1.5), z: centre.z + sr.range(-1.5, 1.5) };

  // 4. Paths: the start to each landmark, and one between two landmarks. Wandering lines, smoothed twice.
  const pr = rng('paths');
  const wander = (a, b, stopShort) => {
    const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
    const end = { x: b.x - (dx / len) * stopShort, z: b.z - (dz / len) * stopShort };
    const nx = -dz / len, nz = dx / len;
    let pts = [{ x: a.x, z: a.z }];
    const K = 7;
    for (let k = 1; k < K; k++) {
      const t = k / K, off = pr.range(-1, 1) * len * 0.11;
      pts.push({ x: a.x + (end.x - a.x) * t + nx * off, z: a.z + (end.z - a.z) * t + nz * off });
    }
    pts.push(end);
    for (let pass = 0; pass < 2; pass++) { // Chaikin
      const out = [pts[0]];
      for (let k = 0; k < pts.length - 1; k++) {
        const p = pts[k], q = pts[k + 1];
        out.push({ x: p.x * 0.75 + q.x * 0.25, z: p.z * 0.75 + q.z * 0.25 }, { x: p.x * 0.25 + q.x * 0.75, z: p.z * 0.25 + q.z * 0.75 });
      }
      out.push(pts[pts.length - 1]);
      pts = out;
    }
    return pts;
  };
  for (const m of landmarks) world.paths.push(wander(world.start, m, m.kind === 'grove' ? 0 : 2.2));
  world.paths.push(wander(landmarks[0], landmarks[1], 2.5));

  const r = world.pathRes, pn = N * r;
  world.pathDist = new Float32Array(pn * pn);
  for (let j = 0; j < pn; j++) {
    for (let i = 0; i < pn; i++) {
      const x = (i + 0.5) / r, z = (j + 0.5) / r;
      let best = 1e9;
      for (const line of world.paths) for (let k = 0; k < line.length - 1; k++) best = Math.min(best, segmentDistance(x, z, line[k], line[k + 1]));
      world.pathDist[j * pn + i] = best;
    }
  }

  // 5. Rocks. Each rock is a squashed ball: centre (x, cy, z) and radii (rx, ry, rz).
  const addRock = (x, z, rx, ry, rz, cy, tag) => {
    const rock = { id: world.rocks.length, x, z, rx, ry, rz, cy, rotY: 0, tag };
    world.rocks.push(rock);
    return rock;
  };
  const restOn = (x, z, ry) => groundHeight(world, x, z) + ry * 0.45; // half sunk into the ground
  const stack = (below, rng2, rx, ry, rz, tag) => {
    const x = below.x + rng2.range(-0.3, 0.3) * below.rx, z = below.z + rng2.range(-0.3, 0.3) * below.rz;
    return addRock(x, z, rx, ry, rz, below.cy + below.ry * 0.85 + ry * 0.55, tag);
  };
  const rr = rng('rocks');
  for (const m of landmarks) {
    const toStart = Math.atan2(world.start.z - m.z, world.start.x - m.x);
    if (m.kind === 'tower') {
      let base = addRock(m.x, m.z, 1.7, 1.1, 1.5, restOn(m.x, m.z, 1.1), 'tower');
      addRock(m.x + 1.6, m.z - 0.8, 0.9, 0.7, 0.8, restOn(m.x + 1.6, m.z - 0.8, 0.7), 'tower');
      for (const [rx, ry] of [[1.3, 0.95], [1.0, 0.75], [0.7, 0.55]]) base = stack(base, rr, rx, ry, rx * 0.9, 'tower');
      m.crystal = { x: m.x + Math.cos(toStart) * 2.9, z: m.z + Math.sin(toStart) * 2.9, lift: 2.6 };
    }
    if (m.kind === 'gate') {
      const side = toStart + Math.PI / 2;
      for (const s of [-1, 1]) {
        const x = m.x + Math.cos(side) * 1.35 * s, z = m.z + Math.sin(side) * 1.35 * s;
        const low = addRock(x, z, 0.65, 0.85, 0.6, restOn(x, z, 0.85), 'gate');
        stack(low, rr, 0.55, 0.6, 0.5, 'gate');
      }
      const top = world.rocks[world.rocks.length - 1];
      const lintel = addRock(m.x, m.z, 1.95, 0.42, 0.62, top.cy + top.ry * 0.7, 'gate');
      lintel.rotY = -side; // along the line between the pillars
      m.crystal = { x: m.x + Math.cos(toStart) * 1.6, z: m.z + Math.sin(toStart) * 1.6, lift: T.poi.floatHeight };
    }
    if (m.kind === 'grove') {
      m.crystal = { x: m.x, z: m.z, lift: T.poi.floatHeight + 0.3 };
      for (let k = 0; k < 3; k++) {
        const a = rr.range(0, TAU), d = rr.range(1.6, 2.6), rx = rr.range(0.25, 0.4);
        const x = m.x + Math.cos(a) * d, z = m.z + Math.sin(a) * d;
        addRock(x, z, rx, rx * 0.6, rx * 0.9, restOn(x, z, rx * 0.6), 'grove');
      }
    }
  }

  const farFrom = (x, z, list, d) => list.every((p) => (p.x - x) ** 2 + (p.z - z) ** 2 > d * d);
  const inside = (x, z, m) => x > m && z > m && x < N - m && z < N - m;
  const piles = [];
  for (let tries = 0; piles.length < T.forest.piles && tries < 4000; tries++) {
    const x = rr.range(0, N), z = rr.range(0, N);
    const rx = rr.range(0.8, 1.7);
    if (!inside(x, z, T.world.margin + 1)) continue;
    if (pathDistance(world, x, z) < Math.max(rx + 0.9, T.forest.pileClear)) continue;
    if (!farFrom(x, z, [world.start], T.forest.startClear) || !farFrom(x, z, landmarks, 6) || !farFrom(x, z, piles, 3.2)) continue;
    piles.push({ x, z });
    let base = addRock(x, z, rx, rx * rr.range(0.55, 0.8), rx * rr.range(0.7, 1.05), 0, 'pile');
    base.cy = restOn(x, z, base.ry);
    base.rotY = rr.range(0, TAU);
    const up = rr.int(0, 2);
    for (let k = 0; k < up; k++) {
      const s = rr.range(0.55, 0.8);
      base = stack(base, rr, base.rx * s, base.ry * s, base.rz * s, 'pile');
      base.rotY = rr.range(0, TAU);
    }
    const around = rr.int(1, 3);
    for (let k = 0; k < around; k++) {
      const a = rr.range(0, TAU), d = rx + rr.range(0.2, 0.7), sx = x + Math.cos(a) * d, sz = z + Math.sin(a) * d;
      if (pathDistance(world, sx, sz) < 1.1) continue;
      const small = rr.range(0.3, 0.75);
      const rock = addRock(sx, sz, small, small * rr.range(0.5, 0.8), small * rr.range(0.7, 1), 0, 'pile');
      rock.cy = restOn(sx, sz, rock.ry);
      rock.rotY = rr.range(0, TAU);
    }
  }
  for (let k = 0, tries = 0; k < T.forest.looseRocks && tries < 3000; tries++) {
    const x = rr.range(0, N), z = rr.range(0, N);
    if (!inside(x, z, T.world.margin)) continue;
    if (pathDistance(world, x, z) < T.forest.looseClear || !farFrom(x, z, [world.start], T.forest.startClear - 2)) continue;
    // Mostly low stones; one in five reaches the knee and above, so the rule is seen at work.
    const tall = rr.chance(0.2);
    const ry = tall ? rr.range(0.55, 0.75) : rr.range(0.12, 0.38);
    const rx = ry * rr.range(1.1, 1.7);
    const rock = addRock(x, z, rx, ry, rx * rr.range(0.7, 1), 0, 'loose');
    rock.cy = restOn(x, z, ry);
    rock.rotY = rr.range(0, TAU);
    k++;
  }

  // 6. The walk grid: the edge, then rocks by the half-body rule.
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const m = T.world.margin;
    if (i < m || j < m || i >= N - m || j >= N - m) { world.blocked[j * N + i] = 1; world.blockReason[j * N + i] = 1; }
  }
  for (const rock of world.rocks) {
    const x0 = Math.floor(rock.x - rock.rx - 1), x1 = Math.ceil(rock.x + rock.rx + 1);
    const z0 = Math.floor(rock.z - rock.rz - 1), z1 = Math.ceil(rock.z + rock.rz + 1);
    for (let j = Math.max(0, z0); j < Math.min(N, z1); j++) for (let i = Math.max(0, x0); i < Math.min(N, x1); i++) {
      const c = j * N + i, x = i + 0.5, z = j + 0.5;
      if (rockBlocks(world, rock, i, j)) {
        world.blocked[c] = 1;
        if (!world.blockReason[c]) world.blockReason[c] = 2;
      }
      // Low rocks the hero may stand on: listed per cell so standHeight looks at a few, not all.
      if ((x - rock.x) ** 2 / (rock.rx + 0.8) ** 2 + (z - rock.z) ** 2 / (rock.rz + 0.8) ** 2 < 1) {
        const top = rock.cy + rock.ry - groundHeight(world, rock.x, rock.z);
        if (top <= world.stepOver + 0.05) (world.lowRocksByCell[c] ||= []).push(rock.id);
      }
    }
  }
  world.rocks.forEach((rock) => { rock.top = rock.cy + rock.ry - groundHeight(world, rock.x, rock.z); rock.low = rock.top <= world.stepOver; });

  // 7. Trees: a density noise leaves clearings; trees keep off rocks and the landmarks, and off the open field along the
  // paths and round the start, thickening only past its edge.
  const tr = rng('trees');
  const density = valueNoise(rng('density'), 6);
  const treeOk = (x, z) => {
    if (!inside(x, z, 1)) return false;
    if (pathDistance(world, x, z) < T.forest.clearing) return false;
    const c = cellIndex(world, x, z);
    if (c < 0 || world.blockReason[c] === 2) return false;
    for (const rock of world.rocks) if ((rock.x - x) ** 2 + (rock.z - z) ** 2 < (rock.rx + 0.5) ** 2) return false;
    return farFrom(x, z, [world.start], T.forest.startClear) && farFrom(x, z, world.trees, T.forest.treeSpacing);
  };
  const addTree = (x, z, kind, height) => {
    world.trees.push({ id: world.trees.length, x, z, kind, height, lean: tr.range(-0.08, 0.08), turn: tr.range(0, TAU), girth: tr.range(0.85, 1.2) });
    const c = cellIndex(world, x, z);
    if (c >= 0) { world.blocked[c] = 1; world.blockReason[c] = 3; }
  };
  for (const m of landmarks) if (m.kind === 'grove') {
    const ring = 9, gapAt = Math.atan2(world.start.z - m.z, world.start.x - m.x);
    for (let k = 0; k < ring; k++) {
      const a = gapAt + Math.PI / ring + (k * TAU) / ring;
      if (Math.abs(Math.atan2(Math.sin(a - gapAt), Math.cos(a - gapAt))) < 0.6) continue; // the way in
      addTree(m.x + Math.cos(a) * 4.4, m.z + Math.sin(a) * 4.4, 'tiers', tr.range(6.5, 8));
    }
  }
  for (let tries = 0; world.trees.length < T.forest.trees && tries < 8000; tries++) {
    const x = tr.range(0, N), z = tr.range(0, N);
    if (density(x / (N / 6), z / (N / 6)) < T.forest.clearingCut) continue;
    if (!farFrom(x, z, landmarks, 5.2) || !treeOk(x, z)) continue;
    const edge = (pathDistance(world, x, z) - T.forest.clearing) / T.forest.clearingEdge; // 0 at the field's edge, 1 past it
    if (edge < 1 && !tr.chance(edge)) continue;
    addTree(x, z, tr.chance(0.55) ? 'tiers' : 'umbrella', tr.range(3.6, 6.8));
  }

  // 8. Grass and flowers: look only, but seeded so the forest is the same every time.
  const gr = rng('grass');
  for (let tries = 0; world.grass.length < T.forest.grass && tries < 20000; tries++) {
    const x = gr.range(1, N - 1), z = gr.range(1, N - 1);
    const p = pathDistance(world, x, z);
    if (p < 0.55) continue;
    if (p < 1.2 && gr.chance(0.4)) continue;
    world.grass.push({ x, z, s: gr.range(0.6, 1.25), turn: gr.range(0, TAU), tone: gr.next() });
  }
  const fr = rng('flowers');
  for (const m of landmarks) if (m.kind === 'grove') for (let k = 0; k < 40; k++) {
    const a = fr.range(0, TAU), d = Math.sqrt(fr.next()) * 3.4;
    world.flowers.push({ x: m.x + Math.cos(a) * d, z: m.z + Math.sin(a) * d, colour: fr.int(0, 3), s: fr.range(0.8, 1.2) });
  }
  for (let tries = 0; world.flowers.length < T.forest.flowers && tries < 6000; tries++) {
    const x = fr.range(2, N - 2), z = fr.range(2, N - 2), p = pathDistance(world, x, z);
    if (p < 0.9 || p > 3) continue;
    world.flowers.push({ x, z, colour: fr.int(0, 3), s: fr.range(0.7, 1.1) });
  }

  // 9. Crystals: one at each landmark, with the walkable spot the hero opens it from.
  landmarks.forEach((m, k) => {
    const spot = nearestOpen(world, m.crystal.x, m.crystal.z);
    world.crystals.push({ id: 'poi-' + m.kind, kind: m.kind, x: m.crystal.x, z: m.crystal.z, lift: m.crystal.lift, stand: spot, landmark: { x: m.x, z: m.z }, order: k });
  });
  world.landmarks = landmarks;

  // 10. Enemy camps: away from the start and the crystals, on open ground.
  const er = rng('camps');
  for (let g = 0; g < T.enemies.groups.length; g++) {
    for (let tries = 0; tries < 2000; tries++) {
      const x = er.range(6, N - 6), z = er.range(6, N - 6);
      if (!farFrom(x, z, [world.start], 9) || !farFrom(x, z, world.crystals, 5) || !farFrom(x, z, world.camps, 9)) continue;
      if (!isWalkable(world, x, z)) continue;
      world.camps.push({ id: 'camp-' + g, x, z, group: T.enemies.groups[g] });
      break;
    }
  }

  return world;
}

// The open cell nearest to (x, z), searched outward ring by ring; returns its centre.
export function nearestOpen(world, x, z) {
  const N = world.N, i0 = Math.floor(x), j0 = Math.floor(z);
  for (let r = 0; r < N; r++) {
    let best = null, bestD = 1e9;
    for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) {
      if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue;
      if (i < 0 || j < 0 || i >= N || j >= N || world.blocked[j * N + i]) continue;
      const d = (i + 0.5 - x) ** 2 + (j + 0.5 - z) ** 2;
      if (d < bestD) { bestD = d; best = { x: i + 0.5, z: j + 0.5 }; }
    }
    if (best) return best;
  }
  return null;
}
