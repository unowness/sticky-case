// The shot's target as the rules see it: the fairground shooting booth (the owner, sheets 845 and 848, 2026-12-13).
// On a shot the target opens over the whole screen: the foe's black shadow, as on the fight's wall, under a striped
// awning. A grid lies over it; its rows are gallery lanes on rails. A tin hat rides one lane at a time, the lane drawn
// at random, left to right or right to left; the player cannot know which lane comes next. One tap fires one dart into
// the cell under the tin, and the number printed on that cell is the damage («где-то в опасные места, больше урон»).
// The interface draws the same grid from here (ui/target.js), so the picture never lies about the numbers.
//
// A sheet is shapes in target units: the chest at (0, 0), +y down the screen. The shapes are placeholders.

import { TUNING } from './tuning.js';

const c = (x, y, r) => ({ c: [x, y, r] });
const k = (x1, y1, x2, y2, r) => ({ k: [x1, y1, x2, y2, r] });
const p = (...pts) => ({ p: pts });
const FOOT = 12; // the body runs off the sheet's bottom edge: cut at the hips

// Each foe in a pose of its own, the chest at the centre, the shoulders about a unit out. `body` is the black shadow;
// `face` the Gardener's grin and lens (look only). `inner` and `marks` belong to the walking-marks target of earlier today
// and are no longer read.
const SHEETS = {
  // The Gardener, stooped: the head pushed forward under a crooked stovepipe hat in ivy, the shears held up across him,
  // open to the right. `face`: the grin and the lens, printed pale (look only).
  gardener: {
    body: [
      p([-0.6, -1.66], [0.08, -1.66], [0.16, -2.12], [-0.44, -2.2]), k(-0.82, -1.62, 0.28, -1.62, 0.06),
      c(-0.52, -2.0, 0.1), c(0.1, -1.9, 0.09), c(-0.1, -2.16, 0.08),
      c(-0.26, -1.4, 0.27), k(-0.22, -1.2, -0.05, -0.8, 0.13),
      k(-0.74, -0.68, 0.7, -0.6, 0.17),
      p([-0.8, -0.7], [0.76, -0.62], [0.64, 0.3], [0.56, FOOT], [-0.62, FOOT], [-0.7, 0.3]),
      k(-0.78, -0.6, -0.92, 0.2, 0.12), c(-0.86, 0.28, 0.14), k(0.72, -0.55, 0.55, 0.2, 0.12), c(0.46, 0.26, 0.14),
      k(-0.86, 0.28, 0.32, -0.32, 0.06), k(0.46, 0.26, 0.32, -0.32, 0.06),
      k(0.32, -0.32, 1.28, -1.42, 0.09), k(0.32, -0.32, 1.52, -1.0, 0.09),
    ],
    inner: [c(-0.26, -1.4, 0.19), k(-0.22, -1.25, -0.05, -0.7, 0.08), k(-0.3, -0.42, 0.3, -0.38, 0.3), k(0, -0.4, 0, FOOT, 0.42)],
    face: { grin: [-0.26, -1.42, 0.3], lens: [-0.14, -1.46, 0.06] },
    marks: [[-0.26, -1.25], [-0.12, -0.95], [-0.3, -0.3], [0.3, -0.3], [0, 0.2], [-0.25, 0.55], [0.25, 0.55], [0, 0.9],
      [-0.3, 1.25], [0.3, 1.25], [-0.62, -0.66], [0.6, -0.6], [-0.88, -0.1], [0.62, -0.05], [0.95, -0.85], [1.25, -1.3],
      [-0.25, -1.95], [-0.52, 0.95], [0.5, 0.95]],
  },
  // A stone snake reared up to strike: a coil of stones at the foot, a loop of its body round the heart, the neck rising
  // aside to a hood, a forked tongue out.
  snake: {
    wide: true,
    eye: [-0.42, -1.45], // guess: its critical cell, as the Gardener's lens
    body: [
      c(-0.95, 1.25, 0.42), c(-0.3, 1.4, 0.46), c(0.4, 1.35, 0.46), c(1.05, 1.15, 0.36),
      p([-1.4, 1.3], [1.45, 1.15], [1.45, FOOT], [-1.4, FOOT]),
      k(0.35, 0.55, 0.45, 1.05, 0.36), c(0.1, 0.05, 0.6), k(-0.1, -0.4, -0.45, -0.75, 0.3),
      k(-1.0, -0.85, -0.25, -0.85, 0.24), c(-0.55, -0.85, 0.38), k(-0.5, -1.35, -0.55, -0.85, 0.16), c(-0.5, -1.4, 0.28),
      k(-0.3, -1.3, 0.05, -1.27, 0.03), k(0.05, -1.27, 0.17, -1.36, 0.026), k(0.05, -1.27, 0.17, -1.18, 0.026),
    ],
    inner: [c(-0.5, -1.4, 0.19), k(-0.5, -1.4, -0.55, -0.85, 0.1), c(-0.55, -0.85, 0.26), k(-0.55, -0.85, 0.1, 0.05, 0.2), c(0.1, 0.05, 0.42),
      k(0.1, 0.05, 0.42, 1.0, 0.25), k(0.42, 1.0, 0, 1.4, 0.25)],
    marks: [[-0.5, -1.42], [-0.85, -0.85], [-0.3, -0.88], [-0.3, -0.55], [-0.3, 0.0], [0.5, 0.0], [0.1, -0.35], [0.1, 0.45],
      [0.42, 0.85], [-0.95, 1.25], [-0.3, 1.42], [0.4, 1.36], [1.05, 1.16], [-0.7, 1.8], [0.7, 1.8],
      // more along the hit zone: the neck and the loop round the heart (the conductor, 2026-12-13: too few hits)
      [-0.45, -1.1], [-0.42, -0.7], [-0.15, 0.25], [0.35, 0.25], [-0.1, -0.15], [0.3, 0.6], [0.25, 1.15]],
  },
  // A leaf giant: a hulk with a small head cocked aside between huge shoulders, one fist raised, the other arm hanging.
  giant: {
    wide: true,
    eye: [-0.12, -1.05], // guess: its critical cell, as the Gardener's lens
    body: [
      c(0, 0.15, 1.0), p([-1.0, 0.2], [1.0, 0.2], [0.9, FOOT], [-0.9, FOOT]),
      c(-0.95, -0.55, 0.5), c(1.0, -0.5, 0.52), c(-0.2, -1.0, 0.26),
      c(-0.55, -0.95, 0.24), c(0.55, -0.85, 0.22), c(-0.2, -1.3, 0.12),
      k(-1.15, -0.75, -1.25, -1.6, 0.24), c(-1.25, -1.75, 0.3),
      k(1.3, -0.4, 1.4, 0.7, 0.28), c(1.4, 0.9, 0.34),
    ],
    inner: [c(-0.2, -1.0, 0.18), k(-0.5, -0.55, 0.55, -0.55, 0.3), c(0, 0.1, 0.7), k(0, 0.3, 0, FOOT, 0.6)],
    marks: [[-0.2, -1.02], [-0.55, -0.95], [0.55, -0.85], [-0.95, -0.55], [1.0, -0.5], [-1.2, -1.2], [-1.25, -1.75],
      [1.35, 0.1], [1.4, 0.9], [-0.5, 0.0], [0.5, 0.0], [-0.55, 0.55], [0.55, 0.55], [0, 0.85], [-0.5, 1.3], [0.5, 1.3]],
  },
};
function segDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len)) : 0;
  return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
}
function inPoly(pts, x, y) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
// Is (x, y) inside any of the shapes?
export function inShapes(shapes, x, y) {
  for (const s of shapes) {
    if (s.c && Math.hypot(x - s.c[0], y - s.c[1]) <= s.c[2]) return true;
    if (s.k && segDist(x, y, ...s.k.slice(0, 4)) <= s.k[4]) return true;
    if (s.p && inPoly(s.p, x, y)) return true;
  }
  return false;
}

