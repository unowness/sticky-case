// The view: renderer, the isometric camera, the evening light, and the frame drawn from state. On the map the hero and
// the foes are sprites; a fight is drawn by ui/fight.js, models against models, through its own camera.
// The camera and the finger's mark run on page time and stay smooth; world animation reads the puppet clock (ui/clock.js).

import * as THREE from 'three';
import { TUNING } from '../core/tuning.js';
import { EVENING, WORLD, UI, FIGHT, ACID } from '../core/palette.js';
import { buildForest, tapMark, crystalFigure, windUniforms, cutUniforms } from './scene.js';
import { mapSheets, spriteFigure, showFrame } from './sprites.js';
import { makeFight } from './fight.js';
import { standHeight } from '../core/world.js';
import { makeLeaves } from './leaves.js';
import { makeEnemies } from './enemies.js';
import { makeLook, LOOKS, DRESSED, SIMPLE_LOOKS, ACID_PATTERNS } from './look.js';
import { makeAcid } from './acid.js';

const DEG = Math.PI / 180;

export function makeView(canvas, world, art, state, options = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !!options.keepFrame });
  const R = TUNING.render;
  let ratio = Math.min(window.devicePixelRatio || 1, R.maxRatio), fast = 0;
  const frameTimes = [];
  renderer.setPixelRatio(ratio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const LEAF = { acid: ACID.sets[TUNING.render.acid.inks].leaf };
  let acidSet = ACID.sets[TUNING.render.acid.inks];
  let acidBack = null;
  // A foe's tilt behind it in acid: `TUNING.render.acid.tilt` degrees at the least and the most, left or right; drawn
  // for look only from a number (the fight's and the foe's place), so a foe keeps its tilt for the whole fight.
  const tiltOf = (n) => {
    const r = Math.abs(Math.sin(n * 12.9898 + 4.1) * 43758.5453) % 1, [lo, hi] = TUNING.render.acid.tilt;
    return (lo + (hi - lo) * ((r * 2) % 1)) * (r < 0.5 ? -1 : 1);
  };
  const looks = makeLook(renderer);
  let manner = LOOKS.includes(options.look) ? options.look : TUNING.render.look;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(EVENING.fog);
  const C = TUNING.camera;
  const offset = new THREE.Vector3(
    Math.cos(C.elevationDeg * DEG) * Math.sin(C.azimuthDeg * DEG),
    Math.sin(C.elevationDeg * DEG),
    Math.cos(C.elevationDeg * DEG) * Math.cos(C.azimuthDeg * DEG),
  ).multiplyScalar(60);
  scene.fog = new THREE.Fog(EVENING.fog, 52, 95);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200);

  const hemi = new THREE.HemisphereLight(EVENING.skyFill, EVENING.groundFill, 1.9);
  const sun = new THREE.DirectionalLight(EVENING.sun, 2.3);
  // The stage's light: low, from the far side, so the shadows run long toward the camera (the owner's pick, probe B).
  const S = TUNING.stage, from = S.lightFromDeg * DEG, up = S.lightHeightDeg * DEG;
  const sunDir = new THREE.Vector3(Math.cos(up) * Math.sin(from), Math.sin(up), Math.cos(up) * Math.cos(from));
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 100 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.03;
  scene.add(hemi, sun, sun.target);

  const bendField = new THREE.Color(FIGHT.bend), skyField = new THREE.Color(FIGHT.sky), fogField = scene.background;
  const fogColour = scene.fog.color.clone(), fogNear = scene.fog.near, fogFar = scene.fog.far;
  const forest = buildForest(world, art);
  const groundMesh = forest.getObjectByName('ground');
  scene.add(forest);

  // The detective on the map: a sprite with a long shadow (owner: «когда по карте бегает, это бегает спрайт детектива»).
  const sheets = mapSheets(art);
  const hero = new THREE.Group();
  const heroSprite = spriteFigure(sheets.hero, 'hero');
  hero.add(heroSprite); // his long shadow comes from the stage's light
  scene.add(hero);
  const mark = tapMark();
  scene.add(mark);

  const leaves = makeLeaves(world, scene);
  const drawEnemies = makeEnemies(scene, sheets, world);
  const fight = makeFight(scene, world, art);
  const acid = makeAcid(scene, world, renderer, sunDir);
  let fightFor = null;

  // The moon before full, low in the east: seen only from the low cameras of the pictures.
  const moon = new THREE.Mesh(new THREE.CircleGeometry(3.2, 24), new THREE.MeshBasicMaterial({ color: EVENING.moon, fog: false }));
  const shade = new THREE.Mesh(new THREE.CircleGeometry(3.2, 24), new THREE.MeshBasicMaterial({ color: EVENING.sky, fog: false }));
  shade.position.set(-2.6, 0.3, -0.01); // a sliver short of full
  moon.add(shade);
  moon.visible = false;
  scene.add(moon);

  const crystals = world.crystals.map((c) => {
    const figure = crystalFigure();
    figure.userData.crystal = c;
    scene.add(figure);
    return figure;
  });
  const crystalAt = (c, time) => standHeight(world, c.x, c.z) + c.lift + Math.sin(time * 1.6 + c.order * 2.1) * TUNING.poi.bob;

  // Debug: the walk grid, red where a rock fills half the body, brown under a trunk (?debug=1, key D).
  const debug = new THREE.Group();
  {
    const quad = new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2);
    for (const [reason, hex] of [[2, UI.hurt], [3, UI.key]]) {
      const cells = [];
      world.blockReason.forEach((r, c) => { if (r === reason) cells.push(c); });
      const mesh = new THREE.InstancedMesh(quad, new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.4, depthWrite: false, depthTest: false }), cells.length);
      const m = new THREE.Matrix4();
      cells.forEach((c, k) => {
        const x = (c % world.N) + 0.5, z = Math.floor(c / world.N) + 0.5;
        m.makeTranslation(x, standHeight(world, x, z) + 0.06, z);
        mesh.setMatrixAt(k, m);
      });
      mesh.renderOrder = 4;
      mesh.frustumCulled = false; // one quad's bounds would cull all of them
      debug.add(mesh);
    }
    debug.visible = !!options.debug;
    scene.add(debug);
  }

  const target = new THREE.Vector3(state.hero.x, state.hero.y, state.hero.z);
  let lastPage = null, markSeen = null, markBorn = 0;
  const ndc = new THREE.Vector2(), ray = new THREE.Raycaster(), v = new THREE.Vector3(), size = new THREE.Vector2();
  const viewport = { w: 1, h: 1 };

  function resize() {
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    viewport.w = w; viewport.h = h;
    renderer.setSize(w, h, false);
    const V = C.viewHeight / 2, aspect = w / h;
    Object.assign(camera, { left: -V * aspect, right: V * aspect, top: V, bottom: -V });
    camera.updateProjectionMatrix();
    fight.camera.aspect = aspect;
    fight.camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  function placeCamera() {
    camera.position.copy(target).add(offset);
    camera.lookAt(target);
    sun.position.copy(target).addScaledVector(sunDir, 40);
    sun.target.position.copy(target);
  }

  // `alpha`: how far between the last two steps this frame falls. `page`: page time, s. `clock`: the puppet clock.
  function draw(s, alpha, page, clock) {
    const dt = lastPage === null ? 0 : Math.min(0.1, page - lastPage);
    lastPage = page;
    const h = s.hero;
    const inFight = s.mode === 'battle' && !!s.battle;
    if (inFight && s.battle !== fightFor) { fightFor = s.battle; fight.begin(s); }
    if (!inFight && fightFor) { fightFor = null; fight.end(); }
    fight.show(inFight);
    const pose = clock.hero(h, alpha); // the hero as the puppet clock holds him
    hero.visible = !inFight;
    hero.position.set(pose.x, pose.y, pose.z);
    // Two frames: standing, and a step that alternates as he walks.
    showFrame(heroSprite, pose.moving ? 1 + Math.floor(pose.walked * 2.6 / Math.PI) : 0, pose.facing, camera);

    // The camera follows the hero's smooth position, not the held one: the finger and the frame stay fluid.
    const hx = h.px + (h.x - h.px) * alpha, hy = h.py + (h.y - h.py) * alpha, hz = h.pz + (h.z - h.pz) * alpha;
    const k = dt === 0 ? 1 : 1 - Math.exp(-dt / C.followTime);
    target.x += (hx - target.x) * k; target.y += (hy - target.y) * k; target.z += (hz - target.z) * k;
    placeCamera();

    // The see-through hole follows the hero's chest on screen, in drawing-buffer pixels.
    v.set(pose.x, pose.y + 0.9, pose.z).project(active());
    const buffer = renderer.getDrawingBufferSize(size);
    cutUniforms.uCutCentre.value.set((v.x + 1) / 2 * buffer.x, (v.y + 1) / 2 * buffer.y);
    cutUniforms.uCutRadius.value = buffer.y * 0.085;
    cutUniforms.uCutDepth.value = (v.z + 1) / 2 - 0.004;
    if (inFight) {
      // In a fight the hole is the whole screen and runs to the wall: the arena is cleared.
      cutUniforms.uCutRadius.value = 1e5;
      cutUniforms.uCutDepth.value = fight.draw(s, page, clock);
      const M = DRESSED.includes(manner) ? TUNING.render.acid.moon : null;
      fight.moonAt(moon.position, M ? M.side : 0, M ? M.up : undefined);
      moon.lookAt(fight.camera.position);
    }
    // A critical hit bends the world for a beat: the forest gives way to a flat field behind the two figures.
    const bent = inFight && fight.bent(page);
    // acid (sheet 901) dresses the fight (ui/acid.js) in place of the forest, with the hit's feel of Pizza Tower.
    const dressed = inFight && DRESSED.includes(manner);
    if (fightFor) acid.update(dressed && !bent, s, fight);
    fight.setFraming(dressed ? TUNING.render.acid.framing : null);
    fight.setFeel(inFight && SIMPLE_LOOKS.includes(manner), acidSet.flash);
    leaves.flat(dressed ? LEAF[manner] : null, fight.camera.position, TUNING.render.acid.leafClear);
    // acid's pattern behind: the one pinned by `?acidback=`, else the current foe's kind's, tilted its own way.
    if (inFight && manner === 'acid') {
      const A = TUNING.render.acid, b = s.battle, foe = b && b.foes.find((f) => f.hp > 0);
      const [kind, cell] = (foe && A.patterns[foe.kind]) || A.pattern;
      const n = foe ? b.number * 5 + b.foes.indexOf(foe) : 0, tilt = foe ? tiltOf(n) : 0;
      const way = Math.abs(Math.sin(n * 78.233 + 1.7) * 24634.6345) % 1 < 0.5 ? 'down' : 'right';
      if (acidBack) looks.setPattern(acidBack[0], acidBack[1] || cell, acidBack[2] ?? tilt, acidBack[3] || way);
      else looks.setPattern(kind, cell, tilt, way);
    }
    forest.visible = !bent && !dressed;
    // In a fight the sky is a pale flat field and the far forest fades into it: black on bright, never dark on dark.
    // acid leaves the sky empty for its pattern.
    scene.background = bent ? bendField : dressed ? null : inFight ? skyField : fogField;
    scene.fog.color.copy(inFight ? skyField : fogColour);
    // While bent or dressed, no fog at all (near must stay below far, or the figures take the fog's colour).
    scene.fog.near = bent || dressed ? 1e4 : inFight ? 9 : fogNear;
    scene.fog.far = bent || dressed ? 2e4 : inFight ? 34 : fogFar;

    windUniforms.uTime.value = clock.world;
    windUniforms.uWind.value = clock.wind;
    windUniforms.uGust.value = clock.gust;

    if (s.marker !== markSeen) { markSeen = s.marker; markBorn = page; }
    if (s.marker) {
      const age = page - markBorn;
      const life = 0.7, t = Math.min(1, age / life);
      mark.visible = t < 1;
      mark.position.set(s.marker.x, standHeight(world, s.marker.x, s.marker.z) + 0.04, s.marker.z);
      mark.scale.setScalar(1.5 - 0.5 * Math.min(1, t * 3));
      mark.material.color.set(s.marker.ok ? WORLD.marker : UI.hurt);
      mark.material.opacity = 1 - t * t;
    } else mark.visible = false;

    for (const figure of crystals) {
      const c = figure.userData.crystal;
      figure.position.set(c.x, crystalAt(c, clock.world), c.z);
      figure.getObjectByName('core').rotation.y = clock.world * TUNING.poi.spin;
      figure.getObjectByName('shell').rotation.y = -clock.world * TUNING.poi.spin * 0.6;
      figure.getObjectByName('halo').material.opacity = s.seen.has(c.id) ? 0.55 : 1;
    }

    leaves(target, clock.world, clock.wind, clock.gust);
    drawEnemies(s.enemies, clock, alpha, camera, !inFight);
    for (const figure of crystals) figure.visible = !inFight;
    moon.visible = inFight && !bent && manner !== 'acid';
    for (const hook of extras) hook(s, alpha, page, clock, dt);
    // While the shot's target is open it covers the whole screen: the 3D under it is not drawn at all.
    if (s.mode === 'battle' && s.battle && s.battle.aim) return;
    // The three looks after sheet 898 are the fight's only: the map is drawn as it is.
    const pass = SIMPLE_LOOKS.includes(manner) && !inFight ? 'plain' : manner;
    if (looks.passes(pass)) looks.render(scene, active(), cutUniforms, pass, 1, page);
    else renderer.render(scene, active());
  }

  const extras = [];
  const active = () => (fightFor ? fight.camera : camera);

  // The picture at a crystal: the map rendered from another angle, low and close, looking over the crystal at its
  // landmark. Rendered once, behind the loading screen, into a 2D canvas the window shows; `scale` canvas pixels a point.
  // It wears the look too (the owner, of ASCII: «Yes, ASCII too»), its cells or pixels as big on screen as the map's.
  function renderPicture(crystal, w, h, scale = 1) {
    const L = crystal.landmark, from = crystal.stand;
    let dx = L.x - from.x, dz = L.z - from.z;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len; dz /= len;
    const eye = new THREE.Vector3(from.x - dx * 4.2 + dz * 1.2, 0, from.z - dz * 4.2 - dx * 1.2);
    eye.y = standHeight(world, eye.x, eye.z) + 1.4;
    const look = new THREE.Vector3(L.x, standHeight(world, L.x, L.z) + (crystal.kind === 'tower' ? 2.4 : 1.6), L.z);
    const cam = new THREE.PerspectiveCamera(50, w / h, 0.1, 150);
    cam.position.copy(eye);
    cam.lookAt(look);

    moon.position.copy(look).addScaledVector(new THREE.Vector3(dx, 0, dz), 70).add(new THREE.Vector3(-dz * 18, 26, dx * 18));
    moon.lookAt(eye);
    moon.visible = true;
    const hidden = [hero, mark, debug, fight.root, ...crystals].filter((o) => o.visible);
    hidden.forEach((o) => { o.visible = false; });
    const fog = { near: scene.fog.near, far: scene.fog.far }, background = scene.background;
    scene.fog.near = 6; scene.fog.far = 42;
    scene.background = new THREE.Color(EVENING.sky);
    sun.position.set(L.x, 0, L.z).addScaledVector(sunDir, 40);
    sun.target.position.set(L.x, 0, L.z);
    const cut = cutUniforms.uCutRadius.value;
    cutUniforms.uCutRadius.value = 0;
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    if (looks.passes(manner) && !SIMPLE_LOOKS.includes(manner)) looks.render(scene, cam, cutUniforms, manner, scale);
    else renderer.render(scene, cam);
    const out = document.createElement('canvas');
    out.width = w; out.height = h;
    const g2 = out.getContext('2d');
    g2.drawImage(renderer.domElement, 0, 0);
    grade(g2, w, h); // the same warm-blue tint the map wears
    moon.visible = false;

    renderer.setPixelRatio(ratio);
    resize();
    cutUniforms.uCutRadius.value = cut;
    scene.fog.near = fog.near; scene.fog.far = fog.far;
    scene.background = background;
    hidden.forEach((o) => { o.visible = true; });
    placeCamera();
    return out;
  }

  // The slight warm-blue grade, as a multiply gradient: cool at the top, warm at the bottom.
  function grade(g2, w, h) {
    const lin = g2.createLinearGradient(0, 0, 0, h);
    lin.addColorStop(0, EVENING.gradeTop);
    lin.addColorStop(1, EVENING.gradeBottom);
    g2.save();
    g2.globalCompositeOperation = 'multiply';
    g2.globalAlpha = EVENING.gradeAmount;
    g2.fillStyle = lin;
    g2.fillRect(0, 0, w, h);
    g2.restore();
  }

  // acid's palette on trial (palette ACID.sets): the background, the disc, the figures' ramps, the leaves, the flash.
  function setAcidInks(name) {
    const set = ACID.sets[name];
    if (!set) return;
    acidSet = set; LEAF.acid = set.leaf;
    looks.setAcid(set); acid.setAcid(set);
  }
  setAcidInks(TUNING.render.acid.inks);
  // acid's pattern pinned for the lab (`?acidback=name` or `name-cell`, game.setAcidBack(name, cell)); null gives each
  // foe its own.
  // `?acidback=name-cell-degrees-way`; a minus before the degrees is written `n`, the way is down or right, e.g.
  // `grid-40-n12-right`.
  const setAcidBack = (name, cell, degrees, way) => {
    const d = typeof degrees === 'string' ? Number(degrees.replace(/^n/, '-')) : degrees;
    acidBack = ACID_PATTERNS.includes(name)
      ? [name, Number(cell) || 0, Number.isFinite(d) ? d : null, way === 'right' || way === 'down' ? way : null] : null;
  };
  if (options.acidBack) setAcidBack(...options.acidBack.split('-'));

  return {
    renderer, scene, camera, draw, resize, extras, viewport, renderPicture, onEvents: fight.onEvents, fight,
    // What a finger can pick on the map: the crystals, where they float now.
    targets(s, clock) {
      const out = world.crystals.map((c) => ({ x: c.x, y: crystalAt(c, clock.world), z: c.z, command: { type: 'tapCrystal', id: c.id } }));
      for (const e of s.enemies) out.push({ x: e.x, y: standHeight(world, e.x, e.z) + TUNING.enemies.kinds[e.kind].height * 0.5, z: e.z, command: { type: 'tapEnemy', id: e.id } });
      return out;
    },
    setDebug(on) { debug.visible = on; },
    get debug() { return debug.visible; },
    // The ground point under a screen point (CSS px), or null.
    pickGround(sx, sy) {
      ndc.set((sx / viewport.w) * 2 - 1, -(sy / viewport.h) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObject(groundMesh, false)[0];
      return hit ? { x: hit.point.x, z: hit.point.z } : null;
    },
    // The frame governor: fed each frame's length (ms), it lowers or raises the 3D's pixels per point.
    adapt(ms) {
      frameTimes.push(ms);
      if (frameTimes.length < R.window) return;
      const median = frameTimes.sort((a, b) => a - b)[frameTimes.length >> 1];
      frameTimes.length = 0;
      const top = Math.min(window.devicePixelRatio || 1, R.maxRatio);
      let next = ratio;
      if (median > R.slowMs) { next = Math.max(R.minRatio, ratio - R.step); fast = 0; }
      else if (median < R.fastMs && ratio < top && ++fast >= 3) { next = Math.min(top, ratio + R.step); fast = 0; }
      if (next !== ratio) { ratio = next; renderer.setPixelRatio(ratio); resize(); }
    },
    get pixelRatio() { return ratio; },
    // The look over the 3D (ui/look.js), a lab switch: palette (the dither), ascii, plain, acid (the fight dressed).
    setLook(name) { if (LOOKS.includes(name)) manner = name; },
    setAcidBack,
    get look() { return manner; },
    // A world point on screen, CSS px, through the camera in use.
    project(x, y, z) {
      v.set(x, y, z).project(active());
      return { x: (v.x + 1) / 2 * viewport.w, y: (1 - v.y) / 2 * viewport.h };
    },
  };
}
