// One shadow and one light for every figure of the fight, baked into each sheet once, when it is read: never a pass over the screen
// (sheet 1031, the owner: «беру S2·C», «беру S2·D»; the default since sheet 1034: «S1·D Тень и свет», 2026-12-19).
// SHADE: whatever is darker than the figure's own body takes the night's violet (the gamma's `fold`), whatever is lighter the moon's paint.
// MOON: the moon behind the stage gives each figure a pale rim on the side that faces it and a flat cold shadow on the far side,
// worked out from the sheet's outline alone (a height read from its blurred edge). The same numbers as the sheet's
// (docs/concept/sheets/2026-12-19-mix/work/mix.py, `shade` and `moon`), its lengths turned into points of the screen.
import { GAMMA } from './gamma.js';

// MOON's base: the foot of a sheet is cut straight, so it is carried `base` points further down (where it reaches within `reach` of the lowest row) before the height is read;
// `spare`: whites (gloves, steel, teeth) keep most of their light, and pale greys (`grey` chroma, `paleGrey` lightness) from lower down; `ink`: the rim never paints the black line
// SHADE: shares of the body's lightness (its 60th centile: a sheet holds more of its black line than the frame it was judged on); MOON: lengths in points, slopes per point, the two lights' lean towards the eye
const T = {
  body: 0.6, dark: [0.05, 0.16], line: [0.10, 0.16], lite: [0.12, 0.26], pale: [0.07, 0.15], tint: 0.65, chroma: 1.15, toward: 0.9, sink: 0.03, glint: 0.7,
  tidy: 0.5, round: 1.33, wide: 11.3, wideSlope: 31.7, thin: 2.33, thinSlope: 8.7, key: 0.75, back: -0.15, shadow: [0.34, 0.27], cold: 0.85, rim: [0.5, 0.62], rimA: 0.92,
  base: 16, reach: 4, spare: [0.62, 0.8], spareA: 0.85, grey: [0.04, 0.08], paleGrey: [0.55, 0.72], ink: [0.25, 0.35],
};

const sm = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));

// ---------- OKLab, for the colours of one pixel ----------
const LIN = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const gam = (c) => { c = Math.min(1, Math.max(0, c)); return Math.round((c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055) * 255); };
function lab(r, g, b, o) {
  r = LIN[r]; g = LIN[g]; b = LIN[b];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  o[0] = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s; o[1] = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s; o[2] = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s; return o;
}
function srgb(L, A, B, d, k) {
  for (let i = 0; i < 8; i++) {      // less chroma, the same lightness, until the colour can be shown: a clipped near-white would come out darker (the Gardener's teeth)
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.2914855480 * B) ** 3;
    const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, b = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
    if (r <= 1.001 && g <= 1.001 && b <= 1.001 && r >= -0.001 && g >= -0.001 && b >= -0.001) break; A *= 0.8; B *= 0.8;
  }
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.2914855480 * B) ** 3;
  d[k] = gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s); d[k + 1] = gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s); d[k + 2] = gam(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);
}

const LQ = new Float32Array(1 << 18).fill(-1), CQ = new Float32Array(1 << 18), lq = [0, 0, 0], key18 = (r, g, b) => (r >> 2) << 12 | (g >> 2) << 6 | b >> 2;
const lightOf = (r, g, b) => { const q = key18(r, g, b); if (LQ[q] < 0) { lab(r, g, b, lq); LQ[q] = lq[0]; CQ[q] = Math.hypot(lq[1], lq[2]); } return LQ[q]; }, chromaOf = (r, g, b) => { lightOf(r, g, b); return CQ[key18(r, g, b)]; };

// ---------- SHADE ----------
// a sheet holds few colours many times over: each is worked out once, by its 18 bits (as dye.js does)
function shade(d, n, paints, given) {
  const o = [0, 0, 0], fold = lab(...hex(paints.fold), [0, 0, 0]), moon = lab(...hex(paints.moon), [0, 0, 0]), hist = new Uint32Array(1024), Ls = new Float32Array(1 << 18).fill(-1), out = new Int32Array(1 << 18).fill(-2); let count = 0;
  for (let i = 0, k = 0; i < n; i++, k += 4) if (d[k + 3] > 127) { const q = (d[k] >> 2) << 12 | (d[k + 1] >> 2) << 6 | d[k + 2] >> 2; let L = Ls[q]; if (L < 0) L = Ls[q] = lab(d[k], d[k + 1], d[k + 2], o)[0]; hist[Math.min(1023, Math.max(0, Math.floor(L * 1023)))]++; count++; }
  let body = 0.5; for (let i = 0, run = 0; i < 1024; i++) { run += hist[i]; if (run >= count * T.body) { body = i / 1023; break; } }
  if (given) body = given;
  const px = [0, 0, 0];
  for (let i = 0, k = 0; i < n; i++, k += 4) {
    if (!d[k + 3]) continue; const q = (d[k] >> 2) << 12 | (d[k + 1] >> 2) << 6 | d[k + 2] >> 2; let v = out[q];
    if (v === -2) {
      lab(d[k], d[k + 1], d[k + 2], o); let [L, A, B] = o;
      const dark = sm(body - T.dark[0], body - T.dark[1], L) * sm(T.line[0], T.line[1], L), lite = sm(body + T.lite[0], body + T.lite[1], L) * (1 - sm(T.pale[0], T.pale[1], Math.hypot(A, B)));      // shadow, never the black of the line; light, never a figure's own bright paint (her pink cap stays pink)
      if (dark > 0) { const t = dark * T.toward; A += (A * (1 - T.tint) + fold[1] * T.tint * T.chroma - A) * t; B += (B * (1 - T.tint) + fold[2] * T.tint * T.chroma - B) * t; L -= T.sink * dark; }
      if (lite > 0) { const t = lite * T.glint; A += (moon[1] - A) * t; B += (moon[2] - B) * t; }
      if (dark > 0 || lite > 0) { srgb(L, A, B, px, 0); v = out[q] = px[0] << 16 | px[1] << 8 | px[2]; } else v = out[q] = -1;
    }
    if (v >= 0) { d[k] = v >> 16; d[k + 1] = v >> 8 & 255; d[k + 2] = v & 255; }
  }
  return body;
}