// How far the body reaches up and to either side (its foot runs off the bottom), for the grid to fit it.
function extent(shapes) {
  let top = 0, side = 0;
  for (const sh of shapes) {
    const pts = sh.c ? [[sh.c[0], sh.c[1], sh.c[2]]] : sh.k ? [[sh.k[0], sh.k[1], sh.k[4]], [sh.k[2], sh.k[3], sh.k[4]]] : sh.p.map(([x, y]) => [x, Math.min(y, 2), 0]);
    for (const [x, y, r] of pts) { top = Math.min(top, y - r); side = Math.max(side, Math.abs(x) + r); }
  }
  return { top, side };
}

// A foe's sheet: { body, face, eye, top, side }. `bodyScale` is 1: the shapes are no longer resized (the design system's
// sketch sketches/ds-d2-target/grid.html still reads it).
export function sheetOf(kind) {
  const src = SHEETS[kind] || SHEETS.gardener;
  return { body: src.body, face: src.face || null, eye: src.eye || null, bodyScale: 1, ...extent(src.body) };
}

// --- Damage by place -----------------------------------------------------------------------------------------------
// Each kind's body read as zones (the design system's draft for the Gardener, 2026-12-13; guess: the snake and the giant
// by the same reading of their shapes); what a zone is worth is in TUNING.fight.aim.grid.worth. The zone's name rides
// along for the special cells and quests to come (the owner: «сбей шляпу», «отстрели конечность»); their rules are not
// designed, nothing reads the names yet.
const ZONES = {
  gardener(x, y) {
    if (y < -1.66) return 'hat';
    if (Math.hypot(x + 0.26, y + 1.4) < 0.32) return 'head';
    if (y < -0.75 && Math.abs(x + 0.14) < 0.22) return 'throat';
    if (Math.hypot(x + 0.2, y + 0.3) < 0.3) return 'heart';
    if (x > 0.8 || x < -0.78) return 'limb';
    if (y < 0.25) return 'chest';
    if (y < 1.0) return 'belly';
    return 'hem';
  },
  snake(x, y) {
    if (Math.hypot(x + 0.5, y + 1.4) < 0.32) return 'head';
    if (y < -1.18) return 'tongue';
    if (Math.hypot(x - 0.1, y - 0.05) < 0.35) return 'heart';
    if (y < -0.45) return 'neck';
    if (y < 1.0) return 'coil';
    return 'tail';
  },
  giant(x, y) {
    if (Math.hypot(x + 0.2, y + 1.0) < 0.3) return 'head';
    if (Math.hypot(x, y - 0.1) < 0.35) return 'heart';
    if (x < -1.05 || x > 1.15) return 'limb';
    if (y < 0.3) return 'chest';
    if (y < 1.0) return 'belly';
    return 'hem';
  },
};

