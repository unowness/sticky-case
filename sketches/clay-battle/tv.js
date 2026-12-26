// The television's own picture: whose face is on, the snow between two channels. The clay set (clay.js) wears it on its glass.
import * as THREE from '../../vendor/three/three.module.js';
import { CEL, load, paintable } from './cel.js';
import { SCENES } from './scenes.js';

const FACE = [['#6a5d61', (p) => p.coat], ['#615a42', (p) => p.foe], ['#0b0a0a', (p) => p.ink], ['#ffc40c', (p) => p.bg[0]], ['#fb1808', (p) => p.bg[1]], ['#2a76f2', (p) => p.bg[2]], ['#7f44cc', (p) => p.bg[3]], ['#90d612', (p) => p.bg[4]], ['#ffffff', () => '#ffffff'], ['#2a431c', (p) => p.ivy]];

export async function makeTv() {
  const tv = { who: null, scene: new THREE.Scene(), camera: new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, -1, 1), rt: new THREE.WebGLRenderTarget(112, 88, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), maps: {}, own: new Set() };      // `own`: more pictures that are shown in their own paints (harm.js); `clear` on the snow: no speck and no bar of it runs over what is told
  const files = Object.fromEntries(['me-calm', 'me-fire', 'me-scared', 'foe-grin', 'foe-hit', 'foe-mad'].map((n) => [n, `${CEL}${n}.webp`])); for (const n of ['me-proud', 'me-weak', 'me-mad', 'me-dizzy', 'me-sleep', 'me-find', 'me-drink', 'me-late', 'me-look', 'foe-scared', 'foe-burnt', 'clock-mad']) files[n] = `art/tv-${n}.webp`;
  const faces = (s) => (s.foe.faces ? ['grin', 'hit', 'mad', 'scared', 'burnt', ...(s.boss ? ['calm'] : []), ...(s.foe.more || [])].map((how) => [`${s.foe.faces}-${how}`, s.foe.oneFace || `art/tv-${s.foe.faces}-${how}.webp`]) : []);      // `oneFace`: a foe who stands in with his sketch has one for all five; `more`: the faces only he has (newscenes.js)
  for (const s of Object.values(SCENES)) if (!s.late) Object.assign(files, Object.fromEntries(faces(s)));
  const read = (list) => Promise.all(list.map(async ([n, f]) => { tv.maps[n] = await load(f); })), asked = {}; await read(Object.entries(files));
  tv.ready = (s) => asked[s.foe.faces] ||= read(faces(s).filter(([n]) => !tv.maps[n])).catch((e) => { delete asked[s.foe.faces]; throw e; });      // the faces of a scene marked `late`, when he is first met: on the map as he comes near, in the fight with his board
  // `foe-hit` is whoever `who` is: the foe on the mound, the foe near on the map; his own pictures are shown as painted
  tv.show = (n) => { const who = tv.who, own = (who && n.startsWith('foe-')) || n === 'clock-mad'; tv.mat.uniforms.map.value = tv.maps[own && who ? n.replace('foe', who) : n]; tv.mat.uniforms.n.value = own || tv.own.has(n) ? 0 : FACE.length; };
  tv.mat = paintable(tv.maps['me-calm'], FACE, { tear: true }); tv.mat.transparent = false; tv.face = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.06), tv.mat);
  tv.snow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { t: { value: 0 }, on: { value: 0 }, bar: { value: 2 }, weak: { value: 0 }, clear: { value: 0 } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(uv * 2. - 1., 0., 1.); }',
    fragmentShader: 'varying vec2 u; uniform float t, on, bar, weak, clear; float h(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2)) + t) * 43758.5); } void main() { float line = mod(floor(u.y * 88.), 2.) * .16, g = h(floor(u * vec2(56., 44.))), band = smoothstep(.13, .0, abs(u.y - bar)), speck = step(1. - .015 - weak * .2 - band * .34, h(floor(u * vec2(56., 44.)) + 3.)); float a = max(on, speck * .85 * (1. - clear)); band *= 1. - clear; gl_FragColor = mix(vec4(vec3(band), line + band * .16), vec4(vec3(g * .7 + .25), 1.), a); }' })); tv.snow.renderOrder = 5; tv.scene.add(tv.face, tv.snow);
  return tv;
}
