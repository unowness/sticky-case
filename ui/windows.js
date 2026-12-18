// Windows: black ground, a 1 px grey frame, a title over a rule, keycap buttons (core/tokens.js).
// The picture window appears as Shuttle Blues' house interior does: the scene goes black, then the picture arrives by a
// diagonal sweep of cells from a random corner, each cell flickering a glyph before it settles. It leaves the same way.
// Timing is in TUNING.poi; reduced motion opens and closes at once.

import { TUNING } from '../core/tuning.js';
import { TOKENS } from '../core/tokens.js';
import { UI } from '../core/palette.js';
import { TEXT } from './text.js';

const GLYPHS = '01/:·_';

function el(tag, className, parent) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (parent) parent.append(node);
  return node;
}

// A keycap button: the visible cap hugs its letters; the button around it is a finger's size.
export function keyButton(label, parent, onPress) {
  const button = el('button', 'key', parent);
  el('span', 'cap', button).textContent = label;
  button.addEventListener('click', (e) => { e.stopPropagation(); onPress(); });
  return button;
}

export function makePictureWindow(root, onClosed, slow = 1) {
  // `slow` (?slow=8) stretches every duration, to look at a frame of the sweep; it changes nothing else.
  const P = Object.fromEntries(Object.entries(TUNING.poi).map(([k, v]) => [k, k.endsWith('Ms') ? v * slow : v]));
  const veil = el('div', 'veil', root);
  const win = el('div', 'window picture-window', root);
  const head = el('div', 'w-head', win);
  const frame = el('div', 'w-picture', win);
  const canvas = el('canvas', '', frame);
  const note = el('div', 'w-note', win);
  const foot = el('div', 'w-foot', win);
  keyButton(TEXT.close, foot, () => close());
  veil.addEventListener('click', () => close());
  veil.hidden = win.hidden = true;

  const ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let picture = null, cells = [], phase = 'shut', t0 = 0, raf = 0;

  function layoutCells() {
    const cols = Math.ceil(canvas.width / (P.cell * 2)), rows = Math.ceil(canvas.height / (P.cell * 2));
    const flipX = Math.random() < 0.5, flipY = Math.random() < 0.5; // the corner: look only
    cells = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const across = (flipX ? cols - 1 - i : i) / Math.max(1, cols - 1), down = (flipY ? rows - 1 - j : j) / Math.max(1, rows - 1);
      cells.push({ i, j, at: 0.7 * across + 0.3 * down, jitter: Math.random() * P.jitterMs });
    }
    return { cols, rows };
  }

  // One frame of the sweep. `shown(cell)` says 'black', 'glyph' or 'clear' for a cell at time t.
  function paint(t, shown) {
    const size = P.cell * 2;
    ctx.drawImage(picture, 0, 0, canvas.width, canvas.height);
    ctx.font = `${Math.round(size * 0.85)}px ${TOKENS.font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let done = true;
    for (const cell of cells) {
      const state = shown(cell, t);
      if (state !== 'settled') done = false;
      if (state === 'black' || state === 'gone') {
        ctx.fillStyle = UI.ground;
        ctx.fillRect(cell.i * size, cell.j * size, size, size);
      } else if (state === 'glyph') {
        ctx.fillStyle = UI.ground;
        ctx.fillText(GLYPHS[Math.floor((t + cell.jitter) / P.glyphStepMs) % GLYPHS.length], cell.i * size + size / 2, cell.j * size + size / 2);
      }
    }
    return done;
  }

  const opening = (cell, t) => {
    const start = P.veilMs + cell.at * P.sweepMs + cell.jitter;
    if (t < start) return 'black';
    if (t < start + P.glyphMs) return 'glyph';
    return 'settled';
  };
  const closing = (cell, t) => {
    const end = cell.at * P.closeSweepMs + cell.jitter + P.glyphMs;
    if (t >= end) return 'settled'; // settled into black
    if (t >= end - P.glyphMs) return 'glyph';
    return 'clear';
  };

  function frameLoop(now) {
    const t = now - t0;
    if (phase === 'opening') {
      veil.style.opacity = String(Math.min(1, t / P.veilMs) * TOKENS.pictureVeil);
      win.style.visibility = t >= P.veilMs ? 'visible' : 'hidden';
      const done = paint(t, opening);
      note.style.visibility = done ? 'visible' : 'hidden';
      if (done) { phase = 'open'; return; }
    } else if (phase === 'closing') {
      const end = P.closeSweepMs + P.jitterMs + P.glyphMs;
      if (t < end) {
        paint(t, (cell, tt) => { const s = closing(cell, tt); return s === 'settled' ? 'gone' : s; });
        note.style.visibility = 'hidden';
      } else {
        win.style.visibility = 'hidden';
        veil.style.opacity = String(Math.max(0, 1 - (t - end) / P.veilMs) * TOKENS.pictureVeil);
        if (t >= end + P.veilMs) { shut(); return; }
      }
    }
    raf = requestAnimationFrame(frameLoop);
  }

  function shut() {
    phase = 'shut';
    veil.hidden = win.hidden = true;
    onClosed();
  }

  function open(id, image) {
    picture = image;
    canvas.width = image.width;
    canvas.height = image.height;
    head.textContent = TEXT.poiTitle[id] || id.toUpperCase();
    note.textContent = TEXT.poiNote[id] || '';
    layoutCells();
    veil.hidden = win.hidden = false;
    cancelAnimationFrame(raf);
    if (reduced) {
      veil.style.opacity = String(TOKENS.pictureVeil);
      win.style.visibility = note.style.visibility = 'visible';
      ctx.drawImage(picture, 0, 0);
      phase = 'open';
      return;
    }
    phase = 'opening';
    t0 = performance.now();
    raf = requestAnimationFrame(frameLoop);
  }

  function close() {
    if (phase !== 'open' && phase !== 'opening') return;
    if (reduced) return shut();
    layoutCells(); // the way out starts from another corner
    phase = 'closing';
    t0 = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frameLoop);
  }

  return { open, close, get phase() { return phase; } };
}
