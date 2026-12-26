// The interface in clay: real models under one lamp, laid out in the screen's points (x right, y down, z towards the eye).
// Every lump is a model the game can use alone: television, drum, card, plate, star.
import * as THREE from '../../vendor/three/three.module.js';
import { figure } from './type.js';
import { makeFlaps } from './flaps.js';
import { CARD, SIZE, TV } from './sizes.js';
import { mergeVertices } from '../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { GAMMA, mix } from './gamma.js';
import { CLEAN } from './crt.js';

export const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const noise = (x, y, z) => Math.sin(x * 1.7 + Math.sin(y * 1.3 + z)) * 0.5 + Math.sin(y * 2.1 + Math.sin(z * 1.9 + x * 0.7)) * 0.3 + Math.sin(z * 2.7 + x * 1.1) * 0.2;

// Hand-rolled: the whole form is pushed a little out of true, the same push for the same point, so nothing tears.
export function knead(g, amp, size) {
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / size, y = p.getY(i) / size, z = p.getZ(i) / size; p.setXYZ(i, p.getX(i) + noise(y, z, x + 3) * amp, p.getY(i) + noise(z, x + 5, y) * amp, p.getZ(i) + noise(x, y + 9, z) * amp); }
  g.computeVertexNormals(); return g;
}
// A block with round edges, finely cut so that it can be kneaded.
export function block(w, h, d, r) {
  const g = new THREE.BoxGeometry(w, h, d, Math.ceil(w / 7), Math.ceil(h / 7), Math.ceil(d / 6)), p = g.attributes.position, v = V(0, 0), q = V(0, 0);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); q.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z))); v.sub(q).normalize().multiplyScalar(r).add(q); p.setXYZ(i, v.x, v.y, v.z); }
  g.deleteAttribute('uv'); g.deleteAttribute('normal'); return mergeVertices(g, 0.01);
}
// A rolled coil of clay along points, its ends round.
export function coil(points, r, closed = false, curved = true) {
  const path = curved ? new THREE.CatmullRomCurve3(points, closed, 'centripetal') : new THREE.LineCurve3(points[0], points.at(-1)), len = path.getLength(), n = Math.max(6, Math.round(len / 2.4));
  const g = new THREE.Group(), t = new THREE.TubeGeometry(path, n, r, 10, closed); g.userData.geos = [t];
  if (!closed) for (const p of [points[0], points.at(-1)]) { const s = new THREE.SphereGeometry(r, 10, 8); s.translate(p.x, p.y, p.z); g.userData.geos.push(s); }
  return g.userData.geos;
}

