// The pixel things of the fight's simple interface (ui/simplehud.js), drawn on ACID's own pixel grid
// (TUNING.render.acid.pixel points a pixel), so the television, the drum, the flask and the bomb have the texel size of
// the figures on the stage. A thing is a small canvas shown with nearest pixels. Every function takes the inks `I`
// (palette SIMPLE.acid, plus the look's background `back` and the hero's ramp `hero`); the coordinates are the drawing.
// Picked on sheet 909 (A ON THE FOE), drawn by the Game UI Team's pass 1 (sketches/acid-hud/).

import { TUNING } from '../core/tuning.js';

export const PX = TUNING.render.acid.pixel;

export function pixelCanvas(w, h, className) {
  const c = document.createElement('canvas');
  if (className) c.className = className;
  c.width = w; c.height = h;
  c.style.width = w * PX + 'px'; c.style.height = h * PX + 'px';
  return c;
}
// A pixel canvas whose width changes with what it shows (a count of digits, of fuse cells).
export function fitWidth(c, w) {
  if (c.width !== w) { c.width = w; c.style.width = w * PX + 'px'; }
}

const dot = (g, x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
function disc(g, cx, cy, r, col) {
  g.fillStyle = col;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
    if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) g.fillRect(x, y, 1, 1);
  }
}
function ring(g, cx, cy, r, col, width = 1) {
  g.fillStyle = col;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
    const d = Math.sqrt((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2);
    if (d <= r && d > r - width) g.fillRect(x, y, 1, 1);
  }
}

// The hero's television (Pizza Tower's, where ours came from): a grey set on two feet with two antennae. On its screen
// the drawing rule, black draws and colour lights: the hero as a dark figure in a grey fedora and a steel trench over
// the fight's own field. No face: his feelings show where a face would be. calm: a cigarette; sweat: two wide eyes and
// two drops; hit: crosses, the picture knocked aside and torn by static; gloat: the hat pulled down, a crooked grin.
export const TV_W = 28, TV_H = 25;
export function drawTv(c, mood, frame, I) {
  const g = c.getContext('2d'), shade = I.hero[0], light = I.hero[2], hat = I.bezel, coat = I.steel;
  g.clearRect(0, 0, TV_W, TV_H);
  for (const [x, y] of [[11, 3], [10, 2], [9, 1], [8, 0], [16, 3], [17, 2], [18, 1], [19, 0]]) dot(g, x, y, I.ground);
  dot(g, 0, 4, I.ground, TV_W, 19);
  dot(g, 1, 5, I.bezel, TV_W - 2, 17);
  dot(g, 3, 23, I.ground, 3, 2); dot(g, 22, 23, I.ground, 3, 2);
  dot(g, 2, 6, I.ground, 21, 15);                                           // the screen's black edge
  dot(g, 24, 8, I.ground, 2, 2); dot(g, 24, 12, I.ground, 2, 2);            // the knobs
  for (const y of [16, 18]) dot(g, 23, y, I.ground, 3, 1);                  // the grille
  // the screen: the fight's field, a sparse grid of its dark ink drifting a pixel a frame
  const sx = 3, sy = 7, sw = 19, sh = 13, drift = frame % 5;
  dot(g, sx, sy, I.back[1], sw, sh);
  for (let x = drift; x < sw; x += 5) dot(g, sx + x, sy, I.back[0], 1, sh);
  for (let y = drift; y < sh; y += 5) dot(g, sx, sy + y, I.back[0], sw, 1);
  const ox = sx + (mood === 'hit' ? 1 : 0), oy = sy, d = mood === 'gloat' ? 1 : 0;
  dot(g, ox + 1, oy + 10, coat, 17, 3);                                     // the trench's shoulders
  dot(g, ox + 4, oy + 9, coat, 3, 1); dot(g, ox + 12, oy + 9, coat, 3, 1);  // the collar up
  dot(g, ox + 8, oy + 10, shade, 3, 1); dot(g, ox + 9, oy + 11, shade, 1, 1);
  dot(g, ox + 7, oy + 9, shade, 5, 1);                                      // the neck
  dot(g, ox + 6, oy + 5 + d, shade, 7, 4 - d);                              // the head: no face
  dot(g, ox + 6, oy + 1 + d, hat, 7, 2); dot(g, ox + 9, oy + 1 + d, I.back[1]); // the crown, pinched
  dot(g, ox + 6, oy + 3 + d, shade, 7, 1);                                  // the band
  dot(g, ox + 3, oy + 4 + d, hat, 13, 1);                                   // the brim
  if (mood === 'calm') { dot(g, ox + 11, oy + 8, light, 4, 1); dot(g, ox + 15, oy + 8, I.warm); }
  if (mood === 'sweat') {
    dot(g, ox + 7, oy + 5, light, 2, 2); dot(g, ox + 10, oy + 5, light, 2, 2);
    dot(g, ox + 4, oy + 6, light, 1, 2); dot(g, ox + 14, oy + 5, light, 1, 2);
    dot(g, ox + 12, oy + 9, light, 2, 1);                                   // the cigarette droops
  }
  if (mood === 'hit') {
    for (const ex of [6, 10]) for (const [dx, dy] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) dot(g, ox + ex + dx, oy + 5 + dy, light);
    for (const y of [2, 7, 11]) for (let x = 0; x < sw; x++) if ((x * 7 + y * 3 + frame) % 5 < 2) dot(g, sx + x, sy + y, light);
  }
  if (mood === 'gloat') {
    dot(g, ox + 7, oy + 7, light, 4, 1); dot(g, ox + 11, oy + 6, light);
    dot(g, ox + 12, oy + 7, light); dot(g, ox + 13, oy + 6, light); dot(g, ox + 14, oy + 5, light); dot(g, ox + 15, oy + 4, I.warm);
  }
}

