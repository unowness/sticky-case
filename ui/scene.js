// The stone forest drawn: ground, paths, boulder piles, unusual conifers, grass, flowers, the finger's mark, a lantern.
// Built once from the world (compute once, draw many); `update` only moves what moves. Reads state, never writes it.
// Placeholder shapes stand in until final art fills a slot in art/manifest.json (ui/assets.js).
// The look is the stage the owner picked (2026-12-13, probe B): flat colour, no shading; the ground one lit lime field
// that takes the long cast shadows; trees and rocks black cut-outs with a thin magenta rim on the edges turned to the light.

import * as THREE from 'three';
import { Batch } from './batch.js';
import { WORLD } from '../core/palette.js';
import { TUNING } from '../core/tuning.js';
import { stream } from '../core/rng.js';
import { groundHeight, pathDistance } from '../core/world.js';

const col = (hex) => new THREE.Color(hex);
const mix = (h1, h2, t) => col(h1).lerp(col(h2), t);

// The wind and the puppet clock reach every swaying material through these shared uniforms.
export const windUniforms = { uTime: { value: 0 }, uWind: { value: 0 }, uGust: { value: 0 } };

// The see-through hole: what stands between the camera and the hero is thinned by a dither inside a circle around
// him, so a tree in front never hides him. Shadows are drawn by another material and stay whole.
export const cutUniforms = { uCutCentre: { value: new THREE.Vector2(-1e4, -1e4) }, uCutRadius: { value: 0 }, uCutDepth: { value: 0 } };

// The 4 by 4 ordered-dither threshold (0 to 1) at a pixel: the see-through hole and the dithered looks (ui/look.js).
export const BAYER4 = `
  float bayer4(vec2 p) {
    vec2 q = mod(floor(p), 4.0);
    int i = int(q.x) + int(q.y) * 4;
    int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
    return (float(m[i]) + 0.5) / 16.0;
  }`;

function withCut(shader) {
  Object.assign(shader.uniforms, cutUniforms);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
      uniform vec2 uCutCentre; uniform float uCutRadius; uniform float uCutDepth;${BAYER4}`)
    .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      if (uCutRadius > 0.0 && gl_FragCoord.z < uCutDepth) {
        float d = distance(gl_FragCoord.xy, uCutCentre) / uCutRadius;
        float keep = smoothstep(0.55, 1.0, d);
        if (keep < bayer4(gl_FragCoord.xy * 0.5)) discard;
      }`);
}

// The magenta rim: a face turned far from the eye (its flat normal, from the screen derivatives) and towards the light
// (up and to the left on screen, where the shadows come from) takes the rim colour. One rule for every camera.
export const rimUniforms = {
  uRimColour: { value: new THREE.Color(WORLD.rim) },
  uRimEdge: { value: TUNING.stage.rimEdge },
  uRimSide: { value: new THREE.Vector2(-0.45, 1).normalize() },
};

function withRim(shader) {
  Object.assign(shader.uniforms, rimUniforms);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>
      varying vec3 vInkView;`)
    .replace('#include <project_vertex>', `#include <project_vertex>
      vInkView = mvPosition.xyz;`);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
      varying vec3 vInkView;
      uniform vec3 uRimColour; uniform float uRimEdge; uniform vec2 uRimSide;`)
    .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 inkN = normalize(cross(dFdx(vInkView), dFdy(vInkView)));
      vec3 inkV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(-vInkView);
      float inkEdge = 1.0 - abs(dot(inkN, inkV));
      float inkSide = dot(normalize(inkN.xy + vec2(1e-5)), uRimSide);
      diffuseColor.rgb = mix(diffuseColor.rgb, uRimColour, step(uRimEdge, inkEdge) * step(0.2, inkSide));`);
}

// Flat colour, no light: what the vertex colours say is what shows.
const flat = (params) => new THREE.MeshBasicMaterial({ vertexColors: true, ...params });

export function cutMaterial(params) {
  const m = flat(params);
  m.onBeforeCompile = (shader) => { withCut(shader); withRim(shader); };
  return m;
}

export function swayMaterial(params, amount, cut = true) {
  const m = flat(params);
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, windUniforms);
    if (cut) { withCut(shader); withRim(shader); }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aSway;
        uniform float uTime; uniform float uWind; uniform float uGust;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float phase = position.x * 0.31 + position.z * 0.23;
        float wave = sin(uTime * 1.7 + phase) * 0.6 + sin(uTime * 3.1 + phase * 1.7) * 0.25 + uGust;
        transformed.x += aSway * uWind * ${amount.toFixed(3)} * wave;
        transformed.z += aSway * uWind * ${amount.toFixed(3)} * wave * 0.6;`);
  };
  return m;
}

