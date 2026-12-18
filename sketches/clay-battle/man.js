// The whole sleuth as a mannequin, and the foe as a block on his mound, through one lens: the pose guide for the painted cels.
// It answers what the pictures kept getting wrong: where the heel is, where the gun points, who stands nearer.
import * as THREE from '../../vendor/three/three.module.js';
import { loft, makeBoot, paint, line } from './legs.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a.clone().lerp(b, k);
export const FOE = { feet: V(1.46, 1.8, -3.3), height: 3.1 }, CHEST = V(1.46, 3.6, -3.3);
export function setFoe(x, y, z, h) { FOE.feet.set(x, y, z); FOE.height = h; CHEST.set(x, y + h * 0.58, z); }
export const CAM = { fov: 66, x: 0.3, y: 0.42, z: 3.3, pitch: 0.275, yaw: 0, roll: 0 };
export function lensOf() { const c = new THREE.PerspectiveCamera(CAM.fov, 393 / 852, 0.05, 60); c.position.set(CAM.x, CAM.y, CAM.z); c.rotation.set(CAM.pitch, CAM.yaw, CAM.roll, 'YXZ'); c.updateMatrixWorld(true); return c; }
// The ground climbs from his boots to the foe's mound.
export const groundAt = (x, z) => { const k = THREE.MathUtils.smoothstep(-z, 0.25, -FOE.feet.z - 0.3); return k * (FOE.feet.y - 0.3 * Math.abs(x - FOE.feet.x)) * THREE.MathUtils.smoothstep(x, -3.4, 1.0); };

const POSES = {
  aim: { hip: V(0.04, 0.9, 0.0), chest: V(0.0, 1.26, 0.0), neck: V(0.02, 1.46, -0.06), yaw: -0.35, hand: V(0.5, 1.62, -0.42), elbow: V(0.36, 1.42, -0.14), left: V(-0.52, 1.2, 0.14), leftElbow: V(-0.4, 1.3, 0.08), gun: 0, wind: V(-0.2, 0.0, 0.08), hat: 0 },
  recoil: { hip: V(0.0, 0.88, 0.04), chest: V(-0.1, 1.22, 0.14), neck: V(-0.12, 1.41, 0.14), yaw: -0.5, hand: V(0.38, 1.88, -0.16), elbow: V(0.34, 1.5, 0.0), left: V(-0.5, 1.42, 0.16), leftElbow: V(-0.46, 1.2, 0.2), gun: 0.95, wind: V(-0.28, 0.1, 0.12), hat: 0.17 },
  windup: { hip: V(0.02, 0.88, 0.06), chest: V(-0.04, 1.24, 0.12), neck: V(-0.06, 1.44, 0.08), yaw: 0.55, hand: V(0.5, 1.2, 0.62), elbow: V(0.42, 1.3, 0.34), left: V(0.34, 1.86, -0.5), leftElbow: V(0.14, 1.62, -0.28), gun: null, stone: true, wind: V(-0.2, 0.0, 0.1), hat: 0 },
  throw: { hip: V(0.08, 0.9, -0.08), chest: V(0.12, 1.24, -0.2), neck: V(0.14, 1.43, -0.28), yaw: -0.75, hand: V(0.6, 1.74, -0.72), elbow: V(0.42, 1.5, -0.44), left: V(-0.44, 1.04, 0.16), leftElbow: V(-0.3, 1.2, 0.06), gun: null, wind: V(-0.32, 0.12, 0.14), hat: 0 },
};

