// The sleuth on the map: which painted drawing of his walk, where, and all that ties him to the ground (the owner, 2026-12-16: «он парит над картинкой»).
// A drawing follows from the way he has gone, never from a clock, and each lasts as long as its foot needs to go back (walk_cycle.py), so a sole that is
// down stays down. Between two drawings the legs of the profile lean after the ground. On a slant the feet are set along the way he goes, not along the screen.
import * as THREE from '../../vendor/three/three.module.js';
import { shared } from '../paper-walk/billboards.js';
import { CASTS } from '../clay-battle/gamma.js';

const PALE = new THREE.Color('#fff'), TAU = Math.PI * 2, turnTo = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ROWS = [null, 0, 0.12, 0.3, 0.5, 0.7, 0.95, null];      // heights of the sheet's bends, metres: its foot, then its top
const POOL = 0.07, HEEL = [0.06, 0.2], SOLE = 0.5, PRINTS = 16, PRINT = 2.4, PUFFS = 20, PUFF = 0.42;      // how far the dark goes round a sole; to his side and before him, where a heel comes down and where its print lies; how many; seconds they last
const SIDE = [0.42, 0.56];      // how much of his way goes across the screen: above the second he is seen in profile, below the first from the front or the back

// `trail`: the legs against the ground now, across the screen and towards us; `slant`: how much nearer to us a foot stands that is a metre further across
const SET = /* glsl */`
attribute float row; uniform vec4 cell, box; uniform vec3 at, toward, eye, right; uniform vec2 trail; uniform float slant, tall, breath; varying vec2 uvAt; varying float depth, high;
float hold(float y) { return 1. - smoothstep(.1, .95, y); }
float rowAt() { return row < .5 ? -box.w : row < 1.5 ? 0. : row < 2.5 ? ${ROWS[2]} : row < 3.5 ? ${ROWS[3]} : row < 4.5 ? ${ROWS[4]} : row < 5.5 ? ${ROWS[5]} : row < 6.5 ? ${ROWS[6]} : box.z; }
void cut(float y) { uvAt = vec2(mix(cell.x, cell.z, position.x), mix(cell.y, cell.w, (box.z - y) / (box.z + box.w))); }`;
const CARD = /* glsl */`${SET}
void main() {
  float y = rowAt(), x = mix(box.x, box.y, position.x), h = hold(y); cut(y); high = y;
  vec3 w = at + right * (x + trail.x * h) + toward * ((x * slant + trail.y) * h - min(y, 0.) / .73) + vec3(0., max(y, 0.) * tall * breath, 0.) + eye * .12;      // a little nearer to the eye than the floor he is on
  vec4 v = viewMatrix * vec4(w, 1.); depth = -v.z; gl_Position = projectionMatrix * v;
}`, INK = /* glsl */`
uniform sampler2D sheet; uniform vec3 fogInk, under, air; uniform float fogNear, fogFar; varying vec2 uvAt; varying float depth, high;
void main() {
  vec4 c = texture2D(sheet, uvAt); if (c.a < .5) discard; vec3 k = c.rgb * air;
  k = mix(k, k * .55 + under * .45, (1. - smoothstep(-.1, .6, high)) * .3);      // what he stands on shines on his boots
  gl_FragColor = vec4(mix(k, fogInk, smoothstep(fogNear, fogFar, depth) * .92), 1.);
}`, CAST = /* glsl */`${SET} uniform vec2 light;
void main() {      // the same drawing laid on the floor away from the light: it begins at his very soles, and widens to lie square to the light as the trees' do
  float y = rowAt(), x = mix(box.x, box.y, position.x), h = hold(y), up = max(y, 0.); cut(y); vec2 a = vec2(-light.y, light.x); if (dot(a, right.xz) < 0.) a = -a;
  vec2 g = at.xz + mix(right.xz, a, smoothstep(0., .9, up)) * x + right.xz * trail.x * h + toward.xz * (x * slant + trail.y) * h + light * up * 1.15;
  vec4 v = viewMatrix * vec4(g.x, .012, g.y, 1.); depth = -v.z; gl_Position = projectionMatrix * v;
}`, TOUCH = /* glsl */`uniform vec4 feet; uniform vec3 at, toward, right; uniform vec2 trail; uniform float slant; varying vec2 q; varying float wide;
void main() {
  vec2 f = position.z < .5 ? feet.xy : feet.zw; float x = (f.x + f.y) * .5; wide = max(f.y - f.x, 0.) * .5; q = position.xy * vec2(wide + ${POOL}, .13 + ${POOL}); if (wide < .02) q = vec2(0.);
  vec3 w = at + right * (x + q.x + trail.x) + toward * ((x + q.x) * slant + trail.y + q.y - .05); gl_Position = projectionMatrix * viewMatrix * vec4(w.x, .014, w.z, 1.);
}`;

