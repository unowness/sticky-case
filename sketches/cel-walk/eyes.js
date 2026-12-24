// What a foe of the map sees and hears, as it is shown (senses.js: the rule and its numbers). A drawing of a foe has one side only: with his back to the eye of the player it goes dark, for his face is on the other side.
// The light of his eyes on the ground before him was tried and taken off (the owner, 2026-12-24: «Желтый свет перед врагами не нужен»); the rule of who strikes first is the same without it.
// A thing that comes down among them sends a ring over the ground, as far as it is heard; over the head of whoever minds it stands a sign while it lasts.
import * as THREE from '../../vendor/three/three.module.js';
import { makeWord } from '../clay-battle/letters.js';
import { SIZE } from '../clay-battle/sizes.js';
import { SENSES } from './senses.js';

// EVERY NUMBER, each a guess until he has seen it. `turn`: how fast the dark of his back follows his head, 1/s; `dark`: how much of his paint is left on his back; `ring`: s, how long the sound runs over the ground
const LOOK = { turn: 14, dark: 0.34, ring: 0.7 }, SIGNS = { stone: '?', clock: '?!', skull: '!!' };
// What is told of a thing that has come into his pocket (tips.js), instead of how it is thrown out
export const TELLS = { stone: ['Tap to', 'lure a foe'], clock: ['Tap to', 'stop a foe'], skull: ['Tap to', 'scare a foe'] };

const flat = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), VERTEX = 'varying vec2 g, w; void main() { g = position.xz; vec4 q = modelMatrix * vec4(position, 1.); w = q.xz; gl_Position = projectionMatrix * viewMatrix * q; }';
const TORN = 'float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }';
const onGround = (uniforms, fragmentShader, order) => { const m = new THREE.Mesh(flat, new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader, transparent: true, depthWrite: false })); m.renderOrder = order; m.position.y = 0.02; m.visible = false; m.frustumCulled = false; return m; };

// `scene`: the world; `ui`: whatever has a `root` in the screen's points, for the signs
export function makeEyes({ scene, ui, calm, most = 4 }) {
  let rings = 0; const all = Array.from({ length: most }, () => {
    const box = new THREE.Group(); ui.root.add(box);
    const says = Object.fromEntries(Object.entries(SIGNS).map(([k, t]) => [k, makeWord({ root: box }, t, { from: [-40, 0], to: [40, 0], cap: SIZE.figure, burst: 2, each: 60, order: 70, glow: 0, high: 30 })])); return { box, says, at: 0, back: 0, who: null, now: null };
  }), ring = onGround({ far: { value: 1 }, at: { value: 0 } }, `varying vec2 g, w; uniform float far, at; ${TORN} void main() { float l = length(g) * far + (noise(w * 2.1) - .5) * .3, r = at * far; if (abs(l - r) > .16 * (1.3 - at) || l > far) discard; gl_FragColor = vec4(1., .98, .9, .9 * (1. - at * at)); }`, -6); scene.add(ring);
  return {
    // it has come down there
    sound(at) { ring.position.x = at.x; ring.position.z = at.z; ring.scale.set(SENSES.ears, 1, SENSES.ears); ring.material.uniforms.far.value = SENSES.ears; rings = 0; ring.material.uniforms.at.value = calm ? 0.6 : 0; ring.visible = true; },
    // `top`: the point of the screen over the head of the foe `e`; `clear(x, y)`: how much room the interface leaves there, 0 to 1; `fwd`: where the player looks. Answers with the tone of his drawing
    foe(n, e, { top, clear, fwd, dt }) {
      const q = all[n]; if (!q) return 1; const { box, says } = q; if (q.who !== e) { q.who = e; q.at = e.facing; q.back = 0; for (const k in says) says[k].hide(); q.now = null; }
      q.at += Math.atan2(Math.sin(e.facing - q.at), Math.cos(e.facing - q.at)) * (calm ? 1 : 1 - Math.exp(-dt * LOOK.turn));
      const want = e.heard && e.heard.step !== 'back' ? e.heard.kind : null; if (want !== q.now) { if (q.now) says[q.now].stop(); if (want) says[want].start(); q.now = want; } box.position.set(top[0], -top[1], 0); box.scale.setScalar(clear(top[0], top[1] - SIZE.figure / 2));
      const away = Math.sin(q.at) * fwd.x + Math.cos(q.at) * fwd.z > 0.3 ? 1 : 0; q.back += (away - q.back) * (calm ? 1 : 1 - Math.exp(-dt * LOOK.turn)); return 1 - (1 - LOOK.dark) * q.back;
    },
    // `count`: so many foes are left on the map; `on`: he walks there, and nothing lies over it
    frame(dt, beat, count, on) {
      all.forEach((q, n) => { if (n >= count) { q.who = null; if (q.now) { q.says[q.now].stop(); q.now = null; } } q.box.visible = on; for (const k in q.says) q.says[k].frame(dt, beat, 0); });
      if (ring.visible) { rings += dt / LOOK.ring; if (!calm) ring.material.uniforms.at.value = Math.min(1, rings); if (rings >= 1) ring.visible = false; }      // for whoever asked for less motion it stands
    } };
}
