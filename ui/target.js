// The shot's target over the whole screen: the fairground shooting booth (the owner, sheets 845 and 848, 2026-12-13;
// the drawing to follow is sketches/ds-d2-target/grid.html?v=3). The foe's black shadow, as on the fight's wall, on the
// amber field under a striped awning; a grid over it whose rows are gallery lanes on rails, each lettered at the left;
// the damage printed once per zone, the zones outlined along the grid; a tin hat riding one lane at a time, the lane in
// play lit at the left; a tap fires into the cell under the tin and knocks it flat. The drum at the bottom left counts
// the rounds. Every cell and number is the rules' own (core/target.js), so what the eye sees is what the shot gets.
// Two modes behind a toggle in the top left corner (the owner, 2026-12-13; whether it stays with the grid is open): by
// hand the tin runs the lanes; the roulette hops it over the grid until it lands, its odds printed under the strip.
//
// Per frame only the tin moves (a small canvas, moved by the compositor) and the time line shrinks; the booth itself is
// drawn again only when the foe, the lane in play, the rounds, the mode or the screen's size change.

import { TUNING } from '../core/tuning.js';
import { TOKENS } from '../core/tokens.js';
import { BOOTH } from '../core/palette.js';
import { currentFoe } from '../core/battle.js';
import { sheetOf, gridOf, gridOdds, tinAt, aimWindowMs, rouletteCell } from '../core/target.js';
import { readPrefs, writePrefs } from '../core/save.js';
import { TEXT } from './text.js';
import { ready, canvasFont } from './theme.js';

// The target's mode is a preference, kept apart from the save.
const store = () => (typeof localStorage === 'undefined' ? null : localStorage);
export const aimMode = () => { const m = readPrefs(store()).aimMode; return m === 'auto' || m === 'hand' ? m : TUNING.fight.aim.mode; };
function saveAimMode(mode) { writePrefs(store(), { ...readPrefs(store()), aimMode: mode }); }

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
// The drawing's own proportions, in cells (the sketch at 28 px a cell): the awning's stripe, the tin, the rails.
const STRIPE = 1.3, RAIL = 0.1, TIN = { w: 0.32, h: 0.7, brim: 0.6, rise: 0.36 };

