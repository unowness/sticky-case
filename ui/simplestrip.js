// The strip of the fight's simple interface, B SCORE (sheet 920, the owner: «беру S1·B»), drawn by the Game UI Team's
// pass 2 (sketches/acid-strip/). The one place the game speaks (design system §6.1); the player's question it answers:
// what just happened, what did my move do and what did he answer?
// - a row per beat, its number first, stamped in a column as wide as «−12» in the interface's own pixel figures (the
//   health wheels' and the blow tag's), the words two steps after; a dart's number lands with the dart;
// - one queue, none lost: every line the rules say arrives as an event (core/battle.js `say`), so the hero's beat and
//   the foe's answer in one tick both show; the window scrolls by whole beats, never a tail of a wrapped line; the beats
//   of the newest tick are pale, the ones before grey; a waiting beat makes the one being said finish at once, but a
//   critical hit holds the window as long as its cut-in; a repeated line counts itself (×2);
// - his blow on the hero: the number on a pale chip, the plate framed red (inversion and red together, as the tag's);
//   the plate jolts a pixel of the look as a number lands (a critical hit longer); a refusal flashes its frame pale.
// Motion goes in steps of TUNING.battle.simple.stripFps, the film's twos, never smoothly.

import { TUNING } from '../core/tuning.js';
import { TOKENS } from '../core/tokens.js';
import { SIMPLE } from '../core/palette.js';
import { canvasFont } from './theme.js';
import { drawDigit, DIGIT_W, DIGIT_H, PX } from './simplesprites.js';

const T = TUNING.battle.simple, STEP = 1000 / T.stripFps, I = SIMPLE.acid;
const steps = (ms) => Math.floor(ms / STEP);
// How long the plate jolts as a number lands, in steps (a critical hit's stamp is heavier).
const JOLT = { beat: 2, crit: 4 };
const el = (tag, className, parent) => { const n = document.createElement(tag); if (className) n.className = className; if (parent) parent.append(n); return n; };
const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };

// A number never stands alone on a row, nor the line's last word.
const NB = ' ';
export const keepTogether = (t) => t.replace(/: (?=[−+-]?\d)/g, ':' + NB).replace(/ (?=[−+]\d)/g, NB).replace(/ (\S+)$/, NB + '$1');

// The two signs a score needs, beside the 5 x 7 digits.
const SIGNS = {
  '−': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'], '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
};
function glyph(g, ch, x, y, col) {
  if (/\d/.test(ch)) return drawDigit(g, ch, x, y, col);
  const rows = SIGNS[ch];
  if (!rows) return;
  g.fillStyle = col;
  rows.forEach((row, j) => { for (let i = 0; i < DIGIT_W; i++) if (row[i] === '#') g.fillRect(x + i, y + j, 1, 1); });
}
// The column is as wide as the widest score, «−12»; a chip (his blow) hugs its number with two pale pixels either side.
const COLUMN = 3 * (DIGIT_W + 1) - 1;
function drawScore(c, word, fill, chip) {
  const n = [...word].length, wide = n * (DIGIT_W + 1) - 1, w = chip ? wide + 4 : COLUMN;
  if (c.width !== w || c.height !== DIGIT_H) { c.width = w; c.height = DIGIT_H; c.style.width = w * PX + 'px'; c.style.height = DIGIT_H * PX + 'px'; }
  const g = c.getContext('2d'), x0 = w - wide - (chip ? 2 : 0);
  g.clearRect(0, 0, w, DIGIT_H);
  [...word].forEach((ch, k) => glyph(g, ch, x0 + k * (DIGIT_W + 1), 0, fill));
}