// `over` replaces joints of a pose: { hand: [x, y, z], gun: 0.2, feet: [[x, z, turn, size, kneeX, kneeY, kneeZ], the near one the same] }.
export function makeMan(pose, over = {}) {
  const P = { ...POSES[pose] }; for (const k in over) if (k !== 'feet') P[k] = Array.isArray(over[k]) ? V(...over[k]) : over[k];
  const root = new THREE.Group(), ink = line('#0a0809', 1.6), thin = line('#0a0809', 1);
  const m = { coat: paint('#cfa878', '#8c6a52', 0.18), lining: paint('#c22f3a', '#8a2030', 0.2), glove: paint('#f4ecd8', '#cfc0a6', 0.1), black: paint('#1c1a20', '#0c0b0e', 0.5), band: paint('#3a3038', '#141014', 0.3), gun: paint('#b8c4d4', '#5f6c82', 0.2), dart: paint('#e8442c', '#a52a20', 0.2), wood: paint('#e0b878', '#a87c4c', 0.2), white: paint('#ffffff', '#ffffff', -2), stone: paint('#a09aa2', '#6a646e', 0.3),
    trouser: paint('#3a3240', '#0c0a0c', 0.4), boot: paint('#6a4a44', '#2c1c1e', 0.4), sole: paint('#c8985c', '#7a5238', 0.3), heel: paint('#2c2428', '#0f0c0f', 0.3), steel: paint('#f0f4f8', '#8d9aa8', 0.4), rivet: paint('#c8985c', '#7a5238', 0.4) };
  const add = (g, mat, o = ink, to = root) => { const a = new THREE.Mesh(g, mat); to.add(a); if (o) to.add(new THREE.Mesh(g, o)); return a; };
  const tube = (pts, r, mat, side = V(1, 0, 0), o = ink) => { const c = new THREE.CatmullRomCurve3(pts), n = 18, rings = []; for (let i = 0; i <= n; i++) { const t = i / n, q = t * (r.length - 1), k = Math.min(r.length - 2, Math.floor(q)), w = THREE.MathUtils.lerp(r[k], r[k + 1], q - k); rings.push([c.getPoint(t), w, w]); } return add(loft(rings, side, 18), mat, o); };
  const aimAt = CHEST.clone().sub(P.hand).normalize();

  // legs: the left one a stride up the slope, the right one near us, both heels towards us
  const FEET = [{ at: V(-0.1, 0, -0.86), turn: 0.16, size: 1.5, mirror: true, hip: -0.08, knee: V(-0.16, 0.66, -0.62) }, { at: V(0.3, 0, 0.62), turn: -0.5, size: 1.5, mirror: false, hip: 0.1, knee: V(0.32, 0.56, 0.24) }];
  (over.feet || []).forEach((v, k) => { if (!v) return; const [x, z, turn, size, kx, ky, kz] = v; Object.assign(FEET[k], { at: V(x, 0, z), turn, size, knee: V(kx, ky, kz) }); });
  for (const f of FEET) { f.at.y = groundAt(f.at.x, f.at.z); const b = makeBoot(f.mirror, m, ink, thin); b.scale.setScalar(f.size); b.position.copy(f.at); b.rotation.y = f.turn; root.add(b); b.updateMatrixWorld(true); const top = V(0, 0.25, -0.064).applyMatrix4(b.matrixWorld), cuff = V(0, 0.2, -0.06).applyMatrix4(b.matrixWorld); tube([cuff, top, f.knee.clone().setY(f.knee.y + f.at.y * 0.6), P.hip.clone().add(V(f.hip, -0.06, 0))], [0.078, 0.084, 0.1, 0.12], m.trouser); }

  // the coat: a torso, a belt, a skirt that flares from it and is blown aside, open behind by one vent
  const across = V(Math.cos(P.yaw), 0, Math.sin(P.yaw)), waist = mix(P.hip, P.chest, 0.3), sho = mix(P.chest, P.neck, 0.55);
  add(loft([[P.hip, 0.2, 0.17], [waist, 0.165, 0.14], [P.chest, 0.215, 0.16], [sho, 0.2, 0.125], [mix(sho, P.neck, 0.7), 0.1, 0.09]], across, 26), m.coat);
  const hem = P.hip.clone().add(V(0, -0.42, 0)).add(P.wind), skirt = []; for (let i = 0; i <= 8; i++) { const t = i / 8, c = waist.clone().lerp(hem, t).add(P.wind.clone().multiplyScalar(t * t * 0.3)); skirt.push([c, 0.17 + 0.27 * t ** 0.8, 0.145 + 0.22 * t ** 0.8]); }
  const full = loft(skirt, across, 40), keep = [], at = full.index.array, n = 40, gap = [11, 12]; for (let f = 0; f < 8 * n * 2; f++) { const row = Math.floor(f / 2 / n), col = Math.floor(f / 2) % n; if (gap.includes(col) && row > 2) continue; keep.push(at[f * 3], at[f * 3 + 1], at[f * 3 + 2]); } full.setIndex(keep); full.computeVertexNormals(); add(full, m.coat);
  const inner = full.clone(); inner.scale(1, 1, 1); const inMat = m.lining.clone(); inMat.side = THREE.BackSide; root.add(new THREE.Mesh(inner, inMat)); root.children.forEach((c) => { if (c.material === m.coat && c.geometry === full) { c.material = m.coat.clone(); c.material.side = THREE.FrontSide; } });
  add(loft([[waist.clone().add(V(0, -0.028, 0)), 0.182, 0.156], [waist.clone().add(V(0, 0.028, 0)), 0.18, 0.154]], across, 26), m.band);
  // arms, cuffs, gloves
  const S = (k) => sho.clone().addScaledVector(across, k * 0.19).add(V(0, -0.02, 0));
  const arm = (a, b, c) => { const w = mix(b, c, 0.72); tube([a, mix(a, b, 0.5), b, w], [0.1, 0.095, 0.085, 0.1], m.coat, V(0, 1, 0)); const d = c.clone().sub(b).normalize(); add(loft([[w.clone().addScaledVector(d, -0.04), 0.112, 0.112], [w.clone().addScaledVector(d, 0.04), 0.116, 0.116]], V(0, 1, 0), 20), m.coat); tube([w, mix(w, c, 0.6), c], [0.06, 0.06, 0.07], m.glove, V(0, 1, 0)); return d; };
  const finger = (o, d, l, r = 0.026) => tube([o, o.clone().addScaledVector(d, l * 0.5), o.clone().addScaledVector(d, l)], [r, r, r * 0.8], m.glove, V(0.3, 1, 0.2), thin), palm = (at3, r = 0.098) => { const g = new THREE.SphereGeometry(r, 18, 14); g.translate(at3.x, at3.y, at3.z); add(g, m.glove); };
  const rd = arm(S(1), P.elbow, P.hand), ld = arm(S(-1), P.leftElbow, P.left); palm(P.left);
  const open = (o, d, up) => { const s = d.clone().cross(up).normalize(); for (let k = 0; k < 4; k++) finger(o.clone().addScaledVector(d, 0.04).addScaledVector(s, (k - 1.5) * 0.044), d.clone().addScaledVector(s, (k - 1.5) * 0.4).normalize(), 0.18, 0.034); finger(o.clone().addScaledVector(up, 0.02), d.clone().multiplyScalar(0.4).addScaledVector(up, 0.9).normalize(), 0.15, 0.034); };
  open(P.left, ld, V(0, 1, 0));
  palm(P.hand);
  if (P.gun !== null) {       // the revolver: grip in the fist, drum, long barrel on the line to the foe's chest, the dart in its muzzle
    const g = new THREE.Group(); g.position.copy(P.hand); g.lookAt(P.hand.clone().sub(aimAt)); g.rotateX(-P.gun); g.scale.setScalar(1.5); const put = (geo, mat, x, y, z, rx = 0) => { geo.rotateX(rx); geo.translate(x, y, z); add(geo, mat, thin, g); };
    put(new THREE.BoxGeometry(0.05, 0.17, 0.075), m.band, 0, -0.03, 0.015, 0.3); put(new THREE.BoxGeometry(0.056, 0.1, 0.2), m.gun, 0, 0.095, -0.08); put(new THREE.CylinderGeometry(0.062, 0.062, 0.1, 16), m.gun, 0, 0.1, -0.1, Math.PI / 2); put(new THREE.CylinderGeometry(0.03, 0.032, 0.3, 14), m.gun, 0, 0.125, -0.31, Math.PI / 2); put(new THREE.BoxGeometry(0.02, 0.03, 0.03), m.gun, 0, 0.165, -0.44); put(new THREE.BoxGeometry(0.03, 0.05, 0.03), m.gun, 0, 0.16, 0.03, 0.5);
    if (!P.gun) { put(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 10), m.wood, 0, 0.125, -0.5, Math.PI / 2); put(new THREE.ConeGeometry(0.075, 0.09, 18, 1), m.dart, 0, 0.125, -0.58, Math.PI / 2); }
    for (let k = 0; k < 3; k++) { const f = new THREE.SphereGeometry(0.034, 10, 8); f.translate(0.03, 0.02 - k * 0.04, -0.055); add(f, m.glove, thin, g); } root.add(g);
  } else if (P.stone) { const g = new THREE.IcosahedronGeometry(0.15, 0); const o = P.hand.clone().add(V(0.0, 0.15, 0.02)); g.translate(o.x, o.y, o.z); add(g, m.stone); for (let k = 0; k < 4; k++) finger(P.hand.clone().add(V((k - 1.5) * 0.045, 0.03, 0.06)), V((k - 1.5) * 0.2, 1, 0.15).normalize(), 0.13); } else open(P.hand, rd, V(0, 1, 0));
  // collar, head, eyes that look at the foe, hat
  const head = P.neck.clone().add(V(0.02, 0.16, -0.01)); add(loft([[P.neck.clone().add(V(0, -0.05, 0)), 0.13, 0.12], [P.neck.clone().add(V(0, 0.1, 0)), 0.185, 0.17]], across, 24), m.coat);
  const big = new THREE.Group(), HS = 1.26; big.position.copy(head).add(V(0, 0.03, 0)); big.scale.setScalar(HS); root.add(big);
  const ball = new THREE.SphereGeometry(0.165, 26, 20); add(ball, m.black, ink, big);
  for (const [x, y, z] of [[0.11, 0.015, 0.11], [0.158, 0.015, 0.028]]) { const e = new THREE.SphereGeometry(0.048, 14, 12); e.scale(0.85, 1.2, 0.85); e.translate(x, y, z); add(e, m.white, thin, big); const pu = new THREE.SphereGeometry(0.017, 8, 8); pu.translate(x + 0.036, y + 0.012, z + 0.018); add(pu, m.black, null, big); }
  const hat = new THREE.Group(); hat.position.set(-P.hat * 0.6, 0.085 + P.hat, P.hat * 0.5); hat.rotation.set(-0.16 + P.hat, 0, 0.1 + P.hat * 2); big.add(hat);
  add(loft([[V(0, 0, 0), 0.31, 0.29], [V(0, 0.018, 0), 0.315, 0.295]], V(1, 0, 0), 36), m.coat, ink, hat); add(loft([[V(0, 0.015, 0), 0.178, 0.165], [V(0, 0.07, 0), 0.172, 0.16]], V(1, 0, 0), 30), m.band, thin, hat); add(loft([[V(0, 0.065, 0), 0.172, 0.16], [V(0, 0.15, 0), 0.15, 0.135], [V(0, 0.2, 0.0), 0.11, 0.08]], V(1, 0, 0), 30), m.coat, ink, hat);
  return root;
}

