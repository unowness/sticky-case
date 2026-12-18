// The bare patterns of the last fight, and of the gallery: two inks, large pixels, everything goes one way. `channels` in palettes.js names the inks, the
// pattern, its slant in degrees and where it goes.
import * as THREE from '../../vendor/three/three.module.js';
import { PALETTES } from './palettes.js';

const CHANNELS = PALETTES.channel.channels, KINDS = ['checker', 'zigzag', 'rings', 'grid'];
export function makePattern(W, H, order = 0.5) {
  const ink = new THREE.ShaderMaterial({ transparent: true, depthTest: false, side: THREE.DoubleSide, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, kind: { value: 0 }, slant: { value: 0 }, go: { value: new THREE.Vector2() }, noise: { value: 0 }, tear: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 p; uniform vec3 a, b; uniform int kind; uniform float slant; uniform vec2 go; uniform float noise, tear, t; float h(vec2 k) { return fract(sin(dot(k, vec2(12.9, 78.2)) + t) * 43758.5); }
      void main() { vec2 f = p; float band = h(vec2(floor(p.y / 19.), 3.)); f.x += (band - .5) * tear * step(.45, fract(band * 7.)) * 240.; vec2 c = f - vec2(60., -70.), q = mat2(cos(slant), sin(slant), -sin(slant), cos(slant)) * f + go; float v;
      if (kind == 0) v = mod(floor(q.x / 44.) + floor(q.y / 44.), 2.); else if (kind == 1) v = step(.5, fract((q.y + abs(mod(q.x, 60.) - 30.) * 1.1) / 62.)); else if (kind == 2) v = step(.5, fract((length(c) - go.y) / 92.)); else v = max(step(.72, fract(q.x / 54.)), step(.72, fract(q.y / 54.))); vec3 k = mix(a, b, v);
      if (noise > 0.) { vec2 g = floor(p / vec2(5., 3.34)); float w = h(g), row = h(vec2(floor(p.y / 24.), 9.)), lost = step(h(g + 7.), noise * (.75 + row * .6)), dark = smoothstep(60., 0., abs(mod(p.y + t * 31., 620.) - 310.)) * .35; k = mix(k, vec3(w * w * .95 + .08 - dark), lost); }      // the channel is lost: white noise, a dark band rolls through it
      gl_FragColor = vec4(k, 1.); }` }), mesh = new THREE.Mesh(new THREE.PlaneGeometry(W + 40, H + 40), ink), u = ink.uniforms; let tune = 0, go = [1, 0];
  mesh.position.set(W / 2, -H / 2, 0); mesh.renderOrder = order;
  return { mesh, get tune() { return tune; },
    channel(n) { const [p, q, kind, slant, way] = CHANNELS[n % CHANNELS.length]; tune = n; u.a.value.set(p); u.b.value.set(q); u.kind.value = KINDS.indexOf(kind); u.slant.value = slant * Math.PI / 180; go = way; },
    roll(v) { u.go.value.set(go[0] * v, go[1] * v); },
    // `v`: how much of it is lost in white noise; `tear`: how far its lines slip; `t`: the moment
    noise(v, tear, t) { u.noise.value = v; u.tear.value = tear; u.t.value = t; } };
}
