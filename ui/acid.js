// The fight's look ACID dresses the fight (picked on sheet 901 over cel, obra and boil; the cel look, manner C, was
// removed after it): the figures in their own textures, unlit, snapped and warped like the PS1 (Lunacid), each read onto
// its kind's three inks; one flat disc of ground under both fighters; flat hard-edged shadows along the sun; the
// Gardener's shears lengthened and steel. The fight only, behind `?look=acid`; the map keeps its own picture.

import * as THREE from 'three';
import { TUNING } from '../core/tuning.js';
import { FIGHT, ACID } from '../core/palette.js';
import { standHeight } from '../core/world.js';

const T = () => TUNING.render.acid;
// The kinds whose models carry a texture to read onto a ramp; the others keep their own materials.
const KINDS = ['hero', 'gardener'];

// ---- materials ---------------------------------------------------------------------------------------------------

// A figure (Lunacid, the PS1): its own texture, unlit, read texel by texel; the corners snapped to a coarse grid on
// screen, the texture slid part of the way to affine, so it swims as the figure turns. The shears in steel.
const snapGrid = { value: new THREE.Vector2(1, 1) };
// Each kind's three inks, as the palette sets them (setAcid); `on` 0 shows the raw texture.
const acidRamp = {};
const rampOf = (kind) => (acidRamp[kind] ||= { on: { value: 0 }, inks: [0, 1, 2].map(() => new THREE.Color()) });
function acidMaterial(map, kind) {
  const R = rampOf(kind), A = T().ramp;
  const texel = map.clone();
  texel.magFilter = THREE.NearestFilter; texel.minFilter = THREE.NearestFilter; texel.generateMipmaps = false;
  texel.needsUpdate = true;
  const m = new THREE.MeshBasicMaterial({ map: texel, fog: false });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uSnap: snapGrid, uWarp: { value: T().warp }, uSteel: { value: new THREE.Color(ACID.steel) },
      uRampOn: R.on, uR0: { value: R.inks[0] }, uR1: { value: R.inks[1] }, uR2: { value: R.inks[2] }, uRamp: { value: new THREE.Vector3(...A) } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float steel; varying float vSteel; uniform vec2 uSnap; varying vec3 vAffine;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        gl_Position.xy = floor(gl_Position.xy / gl_Position.w * uSnap + 0.5) / uSnap * gl_Position.w;
        vSteel = steel; vAffine = vec3(vMapUv * gl_Position.w, gl_Position.w);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uWarp; uniform vec3 uSteel; varying float vSteel; varying vec3 vAffine;\nuniform float uRampOn; uniform vec3 uR0; uniform vec3 uR1; uniform vec3 uR2; uniform vec3 uRamp;')
      .replace('#include <map_fragment>', `
        vec2 uvAt = mix(vMapUv, vAffine.xy / vAffine.z, uWarp);
        vec4 texel = texture2D(map, uvAt);
        float lum = dot(sRGBTransferOETF(texel).rgb, vec3(0.2126, 0.7152, 0.0722));
        float t = pow(clamp((lum - uRamp.x) / (uRamp.y - uRamp.x), 0.0, 1.0), uRamp.z);
        vec3 ramp = t < 0.5 ? mix(uR0, uR1, t * 2.0) : mix(uR1, uR2, t * 2.0 - 1.0);
        diffuseColor.rgb *= vSteel > 0.5 ? uSteel : mix(texel.rgb, ramp, uRampOn);`);
  };
  m.customProgramCacheKey = () => `acid-figure:${kind}`;
  return m;
}

// ---- geometry the look keeps per source geometry --------------------------------------------------------------

const lengthened = new WeakMap();
// The Gardener's shears, drawn tiny in the model, lengthened toward the ground and marked as steel.
function withLongShears(geo) {
  if (!lengthened.has(geo)) {
    const S = T().shears, g = geo.clone(), p = g.attributes.position, steel = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      if (x < S.beyond && y < S.below && y > S.floor) { p.setY(i, S.below + (y - S.below) * S.by); steel[i] = 1; }
    }
    g.setAttribute('steel', new THREE.BufferAttribute(steel, 1));
    g.computeBoundingSphere();
    lengthened.set(geo, g);
  }
  return lengthened.get(geo);
}

// ---- the look ------------------------------------------------------------------------------------------------------

