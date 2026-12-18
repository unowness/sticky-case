// Flat drawn figures standing on a 3D ground, the way a paper theatre stands on its stage: every figure is a card that
// turns to the camera about its own foot. One draw call a sheet, plus one for the sheet's cast shadows.

import * as THREE from 'three';
import { CASTS } from '../clay-battle/gamma.js';

export const shared = {
  time: { value: 0 }, gust: { value: 0 },
  right: { value: new THREE.Vector3(1, 0, 0) },   // the camera's right, along the ground
  tall: { value: 1 },                             // cards are stretched by what the camera's tilt takes from them
  light: { value: new THREE.Vector2(0.8, 0.6) },  // which way shadows fall, along the ground
  fogInk: { value: new THREE.Color('#0c2629') }, fogNear: { value: 18 }, fogFar: { value: 34 },
  heroAt: { value: new THREE.Vector3() },         // on the screen, pixels, and the depth from the camera
  hole: { value: 1 },                             // the radius of the window round the hero, pixels
  torn: { value: 0.13 }, grain: { value: 3 }, leaveAt: { value: new THREE.Vector2(1.05, 1.22) },     // how much of a card's foot is torn into blades; the see-through pattern's dot, pixels; how far below the screen a card's foot may stand
};

const HEAD = /* glsl */`
attribute vec4 place;   // x, z, lift, phase
attribute vec4 size;    // width, height, anchor (share of the width), sway at the top, m
attribute vec4 cell;    // u, v of the top left, width and height, in shares of the sheet
attribute vec4 look;    // flip (-1 or 1), lean in radians, tone, shadow strength
uniform float time, gust, tall; uniform vec2 leaveAt;
uniform vec3 right;
uniform vec2 light;
varying vec2 uvAt, local; varying vec4 seen; varying float depth, gone;
float sway(float h) { return size.w * h * h * (sin(time * 1.7 + place.w) * .5 + sin(time * 3.1 + place.w * 2.3) * .25 + gust * 1.5); }
`;

const CARD = HEAD + /* glsl */`
void main() {
  float x = (position.x + .5 - size.z) * size.x * look.x, y = position.y * size.y;
  float c = cos(look.y), s = sin(look.y);
  vec2 q = vec2(x * c - y * s + sway(position.y), x * s + y * c);
  vec3 at = vec3(place.x, place.z, place.y) + right * q.x + vec3(0., q.y * tall, 0.);
  uvAt = vec2(cell.x + (position.x + .5) * cell.z, cell.y + (1. - position.y) * cell.w);
  vec4 v = viewMatrix * vec4(at, 1.);
  depth = -v.z; seen = look; local = vec2(position.x * size.x, position.y);
  gl_Position = projectionMatrix * v;
  // A card whose foot is well below the screen would only hang in front of the lens: it goes.
  vec4 foot = projectionMatrix * viewMatrix * vec4(place.x, 0., place.y, 1.);
  gone = smoothstep(leaveAt.x, leaveAt.y, -foot.y / foot.w);
}`;

const CARD_INK = /* glsl */`
uniform sampler2D sheet; uniform vec3 fogInk; uniform float fogNear, fogFar, hole, torn, grain; uniform vec3 heroAt;
varying vec2 uvAt, local; varying vec4 seen; varying float depth, gone;
float bayer(vec2 p) { p = mod(floor(p), 4.); vec2 a = mod(p, 2.), b = floor(p / 2.);
  return (4. * mod(a.x + a.y, 2.) + 2. * a.y + mod(b.x + b.y, 2.) + .5 * b.y) / 7.5; }
void main() {
  vec4 c = texture2D(sheet, uvAt);
  float edge = fwidth(c.a);
  float a = clamp((c.a - .5) / max(edge, .001) + .5, 0., 1.);
  if (a < .02) discard;
  if (seen.w >= 0.) {
    // The foot of the scenery is torn into blades, so that no card shows its straight cut on the ground.
    if (local.y < torn * abs(fract(local.x * 5.3) - .5) * 2. * (.5 + .5 * sin(local.x * 23.))) discard;
    if (gone > bayer(gl_FragCoord.xy / grain) * .98 + .01) discard;
  }
  // A window round the hero through whatever stands nearer than he does.
  if (seen.w >= 0. && depth < heroAt.z - .6) {
    float d = distance(gl_FragCoord.xy, heroAt.xy) / hole;
    if (d < 1. && smoothstep(.55, 1., d) * .9 + .1 < bayer(gl_FragCoord.xy / grain) + .12) discard;
  }
  vec3 ink = c.rgb * seen.z;
  gl_FragColor = vec4(mix(ink, fogInk, smoothstep(fogNear, fogFar, depth) * .92), a);
}`;