// ---------- MOON ----------
function run(src, dst, s0, st, len, r) {      // one box along a row or a column, its ends held
  const span = 2 * r + 1, last = len - 1; let s = src[s0] * (r + 1); for (let i = 1; i <= r; i++) s += src[s0 + (i < last ? i : last) * st];
  for (let i = 0; i < len; i++) { dst[s0 + i * st] = s / span; const add = i + r + 1, sub = i - r; s += src[s0 + (add < last ? add : last) * st] - src[s0 + (sub > 0 ? sub : 0) * st]; }
}
function blur(a, w, h, sigma) {      // three box passes, near enough a Gaussian
  const r = Math.max(1, Math.round((Math.sqrt(4 * sigma * sigma + 1) - 1) / 2)); let src = a.slice(), dst = new Float32Array(a.length);
  for (let pass = 0; pass < 3; pass++) { for (let y = 0; y < h; y++) run(src, dst, y * w, 1, w, r); [src, dst] = [dst, src]; for (let x = 0; x < w; x++) run(src, dst, x, w, h, r); [src, dst] = [dst, src]; }
  return src;
}
// what the outside cannot reach is inside: the holes of an outline filled
function filled(m, w, h) {
  const seen = new Uint8Array(w * h), stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) { const i = stack.pop(); if (seen[i] || m[i] > 0.5) continue; seen[i] = 1; const x = i % w; if (x > 0) stack.push(i - 1); if (x < w - 1) stack.push(i + 1); if (i >= w) stack.push(i - w); if (i < w * (h - 1)) stack.push(i + w); }
  return Float32Array.from(seen, (s) => 1 - s);
}
function light(m, w, h, sigma, slope, lx, ly, lz, e0, e1) {      // a height from the blurred outline, its slope as a normal, lit by one direction; hard-edged by e0..e1
  const hgt = blur(m, w, h, sigma), out = new Float32Array(w * h), len = Math.hypot(lx, ly, lz); lx /= len; ly /= len; lz /= len;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!m[i]) continue; const gx = (hgt[i + (x < w - 1 ? 1 : 0)] - hgt[i - (x > 0 ? 1 : 0)]) / 2, gy = (hgt[i + (y < h - 1 ? w : 0)] - hgt[i - (y > 0 ? w : 0)]) / 2;
    const nx = -gx * slope, ny = -gy * slope; out[i] = sm(e0, e1, (nx * lx + ny * ly + lz) / Math.sqrt(nx * nx + ny * ny + 1));
  }
  return out;
}
function moon(d, W, H, o) {
  const f = W / (o.pts * 3), step = o.step || (W > 900 ? 3 : W > 450 ? 2 : 1), gw = Math.ceil(W / step), gh = Math.ceil(H / step), per = 3 * f / step;      // grid cells per point of the screen
  const a = new Float32Array(gw * gh), share = 1 / 255 / (step * step);
  for (let y = 0; y < H; y++) { const row = ((y / step) | 0) * gw; for (let x = 0, k = y * W * 4 + 3; x < W; x++, k += 4) a[row + ((x / step) | 0)] += d[k] * share; }
  let m = blur(a.map((v) => (v > 0.5 ? 1 : 0)), gw, gh, T.tidy * per); m = m.map((v) => sm(0.35, 0.65, v)); const r = blur(m, gw, gh, T.round * per); m = m.map((v, i) => v * sm(0.3, 0.7, r[i]));
  let vx = o.to[0] - o.from[0], vy = o.to[1] - o.from[1]; const vl = Math.hypot(vx, vy) || 1; vx /= vl; vy /= vl;
  // the straight foot carried down, so that it is not read as an edge that faces away from the moon
  const pad = Math.ceil(T.base * per), low = new Int32Array(gw).fill(-1); let base = 0;
  for (let x = 0; x < gw; x++) for (let y = gh - 1; y >= 0; y--) if (m[y * gw + x] > 0.5) { low[x] = y; base = Math.max(base, y); break; }
  const mp = new Float32Array(gw * (gh + pad)); mp.set(m);
  for (let x = 0; x < gw; x++) if (low[x] >= 0 && low[x] >= base - T.reach * per) for (let y = low[x] + 1; y < gh + pad; y++) mp[y * gw + x] = m[low[x] * gw + x];
  const dark = light(mp, gw, gh + pad, T.wide * per, T.wideSlope * per, vx, vy, T.key, T.shadow[0], T.shadow[1]).subarray(0, gw * gh);
  const outer = blur(filled(m, gw, gh), gw, gh, 0.7), rim = light(outer, gw, gh, T.thin * per, T.thinSlope * per, vx, vy, T.back, T.rim[0], T.rim[1]);
  const S = dark.map((v, i) => v * m[i]), E = rim.map((v, i) => v * m[i] * outer[i] * T.rimA);      // the cold side and the rim, each one number a cell
  const fold = hex(o.fold).map((c) => 1 + (c / 255 - 1) * T.cold), lit = hex(o.moon);
  const X0 = new Int32Array(W), U = new Float32Array(W); for (let x = 0; x < W; x++) { const g = Math.min(gw - 1.001, Math.max(0, x / step - 0.5)); X0[x] = g | 0; U[x] = g - X0[x]; }
  for (let y = 0; y < H; y++) {
    const g = Math.min(gh - 1.001, Math.max(0, y / step - 0.5)), y0 = g | 0, v = g - y0, row = y0 * gw;
    for (let x = 0, k = y * W * 4; x < W; x++, k += 4) {
      if (!d[k + 3]) continue; const i = row + X0[x], u = U[x];
      let s = (S[i] * (1 - u) + S[i + 1] * u) * (1 - v) + (S[i + gw] * (1 - u) + S[i + gw + 1] * u) * v; let e = (E[i] * (1 - u) + E[i + 1] * u) * (1 - v) + (E[i + gw] * (1 - u) + E[i + gw + 1] * u) * v;
      if (s < 0.004 && e < 0.004) continue; const L = lightOf(d[k], d[k + 1], d[k + 2]); const grey = 1 - sm(T.grey[0], T.grey[1], chromaOf(d[k], d[k + 1], d[k + 2])); s *= 1 - T.spareA * Math.max(sm(T.spare[0], T.spare[1], L), grey * sm(T.paleGrey[0], T.paleGrey[1], L)); e *= sm(T.ink[0], T.ink[1], L);
      for (let c = 0; c < 3; c++) { let p = d[k + c]; p += (p * fold[c] - p) * s; p += (lit[c] - p) * e; d[k + c] = p + 0.5; }
    }
  }
}

