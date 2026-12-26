// What explains a thing is typed, and an arrow by a pen goes with it (the owner, 2026-12-22: «Я бы делал подписями, шрифтом, как тринкеты подписывают. И, стрелки. Стрелки текста надо красивее
// заверстать как-то»): the face, the size and the paper's white of the rules under the trinkets (cel-walk/pick.js, photo.js). The arrow is as heavy as the letters, leaves the end of the last line as if
// the same hand went on, and its way is the movement the thumb is to make. Both have a rim of the night's ink, for a caption lies on the scene itself: on the pale path the bare white read at 1.2 : 1.
// Both are drawn on the glass (crt.js, CLEAN): the clay throws a hard shadow on the scene, and under the letters it lay beside their rim as a second, dirty one.
import * as THREE from '../../vendor/three/three.module.js';
import { CLEAN } from './crt.js';

export const TYPE = '"Courier New", Courier, monospace', PT = 16, EM = 0.57, LEAD = 1.25;      // the height of the letters, the step from one to the next, from line to line, shares of the height
const RIM = 2.6, K = 6, HIGH = 4;      // points of ink round everything; pixels of a drawing for a point; how far before the page, as «Hit in»
export const wideTyped = (t, pt = PT) => t.length * pt * EM;

// The ways of the pen, the same over the fight's things and over the map's pockets (hints.js, ../cel-walk/tips.js). LINE: from line to line; AIR: what a caption keeps from the thing it stands over, and an arrow from the
// thing it points at (the owner, 2026-12-22: «стрелка слишком близко указывает на барабан»). Every arrow leaves its words a sign and a half away and is a single bow, never a wave: `a`, where it begins, `b`, where it heads, `c`, from where it comes, `d`, where it ends.
export const LINE = PT * LEAD, AIR = PT, CAP = 10;      // CAP: from the foot of a typed line to the head of its capitals: a line typed under the head of a row stands so far under it
export const bow = (a, b, c, d, n = 12) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return [0, 1].map((i) => a[i] * (1 - t) ** 3 + 3 * b[i] * t * (1 - t) ** 2 + 3 * c[i] * t * t * (1 - t) + d[i] * t ** 3); });
export const round = ([x, y], deg, r) => [x + Math.cos(deg * Math.PI / 180) * r, y + Math.sin(deg * Math.PI / 180) * r];
// a tap: out of an end of the last line (`a`, `way`: 1 to the right, -1 to the left), over and square down onto the rim of what stands at `at`, `r` its half-width and the air it keeps, `deg` round from its right
export const tapping = (a, way, at, r, deg) => { const d = round(at, deg, r); return bow(a, [a[0] + way * LINE, a[1]], round(d, deg, LINE), d); };

const DYES = { paper: { value: new THREE.Color('#f0ead2') }, ink: { value: new THREE.Color('#0b0c1c') } };
export function dyeCaptions(pal) { DYES.paper.value.set(pal.paper[0]); DYES.ink.value.set(pal.ink); }
const made = (vertexShader, fragmentShader, uniforms) => new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader, fragmentShader, uniforms: { ...DYES, ...uniforms } });

