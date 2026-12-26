// What lives behind the offer of three trinkets (pick.js), instead of the map under the dark: the painted sky of the place he is in, wound round its moon (the owner, 2026-12-20: «фон какой-нибудь прикольный можно придумать
// анимированный»; picked of six on sheet 1047, «беру S1·B»; the other five are in git, 61ef2f7). It is painted as the stage is: flat inks of the place, hard edges, twelve drawings a second, under the same pixels and lines (crt.js).
// What is read over it must be read in every drawing: so its inks are mixed here, no lighter than the paper-white rule and the paint of the name allow (READ); the moon, which is lighter, stands where nothing is written.
// tools/pick.mjs measures it.
import * as THREE from '../../vendor/three/three.module.js';
import { load } from '../clay-battle/cel.js';
import { mix } from '../clay-battle/gamma.js';
import { COL, ROW } from '../clay-battle/sizes.js';

const DRAWING = 1 / 12, OPEN = 0.26, SHUT = 0.24, READ = 5.15;      // seconds; how many times lighter than its ground a word must be: WCAG AA asks 4.5 of the smallest, the lines of the tube (crt.js) take a tenth of it

// The moon hangs over the row of the trinkets he wears (../clay-battle/frames.js belt) and clear of it, ring and all: a trinket on it would be another colour than its neighbour (2026-12-25, when that row went up to the third)
const MOON = [COL.m(6, 7), ROW.a(3) - 60];

// ---------- the inks ----------
const line = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), bent = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055), rgb = (h) => [1, 3, 5].map((k) => line(parseInt(h.slice(k, k + 2), 16) / 255));
export const lightOf = (h) => { const [r, g, b] = rgb(h); return r * 0.2126 + g * 0.7152 + b * 0.0722; };
// the same paint, no lighter than `most`
export const under = (h, most) => { const l = lightOf(h), k = Math.min(1, most / l); return `#${rgb(h).map((v) => Math.round(bent(v * k) * 255).toString(16).padStart(2, '0')).join('')}`; };
// the lightest ground on which both the name and the rule are read
export const most = (pal) => Math.min(0.075, ...[pal.word.face, pal.paper[0]].map((h) => (lightOf(h) + 0.05) / READ - 0.05));
const inks = (pal) => { const top = most(pal), sky = pal.sky[0]; return { deep: under(mix(pal.cloud, pal.ink, 0.35), top * 0.1), dark: under(mix(sky, pal.cloud, 0.45), top * 0.34), mid: under(sky, top * 0.66), top: under(mix(sky, pal.moon, 0.12), top), moon: pal.moon, ink: pal.ink }; };

// ---------- the drawing ----------
// the painted clouds of the place, wound into the moon: the sheet is laid round it, its length along the circle, its height along the logarithm of the way out, so that a cloud keeps its shape at any distance
const SKY = `varying vec2 v; uniform float t, open, shut, fade, hush; uniform vec2 at; uniform vec3 deep, dark, mid, top, moon, ink; uniform sampler2D low; const float PI = 3.14159265;
    float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
    float teeth(float x) { float k = floor(x), f = fract(x); return mix(h1(k), h1(k + 1.) * .3, f); }                                   // a brush pulled off its line: each tooth steep on one side
    float cloud(vec2 d, float n, float wind, float go, float in_) { float a = atan(d.y, d.x) / (2. * PI), r = log(max(length(d), 1.)); return texture2D(low, vec2(n * a + go, r * n * .212 - wind * a + in_)).a; }
    vec3 ground(vec2 p) { vec2 d = p - vec2(${MOON.map((v) => v.toFixed(1))}); float r = length(d); if (r < 42.) return mix(moon, mid, .2 + .4 * hush); if (r < 51. + 2. * mod(floor(t * 3.), 2.)) return mix(top, moon, .16);
      // far from the moon a sheet laid as often as near it would be drawn out, and its brush with it: past the middle of the screen it is laid twice as often. A sheet laid round is folded, face to face, and at a fold left is
      // the mirror of right; down there, where nothing stands before it, that made one great bat. So there the two sheets lie half a sheet apart, no fold upon a fold, and are wound three times as hard, which leans the two wings unlike
      bool out_ = r > 330. + 70. * teeth(atan(d.y, d.x) * 14.); vec3 c = mid; if (out_ ? cloud(d, 4., 6., -t * .1 + .3, t * .07 + .2) > .5 : cloud(d, 2., 2., -t * .05, t * .035 + .4) > .5) c = dark; if (out_ ? cloud(d, 8., 6., -t * .2 + .1, t * .14 + .3) > .5 : cloud(d * 1.06, 4., 2., -t * .11, t * .07) > .5) c = mix(deep, dark, .3); return c; }
    void main() { vec2 p = v, d = p - at; float a = atan(d.y, d.x), r = length(d) + teeth(a * 9. / PI + floor(t * 12.) * 3.7) * 46., edge = open * 620., gone = shut * 620.; if (open < 1. && r > edge) discard; if (shut > 0. && r < gone) discard;
      vec3 c = ground(p); if ((open < 1. && r > edge - 14.) || (shut > 0. && r < gone + 14.)) c = ink; gl_FragColor = vec4(c, fade); }`;