// The revolver's drum, seen from its end: six chambers, a loaded one shows the red sucker of its dart.
export const DRUM = 18;
export function drawDrum(c, darts, cylinder, I) {
  const g = c.getContext('2d'), m = DRUM / 2;
  g.clearRect(0, 0, DRUM, DRUM);
  disc(g, m, m, 8.7, I.steel);
  ring(g, m, m, 8.7, I.bezel);
  for (let k = 0; k < cylinder; k++) {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / cylinder, x = m + Math.cos(a) * 5, y = m + Math.sin(a) * 5;
    disc(g, x, y, 2.1, k < darts ? I.dart : I.ground);
    if (k < darts) dot(g, Math.floor(x - 1), Math.floor(y - 1), I.pale);
  }
  disc(g, m, m, 1.3, I.ground);
}

// The flask (heals) and the bomb: as many as there are, a used one as its empty outline.
export const FLASK_W = 10, FLASK_H = 14, BOMB_W = 10, BOMB_H = 14;
function drawFlask(g, ox, full, I) {
  if (full) {
    dot(g, ox + 4, 0, I.cork, 2, 2);
    dot(g, ox + 4, 2, I.pale, 2, 3);
    disc(g, ox + 5, 9.3, 4.6, I.pale);
    disc(g, ox + 5, 9.3, 3.6, I.ground);
    disc(g, ox + 5, 9.8, 3.2, I.warm);
    dot(g, ox + 2, 6, I.ground, 6, 2);
    dot(g, ox + 3, 7, I.pale);
  } else {
    dot(g, ox + 4, 2, I.dim, 2, 3);
    ring(g, ox + 5, 9.3, 4.6, I.dim);
  }
}
function drawBomb(g, ox, full, I) {
  if (full) {
    disc(g, ox + 4.6, 8.8, 4.6, I.bezel);
    disc(g, ox + 4.6, 8.8, 3.6, I.set);
    dot(g, ox + 2, 6, I.pale, 2, 1); dot(g, ox + 2, 7, I.pale);
    dot(g, ox + 5, 3, I.bezel, 2, 1);
    dot(g, ox + 7, 2, I.bezel); dot(g, ox + 8, 1, I.warm); dot(g, ox + 9, 0, I.pale);
  } else {
    ring(g, ox + 4.6, 8.8, 4.6, I.dim);
    dot(g, ox + 7, 2, I.dim);
  }
}
export function drawRow(c, kind, have, max, I) {
  const g = c.getContext('2d'), w = kind === 'potion' ? FLASK_W : BOMB_W;
  g.clearRect(0, 0, c.width, c.height);
  for (let k = 0; k < max; k++) (kind === 'potion' ? drawFlask : drawBomb)(g, k * (w + 1), k < have, I);
}