// Clay: matte, a soft sheen, dents and thumb ridges cut into its light; `beat` re-kneads it a hair, as between two frames of a puppet film.
const clays = [];
export function clay(color, o = {}) {
  const m = new THREE.MeshPhongMaterial({ color, shininess: o.shine || 14, specular: o.specular || '#3a3a3a', side: o.side || THREE.FrontSide });
  m.onBeforeCompile = (s) => { m.userData.s = s; s.uniforms.beat = { value: 0 }; s.uniforms.dent = { value: o.dent ?? 0.42 };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vClay; uniform float beat;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvClay = position; transformed += vec3(sin(position.y * .13 + beat * 5.1), cos(position.x * .11 + beat * 3.7), sin(position.x * .09 + position.y * .1 + beat)) * .4;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vClay; uniform float beat, dent;
      float h3(vec3 p) { return fract(sin(dot(p, vec3(17.1, 113.7, 41.3))) * 43758.5); }
      float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float lump(vec3 p) { vec3 c = floor(p / 34.) + .5, q = p - c * 34. - (vec3(h3(c), h3(c + 3.), h3(c + 8.)) - .5) * 20.; float d = length(q); return n3(p * .075 + floor(beat) * .21) * 9. + n3(p * .3) * .9 + sin(d * 1.7) * .42 * smoothstep(13., 4., d); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float e = .7, c0 = lump(vClay); vec3 g = vec3(lump(vClay + vec3(e,0,0)) - c0, lump(vClay + vec3(0,e,0)) - c0, lump(vClay + vec3(0,0,e)) - c0) / e; g = (viewMatrix * vec4(g, 0.)).xyz; normal = normalize(normal - dent * (g - dot(g, normal) * normal)); }`);
  };
  clays.push(m); return m;
}

// a stone cut by eight planes, its edges sharp enough to read
export const stoneGeo = (size) => { let g = new THREE.IcosahedronGeometry(size, 3); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 0.01); const p = g.attributes.position, v = V(0, 0), cuts = [[0.3, 0.8, 0.6, 0.8], [-0.7, 0.4, 0.6, 0.78], [0.8, -0.1, 0.6, 0.8], [-0.2, -0.6, 0.75, 0.78], [0.1, 0.15, 1, 0.84], [-0.9, -0.3, 0.2, 0.8], [0.5, -0.8, 0.3, 0.8], [-0.2, 1, 0, 0.82]].map(([x, y, z, d]) => [V(x, y, z).normalize(), d * size]);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [n, d] of cuts) { const o = v.dot(n) - d; if (o > 0) v.addScaledVector(n, -o); } v.y *= 0.82; p.setXYZ(i, v.x, v.y, v.z); } const n = knead(g, 1.6, 26).toNonIndexed(); creased(n, 0.5); return n; };

// the outline of the red heart, points round its middle, up is up; the clay one is cut out of it, and the flat one on the glass of the set (tv.js)
export function heartShape() { const s = new THREE.Shape(); s.moveTo(0, -13); s.bezierCurveTo(-17, -1, -15, 13, -6, 12); s.bezierCurveTo(-2, 12, 0, 8, 0, 6); s.bezierCurveTo(0, 8, 2, 12, 6, 12); s.bezierCurveTo(15, 13, 17, -1, 0, -13); return s; }
// `moonlit`: the fight's own light, one shadow and the moon with its figures (sheet 1034); the map keeps its lamp until the owner has seen it there
export function makeClay(W, H, tvTexture, at, moonlit = false) {
  const scene = new THREE.Scene(), DIST = 1500, camera = new THREE.PerspectiveCamera(2 * Math.atan(H / 2 / DIST) * 180 / Math.PI, W / H, 10, 4000);
  camera.position.set(W / 2, -H / 2, DIST); const root = new THREE.Group(); scene.add(root);
  const key = new THREE.DirectionalLight('#ffffff', 2.2), fill = new THREE.DirectionalLight('#8888ff', 1.1), air = new THREE.AmbientLight('#ffffff', 0.85); key.position.set(0.7, 1, 1.1); fill.position.set(-1, -0.6, 0.6); scene.add(key, fill, air);
  // one shadow and one light with the figures (glue.js): the fill and the air take the night's violet, the lamp a little of the moon; the moon behind lights their upper rims
  for (const l of [key, fill, air]) l.layers.enable(CLEAN);      // they light what is drawn last on the glass too (crt.js)
  if (moonlit) { fill.color.set(GAMMA.me.fold); fill.intensity = 1.4; air.color.set(mix('#ffffff', GAMMA.me.fold, 0.3)); key.color.set(mix('#ffffff', GAMMA.light, 0.4));
    const back = new THREE.DirectionalLight(GAMMA.light, 2.4); back.position.set(-0.15, 0.8, -1.2); back.layers.enable(CLEAN); scene.add(back); }      // the lamp and the air as bright as before: the things the thumbs look for keep their light (frame-critic, 2026-12-19)
  const M = {}; for (const n of ['tv', 'tvDark', 'knob', 'drum', 'hub', 'cup', 'heart', 'card', 'digit', 'hp', 'steel', 'hole', 'star', 'ink', 'face', 'well', 'boot', 'shaft', 'nock']) M[n] = clay('#888888', n === 'face' ? { dent: 0.16, shine: 8, specular: '#222222' } : n === 'hole' ? { dent: 0.3, shine: 4 } : n === 'cup' || n === 'heart' ? { shine: 46, specular: '#777777', dent: 0.5 } : {});
  const mesh = (g, m, to, x = 0, y = 0, z = 0) => { const a = new THREE.Mesh(g, m); a.position.set(x, y, z); to.add(a); return a; }, put = (geos, m, to) => geos.map((g) => mesh(g, m, to));
  const spot = (x, y, z = 0) => { const g = new THREE.Group(); g.position.set(x, -y, z); root.add(g); return g; };

  // ---------- the television ----------
  // modelled in one size (sizes.js TV) and hung as large as its box is wide: `box` holds all of it, so that `tv` itself stands, turns and grows as it did (battle.js, the last fight)
  const [tx, ty] = at.tv, less = at.tv[2] / TV[0], [tw, th] = TV, tv = spot(tx + tw * less / 2, ty + th * less / 2), box = new THREE.Group(), bh = th - 44, gw = tw * 0.64, gh = bh * 0.76, gx = -tw * 0.125, by = -12; box.scale.setScalar(less); tv.add(box);
  mesh(knead(block(tw, bh, 46, 17), 2.4, 46), M.tv, box, 0, by, -24);
  mesh(knead(block(gw + 14, gh + 14, 12, 6), 1, 30), M.tvDark, box, gx, by, -2);
  const glassGeo = new THREE.PlaneGeometry(gw, gh, 16, 12), gp = glassGeo.attributes.position; for (let i = 0; i < gp.count; i++) { const a = gp.getX(i) / gw * 2, b = gp.getY(i) / gh * 2, r = 1 - 0.07 * (a * a * b * b); gp.setXYZ(i, gp.getX(i) * r, gp.getY(i) * r, 6 + 7 * (1 - a * a) * (1 - b * b)); }
  mesh(glassGeo, new THREE.MeshBasicMaterial({ map: tvTexture }), box, gx, by);
  const ring = []; for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, p = (v) => Math.sign(v) * Math.abs(v) ** 0.36; ring.push(V(gx + p(Math.cos(a)) * (gw / 2 + 3), by + p(Math.sin(a)) * (gh / 2 + 3), 6)); } put(coil(ring, 6, true), M.knob, box);
  const kx = tw / 2 - tw * 0.115, knob = new THREE.Group(); knob.position.set(kx, by + bh * 0.26, 2); box.add(knob);
  const puck = new THREE.CylinderGeometry(13, 14.5, 11, 20, 2); puck.rotateX(Math.PI / 2); mesh(knead(puck, 0.7, 12), M.knob, knob); mesh(knead(block(5, 23, 8, 2.4), 0.4, 8), M.tvDark, knob, 0, 0, 7);
  for (let k = 0; k < 3; k++) put(coil([V(kx - 12, by - bh * 0.1 - k * 10, 1), V(kx + 12, by - bh * 0.1 - k * 10, 1)], 2.6, false, false), M.tvDark, box);
  const fk = Math.min(1, tw / 165), fx = (tx + tw * less / 2 > W / 2 ? tw * 0.21 : gx - 13 * fk);      // clear of the camera's black island, on either side of it
  const feelers = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(fx + s * 8 * fk, by + bh / 2 - 4, -20); a.scale.setScalar(fk); put(coil([V(0, 0), V(s * 14, 16, 3), V(s * 34, 33)], 3), M.tvDark, a); mesh(new THREE.SphereGeometry(6.5, 14, 10), M.cup, a, s * 35, 34); box.add(a); return a; });
  for (const s of [-1, 1]) mesh(knead(block(22, 16, 24, 6), 1, 14), M.tvDark, box, s * tw * 0.33, by - bh / 2 - 3, -22);

  // what it stands and points with when it leaves its corner (the last fight): boots, gloves; and the darts that stay on its glass
  const limbs = new THREE.Group(), stuck = new THREE.Group(); limbs.visible = false; box.add(limbs, stuck); { const y = by - bh / 2, k = tw / 130;
    const legs = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * tw * 0.19, y + 2, -26); put(coil([V(0, 4), V(s * 7 * k, -16 * k), V(s * 2 * k, -36 * k)], 5.6 * k), M.tvDark, g); const b = new THREE.SphereGeometry(13 * k, 20, 14); b.scale(1.5, 0.78, 1.1); mesh(knead(b, 0.8, 12), M.boot, g, s * 2 * k - 6 * k, -42 * k, 6); mesh(knead(block(40 * k, 6 * k, 26 * k, 2.6), 0.5, 12), M.card, g, s * 2 * k - 6 * k, -50 * k, 6); limbs.add(g); return g; });
    const arms = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * (tw / 2 - 2), by + 2, -18); put(coil([V(0, 0), V(s * 20 * k, -12 * k), V(s * 30 * k, 10 * k)], 4.6 * k), M.tvDark, g); const h = new THREE.Group(); h.position.set(s * 31 * k, 16 * k, 4); const palm = new THREE.SphereGeometry(9.5 * k, 16, 12); palm.scale(1, 1, 0.7); mesh(palm, M.face, h); for (const [a, l] of [[-0.75, 15], [-0.1, 18], [0.55, 16], [1.5, 12]]) put(coil([V(0, 0), V(Math.sin(a * s) * l * k, Math.cos(a) * l * k)], 4 * k, false, false), M.face, h); g.add(h); limbs.add(g); return g; });
    // the right one at rest, where the picture has no room for it held out (scenes.js SET.both): the elbow a little out, the glove on the hip (the owner, 2026-12-24: «доделай ему руку»)
    const hip = new THREE.Group(); hip.position.set(tw / 2 - 4, by + 4, -18); put(coil([V(0, 0), V(11 * k, -13 * k), V(7 * k, -28 * k, 10), V(0, -33 * k, 18)], 4.6 * k), M.tvDark, hip); { const h = new THREE.Group(), palm = new THREE.SphereGeometry(9 * k, 16, 12); h.position.set(-1 * k, -33 * k, 22); palm.scale(1, 0.95, 0.7); mesh(palm, M.face, h); for (const [y, l] of [[5.5, 14], [0, 16.5], [-5.5, 14]]) put(coil([V(0, y * k, 2), V(-l * k, (y - 1.5) * k, 3)], 3.7 * k, false, false), M.face, h); put(coil([V(2 * k, 4 * k, 2), V(-3 * k, 14 * k, 1)], 3.7 * k, false, false), M.face, h); hip.add(h); } limbs.add(hip);
    limbs.userData = { legs, arms, hip }; }

  // the health: a heart of clay and two leaves. The second row is leaves alone: the moves till the foe's blow, which a word explains (battle.js), or a clock on the map. `at.side`: to which
  // side of the heart its leaves stand; `at.leaf`: where the last leaf of the second row stands, from the place of the row
  const SIDE = at.side || 1, hp = spot(...at.hp), blow = spot(...at.blow), hpLeaves = makeFlaps(), blowLeaves = makeFlaps(); hp.add(hpLeaves.g); blow.add(blowLeaves.g); hpLeaves.g.position.x = SIDE > 0 ? CARD.sign + CARD.w + CARD.gap : -CARD.sign; blowLeaves.g.position.x = at.leaf || 0;
  const heart = new THREE.Group(); heart.position.z = 2; hp.add(heart); { let g = new THREE.ExtrudeGeometry(heartShape(), { depth: 3, bevelThickness: 4, bevelSize: 2.4, bevelSegments: 4, curveSegments: 10 }); g.deleteAttribute('uv'); g.deleteAttribute('normal'); mesh(knead(mergeVertices(g, 0.01), 0.5, 10), M.heart, heart); }

  // ---------- the drum ----------
  const [dx, dy, dr] = at.drum, drum = spot(dx, dy), turn = new THREE.Group(), six = new THREE.Group(); drum.add(turn); turn.add(six); turn.position.z = 23; drum.rotation.set(-0.2, -0.16, 0);      // half its thickness: it leans about its own middle, or it would stand four points beside its place
  const R = dr * 0.62, hr = dr * 0.262, face = new THREE.Shape(); face.absarc(0, 0, dr - 7, 0, Math.PI * 2);
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, h = new THREE.Path(); h.absarc(Math.sin(a) * R, Math.cos(a) * R, hr, 0, Math.PI * 2, true); face.holes.push(h); }
  for (let k = 0; k < 6; k++) { const a = (k + 0.5) * Math.PI / 3, h = new THREE.Path(); h.absarc(Math.sin(a) * (dr - 2), Math.cos(a) * (dr - 2), dr * 0.085, 0, Math.PI * 2, true); }
  let body = new THREE.ExtrudeGeometry(face, { depth: 34, bevelEnabled: true, bevelThickness: 6, bevelSize: 6, bevelSegments: 4, curveSegments: 40, steps: 1 }); body.deleteAttribute('uv'); body.deleteAttribute('normal'); body = mergeVertices(body, 0.01); body.translate(0, 0, -40); mesh(knead(body, 1.7, 40).toNonIndexed(), M.drum, six);      // `six`: the toy revolver's; those of the weapons he finds: drums.js
  { const g = six.children[0].geometry; creased(g, 0.75); }
  const back = new THREE.CircleGeometry(dr - 9, 40); mesh(back, M.hole, six, 0, 0, -30);
  const hub = new THREE.SphereGeometry(dr * 0.2, 22, 16); hub.scale(1, 1, 0.55); mesh(knead(hub, 0.9, 14), M.hub, six, 0, 0, 2);
  // A dart's cup, made once: what sticks to the glass, what marks a choice in Settings. In the drum the darts are seen from behind, as the one who shoots
  // sees his drum (the owner, 2026-12-19: «Барабан как будто на нас смотрит, он должен смотреть в обратную сторону», «Барабан со спины»): in each chamber
  // a cap on a dark shaft sunk in the chamber (frame-critic: two lumps of one paint read as pegs); the cups look at the foe. `cups` keeps its name: a chamber shown full.
  const cup = new THREE.Group(); { const r = hr * 0.84; mesh(knead(new THREE.LatheGeometry([[0.01, -8], [r * 0.5, -6], [r * 0.92, 5], [r, 9], [r * 0.9, 11], [r * 0.72, 6], [r * 0.4, 1], [0.01, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 24).rotateX(Math.PI / 2), 0.4, 10), M.cup, cup); mesh(new THREE.SphereGeometry(r * 0.3, 12, 10), M.cup, cup, 0, 0, 3); }
  const cups = Array.from({ length: 6 }, (_, k) => { const a = k * Math.PI / 3, g = new THREE.Group(); g.position.set(Math.sin(a) * R, Math.cos(a) * R, -9); six.add(g);
    mesh(knead(new THREE.CylinderGeometry(hr * 0.34, hr * 0.38, 26, 20).rotateX(Math.PI / 2), 0.3, 8), M.shaft, g, 0, 0, -14);
    const cap = new THREE.SphereGeometry(hr * 0.5, 22, 12); cap.scale(1, 1, 0.42); mesh(knead(cap, 0.5, 10), M.nock, g, 0, 0, 8); return g; });

  // ---------- the blow's star, made once and shown when needed ----------
  const starShape = new THREE.Shape(); for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2, r = k % 2 ? 27 : 46 + (k * 7) % 11; starShape[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.86); }
  const star = spot(0, 0, 60); { let g = new THREE.ExtrudeGeometry(starShape, { depth: 6, bevelThickness: 4, bevelSize: 3, bevelSegments: 3 }); mesh(g, M.star, star); } star.visible = false;

  const hurts = (v, size, mat) => { const g = star.userData.num; if (g) star.remove(g); const n = star.userData.num = figure(v, size, { face: mat }); n.position.z = 13; star.add(n); };
  return { limbs, stick() { const [x, y] = [[-0.72, 0.5], [0.6, -0.62], [0.1, 0.8], [-0.5, -0.7], [0.85, 0.4], [-0.95, -0.1], [0.3, -0.1], [-0.2, 0.1], [0.95, -0.2]][stuck.userData.n++ % 9], c = cup.clone(); c.visible = true; c.position.set(gx + x * gw * 0.4, by + y * gh * 0.36, 16); c.rotation.set(0.1, x * 0.3, x); c.scale.setScalar(0.62); stuck.add(c); if (stuck.children.length > 9) stuck.remove(stuck.children[0]); }, unstick() { stuck.clear(); stuck.userData.n = 0; }, root, M, key, fill, spot, mesh, put, scene, camera, tv, knob, feelers, hp, blow, drum, turn, six, glints: [M.drum, M.hub, M.nock], cups, cup, star, heart,
    // both tell how many leaves are going to fall
    setHp: (v) => { heart.userData.few = v < 7; return hpLeaves.set(String(v).padStart(2), v < 7); }, setBlow: (v, hot) => blowLeaves.set(v, hot), leaves(dt) { hpLeaves.frame(dt); blowLeaves.frame(dt); },
    // two knocks and a rest; quicker when little is left
    heartbeat(t) { const p = (t * (heart.userData.few ? 1.7 : 0.85)) % 1, k = p < 0.12 ? 1.22 : p < 0.24 ? 0.96 : p < 0.36 ? 1.14 : 1; heart.scale.setScalar(k); },
    // the number of a blow on its star; the star tells how hard it was, the number is of one height
    pop(x, y, v, big = 1, mine = false) { star.children[0].material = mine ? M.cup : M.star; star.visible = true; star.position.set(x, -y, 60); Object.assign(star.userData, { t: 0, big }); hurts(v, SIZE.hit / big, mine ? M.face : M.digit); },
    beat(b) { for (const m of clays) if (m.userData.s) m.userData.s.uniforms.beat.value = b; },
    paint(p) { const u = p.ui; for (const n of ['tv', 'tvDark', 'knob', 'drum', 'hub', 'cup', 'card', 'digit', 'hp']) M[n].color.set(u[n]); M.shaft.color.set(p.coatShade || p.ink); M.nock.color.set(p.sole || p.paper[0]); M.heart.color.set(u.heart || u.cup); M.steel.color.set(p.steel); M.hole.color.set(p.ink); M.star.color.set(u.hp); M.ink.color.set(p.ink); M.well.color.set('#0b0a0e'); M.boot.color.set('#6d4640'); M.face.color.set('#fffaf0'); M.face.emissive.set('#4a463c'); key.color.set(p.light); fill.color.set(p.fill); } };
}
// Smooth where the form is round, a crease where two faces meet at more than `angle`.
export function creased(g, angle) {
  const p = g.attributes.position, n = new Float32Array(p.count * 3), at = new Map(), a = V(0, 0), b = V(0, 0), c = V(0, 0), faces = [];
  const id = (i) => `${Math.round(p.getX(i) * 50)},${Math.round(p.getY(i) * 50)},${Math.round(p.getZ(i) * 50)}`;
  for (let f = 0; f < p.count; f += 3) { a.fromBufferAttribute(p, f); b.fromBufferAttribute(p, f + 1); c.fromBufferAttribute(p, f + 2); const m = b.clone().sub(a).cross(c.clone().sub(a)); faces.push([m, m.clone().normalize()]); for (let k = 0; k < 3; k++) { const q = id(f + k); at.has(q) ? at.get(q).push(f / 3) : at.set(q, [f / 3]); } }
  const cos = Math.cos(angle); for (let i = 0; i < p.count; i++) { const own = faces[Math.floor(i / 3)], s = V(0, 0); let me = own[1]; if (own[0].length() < 12) { me = V(0, 0); for (const f of at.get(id(i))) me.add(faces[f][0]); me.normalize(); }      // a sliver has no face of its own
    for (const f of at.get(id(i))) if (faces[f][1].dot(me) > cos) s.add(faces[f][0]); s.normalize(); n.set([s.x, s.y, s.z], i * 3); }
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
}