// The ground: one flat lime field of light, the paths a little brighter, a pale pool spilling under each crystal. A
// second skin of the same mesh takes the cast shadows (the field itself has no light to be shaded by).
function ground(world) {
  const N = world.N, d = TUNING.world.groundDetail, step = 1 / d, batch = new Batch();
  const g = new THREE.BufferGeometry();
  const tri = new Float32Array(9);
  g.setAttribute('position', new THREE.BufferAttribute(tri, 3));
  const id = new THREE.Matrix4();
  const half = TUNING.forest.pathHalfWidth, pool = TUNING.stage.pool;
  for (let j = 0; j < N * d; j++) for (let i = 0; i < N * d; i++) {
    const x0 = i * step, z0 = j * step, x1 = x0 + step, z1 = z0 + step;
    const h00 = groundHeight(world, x0, z0), h10 = groundHeight(world, x1, z0), h01 = groundHeight(world, x0, z1), h11 = groundHeight(world, x1, z1);
    const cx = x0 + step / 2, cz = z0 + step / 2;
    const c = col(pathDistance(world, cx, cz) < half ? WORLD.fieldPath : WORLD.field);
    let near = Infinity;
    for (const k of world.crystals) near = Math.min(near, Math.hypot(k.x - cx, k.z - cz));
    const spill = Math.max(0, 1 - near / pool);
    if (spill > 0) c.lerp(col(WORLD.fieldPool), spill * spill);
    for (const quad of [[x0, h00, z0, x0, h01, z1, x1, h10, z0], [x1, h10, z0, x0, h01, z1, x1, h11, z1]]) {
      tri.set(quad);
      g.attributes.position.needsUpdate = true;
      batch.add(g, id, c, 0);
    }
  }
  const geometry = batch.geometry();
  const mesh = new THREE.Mesh(geometry, flat({}));
  mesh.name = 'ground';
  const shade = new THREE.Mesh(geometry, new THREE.ShadowMaterial({ color: WORLD.cast, opacity: TUNING.stage.shadow, depthWrite: false }));
  shade.receiveShadow = true;
  shade.renderOrder = 1;
  mesh.add(shade);
  return mesh;
}

// A boulder: a jittered icosahedron. The jitter is keyed by the vertex so shared corners stay shared (no cracks).
function rockGeometry(rock, seed) {
  const big = rock.rx > 0.7;
  const geo = new THREE.IcosahedronGeometry(1, big ? 1 : 0);
  const p = geo.attributes.position;
  const keyed = new Map();
  for (let k = 0; k < p.count; k++) {
    const key = `${p.getX(k).toFixed(3)},${p.getY(k).toFixed(3)},${p.getZ(k).toFixed(3)}`;
    if (!keyed.has(key)) {
      const r = stream(seed, `look.rock.${rock.id}.${key}`);
      keyed.set(key, 1 + r.range(-0.16, 0.16));
    }
    const s = keyed.get(key);
    p.setXYZ(k, p.getX(k) * s, Math.max(-0.75, p.getY(k)) * s, p.getZ(k) * s);
  }
  geo.deleteAttribute('uv');
  geo.deleteAttribute('normal');
  return geo;
}

