// The drum of every weapon he finds (guns.js): the toy revolver's own (clay.js) with another count of chambers and the weapon's own clay, for the weapon is the thing under the thumb. The shapes and the paints are
// those of sheet 1050 (docs/concept/rogue/art/drums.html). Each is made once, when he first fights with it; a dart that is in stands in its chamber, a spent one is gone.
import * as THREE from '../../vendor/three/three.module.js';
import { mergeVertices } from '../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { clay, creased, knead } from './clay.js';
import { mix } from './gamma.js';
import { FIRST_GUN, GUNS } from './guns.js';

const TAU = Math.PI * 2;
// for a count of chambers: how far from the middle, how wide (shares of the drum's radius). One alone lies in the middle.
const PLACE = { 1: [0, 0.5], 4: [0.53, 0.28], 5: [0.58, 0.272], 6: [0.62, 0.262] };
// the paints, from the colouring of the place: what the sculpted weapon is made of (docs/concept/rogue/art/sculpt/sculpt.html). `cap`: the heads of what it is loaded with, `big`: how much of the chamber one fills
const LOOKS = {
  roulette: { body: (p) => mix(mix(p.ui.tv, p.ui.hp, 0.15), p.boot, 0.24), hub: (p) => p.sole, cap: (p) => mix(p.ink, p.ui.hub, 0.35), red: (p) => p.ui.cup, big: 0.72, chip: true },      // chips: a cream ring on each, or a black one would pass for an empty chamber
  lighter: { body: (p) => mix(p.ui.cup, p.ui.digit, 0.4), hub: () => '#ff7a2a', cap: (p) => p.sole, big: 0.5 },
  pipe: { body: () => '#c67a2c', hub: (p) => mix('#c67a2c', p.ink, 0.55), cap: (p) => mix('#c3dfe9', p.ui.hp, 0.25), big: 0.72, round: 0.9 },      // its hub is dark: a pale one was counted as one more bubble
  cork: { body: (p) => mix(p.steel, p.steelDark, 0.45), cap: () => '#d3a468' },
};

// `ui`: the clay interface with the revolver's drum in it; `dr`: how wide a drum is
export function makeDrums(ui, dr) {
  const M = Object.fromEntries(['body', 'hub', 'cap', 'red', 'shaft'].map((n) => [n, clay('#888888')])), first = { g: ui.six, cups: ui.cups, n: GUNS[FIRST_GUN].holds }, made = { [FIRST_GUN]: first }; let now = first, id = FIRST_GUN, pal = null, silver = -1, marked = -1, reds = -1; const swell = Array(6).fill(0);      // `swell`: how much a dart has swollen, 1 at most
  ui.glints.push(M.body, M.hub, M.cap, M.red);      // the glint runs over all of it (sign.js)
  function make(gun) {
    const n = GUNS[gun].holds, L = LOOKS[gun], [far, wide] = PLACE[n], hr = dr * wide, at = Array.from({ length: n }, (_, k) => [Math.sin(k * TAU / n) * dr * far, Math.cos(k * TAU / n) * dr * far]), g = new THREE.Group(), face = new THREE.Shape(); ui.turn.add(g);
    face.absarc(0, 0, dr - 7, 0, TAU); for (const [x, y] of at) { const h = new THREE.Path(); h.absarc(x, y, hr, 0, TAU, true); face.holes.push(h); }
    let body = new THREE.ExtrudeGeometry(face, { depth: 34, bevelEnabled: true, bevelThickness: 6, bevelSize: 6, bevelSegments: 4, curveSegments: 40, steps: 1 }); body.deleteAttribute('uv'); body.deleteAttribute('normal'); body = mergeVertices(body, 0.01); body.translate(0, 0, -40); body = knead(body, 1.7, 40).toNonIndexed(); creased(body, 0.75);
    ui.mesh(body, M.body, g); ui.mesh(new THREE.CircleGeometry(dr - 9, 40), ui.M.hole, g, 0, 0, -30); if (L.hub) { const h = new THREE.SphereGeometry(dr * (n === 4 ? 0.17 : 0.2), 22, 16); h.scale(1, 1, 0.55); ui.mesh(knead(h, 0.9, 14), M.hub, g, 0, 0, 2); }
    // a chamber that is loaded: its cap on a shaft, as the revolver's; the silver dart has a rim of steel round it, so that its own colour is still seen. The cork fills its chamber
    const cups = at.map(([x, y]) => { const c = new THREE.Group(); c.position.set(x, y, -9); g.add(c); if (n === 1) { ui.mesh(knead(new THREE.CylinderGeometry(hr * 0.84, hr * 0.78, 20, 40, 4).rotateX(Math.PI / 2), 0.9, 12), M.cap, c, 0, 0, 6); return c; }
      ui.mesh(knead(new THREE.CylinderGeometry(hr * 0.34, hr * 0.38, 26, 20).rotateX(Math.PI / 2), 0.3, 8), ui.M.shaft, c, 0, 0, -14); const cap = new THREE.SphereGeometry(hr * L.big, 22, 12); cap.scale(1, 1, L.round || 0.42); ui.mesh(knead(cap, 0.5, 10), M.cap, c, 0, 0, 8);
      const rim = ui.mesh(knead(new THREE.TorusGeometry(hr * (L.big + 0.1), 2.6, 10, 30), 0.3, 8), ui.M.steel, c, 0, 0, 6); rim.visible = false; if (L.chip) ui.mesh(new THREE.TorusGeometry(hr * 0.4, 1.7, 8, 28), ui.M.hp, c, 0, 0, 8 + hr * L.big * 0.36); return c; });
    return { g, cups, n };
  }
  function dress() { if (!pal || id === FIRST_GUN) return; const L = LOOKS[id]; for (const n of ['body', 'hub', 'cap', 'red']) if (L[n]) M[n].color.set(L[n](pal)); }
  return {
    get id() { return id; }, get notch() { return now.n > 1 ? 360 / now.n : 60; },      // from one chamber to the next, degrees; a drum of one goes on a sixth of a turn, only to be seen to
    // another weapon under the thumb; `mark`: the chamber of the silver dart, -1: none
    arm(gun, mark = -1) { id = gun; silver = mark; marked = reds = -1; swell.fill(0); made[gun] ||= make(gun); now = made[gun]; for (const k in made) made[k].g.visible = made[k] === now; dress(); now.cups.forEach((c, k) => { if (gun === FIRST_GUN) c.children[1].material = k === silver ? ui.M.steel : ui.M.nock; else if (c.children[2]) c.children[2].visible = k === silver; }); },
    // the dart on which the roulette's wheel has stopped stands swollen in its chamber till it flies; -1: none
    mark(k) { marked = k; },
    // what is in it now; `red`: which of the roulette's is red; `dt`: the time since the last frame, s. One that has just turned red, for the last red one has flown, swells for a moment to be noticed
    show(full, red, dt = 1) { const at = GUNS[id].wheel ? red.findIndex((r, k) => r && full[k]) : -1; if (at !== reds) { if (reds >= 0 && at >= 0) swell[at] = 1; reds = at; }
      now.cups.forEach((c, k) => { c.visible = full[k]; if (!GUNS[id].wheel) return; swell[k] += ((k === marked ? 1 : 0) - swell[k]) * (1 - Math.exp(-dt * (k === marked ? 30 : 7))); c.scale.setScalar(1 + swell[k] * 0.3); c.children[1].material = red[k] ? M.red : M.cap; }); },
    paint(p) { pal = p; dress(); },
  };
}