// --- The grid --------------------------------------------------------------------------------------------------------
// A foe's grid: `cols` x `rows` square cells of side `cell` (target units), from (x0, y0). Each cell holds the damage at
// its centre ({ value, zone }) or null where the dart misses the shadow. The lens cell is the one nearest the lens: ×2,
// that is `critTimes` times the sheet's best number (guess: the snake and the giant have one at the eye). `lanes`: the rows
// a lane runs (those that cross the shadow).
const grids = new Map();
export function gridOf(kind, T = TUNING) {
  if (grids.has(kind)) return grids.get(kind);
  const G = T.fight.aim.grid, sheet = sheetOf(kind), zoneAt = ZONES[kind] || ZONES.gardener;
  // As in the design system's drawing: the grid starts half a cell over the hat and is 1.73 tops tall, the figure half a
  // cell right of the grid's middle; what reaches past the sides is cut (the Gardener's shears). guess: a kind marked
  // `wide` (the snake's coil, the giant's arms) is shown whole across instead.
  const cell = Math.max((1.73 * -sheet.top) / G.rows, SHEETS[kind] && SHEETS[kind].wide ? (sheet.side + 0.05) / (G.cols / 2 - 0.5) : 0);
  const x0 = -(G.cols / 2 + 0.5) * cell, y0 = sheet.top - 0.5 * cell;
  const cells = [];
  let best = 0;
  for (let j = 0; j < G.rows; j++) {
    cells.push([]);
    for (let i = 0; i < G.cols; i++) {
      const x = x0 + (i + 0.5) * cell, y = y0 + (j + 0.5) * cell;
      const zone = inShapes(sheet.body, x, y) ? zoneAt(x, y) : null;
      cells[j].push(zone ? { value: G.worth[zone], zone } : null);
      if (zone) best = Math.max(best, G.worth[zone]);
    }
  }
  const critAt = sheet.face && sheet.face.lens ? sheet.face.lens : sheet.eye;
  if (critAt) {
    const [lx, ly] = critAt;
    let near = null;
    for (let j = 0; j < G.rows; j++) for (let i = 0; i < G.cols; i++) {
      if (!cells[j][i]) continue;
      const d = Math.hypot(x0 + (i + 0.5) * cell - lx, y0 + (j + 0.5) * cell - ly);
      if (!near || d < near.d) near = { i, j, d };
    }
    if (near) cells[near.j][near.i] = { value: best * T.fight.aim.critTimes, zone: 'lens', lens: true };
  }
  const lanes = [];
  for (let j = 0; j < G.rows; j++) if (cells[j].some(Boolean)) lanes.push(j);
  const grid = { kind, cols: G.cols, rows: G.rows, cell, x0, y0, cells, lanes, best };
  grids.set(kind, grid);
  return grid;
}