// `big`: how much larger than life he is; his steps are longer by as much
export function makeHero(scene, { drawings, sheet: drawn, big = 1 }) {
  const more = (v) => (Array.isArray(v) ? v.map(more) : v && v * big), sheet = { ...drawn, metre: drawn.metre / big, lasts: more(drawn.lasts), feet: Object.fromEntries(Object.entries(drawn.feet).map(([k, v]) => [k, more(v)])) };
  const strip = (cols, rows) => { const g = new THREE.BufferGeometry(), p = [], r = [], i = []; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { p.push(x / (cols - 1), y / (rows - 1), 0); r.push(y); if (x < cols - 1 && y < rows - 1) { const k = y * cols + x; i.push(k, k + 1, k + cols, k + 1, k + cols + 1, k + cols); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('row', new THREE.Float32BufferAttribute(r, 1)); g.setIndex(i); return g; };
  const u = { ...shared, sheet: { value: drawings }, cell: { value: new THREE.Vector4() }, box: { value: new THREE.Vector4() }, feet: { value: new THREE.Vector4() }, at: { value: new THREE.Vector3() }, toward: { value: new THREE.Vector3() }, eye: { value: new THREE.Vector3() }, trail: { value: new THREE.Vector2() }, slant: { value: 0 }, breath: { value: 1 }, under: { value: new THREE.Color('#888') }, air: { value: new THREE.Color('#fff') } };
  const sheetOf = strip(7, ROWS.length), mesh = (geo, vertexShader, fragmentShader, o = {}) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader, fragmentShader, side: THREE.DoubleSide, ...o })); m.frustumCulled = false; return m; };
  const card = mesh(sheetOf, CARD, INK);
  // the cast shadow is one tone with the trees' (the stencil counts a pixel once); under a sole it is darker still, so that he is held to the floor even when the light throws his shadow behind him
  const cast = mesh(sheetOf, CAST, `uniform sampler2D sheet; uniform float fogNear, fogFar; varying vec2 uvAt; varying float depth; void main() { if (texture2D(sheet, uvAt).a < .5) discard; gl_FragColor = vec4(${CASTS}, .62 * (1. - smoothstep(fogNear, fogFar, depth))); }`, { transparent: true, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
  const pair = new THREE.BufferGeometry(); pair.setAttribute('position', new THREE.Float32BufferAttribute([0, 1].flatMap((n) => [-1, -1, n, 1, -1, n, 1, 1, n, -1, 1, n]), 3)); pair.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const touch = mesh(pair, TOUCH, `varying vec2 q; varying float wide; void main() { float d = length(vec2(max(abs(q.x) - max(wide - .13, 0.), 0.), q.y)) - .13; if (wide < .02 || d > ${POOL}) discard; gl_FragColor = vec4(.02, .03, .07, d < 0. ? .8 : .46); }`, { transparent: true, depthWrite: false });
  cast.renderOrder = -5; touch.renderOrder = -4;

  // prints that close again, and dust under a heel: each a small pool, the oldest gives way
  const pool = (n, geo, material) => { const m = new THREE.InstancedMesh(geo, material, n); m.frustumCulled = false; for (let k = 0; k < n; k++) m.setMatrixAt(k, new THREE.Matrix4().makeScale(0, 0, 0)); return m; };
  const oval = (z, rx, rz) => { const s = new THREE.Shape(); s.absellipse(0, -z, rx, rz, 0, TAU); return s; }, prints = pool(PRINTS, new THREE.ShapeGeometry([oval(0.1, 0.13, 0.2), oval(-0.24, 0.1, 0.1)], 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0b0c1c', transparent: true, opacity: 0.3, depthWrite: false })); prints.renderOrder = -6;
  const puff = pool(PUFFS, new THREE.CircleGeometry(1, 12), new THREE.MeshBasicMaterial({ color: '#fff' }));
  const marks = [], dust = [], m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0); scene.add(cast, touch, card, prints, puff);

  const st = { at: 0, gone: 0, x: null, z: 0, row: 'front', flip: 1, moving: false }, N = sheet.lasts.length;
  return {
    state: st, card,
    // where he is now, which way he faces, the camera's turn; returns true when a heel comes down
    frame({ x, z, facing, moving, bend = false, breath = 1, calm = false }, yaw, tilt, time) {
      const b = turnTo(facing - yaw), s = Math.sin(b), c = Math.cos(b), wide = Math.abs(s); st.row = wide > SIDE[st.row === 'side' ? 0 : 1] ? 'side' : c > 0 ? 'front' : 'back'; if (wide > 0.12) st.flip = s < 0 ? -1 : 1;
      let heel = false; const far = st.x === null ? 9 : Math.hypot(x - st.x, z - st.z), pace = st.row === 'side' ? Math.max(0.75, wide) : 1;      // on a slant a step is a little longer, so that the foot keeps up with the ground across the screen
      if (moving && !st.moving) { st.at = 3; st.gone = 0; }      // he sets out over a standing leg
      if (moving && far <= 1) { st.gone += far * pace; while (st.gone >= sheet.lasts[st.at]) { st.gone -= sheet.lasts[st.at]; st.at = (st.at + 1) % N; if (st.at % (N / 2) === 0) heel = true; } } st.x = x; st.z = z; st.moving = moving;

      const profile = st.row === 'side' && !bend, [name, over] = bend ? ['bend', 1] : moving ? sheet.cycle[st.row][st.at] : [`${st.row}-stand`, 1], sign = over * (st.row === 'side' || bend ? st.flip : 1), [cx, cy, w, h, ox, oy] = sheet.cells[name], [W, H] = sheet.size, P = sheet.metre;
      u.cell.value.set(cx / W, cy / H, (cx + w) / W, (cy + h) / H); u.box.value.set(-ox / P * sign, (w - ox) / P * sign, oy / P, (h - oy) / P);
      const [f, g] = sheet.feet[name], put = (q) => (q ? (sign > 0 ? q : [-q[1], -q[0]]) : [0, 0]); u.feet.value.set(...put(f), ...put(g));
      const lag = profile && moving ? (st.gone - sheet.lasts[st.at] / 2) / pace : 0; u.trail.value.set(-s * lag, -c * lag); u.slant.value = profile && moving ? Math.max(-0.35, Math.min(0.35, c / s)) : 0;
      u.at.value.set(x, 0, z); u.toward.value.set(Math.sin(yaw), 0, Math.cos(yaw)); u.eye.value.set(Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt)); u.breath.value = breath;

      const go = [Math.sin(facing), Math.cos(facing)];
      if (heel && !calm) {
        const e = st.at ? -1 : 1, put = (fore) => [x + go[0] * fore + go[1] * HEEL[0] * e, z + go[1] * fore - go[0] * HEEL[0] * e]; marks.push({ at: put(SOLE), turn: facing, t: time }); if (marks.length > PRINTS) marks.shift();
        for (const k of [-1, 1]) { dust.push({ at: put(HEEL[1]), to: facing + Math.PI + k * 1.1, r: k * e > 0 ? 0.13 : 0.09, t: time }); if (dust.length > PUFFS) dust.shift(); }
      }
      const step = Math.floor(time * 15) / 15;
      for (let k = 0; k < PRINTS; k++) { const p = marks[k], age = p ? (time - p.t) / PRINT : 1, v = age < 1 ? 1 - Math.max(0, age - 0.55) / 0.45 : 0; prints.setMatrixAt(k, p ? m4.compose(p3.set(p.at[0], 0.011, p.at[1]), q4.setFromAxisAngle(UP, p.turn), s3.set(v, 1, v)) : m4.makeScale(0, 0, 0)); } prints.instanceMatrix.needsUpdate = true;
      const look = q4.setFromEuler(new THREE.Euler(-tilt, yaw, 0, 'YXZ')).clone();
      for (let k = 0; k < PUFFS; k++) { const p = dust[k], age = p ? Math.max(0, step - p.t) / PUFF : 1, v = age < 1 ? p.r * (age < 0.3 ? 0.6 + age * 1.6 : 1.1 * (1 - (age - 0.3) / 0.7)) : 0, d = age * 0.34; if (p) p3.set(p.at[0] + Math.sin(p.to) * d, 0.07 + age * 0.12, p.at[1] + Math.cos(p.to) * d); puff.setMatrixAt(k, v > 0.02 ? m4.compose(p3, look, s3.set(v, v, v)) : m4.makeScale(0, 0, 0)); } puff.instanceMatrix.needsUpdate = true;
      return heel;
    },
    // what he stands on and what he breathes: the boots take a little of the one, all of him a little of the other
    paint(under, air, dt) { const k = 1 - Math.exp(-dt * 8); u.under.value.lerp(under, k); u.air.value.lerp(air, k); puff.material.color.copy(u.under.value).lerp(PALE, 0.5); },
    forget() { st.x = null; st.moving = false; marks.length = dust.length = 0; },
  };
}
