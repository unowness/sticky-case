// A painted sheet on the screen: how it is read, and the material that swaps its paints for a palette's and lets its line boil.
import * as THREE from '../../vendor/three/three.module.js';
import { dye } from './dye.js';
import { askPicture } from './ask.js';

export const CEL = '../cel-battle/art/', here = (p) => new URL(p, import.meta.url).href;
// `raw`: as it is painted, whatever the gamma (dye.js)
export const load = async (p, pixel, raw) => { const t = await askPicture(here(p)); if (!raw) await dye(t, p); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.wrapS = pixel ? t.wrapS : THREE.ClampToEdgeWrapping; return t; };
export const vec = (h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };

const N = 10;
export function paintable(map, roles, o = {}) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { map: { value: map }, src: { value: Array.from({ length: N }, () => new THREE.Vector3()) }, dst: { value: Array.from({ length: N }, () => new THREE.Vector3()) }, n: { value: roles.length }, beat: { value: 0 }, boil: { value: o.boil || 0 }, pan: { value: 0 }, flap: { value: o.flap || 0 }, wind: { value: o.wind || 0 }, coat: { value: o.coat || 0 }, tear: { value: 0 }, roll: { value: 0 }, cut: { value: 1 }, gone: { value: 0 }, rim: { value: new THREE.Vector3(1, 1, 1) }, shade: { value: 0 }, flow: { value: 0 }, plate: { value: new THREE.Vector4(0, 0, 0, 0) }, shine: { value: -1 }, dim: { value: new THREE.Vector3() }, flash: { value: 0 }, red: { value: 0 } },
    vertexShader: `varying vec2 u; uniform float beat, boil, flap, wind, pan, coat;
      float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main() { u = uv; vec3 p = position; vec2 k = floor(uv * vec2(10., 13.) + .5);
        float rest = mix(1., smoothstep(.24, .42, uv.y), coat); p.xy += (vec2(h(k + beat), h(k.yx + beat + 7.)) - .5) * boil * rest;                                   // the line boils: each drawing a little off the last
        float low = mix(smoothstep(.42, .0, uv.y) * (0.35 + abs(uv.x - .5) * 1.6), smoothstep(.37, .48, uv.y) * smoothstep(.66, .53, uv.y) * smoothstep(.44, .04, uv.x) * 1.5, coat);
        p.x += sin(beat * .9 + uv.x * 7.) * flap * low; p.y += sin(beat * 1.1 + uv.x * 9. + 1.) * flap * .7 * low;   // the coat's tails in the wind
        p.x += sin(beat * .16 + uv.y * 5.) * wind * uv.y + pan * (1. - uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec2 u; uniform sampler2D map; uniform float tear, roll, beat; uniform vec3 src[${N}], dst[${N}]; uniform int n; uniform float cut, shade, gone, flow, shine, flash, red; uniform vec4 plate; uniform vec3 dim, rim;
      float h2(vec2 p) { return fract(sin(dot(p, vec2(27.1, 61.7))) * 43758.5); } float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
      vec3 key(vec3 c) { float y = dot(c, vec3(.299, .587, .114)); return vec3(y, (c.r - y) * 1.7, (c.b - y) * 1.7); }
      void main() { vec2 q = u; q.x += flow; if (tear > 0.) { float r = fract(sin(floor(u.y * 22.) * 91.7 + beat * 3.1) * 4375.5); q.x += (r - .5) * tear * step(.55, fract(r * 7.)); } q.y = roll > 0. ? fract(q.y + roll) : q.y; float left = 1.;
        if (gone > 0.) { q.x += sin(u.y * 26. + beat * 1.9) * gone * .035; left = n2(u * vec2(9., 11.)) * .6 + n2(u * vec2(24., 29.) + 5.) * .3 + (1. - u.y) * .22 - gone * 1.2; if (left < 0.) discard; }      // the cel burns through from the top: holes, a dark lip, a light one
        vec4 t = texture2D(map, q); float a = mix(t.a, step(.5, t.a), cut); if (a < .02) discard; if (shade > 0.) { gl_FragColor = vec4(dim, a * shade); return; } if (gone > 0. && left < .085) { gl_FragColor = vec4(left < .045 ? rim : dim, a); return; }
        if (shine >= 0.) { vec2 s = (u - plate.xy) / plate.zw; float w = s.x + s.y * .35 - shine * 1.9 + .5; if (s.x > 0. && s.x < 1. && s.y > 0. && s.y < 1. && t.b > .52 && t.b > t.r - .02) t.rgb = abs(w) < .13 || abs(w - .24) < .05 ? vec3(.36, .62, .98) : t.rgb; }      // the sky runs over the iron of his heel
        if (n == 0) { if (flash > 0.) { float y = dot(t.rgb, vec3(.299, .587, .114)); t.rgb = mix(t.rgb, red > .5 ? mix(vec3(.16, .0, .06), vec3(.93, .16, .12), smoothstep(.02, .62, y)) : mix(rim, t.rgb * .35, smoothstep(.03, .5, y)), flash); } gl_FragColor = vec4(t.rgb, a); return; }
        vec3 k = key(t.rgb), sum = vec3(0.); float w = 0.; for (int i = 0; i < ${N}; i++) { if (i >= n) break; vec3 d = k - key(src[i]); float q = 1. / pow(dot(d, d) + 2e-4, 2.6); sum += dst[i] * q; w += q; } gl_FragColor = vec4(sum / w, a); }` });
  m.userData.roles = roles; m.userData.paint = (p) => { const own = m.userData.roles; m.uniforms.dim.value = vec(p.ink); m.uniforms.rim.value = vec(p.paper[0]); m.uniforms.n.value = own.length; if (!own.length) return; const r = own.concat(Array(N - own.length).fill(own[0])); m.uniforms.src.value = r.map(([a]) => vec(a)); m.uniforms.dst.value = r.map(([, f]) => vec(f(p))); };
  return m;
}