// What a dart in a cell does: its damage and the grade the rest of the game reacts to (sounds, the camera's cut, the
// card): the lens is critical; 3 and more a hit that puts the foe's blow off; 1-2 a graze; the hat (0) knocks the hat
// off and does nothing else; off the shadow a miss.
export function shotAt(grid, i, j) {
  const c = i >= 0 && i < grid.cols && grid.cells[j] ? grid.cells[j][i] : null;
  if (!c) return { damage: 0, grade: 'miss', zone: null };
  const grade = c.lens ? 'crit' : c.value >= 3 ? 'hit' : c.value > 0 ? 'graze' : 'hat';
  return { damage: c.value, grade, zone: c.zone };
}

// --- The tin hat's run -----------------------------------------------------------------------------------------------
// When the target opens, the lanes it will run are drawn from the fight's stream: `lanes` of them, each a row that crosses
// the shadow (never the same twice running) and a direction. Each lane takes `laneMs`; when the last one is run the dart
// flies wherever the tin is (guess: as the old window did).
export const aimWindowMs = (T = TUNING) => T.fight.aim.grid.lanes * T.fight.aim.grid.laneMs;
export function laneRun(grid, rng, T = TUNING) {
  const run = [];
  for (let k = 0; k < T.fight.aim.grid.lanes; k++) {
    let row;
    do row = grid.lanes[Math.floor(rng.next() * grid.lanes.length)]; while (grid.lanes.length > 1 && k > 0 && row === run[k - 1].row);
    run.push({ row, dir: rng.next() < 0.5 ? 1 : -1 });
  }
  return run;
}
// Where the tin is t seconds after the target opened: its lane, how far along (in columns, 0..cols), the cell under it.
export function tinAt(run, t, grid, T = TUNING) {
  const L = T.fight.aim.grid.laneMs / 1000, k = Math.min(run.length - 1, Math.floor(t / L)), f = Math.min(1, t / L - k);
  const lane = run[k], at = (lane.dir > 0 ? f : 1 - f) * grid.cols;
  return { row: lane.row, dir: lane.dir, at, i: Math.max(0, Math.min(grid.cols - 1, Math.floor(at))), lane: k };
}

