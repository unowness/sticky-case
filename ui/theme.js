// Tokens and UI colour roles become CSS custom properties, so ui/style.css holds no literal colour, size or gap; and
// the canvases the interface draws on read the same tokens through the two helpers at the end.

import { TOKENS } from '../core/tokens.js';
import { UI, EVENING } from '../core/palette.js';

export function applyTheme(root = document.documentElement, inShell = false) {
  const set = (name, value) => root.style.setProperty(name, value);
  for (const [role, hex] of Object.entries(UI)) set(`--c-${role}`, hex);
  set('--grade-top', EVENING.gradeTop);
  set('--grade-bottom', EVENING.gradeBottom);
  set('--grade-amount', String(EVENING.gradeAmount));
  set('--font', TOKENS.font);
  set('--font-weight', String(TOKENS.fontWeight));
  set('--size', TOKENS.size + 'px');
  set('--number-size', TOKENS.numberSize + 'px');
  set('--line', TOKENS.line + 'px');
  set('--hair', TOKENS.hair + 'px');
  set('--air', TOKENS.air + 'px');
  set('--gap', TOKENS.gap + 'px');
  set('--key-x', TOKENS.keyPadX + 'px');
  set('--key-y', TOKENS.keyRise + 'px');
  set('--hover', String(TOKENS.hoverAlpha));
  set('--veil', String(TOKENS.veil));
  set('--band', TOKENS.band + 'px');
  set('--card-tilt', TOKENS.cardTilt + 'deg');
  set('--window-max', TOKENS.windowMax + 'px');
  set('--finger', TOKENS.finger + 'px');
  set('--tape-tilt', TOKENS.tapeTilt + 'deg');
  for (const name of ['tvWidth', 'tvHeight', 'drum', 'cell', 'thing', 'seam']) set('--' + name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()), TOKENS[name] + 'px');
  // In the shell the phone's safe areas are known; on a real phone the browser reports them.
  set('--safe-top', inShell ? TOKENS.phone.safeTop + 'px' : 'env(safe-area-inset-top, 0px)');
  set('--safe-bottom', inShell ? TOKENS.phone.safeBottom + 'px' : 'env(safe-area-inset-bottom, 0px)');
}

// The canvas face comes from the tokens, not from the page's styles (no style read in the frame).
export const canvasFont = (px) => `${TOKENS.fontWeight} ${Math.round(px)}px ${TOKENS.font}`;
// A canvas sized to its box at the screen's pixel density; returns its context with the transform set, or null if unseen.
export function ready(canvas) {
  const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  if (!w || !h) return null;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
  const g = canvas.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  g.lineCap = g.lineJoin = 'round';
  return { g, w, h };
}