function rocks(world, models) {
  const batch = new Batch(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  const group = new THREE.Group();
  for (const rock of world.rocks) {
    q.setFromAxisAngle(up, rock.rotY);
    m.compose(new THREE.Vector3(rock.x, rock.cy, rock.z), q, new THREE.Vector3(rock.rx, rock.ry, rock.rz));
    if (models.rock) { group.add(models.place(models.rock, m)); continue; }
    batch.add(rockGeometry(rock, world.seed), m, (normal) => (normal.y > 0.62 ? col(WORLD.rockTop) : col(WORLD.rock)), 0);
  }
  if (batch.pos.length) {
    const mesh = new THREE.Mesh(batch.geometry(), cutMaterial({}));
    mesh.castShadow = true;
    group.add(mesh);
  }
  return group;
}

// Two unusual conifers: `tiers`, a cloud-pruned pine with flat pads on a crooked trunk; `umbrella`, a stone pine.
// To the light every tree is a slim cone, so its shadow is a long narrow stripe across the field, as the conifers'
// in the owner's pick, not a broad patch under the pads.
function trees(world, models) {
  const batch = new Batch(), group = new THREE.Group(), casters = new Batch();
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const bark = col(WORLD.tree);
  for (const tree of world.trees) {
    const y0 = groundHeight(world, tree.x, tree.z) - 0.1, H = tree.height, gth = tree.girth;
    if (models.tree) {
      m.compose(v.set(tree.x, y0, tree.z), q.setFromEuler(e.set(tree.lean, tree.turn, 0)), s.set(H / 6, H / 6, H / 6));
      group.add(models.place(models.tree, m));
      continue;
    }
    m.compose(v.set(tree.x, y0 + H * 0.5, tree.z), q.identity(), s.set(H * 0.12, H, H * 0.12));
    casters.add(new THREE.ConeGeometry(1, 1, 5), m, bark, 0);
    const r = stream(world.seed, 'look.tree.' + tree.id);
    const sway = (l, w) => Math.max(0, (w.y - y0) / H) ** 2; // the top of the tree moves, the root does not
    const padColour = bark; // one black cut-out; the rim draws its edges
    // trunk
    q.setFromEuler(e.set(tree.lean, tree.turn, tree.lean * 0.5));
    m.compose(v.set(tree.x, y0 + H * 0.45, tree.z), q, s.set(gth, H * 0.9, gth));
    batch.add(new THREE.CylinderGeometry(0.07, 0.2, 1, 6), m, bark, sway);
    const lean = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
    if (tree.kind === 'umbrella') {
      const R = H * r.range(0.26, 0.34);
      for (const [h, scale, lift] of [[0.92, 1, 0], [1.0, 0.62, 0.32]]) {
        v.set(tree.x, y0, tree.z).addScaledVector(lean, H * h);
        m.compose(v.setY(v.y + lift), new THREE.Quaternion().setFromEuler(e.set(r.range(-0.08, 0.08), r.range(0, 6.3), r.range(-0.08, 0.08))), s.set(R * scale, 0.42, R * scale));
        batch.add(new THREE.CylinderGeometry(0.62, 1, 1, 7), m, padColour, sway);
      }
    } else {
      const pads = H > 6 ? 4 : 3;
      for (let k = 0; k < pads; k++) {
        const t = k / (pads - 1);
        const h = 0.38 + t * 0.6, R = (1.35 - t * 0.75) * r.range(0.85, 1.15) * (H / 6);
        const side = (k % 2 ? 1 : -1) * R * 0.35, turn = tree.turn + k * 2.1;
        v.set(tree.x, y0, tree.z).addScaledVector(lean, H * h);
        v.x += Math.cos(turn) * side; v.z += Math.sin(turn) * side;
        m.compose(v, new THREE.Quaternion().setFromEuler(e.set(r.range(-0.12, 0.12), turn, r.range(-0.12, 0.12))), s.set(R, 0.38 * (H / 6) + 0.12, R * 0.82));
        batch.add(new THREE.IcosahedronGeometry(1, 0), m, padColour, sway);
      }
    }
  }
  if (batch.pos.length) {
    group.add(new THREE.Mesh(batch.geometry(), swayMaterial({}, TUNING.wind.treeSway)));
    // Seen only by the light: drawn, but writing neither colour nor depth. (A layer of its own would not do: three's
    // shadow pass tests layers against the eye's camera.)
    const shade = new THREE.Mesh(casters.geometry(), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    shade.castShadow = true;
    group.add(shade);
  }
  return group;
}

function grassAndFlowers(world) {
  const batch = new Batch();
  const shades = [col(WORLD.blade), mix(WORLD.blade, WORLD.field, 0.25), mix(WORLD.blade, WORLD.cast, 0.3)];
  for (const tuft of world.grass) {
    const y = groundHeight(world, tuft.x, tuft.z) - 0.02, c = shades[Math.floor(tuft.tone * shades.length)];
    for (let k = 0; k < 3; k++) {
      const a = tuft.turn + (k * Math.PI * 2) / 3, h = 0.32 * tuft.s * (k === 1 ? 1.25 : 1);
      const ox = Math.cos(a) * 0.06, oz = Math.sin(a) * 0.06, px = -Math.sin(a) * 0.045, pz = Math.cos(a) * 0.045;
      batch.tri(tuft.x + ox - px, y, tuft.z + oz - pz, tuft.x + ox + px, y, tuft.z + oz + pz,
        tuft.x + ox * 2.6, y + h, tuft.z + oz * 2.6, c, 0, 0, 1);
    }
  }
  const stem = col(WORLD.blade), petal = col(WORLD.tree);
  for (const f of world.flowers) {
    const y = groundHeight(world, f.x, f.z), h = 0.26 * f.s, r = 0.07 * f.s, c = petal;
    batch.tri(f.x - 0.015, y, f.z, f.x + 0.015, y, f.z, f.x, y + h, f.z, stem, 0, 0, 1);
    for (let k = 0; k < 5; k++) {
      const a = (k * Math.PI * 2) / 5;
      batch.tri(f.x, y + h, f.z, f.x + Math.cos(a) * r, y + h + 0.02, f.z + Math.sin(a) * r,
        f.x + Math.cos(a + 1.26) * r, y + h + 0.02, f.z + Math.sin(a + 1.26) * r, c, 1, 1, 1);
    }
  }
  const material = swayMaterial({ side: THREE.DoubleSide }, TUNING.wind.grassSway, false);
  return new THREE.Mesh(batch.geometry(), material);
}

export function buildForest(world, models) {
  const root = new THREE.Group();
  root.add(ground(world), rocks(world, models), trees(world, models), grassAndFlowers(world), lantern(world));
  // The land beyond the map: the violet night, so the edge never shows the void.
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(world.N * 6, world.N * 6).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: WORLD.beyond }));
  beyond.position.set(world.N / 2, -0.4, world.N / 2);
  root.add(beyond);
  return root;
}