// What the second hand holds: a stone, or a thing the fight put there.
export const HAND = 10;
export function drawHand(c, item, I) {
  const g = c.getContext('2d'), S = I.stone;
  g.clearRect(0, 0, HAND, HAND);
  if (item === 'cup') {
    dot(g, 1, 2, I.pale, 6, 7); dot(g, 2, 3, I.cork, 4, 1); dot(g, 7, 4, I.pale, 2, 1); dot(g, 8, 5, I.pale, 1, 2); dot(g, 7, 7, I.pale, 2, 1);
  } else if (item === 'baseball') {
    disc(g, 5, 5, 4.4, I.pale); for (const [x, y] of [[2, 3], [2, 5], [2, 7], [7, 3], [7, 5], [7, 7]]) dot(g, x, y, I.dart);
  } else if (item === 'skull') {
    disc(g, 5, 4.2, 4, I.pale); dot(g, 3, 7, I.pale, 5, 2); dot(g, 3, 4, I.ground, 2, 2); dot(g, 6, 4, I.ground, 2, 2); dot(g, 4, 8, I.ground); dot(g, 6, 8, I.ground);
  } else if (item === 'clock') {
    disc(g, 5, 5.6, 4, I.pale); dot(g, 1, 1, I.bezel, 2, 2); dot(g, 7, 1, I.bezel, 2, 2); dot(g, 5, 3, I.ground, 1, 3); dot(g, 5, 5, I.ground, 2, 1);
  } else {
    dot(g, 2, 3, S.top, 5, 2); dot(g, 1, 5, S.mid, 8, 2); dot(g, 1, 7, S.side, 8, 1); dot(g, 3, 2, S.top, 3, 1); dot(g, 2, 8, S.side, 6, 1);
  }
}

// Digits five by seven, for counters read at a glance.
const FONT = {
  0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'], 1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  2: ['.###.', '#...#', '....#', '..##.', '.#...', '#....', '#####'], 3: ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'], 5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  6: ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'], 7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'], 9: ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
};
export const DIGIT_W = 5, DIGIT_H = 7;
export function drawDigit(g, d, x, y, col) {
  const rows = FONT[d];
  if (!rows) return;
  g.fillStyle = col;
  rows.forEach((row, j) => { for (let i = 0; i < DIGIT_W; i++) if (row[i] === '#') g.fillRect(x + i, y + j, 1, 1); });
}
// A number in those digits, one pixel apart.
export function drawNumber(c, n, col) {
  const t = String(n);
  fitWidth(c, t.length * (DIGIT_W + 1) - 1);
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  [...t].forEach((d, k) => drawDigit(g, d, k * (DIGIT_W + 1), 0, col));
}

// EarthBound's rolling counter: each digit on its own pale wheel; a change rolls the old digits up and the new in.
export const WHEEL_W = 7, WHEEL_H = 9;
export function drawOdometer(c, from, to, k, I, places = 2) {
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  const a = String(from).padStart(places, ' '), b = String(to).padStart(places, ' ');
  for (let p = 0; p < places; p++) {
    const x = p * (WHEEL_W + 1);
    dot(g, x, 0, I.pale, WHEEL_W, WHEEL_H);
    g.save(); g.beginPath(); g.rect(x, 0, WHEEL_W, WHEEL_H); g.clip();
    const shift = a[p] === b[p] ? 0 : Math.round(k * WHEEL_H);
    drawDigit(g, a[p], x + 1, 1 - shift, I.ground);
    if (shift) drawDigit(g, b[p], x + 1, 1 - shift + WHEEL_H, I.ground);
    g.restore();
  }
}

// AIM, the action points, as the design system's «a stone on a shelf»: a landed throw puts a pebble down, two pebbles
// buy a dart. Pebbles stand in pairs; an empty place is the pebble's outline, so full and empty differ by shape.
const PEBBLE = ['.##.', '####', '.##.'], PEBBLE_EMPTY = ['.##.', '#..#', '.##.'];
export const PEBBLE_H = 3;
export function pebblesWidth(max, per) { const pairs = Math.ceil(max / per); return pairs * (per * 4 + (per - 1)) + (pairs - 1) * 3; }
export function drawPebbles(c, have, max, per, onLime, I) {
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  for (let k = 0; k < max; k++) {
    const pair = Math.floor(k / per), x = pair * (per * 4 + (per - 1) + 3) + (k % per) * 5, full = k < have;
    (full ? PEBBLE : PEBBLE_EMPTY).forEach((row, j) => {
      for (let i = 0; i < 4; i++) if (row[i] === '#') {
        g.fillStyle = onLime ? I.ground : full ? (j === 0 ? I.stone.top : I.stone.mid) : I.dim;
        g.fillRect(x + i, j, 1, 1);
      }
    });
  }
}

// The foe's blow: a fuse of cells, one burnt each tick; the next to burn shortens while the hero waits (the idle tick),
// a spark at its end.
export const FUSE_H = 2;
export function drawFuse(c, total, left, burn, ink, I) {
  fitWidth(c, total * 4 - 1);
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  for (let k = 0; k < total; k++) {
    const on = k < left, len = on && k === left - 1 ? Math.max(1, Math.round(3 * (1 - burn))) : 3;
    g.fillStyle = on ? ink : I.dim;
    g.fillRect(k * 4, 0, len, FUSE_H);
    if (on && k === left - 1 && burn > 0) { g.fillStyle = I.warm; g.fillRect(k * 4 + len - 1, 0, 1, FUSE_H); }
  }
}
