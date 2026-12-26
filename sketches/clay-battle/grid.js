// The grid of the screen (sizes.js GRID) drawn over the live game, on the map's page and on the fight's: ?grid=1, and the key G hides it and brings it back. It is read from the same numbers everything on the screen stands on,
// so what is seen under it is the truth and not a drawing of it. A module is a pale square, the gaps stay clear; the columns are counted along the top, the rows down the left side, so that a place has a name: column 6, row 3.
import { COL, GRID, ROW } from './sizes.js';

const NS = 'http://www.w3.org/2000/svg', PAINT = '#5ce1ff';
export function drawGrid(phone, W, H) {
  const svg = document.createElementNS(NS, 'svg'), put = (name, at, text) => { const n = document.createElementNS(NS, name); for (const k in at) n.setAttribute(k, at[k]); if (text) n.textContent = text; svg.append(n); return n; };
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); Object.assign(svg.style, { position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 5, pointerEvents: 'none' });
  for (let c = 1; c <= COL.n; c++) for (let r = 1; r <= ROW.n; r++) put('rect', { x: COL.a(c), y: ROW.a(r), width: GRID.w, height: GRID.h, fill: PAINT, 'fill-opacity': 0.13, stroke: PAINT, 'stroke-opacity': 0.75, 'stroke-width': 0.6 });
  const mark = (x, y, t) => put('text', { x, y, fill: PAINT, 'font-family': 'ui-monospace, monospace', 'font-size': 9, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, String(t));
  for (let c = 1; c <= COL.n; c++) mark(COL.m(c), ROW.a(1) / 2, c); for (let r = 1; r <= ROW.n; r++) mark(COL.a(1) / 2, ROW.m(r), r);
  phone.append(svg); addEventListener('keydown', (e) => { if (e.code === 'KeyG' && !e.repeat) svg.style.display = svg.style.display ? '' : 'none'; });
}