export function makeStrip(parent) {
  const plate = el('div', 'simple-plate simple-strip', parent);
  plate.style.setProperty('--score-w', COLUMN * PX + 'px');
  const rowsBox = el('div', 'simple-rows', plate);
  const rowEls = Array.from({ length: T.stripRows }, () => {
    const r = el('div', 'simple-row', rowsBox), col = el('span', 'simple-col', r);
    const fig = el('canvas', 'simple-px', col), bullet = el('i', 'simple-bullet', col);
    return { r, fig, bullet, text: el('span', 'simple-words', r) };
  });
  const meter = document.createElement('canvas').getContext('2d');
  meter.font = canvasFont(TOKENS.size);
  let width = 0;
  window.addEventListener('resize', () => { width = 0; cache.clear(); });

  let beats = [], batch = 0, shown = -1, prev = [], changedAt = -1, lay = { key: '', lines: null, hold: null }, seen = -1, last = null;
  const cache = new Map();

  // A line the fight said, a note of the interface's own (a refusal), or the opening line.
  function say(text, kind, now) {
    if (!text) return;
    const top = beats[beats.length - 1];
    if (top && top.text === text && kind === 'line' && top.kind === 'line') { top.count++; top.batch = batch; return; }
    const num = text.match(/([−+])(\d+)/);
    beats.push({ id: beats.length, text, kind, at: now, batch, count: 1, num: num ? num[1] + num[2] : null, shownAt: -1,
      hurried: false, shot: false, danger: false, crit: false, miss: false });
  }
  // What the rules' events say about the beat just said: his blow on the hero, a critical hit, a miss, a dart.
  function mark(e) {
    const beat = beats[beats.length - 1];
    if (!beat || beat.batch !== batch) return;
    if (e.type === 'hit' && e.who === 'hero') beat.danger = true;
    if (e.type === 'hit' && e.grade === 'crit') beat.crit = true;
    if (e.type === 'miss') beat.miss = true;
    if (e.by === 'shot' && beat.num) beat.shot = true;
  }
  function reset() { beats = []; shown = -1; prev = []; changedAt = -1; lay = { key: '', lines: null, hold: null }; seen = -1; last = null; }
  // The beats of one frame are one batch: they stand together, pale, as the newest tick.
  const endBatch = () => { batch++; };

  const counted = (beat) => (beat.count > 1 ? `${beat.text} ×${beat.count}` : beat.text);
  // The number leaves the sentence for the column; the words keep the rest of the game's line.
  const words = (beat) => counted(beat.num ? { ...beat, text: beat.text.replace(/:?\s?[−+]\d+(?=[.,]|$)/, '') } : beat);
  const figure = (beat) => beat.num || (beat.miss ? '0' : '');
  function wrap(text) {
    const rows = [];
    let row = '';
    for (const w of keepTogether(text).split(' ')) {
      const next = row ? row + ' ' + w : w;
      if (row && meter.measureText(next).width > width) { rows.push(row); row = w; } else row = next;
    }
    if (row) rows.push(row);
    return rows;
  }
  const rowsOf = (beat) => { const t = words(beat); if (!cache.has(t)) cache.set(t, wrap(t)); return cache.get(t); };
  // A beat stamps in: its number first (with the dart, if a dart carried it), the words two steps after.
  const stampAt = (beat) => beat.shownAt + (beat.shot && !beat.hurried ? TUNING.battle.blowMs : 0);
  const out = (beat, now) => now >= stampAt(beat) + STEP * 2 && (!beat.crit || now - beat.shownAt >= TUNING.battle.critMs);

  // The window onto the beats: the newest at the bottom, the ones above only if they fit whole; when it changes, the
  // old rows step up half a row for one step, then the new ones stand.
  function window_(now, holdText) {
    const waiting = beats.length - 1 - shown;
    if (waiting > 0 && (shown < 0 || out(beats[shown], now) || !beats[shown].crit)) {
      if (shown >= 0) beats[shown].hurried = true;
      shown++;
      beats[shown].shownAt = now;
      changedAt = now;
    }
    const list = shown >= 0 ? beats.slice(0, shown + 1) : [];
    const hold = holdText ? { text: holdText, kind: 'hold', batch: Infinity, shownAt: lay.hold && lay.hold.text === holdText ? lay.hold.shownAt : now, count: 1 } : null;
    lay.hold = hold;
    if (hold) list.push(hold);
    const newest = list[list.length - 1];
    const lines = [];
    let room = T.stripRows;
    for (let k = list.length - 1; k >= 0 && room > 0; k--) {
      const beat = list[k], r = rowsOf(beat);
      if (r.length > room && k !== list.length - 1) break;
      const pale = newest && (beat === newest || (beat.batch === newest.batch && newest.kind !== 'hold'));
      lines.unshift(...r.slice(0, room).map((text, i) => ({ beat, text, first: i === 0, pale })));
      room -= r.length;
    }
    const key = lines.map((l) => l.text).join('|');
    if (key !== lay.key) { if (lay.lines) prev = lay.lines; lay.key = key; lay.lines = lines; if (changedAt < 0) changedAt = now; }
    const rolling = prev.length && changedAt >= 0 && steps(now - changedAt) < 1 && lines.length && lines[lines.length - 1].beat !== prev[prev.length - 1].beat;
    return { lines: rolling ? prev : lines, rolling, newest };
  }

  function draw(now, holdText) {
    if (!width) { width = rowsBox.clientWidth - COLUMN * PX - TOKENS.gap; cache.clear(); if (width <= 0) { width = 0; return; } }
    const { lines, rolling, newest } = window_(now, holdText);
    if (newest && newest.id !== undefined && newest.id !== seen) { seen = newest.id; last = newest; }
    const at = last ? stampAt(last) : -1;
    rowEls.forEach((slot, k) => {
      const line = lines[k];
      slot.r.hidden = !line;
      if (!line) return;
      const beat = line.beat, fig = figure(beat), early = beat === last && now < at;
      const wordsIn = !(beat === last && now < at + STEP * 2) || beat.kind === 'hold';
      slot.fig.hidden = !line.first || !fig || early;
      slot.bullet.hidden = !line.first || !!fig;
      const chip = beat.danger && line.pale;
      if (line.first && fig) drawScore(slot.fig, fig, chip ? I.ground : line.pale ? I.pale : I.bezel, chip);
      slot.fig.classList.toggle('is-danger', chip);
      setText(slot.text, wordsIn && !early ? line.text : '');
      slot.r.classList.toggle('is-now', !!line.pale);
    });
    rowsBox.style.translate = `0 ${rolling ? -(TOKENS.line + PX) / 2 : 0}px`;
    const jolt = last && now >= at && steps(now - at) < (last.crit ? JOLT.crit : JOLT.beat) && (last.num || last.kind === 'note' || last.miss);
    plate.style.translate = `0 ${jolt ? PX : 0}px`;
    plate.classList.toggle('is-danger', !!last && last.danger && now - at < T.hitMs);
    plate.classList.toggle('is-flash', !!last && last.kind === 'note' && steps(now - last.shownAt) < 2);
  }

  return { node: plate, say, mark, reset, endBatch, draw, get empty() { return !beats.length; } };
}