// `lines`: what is typed; `at`: where the first line begins (`align` -1), has its middle (0) or ends (1), and its foot; `end(side)`: a sign and a half past the end of the last line, for an arrow to leave from (a sign until the owner drew it further off, 2026-12-24); `sign(line, i)`: the middle of a sign and its foot, `i` from the end if it is less than 0
export function makeCaption(ui, lines, { at: [x, y], align = -1, pt = PT, order = 80 }) {
  // a colon at the end of a line that is flush right hangs in the margin, so that the words and not the dots make the edge
  const hung = (l) => (align > 0 && l.endsWith(':') ? 1 : 0), body = Math.max(...lines.map((l) => l.length - hung(l))), cols = body + Math.max(...lines.map(hung)), from = (l) => (align < 0 ? 0 : align ? body - l.length + hung(l) : (cols - l.length) / 2);
  const step = pt * EM, lead = pt * LEAD, pad = RIM + 3, w = cols * step + pad * 2, h = lines.length * lead + pad * 2, n = document.createElement('canvas'), left = align < 0 ? x : align ? x - body * step : x - cols * step / 2;
  n.width = Math.ceil(w * K); n.height = Math.ceil(h * K); const c = n.getContext('2d'); c.scale(K, K); c.font = `700 ${pt}px ${TYPE}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.lineWidth = RIM * 2; c.globalCompositeOperation = 'lighter';
  const put = (how) => lines.forEach((l, k) => [...l].forEach((s, i) => c[how](s, pad + (from(l) + i + 0.5) * step, pad + k * lead + pt * 0.8)));
  c.strokeStyle = '#0f0'; put('strokeText'); c.fillStyle = '#f00'; put('fillText');      // green: the rim, red: the letter
  const map = new THREE.CanvasTexture(n); map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter; map.anisotropy = 4;
  const typed = { value: 0 }, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), made('varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    `varying vec2 u; uniform sampler2D map; uniform vec3 paper, ink; uniform float typed; void main() { vec2 q = (vec2(u.x, 1. - u.y) * vec2(${w.toFixed(3)}, ${h.toFixed(3)}) - ${pad.toFixed(3)}) / vec2(${step.toFixed(3)}, ${lead.toFixed(3)}); float line = clamp(floor(q.y), 0., ${(lines.length - 1).toFixed(1)}); if (line * ${cols.toFixed(1)} + q.x > typed) discard;
      vec4 t = texture2D(map, u); float a = clamp(max(t.r, t.g), 0., 1.); gl_FragColor = vec4(mix(ink, paper, t.r), a); }`, { map: { value: map }, typed }));
  const g = new THREE.Group(), all = lines.length * cols + 2; m.position.set(left - pad + w / 2, -(y - pt * 0.8 - pad + h / 2), HIGH); m.renderOrder = order; m.layers.set(CLEAN); g.add(m); g.visible = false; ui.root.add(g);
  const last = lines.at(-1), foot = y + (lines.length - 1) * lead;
  return { g, get on() { return g.visible; }, end: (side = 1) => [left + (from(last) + (side > 0 ? last.length : 0)) * step + side * step * 1.5, foot - pt * 0.28], sign: (k, i) => [left + (from(lines[k]) + i + (i < 0 ? lines[k].length : 0) + 0.5) * step, y + k * lead], start() { g.visible = true; typed.value = 0; }, hide() { g.visible = false; },
    frame(dt, calm) { if (g.visible && typed.value < all) typed.value = calm ? all : Math.min(all, typed.value + dt * 60); } };      // sixty letters a second: it is there before he looks
}

// A line of the pen along `points` (screen points), thin where it begins, as heavy as the letters where it ends, with an open head. `t` from 0 to 1 is one stroke of it: it is drawn, stands, and runs off after its own head.
const HEAD = 10, OPEN = 0.62, THIN = 0.7, THICK = 1.35;      // the length of a side of the head, how far it opens, radians; half the line's weight at its two ends. The head lies along the last of the line under it (`AIM`) and not along its very end: on a bow the one side would lean on the line
export function makePen(ui, points, order = 82) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, -y, 0)), false, 'centripetal'), AIM = Math.min(0.5, HEAD / curve.getLength()), N = 48, from = { value: 0 }, to = { value: 1 }, g = new THREE.Group(), head = new THREE.Group();
  const ribbon = (path, half) => { const pos = [], s = [], idx = [], n = path.length - 1; path.forEach((p, k) => { const a = path[Math.max(0, k - 1)], b = path[Math.min(n, k + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l, h = half(k / n); pos.push(p.x + nx * h, p.y + ny * h, 0, p.x - nx * h, p.y - ny * h, 0); s.push(k / n, k / n); if (k < n) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2); }); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('s', new THREE.Float32BufferAttribute(s, 1)); q.setIndex(idx); return q; };
  const paint = (dye, cut) => made('attribute float s; varying float v; void main() { v = s; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', `varying float v; uniform vec3 paper, ink; uniform float from, to; void main() { ${cut ? 'if (v < from || v > to) discard;' : ''} gl_FragColor = vec4(${dye}, 1.); }`, { from, to });
  const V = (x, y) => new THREE.Vector3(x, y, 0), line = curve.getSpacedPoints(N), side = (a) => [V(-Math.cos(a) * HEAD, Math.sin(a) * HEAD), V(0, 0)], weight = (u) => THIN + (THICK - THIN) * Math.min(1, u * 1.6), dot = (r) => new THREE.CircleGeometry(r, 14).toNonIndexed();
  const add = (into, geo, dye, cut, o) => { if (!geo.attributes.s) geo.setAttribute('s', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count), 1)); const m = new THREE.Mesh(geo, paint(dye, cut)); m.renderOrder = o; m.layers.set(CLEAN); into.add(m); return m; };
  for (const [dye, more, o] of [['ink', RIM, order], ['paper', 0, order + 0.1]]) {
    add(g, ribbon(line, (u) => weight(u) + more), dye, true, o); add(g, dot(THIN + more), dye, true, o).position.copy(line[0]);      // its beginning is round, and goes first
    for (const a of [OPEN, -OPEN]) { const [e, p] = side(a); add(head, ribbon([e, p], () => THICK + more), dye, false, o); add(head, dot(THICK + more), dye, false, o).position.copy(e); } add(head, dot(THICK + more), dye, false, o);
  }
  g.add(head); g.position.z = HIGH; g.visible = false; ui.root.add(g); const at = new THREE.Vector3(), way = new THREE.Vector3(), DRAWN = 0.32, OFF = 0.74, GONE = 0.92, soft = (v) => { const q = Math.max(0, Math.min(1, v)); return q * q * (3 - 2 * q); };
  return { g, show(v) { g.visible = v; },
    // answers how far the stroke has come, 0 to 1, for the thing under it to answer
    stroke(t, x = 0, y = 0) { const a = soft(t / DRAWN), b = soft((t - OFF) / (GONE - OFF)); to.value = a; from.value = b; g.visible = a > 0.04 && b < 0.96; curve.getPointAt(Math.max(0.001, a), at); curve.getPointAt(Math.max(0, a - AIM), way); way.subVectors(at, way); head.position.copy(at); head.rotation.z = Math.atan2(way.y, way.x); g.position.set(x, -y, HIGH); return a; } };
}