// One small warm lantern far off (the owner's pick): on the tallest rock far from the start, a post and a lamp.
function lantern(world) {
  const s = world.start, far = (r) => Math.hypot(r.x - s.x, r.z - s.z);
  const rock = [...world.rocks].filter((r) => r.ry > 0.7).sort((a, b) => far(b) - far(a))[0] || world.rocks[0];
  const group = new THREE.Group();
  group.name = 'lantern';
  if (!rock) return group;
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.8, 0.07), new THREE.MeshBasicMaterial({ color: WORLD.tree }));
  post.position.y = 0.4;
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.2), new THREE.MeshBasicMaterial({ color: WORLD.lantern }));
  lamp.position.y = 0.9;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), color: WORLD.lantern, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.y = 0.9;
  halo.scale.setScalar(1.4);
  group.add(post, lamp, halo);
  group.position.set(rock.x, rock.cy + rock.ry * 0.85, rock.z);
  return group;
}

// The finger's mark: a ring where the tap landed, a red ring when there is no way there.
export function tapMark() {
  const mesh = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.28, 24).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: WORLD.marker, transparent: true, depthWrite: false }));
  mesh.renderOrder = 5;
  mesh.visible = false;
  return mesh;
}

// A floating crystal with white light: a long octahedron, a softer shell, a glow card and a small point light.
// One canvas texture for every glow, computed once.
let glowTexture = null;
function glow() {
  if (glowTexture) return glowTexture;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,0.9)');
  r.addColorStop(0.35, 'rgba(255,255,255,0.28)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  glowTexture = new THREE.CanvasTexture(c);
  glowTexture.colorSpace = THREE.SRGBColorSpace;
  return glowTexture;
}

export function crystalFigure() {
  const group = new THREE.Group();
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0).scale(1, 1.9, 1),
    new THREE.MeshBasicMaterial({ color: WORLD.crystal }));
  core.name = 'core';
  const shell = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0).scale(1, 1.7, 1),
    new THREE.MeshBasicMaterial({ color: WORLD.crystalCore, transparent: true, opacity: 0.25, depthWrite: false }));
  shell.name = 'shell';
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), color: WORLD.crystal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.setScalar(2.2);
  halo.name = 'halo';
  const light = new THREE.PointLight(WORLD.crystal, 6, 7, 1.6);
  light.name = 'light';
  group.add(core, shell, halo, light);
  return group;
}