export function makeAcid(scene, world, renderer, sunDir) {
  const set = new THREE.Group();
  set.visible = false;
  scene.add(set);
  const shadowMat = new THREE.MeshBasicMaterial({ color: ACID.shadow, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const fills = {};
  const fillFor = (kind, map) => (fills[kind] ||= acidMaterial(map, kind));
  const palette = ACID.sets[T().inks];
  let waiting = palette.waiting;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: palette.disc, fog: false }));
  set.add(disc);
  // The palette: the disc, the waiting shadows, each kind's ramp (none gives the raw texture).
  function setAcid(inks) {
    disc.material.color.set(inks.disc);
    waiting = inks.waiting;
    for (const kind of KINDS) {
      const R = rampOf(kind), ramp = inks.ramp && (inks.ramp[kind] || inks.ramp.hero);
      R.on.value = ramp ? 1 : 0;
      if (ramp) ramp.forEach((hex, k) => R.inks[k].set(hex));
    }
  }
  const flatShadows = new Map(); // a figure's mesh -> its flat shadow on the ground

  // Dress a figure, or take it off (`on` false): its fill by its kind, the Gardener's long shears.
  function dress(model, on) {
    if (!model || !!model.userData.dressed === on) return;
    if (model.userData.dressed) undress(model);
    model.userData.dressed = on;
    if (!on) return;
    const kind = model.userData.kind;
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.userData.plain = { material: o.material, geometry: o.geometry };
      if (kind === 'gardener') o.geometry = withLongShears(o.geometry);
      if (KINDS.includes(kind) && o.material.map) o.material = fillFor(kind, o.material.map);
    });
  }
  function undress(model) {
    model.traverse((o) => {
      if (!o.isMesh) return;
      const plain = o.userData.plain;
      if (plain) { o.material = plain.material; o.geometry = plain.geometry; o.userData.plain = null; }
    });
  }

  const M = new THREE.Matrix4(), seen = new Set();
  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  // The flat shadow of a mesh on the level ground under it, along the sun: one shape, one colour, a hard edge.
  function flatShadow(mesh, h) {
    let shade = flatShadows.get(mesh);
    if (!shade) {
      shade = new THREE.Mesh(mesh.geometry, shadowMat);
      shade.matrixAutoUpdate = false;
      set.add(shade);
      flatShadows.set(mesh, shade);
    }
    shade.geometry = mesh.geometry;
    const L = sunDir;
    // Projection onto the plane y = h along L (a directional light): p' = p - L * (p.y - h) / L.y.
    M.set(
      1, -L.x / L.y, 0, (L.x / L.y) * h,
      0, 0, 0, h,
      0, -L.z / L.y, 1, (L.z / L.y) * h,
      0, 0, 0, 1,
    );
    shade.matrix.multiplyMatrices(M, mesh.matrixWorld);
    shade.matrixWorldNeedsUpdate = true;
    shade.visible = true;
    seen.add(mesh);
  }

  // Every frame of a fight: dress or undress the figures, hide the wall's face, colour the waiting shadows, and lay the
  // disc and the flat shadows under the figures where the fight stands this frame.
  const size = new THREE.Vector2();
  function update(on, s, fight) {
    set.visible = on;
    const { hero, models, shadows, wall, stage } = fight.parts;
    dress(hero, on);
    for (const m of models.values()) dress(m, on);
    if (wall.children[0]) wall.children[0].visible = !on;
    for (const shade of shadows.values()) shade.userData.ink.color.set(on ? waiting : FIGHT.shadow);
    if (!on || !stage) return;
    renderer.getSize(size);
    snapGrid.value.copy(size).divideScalar(2 * T().snap);
    const foe = [...models.values()].find((m) => m.visible);
    const mid = foe ? { x: (stage.x + foe.position.x) / 2, z: (stage.z + foe.position.z) / 2 } : stage;
    disc.position.set(mid.x, stage.y + 0.005, mid.z);
    disc.scale.setScalar(T().disc);
    fight.root.updateMatrixWorld(true);
    seen.clear();
    for (const model of [hero, ...models.values()]) {
      if (!shown(model)) continue;
      const h = standHeight(world, model.position.x, model.position.z) + 0.02;
      model.traverse((o) => { if (o.isMesh && o.material !== shadowMat) flatShadow(o, h); });
    }
    for (const [mesh, shade] of flatShadows) {
      if (seen.has(mesh)) continue;
      set.remove(shade);
      flatShadows.delete(mesh);
    }
  }

  return { update, setAcid };
}