const SHADE = HEAD + /* glsl */`
void main() {
  vec2 across = vec2(-light.y, light.x);
  float x = (position.x + .5 - size.z) * size.x * look.x + sway(position.y) * .6, y = position.y * size.y * 1.15;
  vec2 g = place.xy + across * x + light * (y + place.z * 1.15);
  uvAt = vec2(cell.x + (position.x + .5) * cell.z, cell.y + (1. - position.y) * cell.w);
  vec4 v = viewMatrix * vec4(g.x, .012, g.y, 1.);
  depth = -v.z; seen = look; local = vec2(0.); gone = 0.;
  gl_Position = projectionMatrix * v;
}`;

const SHADE_INK = /* glsl */`
uniform sampler2D sheet; uniform float fogNear, fogFar;
varying vec2 uvAt, local; varying vec4 seen; varying float depth, gone;
void main() {
  if (texture2D(sheet, uvAt).a < .5 || abs(seen.w) < .05) discard;
  gl_FragColor = vec4(${CASTS}, .62 * abs(seen.w) * (1. - smoothstep(fogNear, fogFar, depth)));
}`;

export function makeCards(scene, texture, sheetSize, cells, capacity) {
  const base = new THREE.PlaneGeometry(1, 1, 1, 6).translate(0, 0.5, 0), g = new THREE.InstancedBufferGeometry();
  g.index = base.index; g.setAttribute('position', base.attributes.position);
  const data = {};
  for (const n of ['place', 'size', 'cell', 'look']) {
    data[n] = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
    data[n].setUsage(THREE.DynamicDrawUsage);
    g.setAttribute(n, data[n]);
  }
  g.instanceCount = 0;
  const uniforms = { ...shared, sheet: { value: texture } };
  const card = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader: CARD, fragmentShader: CARD_INK, side: THREE.DoubleSide, alphaToCoverage: true }));
  // Shadows: one tone however many fall on a place (the stencil counts a pixel once).
  const shade = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader: SHADE, fragmentShader: SHADE_INK, side: THREE.DoubleSide,
    transparent: true, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp }));
  shade.renderOrder = -5; card.frustumCulled = shade.frustumCulled = false;
  scene.add(shade, card);
  let count = 0;
  return {
    // One card: where, which drawing, how tall (m). Returns its number, for `move`.
    put(k, { x, z, lift = 0, phase = 0, name, height, width, anchor, sway = 0, flip = 1, lean = 0, tone = 1, shadow = 1, solid = false }) {
      const [cx, cy, cw, ch] = cells[name], w = width ?? height * (cw / ch);
      data.place.setXYZW(k, x, z, lift, phase);
      data.size.setXYZW(k, w, height, anchor ?? 0.5, sway);
      data.cell.setXYZW(k, cx / sheetSize[0], cy / sheetSize[1], cw / sheetSize[0], ch / sheetSize[1]);
      data.look.setXYZW(k, flip, lean, tone, solid ? -Math.max(shadow, 0.001) : shadow);
      count = Math.max(count, k + 1); g.instanceCount = count;
      for (const n in data) data[n].needsUpdate = true;
      return k;
    },
    add(o) { return this.put(count, o); },
    trim(n) { count = n; g.instanceCount = n; },
    get count() { return count; },
  };
}