export function makeTarget(root, push) {
  const el = (tag, className, parent) => { const n = document.createElement(tag); n.className = className; parent.append(n); return n; };
  const layer = document.createElement('div');
  layer.className = 'target';
  layer.hidden = true;
  const canvas = el('canvas', 'target-booth', layer);
  const tin = el('canvas', 'target-tin', layer);
  const top = el('div', 'target-top', layer);
  const toggle = el('button', 'target-mode', top);
  const strip = el('div', 'target-strip', top);
  const odds = el('div', 'target-odds', top);
  const timeLine = el('div', 'target-line', layer);
  const word = el('div', 'target-word', layer);
  toggle.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    const mode = aimMode() === 'hand' ? 'auto' : 'hand';
    saveAimMode(mode);
    push({ type: 'battle', action: 'aimMode', mode });
  });
  root.append(layer);
  layer.addEventListener('pointerdown', (e) => { e.preventDefault(); push({ type: 'battle', action: 'fire' }); });

  const G = TUNING.fight.aim.grid;
  let shown = null;  // { cell, grade, amount, at } after a shot
  let kind = '';     // the foe in the booth
  let fit = null;    // where the grid sits on screen: { cs, gx, gy }
  let drawn = '', tinDrawn = '', modeShown = '', sized = 0;
  window.addEventListener('resize', () => { sized++; });

  // --- The booth: drawn when what it shows changes ---------------------------------------------------------------------
  function paint(grid, lane, rounds) {
    const c = ready(canvas);
    if (!c) return;
    const { g, w, h } = c, sheet = sheetOf(grid.kind);
    // The grid as large as the screen allows: under the top column, over the drum; room for the lane letters at the left.
    const below = top.offsetTop + top.offsetHeight + TOKENS.gap, drumRoom = TOKENS.drum + TOKENS.air * 2;
    const cs = Math.floor(Math.min((w - TOKENS.air * 2) / grid.cols, (h - below - drumRoom) / grid.rows));
    const gx = Math.round((w - grid.cols * cs) / 2), gy = below, s = cs / grid.cell;
    fit = { cs, gx, gy };
    const X = (x) => gx + (x - grid.x0) * s, Y = (y) => gy + (y - grid.y0) * s;
    const fieldEnd = gy + (grid.rows + 0.5) * cs;
    // The ground, the awning in stripes, the amber field under it.
    g.fillStyle = BOOTH.ground; g.fillRect(0, 0, w, h);
    const awning = gy + cs * 0.5;
    for (let k = 0, x = 0; x < w; k++, x += cs * STRIPE) { g.fillStyle = k % 2 ? BOOTH.awning : BOOTH.awningPale; g.fillRect(x, 0, cs * STRIPE + 1, awning); }
    g.fillStyle = BOOTH.field; g.fillRect(0, awning, w, fieldEnd - awning);
    // The foe's shadow, the same black as on the wall; the rails cross it lighter.
    const body = new Path2D();
    for (const sh of sheet.body) {
      const p = new Path2D();
      if (sh.c) p.arc(X(sh.c[0]), Y(sh.c[1]), sh.c[2] * s, 0, Math.PI * 2);
      else if (sh.k) {
        const [x1, y1, x2, y2, r] = sh.k, a = Math.atan2(y2 - y1, x2 - x1);
        p.arc(X(x1), Y(y1), r * s, a + Math.PI / 2, a - Math.PI / 2); p.arc(X(x2), Y(y2), r * s, a - Math.PI / 2, a + Math.PI / 2); p.closePath();
      } else { sh.p.forEach(([x, y], i) => (i ? p.lineTo(X(x), Y(y)) : p.moveTo(X(x), Y(y)))); p.closePath(); }
      body.addPath(p);
    }
    g.save(); g.beginPath(); g.rect(0, 0, w, fieldEnd); g.clip();
    g.fillStyle = BOOTH.shadow; g.fill(body, 'nonzero');
    g.restore();
    const rail = Math.max(2, Math.round(cs * RAIL));
    g.fillStyle = BOOTH.rail; g.globalAlpha = 0.55;
    for (let j = 0; j < grid.rows; j++) g.fillRect(0, gy + (j + 1) * cs - rail, w, rail);
    g.save(); g.clip(body, 'nonzero'); g.fillStyle = BOOTH.field; g.globalAlpha = 0.35;
    for (let j = 0; j < grid.rows; j++) g.fillRect(0, gy + (j + 1) * cs - rail, w, rail - 1);
    g.restore(); g.globalAlpha = 1;
    // The grid's lines, faint; the zones outlined in chalk along the grid, each with its number once.
    g.strokeStyle = BOOTH.ink; g.globalAlpha = 0.25; g.lineWidth = 1; g.beginPath();
    for (let i = 0; i <= grid.cols; i++) { g.moveTo(gx + i * cs + 0.5, gy); g.lineTo(gx + i * cs + 0.5, gy + grid.rows * cs); }
    for (let j = 0; j <= grid.rows; j++) { g.moveTo(gx, gy + j * cs + 0.5); g.lineTo(gx + grid.cols * cs, gy + j * cs + 0.5); }
    g.stroke(); g.globalAlpha = 1;
    zones(g, grid, cs, gx, gy);
    // The lane letters at the left; the lane in play lit.
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = canvasFont(cs * 0.43);
    for (let j = 0; j < grid.rows; j++) {
      const y = gy + (j + 0.5) * cs, x = gx - TOKENS.air / 2;
      if (j === lane) { g.fillStyle = BOOTH.tin; g.fillRect(x - TOKENS.air / 2 + 1, y - cs * 0.4, TOKENS.air - 2, cs * 0.8); }
      g.fillStyle = BOOTH.ink; g.fillText(LETTERS[j], x, y + 1);
    }
    // The drum: six chambers, the rounds still in it red.
    const r = TOKENS.drum / 2, cx = TOKENS.air + r, cy = h - TOKENS.air - r;
    g.fillStyle = BOOTH.ink; g.strokeStyle = BOOTH.bezel; g.lineWidth = 3;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); g.stroke();
    for (let k = 0; k < TUNING.fight.cylinder; k++) {
      const a = (k * Math.PI * 2) / TUNING.fight.cylinder - Math.PI / 2;
      g.beginPath(); g.arc(cx + Math.cos(a) * r * 0.54, cy + Math.sin(a) * r * 0.54, r * 0.21, 0, Math.PI * 2);
      if (k < rounds) { g.fillStyle = BOOTH.dart; g.fill(); } else { g.strokeStyle = BOOTH.empty; g.lineWidth = 2; g.stroke(); }
    }
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = BOOTH.chalk; g.font = canvasFont(TOKENS.numberSize); g.fillText(String(rounds), cx + r + TOKENS.gap, cy - 2);
    g.fillStyle = BOOTH.bezel; g.font = canvasFont(TOKENS.size * 0.8); g.fillText(TEXT.rounds, cx + r + TOKENS.gap, cy + TOKENS.size);
    // The time line under the top column.
    Object.assign(timeLine.style, { left: `${gx}px`, top: `${below - TOKENS.gap / 2}px`, width: `${grid.cols * cs}px`, height: `${TOKENS.band}px` });
  }

  // Neighbouring cells of one worth form a zone: outlined where a neighbour differs, its number at the cell nearest its
  // middle. The lens is a zone of its own, printed ×2.
  function zones(g, grid, cs, gx, gy) {
    const val = (i, j) => { const c = i >= 0 && j >= 0 && i < grid.cols && j < grid.rows ? grid.cells[j][i] : null; return c ? (c.lens ? 'lens' : c.value) : null; };
    g.strokeStyle = BOOTH.chalk; g.globalAlpha = 0.9; g.lineWidth = Math.max(1.5, cs * 0.07); g.lineCap = 'square'; g.beginPath();
    for (let j = 0; j < grid.rows; j++) for (let i = 0; i < grid.cols; i++) {
      const a = val(i, j);
      if (a === null) continue;
      const x0 = gx + i * cs, y0 = gy + j * cs;
      if (val(i + 1, j) !== a) { g.moveTo(x0 + cs, y0); g.lineTo(x0 + cs, y0 + cs); }
      if (val(i - 1, j) !== a) { g.moveTo(x0, y0); g.lineTo(x0, y0 + cs); }
      if (val(i, j + 1) !== a) { g.moveTo(x0, y0 + cs); g.lineTo(x0 + cs, y0 + cs); }
      if (val(i, j - 1) !== a) { g.moveTo(x0, y0); g.lineTo(x0 + cs, y0); }
    }
    g.stroke(); g.globalAlpha = 1;
    const seen = new Set();
    g.fillStyle = BOOTH.chalk; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let j = 0; j < grid.rows; j++) for (let i = 0; i < grid.cols; i++) {
      const a = val(i, j);
      if (a === null || seen.has(i + ',' + j)) continue;
      const zone = [], stack = [[i, j]];
      seen.add(i + ',' + j);
      while (stack.length) {
        const [x, y] = stack.pop();
        zone.push([x, y]);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const key = (x + dx) + ',' + (y + dy);
          if (!seen.has(key) && val(x + dx, y + dy) === a) { seen.add(key); stack.push([x + dx, y + dy]); }
        }
      }
      const mx = zone.reduce((n, z) => n + z[0], 0) / zone.length, my = zone.reduce((n, z) => n + z[1], 0) / zone.length;
      const [ci, cj] = zone.reduce((b, z) => (Math.hypot(z[0] - mx, z[1] - my) < Math.hypot(b[0] - mx, b[1] - my) ? z : b));
      g.font = canvasFont(cs * (zone.length > 3 ? 0.64 : 0.5));
      g.fillText(a === 'lens' ? `×${TUNING.fight.aim.critTimes}` : String(a), gx + (ci + 0.5) * cs, gy + (cj + 0.5) * cs + 1);
    }
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  }

  // --- The tin: a small canvas of its own, drawn when what it shows changes, moved every frame ---------------------------
  function paintTin(value, dir, flat) {
    const { cs } = fit;
    tin.style.width = `${cs * 2}px`; tin.style.height = `${cs * 1.5}px`;
    const c = ready(tin);
    if (!c) return;
    const { g, w, h } = c, x = w / 2, base = h - cs * 0.2;
    g.fillStyle = flat ? BOOTH.tinFlat : BOOTH.tin; g.strokeStyle = BOOTH.ink; g.lineWidth = Math.max(2, cs * 0.09);
    if (flat) { g.beginPath(); g.ellipse(x, base, cs * 0.54, cs * 0.14, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
    else {
      g.beginPath(); g.rect(x - cs * TIN.w, base - cs * TIN.h, cs * TIN.w * 2, cs * TIN.h); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(x, base, cs * TIN.brim, cs * 0.18, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      if (dir) { g.fillStyle = BOOTH.chalk; g.font = canvasFont(cs * 0.46); g.textAlign = 'center'; g.fillText(dir > 0 ? '→' : '←', dir > 0 ? x - cs * 0.85 : x + cs * 0.85, base - cs * 0.3); }
    }
    if (value !== null) {
      g.fillStyle = flat ? BOOTH.tin : BOOTH.ink; g.font = canvasFont(cs * 0.5); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(value, flat ? x + cs * 0.75 : x, flat ? base - cs * 0.45 : base - cs * TIN.h * 0.5);
    }
  }
  function placeTin(at, row) {
    const { cs, gx, gy } = fit;
    tin.style.transform = `translate(${gx + at * cs - cs}px, ${gy + (row + 0.5) * cs + cs * TIN.rise - cs * 1.3}px)`;
  }
  const printed = (grid, i, row) => { const c = grid.cells[row][i]; return c ? (c.lens ? `×${TUNING.fight.aim.critTimes}` : String(c.value)) : null; };

  // The toggle shows the mode in force; the strip what to do; with the roulette, its odds on this grid.
  function showMode(mode) {
    if (modeShown === kind + mode) return;
    modeShown = kind + mode;
    toggle.innerHTML = ['hand', 'auto'].map((m) => `<span class="${m === mode ? 'is-on' : ''}">${TEXT.aimMode[m]}</span>`).join(' ');
    strip.textContent = mode === 'auto' ? TEXT.rouletteHint : TEXT.aimHint;
    odds.hidden = mode !== 'auto';
    if (mode === 'auto') {
      const o = gridOdds(kind), pct = (v) => Math.round(v * 100);
      odds.textContent = TEXT.rouletteOdds({ crit: pct(o.crit), hit: pct(o.hit), graze: pct(o.graze), miss: pct(o.miss + o.hat) }, TUNING.fight.aim.roulette.guardAfter);
    }
    drawn = ''; // the top column's height may have changed
  }

  function update(state, page, events) {
    const b = state.battle;
    for (const e of events) {
      if (e.by === 'shot' && (e.type === 'hit' || e.type === 'miss')) shown = { cell: e.cell, grade: e.grade || 'miss', amount: e.amount || 0, at: page };
    }
    if (b && b.aim) {
      const foe = currentFoe(b);
      kind = foe ? foe.kind : kind;
      const grid = gridOf(kind), auto = b.aim.mode === 'auto';
      if (layer.hidden) { layer.hidden = false; drawn = tinDrawn = ''; }
      layer.classList.remove('is-after');
      shown = null;
      showMode(b.aim.mode);
      const pos = auto ? rouletteCell(b.aim.roll, b.aim.t) : tinAt(b.aim.run, b.aim.t, grid);
      const key = `${kind}|${pos.row}|${b.darts}|${b.aim.mode}|${sized}`;
      if (key !== drawn) { drawn = key; tinDrawn = ''; paint(grid, pos.row, b.darts); }
      if (!fit) return;
      const value = printed(grid, pos.i, pos.row), tinKey = `${value}|${auto ? 0 : pos.dir}|${fit.cs}`;
      if (tinKey !== tinDrawn) { tinDrawn = tinKey; paintTin(value, auto ? 0 : pos.dir, false); }
      placeTin(auto ? pos.i + 0.5 : pos.at, pos.row);
      const left = auto ? 1 - b.aim.t / b.aim.roll.done : 1 - (b.aim.t * 1000) / aimWindowMs();
      timeLine.hidden = left <= 0;
      timeLine.style.transform = `scaleX(${Math.max(0, left)})`;
      word.textContent = '';
      return;
    }
    // After the shot: for `knockMs` the booth stays with the tin knocked flat where the dart went; then the booth is gone
    // so the fight's cut-in shows, and only the word stays a moment, letting taps through.
    const since = shown ? (page - shown.at) * 1000 : Infinity;
    if (since < TUNING.battle.gradeMs && state.mode === 'battle' && fit) {
      layer.hidden = false;
      timeLine.hidden = true;
      const grid = gridOf(kind), knocked = since < G.knockMs;
      layer.classList.toggle('is-after', !knocked);
      if (knocked) {
        const tinKey = `flat|${shown.cell.i}|${shown.cell.row}|${fit.cs}`;
        if (tinKey !== tinDrawn) { tinDrawn = tinKey; paintTin(printed(grid, shown.cell.i, shown.cell.row), 0, true); placeTin(shown.cell.i + 0.5, shown.cell.row); }
      }
      const text = shown.grade === 'miss' ? TEXT.grade.miss : `${TEXT.grade[shown.grade]} −${shown.amount}`;
      if (word.textContent !== text) { word.textContent = text; word.className = 'target-word is-' + shown.grade; }
      layer.style.opacity = String(1 - Math.max(0, since / TUNING.battle.gradeMs - 0.6) / 0.4);
      return;
    }
    if (!layer.hidden) { layer.hidden = true; layer.classList.remove('is-after'); layer.style.opacity = '1'; drawn = tinDrawn = modeShown = ''; word.textContent = ''; }
  }

  return { update };
}
