// The fight's stage, drawn where the fight starts: the detective's model against the current foe's model, one on one,
// and behind the foe a stone wall carrying the shadows of the party's foes still to come, in the order they will step
// up, left to right (owner: «на стене за ним мы видим тени ... юзер понимает, что за монстры, когда изучает их тени, и
// знает, кто следующий»). The camera is a setting: TUNING.battleCamera.views, picked by ?fightcam= or setView().
// View only: the rules (core/battle.js) do not know where anyone stands.

import * as THREE from 'three';
import { TUNING } from '../core/tuning.js';
import { FIGHT } from '../core/palette.js';
import { standHeight } from '../core/world.js';
import { stream } from '../core/rng.js';
import { heroModel, foeModel, shadowOf, dartModel } from './models.js';

// How wide each kind's shadow is on the wall at full size, m (the snake is shown in profile).
const SHADOW_WIDTH = { gardener: 1.2, snake: 1.5, giant: 2.9 };

function wallFigure() {
  const B = TUNING.battleCamera;
  const geo = new THREE.BoxGeometry(B.wallWidth, B.wallHeight, 0.6, 10, 6, 1).toNonIndexed();
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    // A rough stone face: the front leans in and out a little, keyed by the corner so faces stay closed.
    if (p.getZ(i) > 0) p.setZ(i, 0.3 + Math.sin(p.getX(i) * 2.3 + p.getY(i) * 1.7) * 0.08 + Math.sin(p.getX(i) * 5.1 - p.getY(i) * 3.3) * 0.04);
  }
  geo.computeVertexNormals();
  const wall = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: FIGHT.field })); // a bright flat field
  wall.position.y = B.wallHeight / 2 - 0.3;
  wall.receiveShadow = false; // the sun's shadows of trees would read as foes
  const group = new THREE.Group();
  group.add(wall);
  return group;
}