// the sleuth fights in every place: his moon is the mean of all of theirs, not the first one's
const MOONS = (() => { const all = Object.values(GAMMA.places).map((p) => hex(p.moon)); return `#${[0, 1, 2].map((c) => Math.round(all.reduce((t, q) => t + q[c], 0) / all.length).toString(16).padStart(2, '0')).join('')}`; })();
// a flame is its own light: neither the night nor the moon is laid over it (`o.glows`). Its orange and its yellow, and none of the sleuth's paints in any gamma
const fire = (d, k) => d[k] - d[k + 2] > 185 && d[k + 1] - d[k + 2] > 40;
// `o`: pts, the sheet's width on the screen in points; from, its middle on the screen; to, the moon's middle; place, whose moon (none: the sleuth's).
// A piece of a sheet that was glued before (stage.js, `arm`) is given that sheet's `from`, its `step` and its `body` (left in `t.body`), and comes out as the whole would;
// `his`, which of its pixels are the weapon's, and `mid`, the body it is shaded by: the same in every cel, or a pipe turns from orange to violet when he is struck. `glows`: its fire stays as it is painted
// it gives the page a breath before each sheet, so that a map walking beside it (cel-walk) is not held for the whole bake
export async function glue(t, o) {
  await new Promise((r) => setTimeout(r, 0));
  const img = t.image, own = img instanceof HTMLCanvasElement, c = own ? img : document.createElement('canvas');
  if (!own) { c.width = img.width; c.height = img.height; }
  const x = c.getContext('2d', { willReadFrequently: true }); if (!own) x.drawImage(img, 0, 0);
  const W = c.width, H = c.height, px = x.getImageData(0, 0, W, H), paints = { fold: GAMMA.me.fold, moon: o.place ? GAMMA.places[o.place].moon : MOONS };
  const d = px.data, raw = o.his ? d.slice() : null, back = (from, is) => { for (let k = 0; k < d.length; k += 4) if (is(k)) { d[k] = from[k]; d[k + 1] = from[k + 1]; d[k + 2] = from[k + 2]; } };
  t.body = shade(d, W * H, paints, o.body); if (raw && Math.abs(o.mid - o.body) > 0.03) { const q = raw.slice(); shade(q, W * H, paints, o.mid); back(q, o.his); }
  moon(d, W, H, { ...o, ...paints }); if (o.glows) back(raw, (k) => fire(raw, k));
  x.putImageData(px, 0, 0); t.image = c; t.needsUpdate = true; return t;
}
