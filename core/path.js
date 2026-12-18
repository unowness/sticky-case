// Finding a way on the walk grid: A* over cells (8 directions, no cutting a blocked corner), then string-pulled so
// the hero walks straight lines between turns instead of a staircase.

import { nearestOpen } from './world.js';

const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];

function open(world, i, j) {
  return i >= 0 && j >= 0 && i < world.N && j < world.N && !world.blocked[j * world.N + i];
}

// Cells from (sx, sz) to (tx, tz) as a list of cell centres, or null if there is no way.
export function findCells(world, sx, sz, tx, tz) {
  const N = world.N;
  const si = Math.floor(sx), sj = Math.floor(sz), ti = Math.floor(tx), tj = Math.floor(tz);
  if (!open(world, ti, tj)) return null;
  const start = sj * N + si, goal = tj * N + ti;
  const g = new Float32Array(N * N).fill(Infinity);
  const from = new Int32Array(N * N).fill(-1);
  const closed = new Uint8Array(N * N);
  const heap = []; // [f, cell]
  const push = (f, c) => {
    heap.push([f, c]);
    for (let k = heap.length - 1; k > 0;) {
      const p = (k - 1) >> 1;
      if (heap[p][0] <= heap[k][0]) break;
      [heap[p], heap[k]] = [heap[k], heap[p]];
      k = p;
    }
  };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      for (let k = 0; ;) {
        const l = 2 * k + 1, r = l + 1;
        let m = k;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === k) break;
        [heap[m], heap[k]] = [heap[k], heap[m]];
        k = m;
      }
    }
    return top;
  };
  const h = (i, j) => {
    const dx = Math.abs(i - ti), dz = Math.abs(j - tj);
    return Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz);
  };
  g[start] = 0;
  push(h(si, sj), start);
  while (heap.length) {
    const [, c] = pop();
    if (closed[c]) continue;
    closed[c] = 1;
    if (c === goal) break;
    const i = c % N, j = (c / N) | 0;
    for (const [di, dj, cost] of DIRS) {
      const ni = i + di, nj = j + dj;
      if (!open(world, ni, nj)) continue;
      if (di && dj && (!open(world, i + di, j) || !open(world, i, j + dj))) continue;
      const n = nj * N + ni;
      const ng = g[c] + cost;
      if (ng < g[n]) { g[n] = ng; from[n] = c; push(ng + h(ni, nj), n); }
    }
  }
  if (from[goal] === -1 && goal !== start) return null;
  const cells = [];
  for (let c = goal; c !== -1; c = from[c]) cells.push({ x: (c % N) + 0.5, z: ((c / N) | 0) + 0.5 });
  return cells.reverse();
}

// True when a straight walk from a to b stays on open cells, with the body's width on both sides.
export function clearLine(world, a, b, halfWidth = 0.28) {
  const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
  if (len < 1e-6) return true;
  const nx = -dz / len, nz = dx / len, steps = Math.ceil(len / 0.2);
  for (let k = 0; k <= steps; k++) {
    const t = k / steps, x = a.x + dx * t, z = a.z + dz * t;
    for (const s of [-halfWidth, 0, halfWidth]) if (!open(world, Math.floor(x + nx * s), Math.floor(z + nz * s))) return false;
  }
  return true;
}

// The way from the hero to a tapped point: the nearest open cell if the point is blocked, then straight lines.
// Returns { points, end } or null when nothing is reachable.
export function findPath(world, from, to) {
  let target = { x: to.x, z: to.z };
  if (!open(world, Math.floor(target.x), Math.floor(target.z))) {
    target = nearestOpen(world, to.x, to.z);
    if (!target) return null;
  }
  const cells = findCells(world, from.x, from.z, target.x, target.z);
  if (!cells) return null;
  cells[cells.length - 1] = { x: target.x, z: target.z };
  const points = [];
  let anchor = { x: from.x, z: from.z };
  for (let k = 1; k < cells.length; k++) {
    if (!clearLine(world, anchor, cells[k])) {
      anchor = cells[k - 1];
      points.push(anchor);
    }
  }
  points.push(cells[cells.length - 1]);
  return { points, end: target };
}