export function makeFight(scene, world, art) {
  const B = TUNING.battleCamera;
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 150);
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);
  const hero = heroModel(art);
  hero.rotation.order = 'YXZ'; // turn to face, then tip over in his own frame
  const dart = dartModel(), wall = wallFigure();
  root.add(hero, dart, wall);

  let stage = null, view = B.views[B.view] ? B.view : 'behind', pinned = false;
  // A look's own framing (acid's tighter camera): per view, numbers that replace the view's own; null for none.
  let framing = null, framed = {};
  const models = new Map(), shadows = new Map();
  // When each movement began, from the step's events (page time, s).
  const moves = { punch: -1, shot: -1, strike: -1, flinch: -1, stepUp: -1, stepId: null, fall: -1, fallId: null,
    miss: -1, crit: -1, windup: -1, heavy: false, wide: { x: 0, y: 0 }, jolt: -1, joltHard: false };
  const shown = new Map(); // how far each foe has come out of the wall, eased toward the rules' `far`
  // The hit's feel of the three looks after sheet 898 (Pizza Tower): on when a look asks (setFeel), in its light ink.
  // `land`: the page the last dart landed on; `aimPart`: where the finger sent it, in the foe's own frame.
  const FE = TUNING.render.feel;
  let feel = false, land = -1, aimPart = null, standing = null; // standing: the current foe, as last drawn
  const streakPos = [];
  for (let k = 0; k < FE.lines; k++) {
    const a = (k / FE.lines) * Math.PI * 2, r = 0.06 + 0.05 * (k % 2), long = FE.lineLength * (0.6 + 0.4 * ((k * 7) % 5) / 4);
    streakPos.push(Math.cos(a) * r, Math.sin(a) * r, -0.2, Math.cos(a) * r, Math.sin(a) * r, -0.2 - long);
  }
  const streakGeo = new THREE.BufferGeometry();
  streakGeo.setAttribute('position', new THREE.Float32BufferAttribute(streakPos, 3));
  const streaks = new THREE.LineSegments(streakGeo, new THREE.LineBasicMaterial({ fog: false }));
  streaks.visible = false;
  dart.add(streaks);
  // The flash of a hit foe: its own shape again, drawn over it in the light ink for a beat.
  // Drawn over everything: acid's figure is snapped on screen, its own shape again would fight it for depth.
  const flashMat = new THREE.MeshBasicMaterial({ fog: false, depthTest: false });
  function flashFoe(model, on) {
    model.traverse((o) => {
      if (!o.isMesh || o.userData.line || o.userData.flash) return;
      let f = o.userData.flashChild;
      if (!f && !on) return;
      if (!f) { f = o.userData.flashChild = new THREE.Mesh(o.geometry, flashMat); f.userData.flash = true; f.renderOrder = 2; o.add(f); }
      f.geometry = o.geometry;
      f.visible = on;
    });
  }
  const raycaster = new THREE.Raycaster(), tap = new THREE.Vector2();

  // Where the fight happens: the most open direction from the hero, scored ahead (the foe and the wall) and behind
  // (the camera of the `behind` view); a trunk near the lens is the worst case.
  // A placeholder model or shadow is built fresh for each fight: free what it put on the GPU when the fight is over, or
  // the buffers pile up fight after fight. A model from the art keeps its geometry and materials (shared with the file).
  function release(obj) {
    const ink = obj.userData.ink, flat = ink ? obj.children[0] : obj;
    if (ink) ink.dispose();
    if (!flat || flat.userData.model) return;
    flat.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  }

  function begin(s) {
    const h = s.hero, camp = world.camps.find((c) => c.id === s.battle.camp);
    const open = (x, z) => { const c = Math.floor(z) * world.N + Math.floor(x); return x > 0 && z > 0 && x < world.N && z < world.N && !world.blocked[c]; };
    let best = null;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2, dx = Math.sin(a), dz = Math.cos(a);
      let score = 0;
      for (let d = 1; d <= 6; d++) for (let side = -2.5; side <= 2.5; side += 1.25) if (open(h.x + dx * d - dz * side, h.z + dz * d + dx * side)) score++;
      for (let d = 1; d <= 6; d += 0.75) for (const side of [-0.6, 0, 0.7, 1.7]) {
        const x = h.x - dx * d - dz * side, z = h.z - dz * d + dx * side, c = Math.floor(z) * world.N + Math.floor(x);
        if (open(x, z)) score += 1.5;
        else if (world.blockReason[c] === 3) score -= 4;
      }
      if (camp) score += 2 * Math.max(0, dx * (camp.x - h.x) + dz * (camp.z - h.z)) / (Math.hypot(camp.x - h.x, camp.z - h.z) || 1);
      if (!best || score > best.score) best = { score, dx, dz, a };
    }
    stage = { x: h.x, z: h.z, y: standHeight(world, h.x, h.z), dx: best.dx, dz: best.dz, facing: best.a, battle: s.battle };
    // A camera for this fight: drawn from the world's seed, never the last one again, unless a view is pinned.
    if (!pinned && B.rotation && B.rotation.length) {
      const pick = B.rotation.filter((name) => name !== view && B.views[name]);
      if (pick.length) view = pick[Math.floor(stream(s.seed, 'fightcam.' + s.battle.number).next() * pick.length)];
    }
    for (const m of models.values()) { root.remove(m); release(m); }
    for (const m of shadows.values()) { wall.remove(m); release(m); }
    models.clear(); shadows.clear();
    for (const f of s.battle.foes) {
      const model = foeModel(f.kind, art);
      model.visible = false;
      root.add(model);
      models.set(f.id, model);
      const shade = shadowOf(f.kind, art);
      shade.visible = false;
      wall.add(shade);
      shadows.set(f.id, shade);
    }
    Object.assign(moves, { punch: -1, shot: -1, strike: -1, flinch: -1, stepUp: -1, stepId: null, fall: -1, fallId: null, miss: -1, crit: -1, windup: -1, heavy: false, jolt: -1 });
    shown.clear();
  }

  function onEvents(events, page) {
    for (const e of events) {
      if ((e.type === 'hit' || e.type === 'miss') && (e.by === 'punch' || e.by === 'stone' || e.by === 'throw')) moves.punch = page;
      if (e.type === 'hit' && e.by === 'shot') { moves.shot = page; land = page + TUNING.battle.blowMs / 1000; }
      if (e.type === 'hit' && e.grade === 'crit') moves.crit = page;
      if (e.type === 'miss' && e.by === 'shot') { moves.shot = page; moves.miss = page; moves.wide = { x: e.x, y: e.y }; }
      if (e.type === 'hit' && e.who !== 'hero') moves.flinch = page;
      if (e.type === 'hit' && e.who === 'hero') { moves.strike = page; moves.heavy = !!e.heavy; }
      if (e.type === 'windup') moves.windup = page;
      if (e.type === 'hit') { moves.jolt = page; moves.joltHard = e.who === 'hero'; }
      if (e.type === 'fall') { moves.fall = page; moves.fallId = e.who; }
      if (e.type === 'stepUp') { moves.stepUp = page; moves.stepId = e.who; }
    }
  }

  const ease = (t) => 1 - (1 - t) * (1 - t);
  const phase = (start, page, ms) => (start < 0 ? 1 : Math.min(1, ((page - start) * 1000) / ms)); // 0 .. 1, 1 when over
  // Poses change in steps, `poseKeys` a second (rule 2: "on threes"). `keyOf(start)` counts whole keys since an event.
  const KEYS = TUNING.battle.poseKeys, AT = TUNING.battle.attack, TK = TUNING.battle.take;
  let nowKey = 0;
  const keyOf = (start) => (start < 0 ? Infinity : nowKey - Math.floor(start * KEYS));
  // An attack (rule 1): wind-up, smear, held extreme, then rest. `windup: false` skips the wind-up (it was held already).
  function attackPose(start, windup = true) {
    let k = keyOf(start);
    if (!windup) k += AT.windup;
    if (k < AT.windup) return 'windup';
    if (k < AT.windup + AT.smear) return 'smear';
    if (k < AT.windup + AT.smear + AT.hold) return 'extreme';
    return null;
  }
  // A take (rule 4): squash, held extreme, return.
  function takePose(start) {
    const k = keyOf(start);
    return k < 1 ? 'squash' : k < 1 + TK.hold ? 'extreme' : k < 2 + TK.hold ? 'return' : null;
  }
  const v = new THREE.Vector3(), look = new THREE.Vector3(), toWall = new THREE.Vector3(), front = new THREE.Vector3();
  let sky = null;
  const muzzle = new THREE.Vector3(), aim = new THREE.Vector3(), ray = new THREE.Ray(), plane = new THREE.Plane(), hit = new THREE.Vector3();

  // The current foe's spot: ahead of the hero within a punch, a little to the camera's right.
  function spotOf(kind) {
    const ahead = B.front + (kind === 'giant' ? B.giantRoom : 0), rx = -stage.dz, rz = stage.dx;
    return { x: stage.x + stage.dx * ahead + rx * B.foeRight, z: stage.z + stage.dz * ahead + rz * B.foeRight };
  }

  // Draw the stage for this frame. Returns the depth (0..1) up to which trees and rocks are thinned away.
  let lastPage = null, frameDt = 0;
  function draw(s, page, clock) {
    // The hit-stop: for a few frames after a dart lands everything is held where it was.
    const stopS = FE.stopFrames / 60;
    if (feel && land >= 0 && page >= land && page < land + stopS) page = land;
    const since = feel && land >= 0 ? page - land : Infinity; // s since the last dart landed
    frameDt = lastPage === null ? 0 : Math.min(0.1, Math.max(0, page - lastPage));
    lastPage = page;
    const newKey = Math.floor(page * KEYS) !== nowKey;
    nowKey = Math.floor(page * KEYS);
    const ps = nowKey / KEYS; // page time held to the pose keys
    const b = s.battle;
    const { dx, dz } = stage, rx = -dz, rz = dx, y = stage.y;
    // The view, or a short cut-in: along the revolver on a shot, onto the foe on a critical hit (owner: «как в персоне»).
    const T2 = TUNING.battle, critOn = phase(moves.crit, page, T2.critMs) < 1, cutOn = !critOn && phase(moves.shot, page, T2.cutMs) < 1;
    const P = framed[view] || B.views[view], cut = critOn ? B.cuts.crit : cutOn ? B.cuts.shot : null;
    camera.fov = cut ? cut.fov : P.fov;
    camera.position.set(stage.x - dx * P.back + rx * P.side, y + P.up, stage.z - dz * P.back + rz * P.side);
    look.set(stage.x + dx * P.lookAhead + rx * P.lookSide, y + P.lookUp, stage.z + dz * P.lookAhead + rz * P.lookSide);
    if (cut) {
      // A cut-in stays where the view stands and closes in: on the foe for a critical hit, between the revolver and
      // the foe for a shot.
      const f = b.foes.find((o) => o.hp > 0) || b.foes[b.foes.length - 1], at = spotOf(f.kind), k = cut.toFoe;
      look.set(stage.x + (at.x - stage.x) * k, y + cut.lookUp, stage.z + (at.z - stage.z) * k);
    }
    // The hit's feel: a short shake that dies away (the owner's Pizza Tower, past rule 6).
    if (since >= 0 && since * 1000 < FE.shakeMs) {
      const k = FE.shake * (1 - (since * 1000) / FE.shakeMs);
      camera.position.x += rx * k * Math.sin(since * 95); camera.position.z += rz * k * Math.sin(since * 95);
      camera.position.y += k * Math.cos(since * 77);
    }
    // One jolt on a hit, held one key, then still (rule 6): no shaking.
    if (keyOf(moves.jolt) < 1) {
      const k = moves.joltHard ? (moves.heavy ? 0.22 : 0.12) : 0.05;
      camera.position.y -= k; look.y -= k * 0.5;
      camera.position.x += rx * k; camera.position.z += rz * k;
    }
    camera.lookAt(look);
    camera.rotateZ((((cut || P).roll || 0) * Math.PI) / 180); // a tilted horizon
    camera.updateProjectionMatrix();

    // The hero: fists up in a boxer's guard, the revolver in the right. A punch throws the left at the foe, a shot
    // kicks the right up. Fallen forward when the fight is lost.
    hero.position.set(stage.x, y, stage.z);
    hero.rotation.y = stage.facing;
    hero.rotation.x = b.phase === 'lost' ? Math.PI / 2 : 0;
    const armL = hero.getObjectByName('armL'), armR = hero.getObjectByName('armR');
    if (armL && armR) {
      // Rest is the guard. A punch or a stone: the left pulls back, smears out stretched, holds at full reach. A shot:
      // the right lifts, smears, holds kicked up.
      const left = attackPose(moves.punch), right = attackPose(moves.shot);
      const L = { windup: [-1.0, 0.75, 1], smear: [-1.5, 0.3, 1.45], extreme: [-1.62, 0.05, 1.15] }[left] || [-1.45, 0.5, 1];
      const R = { windup: [-1.3, -0.4, 1], smear: [-1.75, -0.4, 1.35], extreme: [-2.0, -0.35, 1] }[right] || [-1.55, -0.4, 1];
      armL.rotation.set(L[0], 0, L[1]); armL.scale.y = L[2];
      armR.rotation.set(R[0], 0, R[1]); armR.scale.y = R[2];
      hero.getObjectByName('legL').rotation.x = 0.15;
      hero.getObjectByName('legR').rotation.x = -0.15;
    }
    // Hit, he takes it: squashed, rocked back and held, then up again.
    const heroTake = moves.joltHard ? takePose(moves.jolt) : null;
    if (b.phase !== 'lost') hero.rotation.x = heroTake === 'extreme' ? -0.22 : heroTake === 'return' ? -0.08 : 0;
    hero.scale.set(heroTake === 'squash' ? 1.1 : 1, heroTake === 'squash' ? 0.88 : 1, heroTake === 'squash' ? 1.1 : 1);

    // The foe: only the current one stands in front; the one that just fell tips over and goes.
    const current = b.foes.find((f) => f.hp > 0) || null;
    standing = current;
    for (const [id, model] of models) model.visible = false;
    if (current) {
      const model = models.get(current.id), at = spotOf(current.kind);
      // Walking out of the wall: as far out as the rules' `far` says, eased there; a stone can reach it meanwhile.
      const kind = TUNING.enemies.kinds[current.kind], goal = kind.approach ? 1 - current.far / (kind.approach + 1) : 1;
      // It walks out in steps: each pose key covers half of what is left.
      let step = shown.has(current.id) ? shown.get(current.id) : 0;
      if (newKey) step += (goal - step) * 0.5;
      if (Math.abs(goal - step) < 0.02) step = goal;
      shown.set(current.id, step);
      // The line from the foe's spot straight back from the hero, so the walk out reads the same from every camera.
      // A view that looks back at the hero has the foe step in from the side instead.
      const from = B.views[view].enter === 'side' ? { x: -rx, z: -rz } : { x: dx, z: dz };
      const wallAt = { x: at.x + from.x * B.wallGap, z: at.z + from.z * B.wallGap };
      // Its take on a hit or a miss (rule 4), and its own attack (rule 1): the heavy one's wind-up is the rules' held
      // beat (b.windup), so its strike starts at the smear.
      const hitTake = takePose(moves.flinch), missTake = takePose(moves.miss), strike = attackPose(moves.strike, false);
      const recoil = feel ? FE.recoil : 1;
      const back = (hitTake === 'extreme' ? 0.35 : hitTake === 'return' ? 0.12 : 0) * recoil;
      const x = wallAt.x + (at.x - wallAt.x) * step + dx * back, z = wallAt.z + (at.z - wallAt.z) * step + dz * back;
      model.visible = true;
      model.position.set(x, standHeight(world, x, z) + (missTake === 'extreme' ? 0.25 : 0), z);
      model.rotation.set(0, stage.facing + Math.PI, 0);
      const sq = hitTake === 'squash' ? (critOn ? 0.3 : 0.18) : missTake === 'squash' ? 0.08 : 0;
      const stretch = strike === 'smear' ? 0.25 : 0;
      model.scale.set(1 + sq - stretch * 0.3, 1 - sq, 1 + sq + stretch);
      // The hit's feel: squashed on the landing, held through the stop, then sprung back past round and settled.
      if (since >= 0 && since * 1000 < stopS * 1000 + FE.springMs) {
        const t = Math.max(0, since - stopS) * 1000, f = Math.exp(-t / (FE.springMs / 3)) * Math.cos((2 * Math.PI * t) / FE.swingMs);
        model.scale.y *= 1 - FE.squash * f;
        model.scale.x *= 1 + FE.squash * f * 0.5; model.scale.z *= 1 + FE.squash * f * 0.5;
      }
      if (feel) flashFoe(model, since >= 0 && since < stopS + 0.05);
      const body = model.getObjectByName('body');
      if (body) {
        // Idle sway in steps, still while a critical hit holds; reared back and held while a heavy blow winds up;
        // leaning in at the smear and held at the extreme; rocked back by a hit; cocked, mocking, after a miss.
        body.rotation.z = critOn ? 0 : Math.sin(ps * 1.4) * 0.05 + (missTake === 'extreme' ? 0.2 : 0);
        const lean = b.windup ? -0.45 : strike === 'smear' ? 0.35 : strike === 'extreme' ? (moves.heavy ? 0.65 : 0.45) : 0;
        body.rotation.x = lean - (hitTake === 'extreme' ? 0.3 : hitTake === 'return' ? 0.1 : 0) * recoil;
      }
    }
    const fallen = moves.fallId && models.get(moves.fallId);
    const fallT = phase(moves.fall, page, B.fallMs);
    if (fallen && fallT < 1) {
      const f = b.foes.find((o) => o.id === moves.fallId), at = spotOf(f.kind);
      fallen.visible = true;
      fallen.position.set(at.x, standHeight(world, at.x, at.z) - fallT * 0.4, at.z);
      fallen.rotation.set(-ease(fallT) * Math.PI / 2, stage.facing + Math.PI, 0, 'YXZ');
    }

    // The wall behind the current foe, square to the camera, and on it the shadows of those still to come.
    const at = spotOf(current ? current.kind : b.foes[b.foes.length - 1].kind);
    toWall.set(at.x - camera.position.x, 0, at.z - camera.position.z).normalize();
    const behind = B.views[view].wallGap || B.wallGap;
    const wx = at.x + toWall.x * behind, wz = at.z + toWall.z * behind, wy = standHeight(world, wx, wz);
    wall.position.set(wx, wy, wz);
    wall.visible = !(moves.crit >= 0 && keyOf(moves.crit) < TUNING.battle.attack.hold + 1); // gone while the world bends
    wall.rotation.set(0, Math.atan2(-toWall.x, -toWall.z), 0);
    wall.updateMatrixWorld();
    // Above both fighters' heads as the camera sees them, so neither hides a shadow.
    let lift = B.shadowLift;
    plane.setFromNormalAndCoplanarPoint(front.set(-toWall.x, 0, -toWall.z), hit.set(wx, wy, wz));
    const heads = [[stage.x, stage.y + TUNING.hero.height + 0.2, stage.z]];
    if (current) heads.push([at.x, standHeight(world, at.x, at.z) + TUNING.enemies.kinds[current.kind].height + 0.1, at.z]);
    for (const [x, y2, z] of heads) {
      ray.set(camera.position, aim.set(x, y2, z).sub(camera.position).normalize());
      if (ray.intersectPlane(plane, hit)) lift = Math.max(lift, hit.y - wy + B.labelRoom);
    }
    const waiting = b.foes.filter((f) => f.hp > 0 && f !== current);
    const sc = B.shadowScale, gap = 0.35;
    const total = waiting.reduce((n, f) => n + SHADOW_WIDTH[f.kind] * sc, 0) + gap * Math.max(0, waiting.length - 1);
    let fit, shift;
    if (sky && waiting.length) {
      // Fitted into the patch of sky the interface leaves free (the simple interface, sheet 920): centred in it, the
      // feet on its bottom edge, shrunk (never grown) until the row fits its width and the tallest shadow its height.
      const scr = (x, y) => { wall.localToWorld(v.set(x, y, 0.4)).project(camera); return [v.x, v.y]; };
      const tall = Math.max(...waiting.map((f) => TUNING.enemies.kinds[f.kind].height * sc));
      const mid = (sky.left + sky.right) / 2;
      shift = 0;
      for (let n = 0; n < 3; n++) {
        const [x0, y0] = scr(shift, lift), ux = scr(shift + 1, lift)[0] - x0, uy = scr(shift, lift + 1)[1] - y0;
        shift += (mid - x0) / ux;
        lift += (sky.bottom - y0) / uy;
      }
      const [x0, y0] = scr(shift, lift), ux = Math.abs(scr(shift + 1, lift)[0] - x0), uy = Math.abs(scr(shift, lift + 1)[1] - y0);
      fit = Math.min(1, (sky.right - sky.left) / Math.max(1e-3, total * ux), (sky.top - sky.bottom) / Math.max(1e-3, tall * uy));
    } else {
      // The row as the camera sees it: shrunk to fit the screen's width and centred on it.
      const end = (x) => wall.localToWorld(v.set(x, lift + 0.6, 0.4)).project(camera).x;
      const l = end(-total / 2), r = end(total / 2), wide = Math.max(1e-3, r - l);
      fit = Math.min(1, B.shadowFit / wide); shift = (-(l + r) / 2) * (total / wide);
    }
    let left = -total / 2;
    for (const shade of shadows.values()) shade.visible = false;
    waiting.forEach((f, k) => {
      const shade = shadows.get(f.id), w = SHADOW_WIDTH[f.kind] * sc;
      shade.visible = true;
      shade.position.set((left + w / 2) * fit + shift, lift, 0.4);
      shade.scale.set(sc * fit, sc * fit, 0.02);
      shade.userData.ink.opacity = Math.max(0.6, 1 - k * 0.14); // the next one darkest
      left += w + gap;
    });
    // The wall grows to hold the tallest shadow.
    const tallest = Math.max(0, ...waiting.map((f) => TUNING.enemies.kinds[f.kind].height * sc * fit));
    const face = wall.children[0], high = Math.max(B.wallHeight, lift + tallest + 0.8);
    face.scale.y = high / B.wallHeight;
    face.position.y = high / 2 - 0.3;

    // The suction dart, from the muzzle to the foe's chest while the shot plays.
    const t = phase(moves.shot, page, TUNING.battle.blowMs);
    // With the feel, the dart sticks where it landed for a beat (a suction dart), and flies with speed lines.
    const stuck = feel && aimPart && since >= 0 && since * 1000 < FE.stickMs;
    dart.visible = (t < 1 || stuck) && !!current;
    streaks.visible = feel && t < 1;
    if (dart.visible) {
      const gun = hero.getObjectByName('gun');
      if (gun) gun.localToWorld(muzzle.set(0, -0.92, 0.03));
      else muzzle.set(stage.x, y + TUNING.hero.height * 0.7, stage.z);
      const spot = spotOf(current.kind);
      aim.set(spot.x, standHeight(world, spot.x, spot.z) + TUNING.enemies.kinds[current.kind].height * 0.6, spot.z);
      // A miss flies past, as far off as the ball was off the target.
      if (moves.miss === moves.shot) aim.add(v.set(rx * moves.wide.x * 1.4, -moves.wide.y * 1.4, rz * moves.wide.x * 1.4)).addScaledVector(v.set(dx, 0, dz), 2);
      // Sent into a part by a tap: to the point under the finger, on the foe as it stands now.
      const target = feel && aimPart && aimPart.id === current.id ? models.get(current.id) : null;
      if (target && moves.miss !== moves.shot) { target.updateMatrixWorld(true); target.localToWorld(aim.copy(aimPart.local)); }
      dart.position.lerpVectors(muzzle, aim, Math.min(1, t));
      dart.lookAt(v.copy(aim).add(aim).sub(muzzle));
    }

    // Everything nearer the lens than the wall's farthest corner is thinned away: the arena is cleared, and a camera
    // that sees the wall at a slant leaves nothing floating in front of it.
    const half = B.wallWidth / 2, top = face.position.y + (B.wallHeight * face.scale.y) / 2;
    let deep = 0;
    for (const [cx, cy] of [[-half, 0], [half, 0], [-half, top], [half, top]]) deep = Math.max(deep, wall.localToWorld(v.set(cx, cy, 0)).project(camera).z);
    return (deep + 1) / 2;
  }

  return {
    camera, root,
    get active() { return !!stage; },
    get view() { return view; },
    // What a look over the fight dresses (ui/acid.js): the figures, the wall and its shadows, where the fight stands.
    get parts() { return { hero, models, shadows, wall, stage }; },
    // A critical hit bends the world for one beat (rule 5): the arena gives way to a flat field behind the two figures.
    bent(page) { return !!stage && moves.crit >= 0 && keyOf(moves.crit) < TUNING.battle.attack.hold + 1; },
    setView(name) { if (B.views[name]) { view = name; pinned = true; } },
    // The patch of sky an interface leaves free for the waiting shadows, in the screen's -1..1 (left, right, bottom,
    // top), or null: then the row stands above both heads, centred on the screen.
    setSky(box) { sky = box; },
    // The hit's feel on or off (the three looks after sheet 898), in the look's light ink.
    setFeel(on, ink) {
      feel = on;
      flashMat.color.set(ink); streaks.material.color.set(ink);
      if (!on) for (const m of models.values()) flashFoe(m, false);
    },
    // The part of the current foe under a point on the screen (client px, in `rect`), or null: the hat, the lens, the
    // shears (the steel), the coat. It is kept as where the next dart flies.
    partAt(x, y, rect) {
      const current = standing, foe = stage && current && models.get(current.id);
      if (!foe || !foe.visible) return null;
      tap.set(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(tap, camera);
      const meshes = [];
      foe.traverse((o) => { if (o.isMesh && !o.userData.line && !o.userData.flash) meshes.push(o); });
      const hitAt = raycaster.intersectObjects(meshes, false)[0];
      if (!hitAt) return null;
      const P = TUNING.battle.parts, g = hitAt.object.geometry, steel = g.attributes.steel;
      const own = hitAt.object.worldToLocal(hitAt.point.clone());
      const part = steel && hitAt.face && steel.getX(hitAt.face.a) > 0.5 ? 'shears' : own.y > P.hat ? 'hat' : own.y > P.lens ? 'lens' : 'coat';
      aimPart = { id: current.id, local: foe.worldToLocal(hitAt.point.clone()), part };
      return part;
    },
    // A look's own framing per view (any of a view's numbers), for a look that wants the figures larger; null for none.
    setFraming(byView) {
      if (byView === framing) return;
      framing = byView;
      framed = {};
      for (const name in byView || {}) if (B.views[name]) framed[name] = { ...B.views[name], ...byView[name] };
    },
    begin,
    end() { stage = null; root.visible = false; },
    show(on) { root.visible = on; },
    draw, onEvents,
    // Where the moon hangs: far beyond the wall, `up` m up in the sky, `side` m across the line to the wall (a look
    // may move it off the foe's head).
    moonAt(out, side = 0, up = 30) {
      return out.set(wall.position.x + toWall.x * 80 - toWall.z * side, wall.position.y + up, wall.position.z + toWall.z * 80 + toWall.x * side);
    },
  };
}