// `over`: the painted stage over the map (crt.js); `held`: nothing moves, for whoever asked for less motion and for a picture: the sky stands, and it fades in and out
export async function makeBack({ over, W, H, held, places }) {
  const u = { t: { value: 4 }, open: { value: 1 }, shut: { value: 0 }, fade: { value: 1 }, hush: { value: 0 }, at: { value: new THREE.Vector2(W / 2, H * 0.54) }, low: { value: null }, ...Object.fromEntries(['deep', 'dark', 'mid', 'top', 'moon', 'ink'].map((n) => [n, { value: new THREE.Color() }])) };
  const mat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: u, vertexShader: `varying vec2 v; void main() { v = vec2(position.x + ${(W / 2).toFixed(1)}, ${(H / 2).toFixed(1)} - position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`, fragmentShader: SKY }), mesh = new THREE.Mesh(new THREE.PlaneGeometry(W + 40, H + 40), mat);
  mesh.name = 'sky'; mesh.position.set(W / 2, -H / 2, 0); mesh.renderOrder = 5; mesh.visible = false; over.root.add(mesh);
  const sheets = Object.fromEntries(await Promise.all(places.map(async (p) => { const t = await load(`art/${p}-low.webp`, false, true); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; return [p, t]; })));      // the painter's low clouds of every place: before the last fight he picks where he took his last photograph, and that may be any of the four
  let on = false, leaving = 0, wait = 0, left = 0, kick = 0, hushed = 0;
  return {
    mesh, get on() { return on; }, get whole() { return on && u.open.value >= 1 && !leaving && u.fade.value >= 1; },      // `whole`: nothing of the map is seen, so it need not be drawn
    paint(pal, place) { for (const [n, h] of Object.entries(inks(pal))) u[n].value.set(h); u.low.value = sheets[place]; },
    show() { on = true; leaving = 0; kick = 0; u.shut.value = 0; u.open.value = held ? 1 : 0; u.fade.value = held ? 0 : 1; },
    // the map again, in a hole that grows from where he stands; `after`: in so many seconds
    leave(after = 0) { if (!on || leaving) return; leaving = 1; wait = after; },
    hide() { on = false; leaving = 0; mesh.visible = false; },
    // it feels what happens before it: the sky hurries for a moment
    kick(v) { if (!held) kick = Math.max(kick, v); },
    // while one is pressed, `v` from 0 to 1, the moon steps back: two lights on one screen would share his eye
    hush(v) { hushed = v; },
    frame(dt, seen) {
      mesh.visible = on && seen; if (!on) return; if (wait > 0) wait -= dt;
      if (held) u.fade.value = Math.max(0, Math.min(1, u.fade.value + dt / 0.12 * (leaving && wait <= 0 ? -1 : leaving ? 0 : 1))); else { u.open.value = Math.min(1, u.open.value + dt / OPEN); if (leaving && wait <= 0) u.shut.value = Math.min(1, u.shut.value + dt / SHUT); }
      if (leaving && (held ? u.fade.value <= 0 : u.shut.value >= 1)) { this.hide(); return; } if (held) return;
      kick *= Math.exp(-dt * 5); left += dt; if (left < DRAWING) return; left %= DRAWING; u.t.value += DRAWING * (1 + kick * 4); u.hush.value += (hushed - u.hush.value) * 0.6;
    },
  };
}