// The place as blocks: the slope, a light path up it, the mound, the foe's bulk with his chest marked.
export function makeGround(foe = true) {
  const g = new THREE.Group(), geo = new THREE.PlaneGeometry(14, 16, 70, 80); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -5); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, groundAt(p.getX(i), p.getZ(i)) - (p.getZ(i) < -4 ? (-4 - p.getZ(i)) * 0.35 : 0)); geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, paint('#4a5590', '#39406e', 0.82))); const w = new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: '#2c3258' })); w.position.y = 0.004; g.add(w);
  const way = new THREE.CatmullRomCurve3([V(0.1, 0, 1.6), V(0.25, 0, 0.4), V(0.75, 0, -0.8), V(0.75 + (FOE.feet.x - 0.75) * 0.63, 0, -0.8 + (FOE.feet.z + 0.8) * 0.48), V(FOE.feet.x, 0, FOE.feet.z + 0.2)]), pos = [], idx = []; for (let i = 0; i <= 40; i++) { const c = way.getPoint(i / 40), t = way.getTangent(i / 40), s = V(-t.z, 0, t.x).normalize(), r = 0.34; for (const k of [-1, 1]) { const q = c.clone().addScaledVector(s, k * r); pos.push(q.x, groundAt(q.x, q.z) + 0.02, q.z); } if (i < 40) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setIndex(idx); g.add(new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: '#b9c47a', side: THREE.DoubleSide })));
  if (foe) { const f = FOE.feet, K = FOE.height / 2.15, b = loft([[0, 0.5, 0.4], [1, 0.24, 0.2], [1.6, 0.26, 0.2], [1.72, 0.15, 0.15], [1.95, 0.17, 0.17], [2.15, 0.12, 0.12]].map(([y, a, c]) => [f.clone().add(V(0, y * K, 0)), a * K, c * K]), V(1, 0, 0), 24); g.add(new THREE.Mesh(b, paint('#86a23c', '#41602f', 0.2)), new THREE.Mesh(b, line('#0a0809', 1.6))); const c = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshBasicMaterial({ color: '#ff3020' })); c.position.copy(CHEST).add(V(0, 0, 0.22)); g.add(c); }
  return g;
}