// The average tap's odds on a grid (a tap at a uniform moment of a lane): the share of each grade and the mean damage.
// The roulette draws from the same, so it is as fair as an average tap.
const odds = new Map();
export function gridOdds(kind, T = TUNING) {
  if (odds.has(kind)) return odds.get(kind);
  const grid = gridOf(kind, T), out = { crit: 0, hit: 0, graze: 0, hat: 0, miss: 0, damage: 0 };
  let n = 0;
  for (const row of grid.lanes) for (let s = 0; s < 200; s++) {
    const shot = shotAt(grid, Math.floor(((s + 0.5) / 200) * grid.cols), row);
    out[shot.grade]++; out.damage += shot.damage; n++;
  }
  for (const key of Object.keys(out)) out[key] /= n;
  odds.set(kind, out);
  return out;
}

// The roulette: the landing cell is drawn like an average tap (a lane, a moment); a third miss in a row is never drawn.
// Then the tin hops over the grid, slowing, and stops there. guess: it brushes past the lens before a landing that is not
// critical, now and then.
export function rollRoulette(grid, rng, missesInARow, T = TUNING) {
  const R = T.fight.aim.roulette;
  let land;
  for (let tries = 0; tries < 50; tries++) {
    land = { row: grid.lanes[Math.floor(rng.next() * grid.lanes.length)], i: Math.floor(rng.next() * grid.cols) };
    if (!(missesInARow >= R.guardAfter && shotAt(grid, land.i, land.row).grade === 'miss')) break;
  }
  const lens = [];
  for (const row of grid.lanes) grid.cells[row].forEach((c, i) => { if (c && c.lens) lens.push({ row, i }); });
  const path = [], at = [];
  let t = 0;
  for (let k = 0; k < R.steps; k++) {
    const last = k === R.steps - 1;
    let cell = last ? land : { row: grid.lanes[Math.floor(rng.next() * grid.lanes.length)], i: Math.floor(rng.next() * grid.cols) };
    if (!last && k === R.steps - 2 && lens.length && shotAt(grid, land.i, land.row).grade !== 'crit' && rng.chance(R.tease)) cell = lens[0];
    path.push(cell); at.push(t);
    t += (R.firstMs + (R.lastMs - R.firstMs) * (k / (R.steps - 1)) ** 2) / 1000;
  }
  return { path, at, land, done: t };
}
// The roulette's cell at time t.
export function rouletteCell(roll, t) {
  let k = 0;
  while (k + 1 < roll.at.length && roll.at[k + 1] <= t) k++;
  return roll.path[k];
}

// --- The throw (the owner, 2026-12-13: «механика зажать, отпустить, подкрутить… как в бейсбольных играх, когда питчер
// выбирает направление, куда кинуть… надо, чтобы как-то от скилла зависел успех») ------------------------------------------
// guess: while the hand is held, the aim swings left and right across the foe; letting go picks where it flies; the
// finger dragged sideways while holding puts spin on it, bending the flight by up to `spinReach`. 0 is dead on the foe.
const SWING_PHASE = 0.9;
export function swingAt(t, T = TUNING) {
  return Math.sin(2 * Math.PI * T.fight.throw.swing * t + SWING_PHASE);
}
// When the swing first passes dead over the foe (seconds after the hold starts).
export const swingCrossing = (T = TUNING) => (Math.PI - SWING_PHASE) / (2 * Math.PI * T.fight.throw.swing);
// How far from dead on each grade reaches for a thing (a wide thing widens every band).
export function throwBands(item, T = TUNING) {
  const B = T.fight.throw.bands, k = (T.fight.throw.items[item] || {}).wide || 1;
  return { crit: B.crit * k, hit: B.hit * k, graze: B.graze * k };
}
export function throwLanding(t, spin, T = TUNING) {
  const W = T.fight.throw, s = Math.max(-1, Math.min(1, spin || 0));
  return swingAt(t, T) + s * W.spinReach;
}
export function throwGrade(landing, item, T = TUNING) {
  const B = throwBands(item, T), d = Math.abs(landing);
  return d <= B.crit ? 'crit' : d <= B.hit ? 'hit' : d <= B.graze ? 'graze' : 'miss';
}
