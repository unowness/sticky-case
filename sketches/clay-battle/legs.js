// Parts of the layout table's mannequin (man.js): lofted tubes, two-tone paint, an ink line and the boot with its iron heel. Not used by the fight.
import * as THREE from '../../vendor/three/three.module.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Rings along a path: [centre, half width, half depth]; `side` is the ring's own x axis.
export function loft(rings, side = V(1, 0, 0), n = 18, round = 2) {
  const at = rings.map((r) => r[0]), pos = [], idx = [];
  rings.forEach(([c, a, b], i) => {
    const t = at[Math.min(i + 1, at.length - 1)].clone().sub(at[Math.max(i - 1, 0)]).normalize(), y = t.clone().cross(side).normalize(), x = y.clone().cross(t).normalize();
    for (let k = 0; k < n; k++) { const q = k / n * Math.PI * 2, cs = Math.cos(q), sn = Math.sin(q), p = (v) => Math.sign(v) * Math.abs(v) ** (2 / round); const v = c.clone().addScaledVector(x, p(cs) * a).addScaledVector(y, p(sn) * b); pos.push(v.x, v.y, v.z); }
  });
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n, c = a + n, d = b + n; idx.push(a, b, c, b, d, c); }
  for (const [i, flip] of [[0, true], [rings.length - 1, false]]) { const c = rings[i][0], m = pos.length / 3; pos.push(c.x, c.y, c.z); for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n; flip ? idx.push(m, b, a) : idx.push(m, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

const LIGHT = new THREE.Vector3(0.75, 0.62, 0.35).normalize();       // where the moon is: upper right, a little behind us
export const paint = (lit, shade, edge = 0.28) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { lit: { value: new THREE.Color(lit) }, shade: { value: new THREE.Color(shade) }, edge: { value: edge }, L: { value: LIGHT } },
  vertexShader: 'varying vec3 n; void main() { n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'varying vec3 n; uniform vec3 lit, shade, L; uniform float edge; void main() { vec3 m = normalize(n) * (gl_FrontFacing ? 1. : -1.); gl_FragColor = vec4(dot(m, L) > edge ? lit : shade, 1.); }' });
export const line = (ink, px) => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { ink: { value: new THREE.Color(ink) }, w: { value: px } },
  vertexShader: 'uniform float w; void main() { vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * normal); vec2 s = vec2(393., 852.) * .5; p.xy += normalize(n.xy + 1e-5) * w / s * p.w; gl_Position = p; }',
  fragmentShader: 'uniform vec3 ink; void main() { gl_FragColor = vec4(ink, 1.); }' });

// A boot: toe to -z, the back of the heel at z = 0, the ground at y = 0.
export function makeBoot(mirror, mat, ink, thin) {
    const add = (to, g, m, o = ink) => { const a = new THREE.Mesh(g, m); to.add(a); if (o) to.add(new THREE.Mesh(g, o)); return a; };
    const b = new THREE.Group(), w = 0.056;
    // the heel block is clad in iron, a rubber tap under it, three rivets across its back
    add(b, loft([[V(0, 0, -0.054), w * 1.06, 0.06], [V(0, 0.012, -0.054), w * 1.05, 0.06]], V(1, 0, 0), 24, 3), mat.heel);
    add(b, loft([[V(0, 0.011, -0.054), w * 1.1, 0.063], [V(0, 0.036, -0.055), w * 1.06, 0.061], [V(0, 0.064, -0.056), w * 1.02, 0.059]], V(1, 0, 0), 24, 3), mat.steel);
    for (const x of [-0.03, 0, 0.03]) { const r = add(b, new THREE.SphereGeometry(0.0085, 10, 8), mat.rivet, thin); r.position.set(x, 0.037, 0.0055); b.children.at(-1).position.copy(r.position); }
    // the sole: from the heel's top over the arch down to the toe, the toe a little up
    const k = mirror ? -1 : 1, spine = [[0, 0.072, 0.0, 0.046], [0, 0.072, -0.05, 0.058], [0, 0.062, -0.11, 0.052], [0.008, 0.026, -0.2, 0.066], [0.012, 0.018, -0.27, 0.074], [0.008, 0.026, -0.33, 0.064], [0, 0.038, -0.365, 0.035]];
    add(b, loft(spine.map(([x, y, z, r]) => [V(x * k, y, z), r, 0.013]), V(1, 0, 0), 18, 3), mat.sole);
    const top = [[0, 0.105, 0.001, 0.03, 0.026], [0, 0.118, -0.02, 0.05, 0.05], [0, 0.125, -0.07, 0.056, 0.062], [0.004, 0.105, -0.15, 0.056, 0.055], [0.01, 0.075, -0.23, 0.066, 0.044], [0.012, 0.066, -0.3, 0.066, 0.038], [0.006, 0.062, -0.35, 0.046, 0.026], [0, 0.06, -0.368, 0.016, 0.01]];
    add(b, loft(top.map(([x, y, z, r, h]) => [V(x * k, y, z), r, h]), V(1, 0, 0), 20), mat.boot);
    // the shaft and the pull loop at its back
    add(b, loft([[V(0, 0.12, -0.056), 0.05, 0.052], [V(0, 0.17, -0.06), 0.047, 0.05], [V(0, 0.22, -0.062), 0.052, 0.056], [V(0, 0.262, -0.064), 0.058, 0.063]], V(1, 0, 0), 20), mat.boot);
    const loop = new THREE.TorusGeometry(0.015, 0.0045, 8, 16); const l = add(b, loop, mat.sole, thin); l.position.set(0, 0.268, 0.004); b.children.at(-1).position.copy(l.position);
    return b;
  }
