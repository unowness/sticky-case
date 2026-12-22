// The painted planes and cels, each a warped sheet whose paints are swapped for a palette's while it is drawn.
import * as THREE from '../../vendor/three/three.module.js';
import { SCENES, MOUND, HAT, COOL, HEEL, HERO, SET } from './scenes.js';
import { FAR, FEET, FRAME } from './frames.js';
import { PALETTES } from './palettes.js';
import { CEL, load, paintable, vec } from './cel.js';
import { askData } from './ask.js';
import { makeTv } from './tv.js';
import { makePattern } from './patterns.js';
import { makeFlakes } from './flakes.js';
import { makeFire } from './fire.js';
import { glue } from './glue.js';
import { lift } from './dye.js';
import { FINE } from './crt.js';

const SKY = await askData(new URL('art/sky.json', import.meta.url).href), endless = (t) => { t.wrapS = THREE.MirroredRepeatWrapping; return t; };      // where the moon and the horizon lie in each sky (cut_sky.py)
// the painted grounds end a few points past the edge of the glass; he looks round by 40 and the hill moves with him
const MORE = 0.25;

// The paints the sheets were drawn with, and the role that each one plays.
// His blacks are lifted towards the sky's dark: he stands further off than the sleuth.
const FOE = [['#615a42', (p) => p.foe], ['#4d4837', (p) => p.foe], ['#2f2a1f', (p) => p.foeShade], ['#0b0b0a', () => '#121d3e'], ['#2a431c', (p) => p.ivy], ['#1c2a17', (p) => p.ivy], ['#7a4a32', (p) => p.shears], ['#dad7d1', (p) => p.glove], ['#b9d8dc', () => '#cfeef0'], ['#efe2bd', () => '#f6ecc8']];
const DART = [['#d22a24', (p) => p.dart], ['#3a5488', (p) => p.coat], ['#dcb884', (p) => p.sole], ['#0a0808', (p) => p.ink]];

// `mirror` turns the whole painted picture over for a left hand: there is no writing in it.
export async function makeStage(W, H, first, mirror) {
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(mirror ? W : 0, mirror ? 0 : W, 0, -H, -50, 50), layers = [], paints = [];
  let order = 0;
  async function layer(files, roles, depth, x, y, w, o = {}) {
    const maps = {}; for (const [k, f] of Object.entries(files)) maps[k] = typeof f === 'string' ? await load(f) : f; const first = Object.keys(files)[0], ratio = (t) => t.image.height / t.image.width;
    const h = w * ratio(maps[first]), g = new THREE.Group(), geo = new THREE.PlaneGeometry(w, h, 10, 13); geo.translate(0, o.middle ? 0 : h / 2, 0);      // it turns and grows from its feet, or from its middle
    const mat = paintable(maps[first], roles, o), mesh = new THREE.Mesh(geo, mat); paints.push(mat); let shade = null;
    if (o.shadow) { const s = mat.clone(); s.uniforms.shade.value = 0.42; s.userData.paint = (p) => { s.uniforms.dim.value = vec(p.ink); }; paints.push(s); shade = new THREE.Mesh(geo, s); shade.position.set(5, -6, 0); shade.renderOrder = order++; g.add(shade); }
    mesh.renderOrder = order++; g.add(mesh); if (o.flip) { mesh.scale.x = -1; } scene.add(g);
    const l = { g, mesh, depth, x: x + w / 2, y: y + (o.middle ? h / 2 : h), w, h, dx: 0, dy: 0, sx: 1, sy: 1, turn: 0, now: first, mats: shade ? [mat, shade.material] : [mat],
      show(k) { l.now = k; for (const m of l.mats) m.uniforms.map.value = maps[k]; } };
    // another board in the same place of the pile: its maps, its size, where its feet stand
    // (`more`: how much further it runs to the right than it was painted, a share of its width: turned over there, as a hill comes down behind its top)
    l.swap = (b) => { const more = b.more || 0, sheet = new THREE.PlaneGeometry(b.w * (1 + more), b.h, 10, 13).translate(b.w * more / 2, b.h / 2, 0); if (more) { const u = sheet.attributes.uv; for (let n = 0; n < u.count; n++) u.setX(n, u.getX(n) * (1 + more)); } geo.copy(sheet); for (const k in maps) delete maps[k]; Object.assign(maps, b.maps); Object.assign(l, { x: b.x + b.w / 2, y: b.y + b.h, w: b.w, h: b.h, turnAt: 0 }); for (const m of l.mats) m.userData.roles = b.roles; l.show(Object.keys(b.maps)[0]); };
    layers.push(l); return l;
  }
  // every fight's sheets, read once
  const boards = {}; await Promise.all(Object.entries(SCENES).map(async ([id, s]) => {
    const a = (n) => `art/${n}.webp`, [sky, low, moon, far, ground, wait, hit] = await Promise.all([...['open', 'low', 'moon', 'far', 'ground'].map((n) => a(`${s.place}-${n}`)), ...s.foe.cels].map((p) => load(p))), ratio = (m) => m.image.height / m.image.width;
    const f = s.foe, my = MOUND[1] - (s.up || 0), gh = (H + 10 - my) / (1 - s.ground[2]), fw = f.h * f.size[0] / f.size[1];
    const roles = f.lift ? f.lift.map(([from, to]) => [from, () => to]) : FOE, [x, y, w, h] = s.strike.box, strike = await load(s.strike.cel);
    boards[id] = { strike: { maps: { strike }, roles, x, y, w, h }, sky: { maps: { sky: endless(sky) }, roles: [], x: W / 2 - 310, y: -6, w: 620, h: 620 * ratio(sky) }, ...Object.fromEntries(Object.entries({ low: endless(low), moon, far }).map(([n, map]) => { const [x, y, w, h] = SKY[s.place][n], sh = 620 * ratio(sky); if (n === 'moon') { const [mx, my, mk] = FRAME.moon, mw = w * 620 * mk, mh = h * sh * mk; return [n, { maps: { [n]: map }, roles: [], x: W / 2 - 310 + (x + w / 2) * 620 - mw / 2 + mx, y: -6 + (y + h / 2) * sh - mh / 2 + my, w: mw, h: mh }]; } return [n, { maps: { [n]: map }, roles: [], x: W / 2 - 310 + x * 620, y: -6 + (y + (n === 'low' ? 0.47 : 0)) * sh, w: w * 620, h: h * sh }]; })), ground: { maps: { ground: endless(ground) }, roles: [], more: MORE, x: s.ground[0], y: H + 10 - gh, w: s.ground[1], h: gh },
      foe: { maps: { wait, hit }, roles, x: FEET[0] + f.dx - f.feet[0] * fw, y: FEET[1] + f.dy - (s.up || 0) - f.feet[1] * f.h, w: fw, h: f.h } };
    // one shadow and the moon's light baked into his sheets (glue.js), lifted into the gamma first, so the material passes them as they are; the last fight hides this board.
    // The material swaps the roles after the card has shrunk the sheet to the stage, so each is lifted at the size the stage is drawn at (crt.js: always FINE)
    if (!s.boss) { const b = boards[id], to = [b.moon.x + b.moon.w / 2, b.moon.y + b.moon.h / 2];
      for (const bd of [b.foe, b.strike]) { const o = { pts: bd.w, from: [bd.x + bd.w / 2, bd.y + bd.h / 2], to, place: s.place };
        for (const t of Object.values(bd.maps)) await glue(lift(t, bd.roles, bd.w * FINE), o);
        bd.roles = []; } }
  }));
  // the last fight has no place, only patterns
  const pattern = makePattern(W, H), nowhere = pattern.mesh; nowhere.visible = false; scene.add(nowhere);
  const under = new THREE.Mesh(new THREE.CircleGeometry(1, 26), new THREE.MeshBasicMaterial({ color: '#0c0a12', transparent: true, opacity: 0.6, depthTest: false, side: THREE.DoubleSide })); under.position.set(SET.at[0] - 4, -SET.foot, 0); under.renderOrder = 5.5; under.visible = false; scene.add(under);
  const c = (n) => `${CEL}${n}.webp`, B = boards[first];
  // the sleuth's sheets with one shadow and the moon's light baked in (glue.js); `box`: left, top, width on the screen
  const moonAt = [B.moon.x + B.moon.w / 2, B.moon.y + B.moon.h / 2], sheets = async (files, [x, y, w]) => { const out = {};
    for (const [k, f] of Object.entries(files)) { const t = await load(f), h = w * t.image.height / t.image.width; out[k] = await glue(t, { pts: w, from: [x + w / 2, y + h / 2], to: moonAt }); } return out; };
  const sky = await layer(B.sky.maps, [], 0.12, 0, 0, 586, { wind: 3 }), low = await layer(B.low.maps, [], 0.12, 0, 0, 586, { wind: 3 }), moon = await layer(B.moon.maps, [], 0.09, 0, 0, 160), far = await layer(B.far.maps, [], 0.12, 0, 0, 586); low.g.visible = false;
  // the impact frame: the place is gone, the cels stand on a bare crooked sheet
  const blank = new THREE.Group(), p1 = new THREE.MeshBasicMaterial({ depthTest: false, side: THREE.DoubleSide }), p2 = p1.clone(), sheet = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, H * 2), p1); sheet.position.set(W / 2, -H / 2, 0); sheet.renderOrder = order++;
  const tri = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-20, -H * 0.68), new THREE.Vector2(W + 20, -H * 0.56), new THREE.Vector2(W + 20, -H), new THREE.Vector2(-20, -H)])), p2); tri.material.side = THREE.DoubleSide; tri.renderOrder = order++; blank.add(sheet, tri); blank.visible = false; scene.add(blank);
  const behind = { root: new THREE.Group() }; behind.root.renderOrder = order++; if (mirror) { behind.root.scale.x = -1; behind.root.position.x = W; } scene.add(behind.root);      // what is written behind the sleuth: over the bare sheet, under the ground; never turned over
  const ground = await layer(B.ground.maps, [], 0.62, 0, 0, 640);
  const spot = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ depthTest: false, side: THREE.DoubleSide })); spot.scale.set(86 * FAR.foe, 11 * FAR.foe, 1); spot.renderOrder = order++; ground.g.add(spot);      // the dark he stands in
  const foe = await layer(B.foe.maps, FOE, 0.62, 0, 0, 240, { shadow: true, boil: 1.8, flap: 2.4 });
  // all the cels of the sleuth are one board: the near boot never moves between them
  const hero = await layer(await sheets(Object.fromEntries(['aim', 'empty', 'recoil', 'windup', 'throw', 'struck', 'down'].map((n) => [n, `art/sleuth-${n}.webp`])), HERO), [], 1, ...HERO, { boil: 1.4, flap: 3, coat: 1 });
  for (const m of hero.mats) m.uniforms.plate.value.set(...HEEL.plate);
  const flash = new THREE.Group(), ray = (r) => new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 8 }, (_, k) => { const a = k / 8 * Math.PI * 2, q = k % 2 ? r * 0.17 : k % 4 ? r * 0.66 : r; return new THREE.Vector2(Math.sin(a) * q, Math.cos(a) * q); }))); for (const [r, c] of [[34, '#0b0a14'], [26, '#ffffff']]) { const m = new THREE.Mesh(ray(r), new THREE.MeshBasicMaterial({ color: c, transparent: true, depthTest: false, side: THREE.DoubleSide })); m.renderOrder = order++; flash.add(m); }
  flash.position.set(HEEL.flash[0] - hero.x, hero.y - HEEL.flash[1], 0); flash.visible = false; hero.g.add(flash); flash.children.forEach((m) => m.scale.setScalar(FAR.him));
  const fire = makeFire(scene, order); order += 3;
  // a foe's own drawing of his blow, over the sleuth
  const blow = await layer(B.strike.maps, FOE, 1, 0, 0, 240, { boil: 1.8, flap: 2 }), hat = await layer(await sheets({ hat: HAT.cel }, HAT.box), [], 1, HAT.box[0], HAT.box[1], HAT.box[2]); hat.g.visible = blow.g.visible = false;
  // the sleuth turned to us, and the revolver that spins on his finger
  const cool = await layer(await sheets(COOL.cels, COOL.box), [], 1, ...COOL.box, { boil: 1.2, flap: 3, coat: 1 }), gun = await layer({ gun: COOL.gun }, [], 1, ...COOL.hand, { middle: true }); cool.g.visible = gun.g.visible = false;
  const flakes = makeFlakes(scene, order++);
  order += 4; const air = new THREE.Group(); scene.add(air);
  const dartMap = await load('art/dart.webp'), dartMat = paintable(dartMap, DART); paints.push(dartMat);
  const dart = () => { const w = 74 * FAR.him, m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * dartMap.image.height / dartMap.image.width), dartMat); m.renderOrder = 90; air.add(m); return m; };

  const tv = await makeTv(); paints.push(tv.mat);

  const api = { behind, get boss() { return !!SCENES[api.now].boss; }, strike(on) { if (api.boss) return; blow.g.visible = on; foe.g.visible = !on; }, melt(v) { for (const m of foe.mats) m.uniforms.gone.value = v; foe.g.visible = v < 1 && !api.boss; }, pose(on) { cool.g.visible = on; hero.g.visible = !on; if (!on) gun.g.visible = false; }, blow, hat, cool, gun, flakes, fire, scene, camera, layers, sky, foe, ground, hero, dart, air, tv, now: first,
    use(id) { api.now = id; const b = boards[id]; sky.swap(b.sky); low.swap(b.low); moon.swap(b.moon); far.swap(b.far); api.clear(0); ground.swap(b.ground); foe.swap(b.foe); blow.swap(b.strike); blow.g.visible = false; api.melt(0); api.pose(false); nowhere.visible = api.boss; under.visible = false; for (const l of [sky, moon, far, ground]) l.g.visible = !api.boss; api.channel(0); spot.position.set(FEET[0] + SCENES[id].foe.dx + 4 - ground.x, ground.y - FEET[1] - SCENES[id].foe.dy + (SCENES[id].up || 0) + 2, 0); tv.who = SCENES[id].foe.faces; tv.show('me-calm'); },
    // The set is struck, `v` from 0 to 1: the ground sinks, the horizon after it, the moon is hauled up, more sky comes from below.
    clear(v) { const go = (a, b) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }; ground.dy = go(0, 0.6) * 760; far.dy = go(0.2, 0.85) * 640; moon.dy = -go(0.1, 0.8) * 360; low.dy = (1 - go(0.3, 1)) * 600; low.g.visible = v > 0 && !api.boss; sky.dy = go(0, 0.6) * 24; sky.sy = 1 + go(0, 0.6) * 0.05; api.bared = v; },      // the painted sky is a little shorter than the screen: the ground hid its foot
    channel: pattern.channel, get tune() { return pattern.tune; },
    under(v) { under.visible = api.boss && v > 0.5 && foe.sy > 0.5; under.scale.set(78 * FAR.foe * v * foe.sx, 9 * FAR.foe * v, 1); under.position.x = SET.at[0] - 4 + foe.dx * 1.4; under.position.y = -SET.foot - foe.dy - (foe.sx - 1) * 60; },
    // what is behind them answers a blow: `noise` of a lost channel and a torn picture in the last fight, a sky that flares up anywhere else
    noise: pattern.noise,
    flare(v, red) { for (const l of [sky, low, moon, far]) for (const m of l.mats) { m.uniforms.flash.value = v; m.uniforms.red.value = red ? 1 : 0; } },
    // who stands before the last foe: the sleuth, his hat, what flies (crt.js)
    fore() { for (const g of [hero.g, hat.g, cool.g, gun.g, air]) g.traverse((o) => o.layers.enable(1)); },
    roll: pattern.roll,
    drift(v) { for (const m of sky.mats) m.uniforms.flow.value = v; for (const m of low.mats) m.uniforms.flow.value = v * 1.35; },
    // the light runs over the iron of his heel and jumps off its corner: `v` from 0 to 1, below 0 it is gone
    shine(v) { hero.mats[0].uniforms.shine.value = v < 0.7 ? v / 0.7 : -1; const k = (v - 0.5) / 0.5; flash.visible = k > 0 && k < 1; flash.scale.setScalar(Math.max(0.01, Math.sin(Math.min(1, k) * Math.PI))); flash.rotation.z = k * 0.8; },
    pan(v) { for (const m of ground.mats) m.uniforms.pan.value = v; },
    paint(p) { for (const m of paints) m.userData.paint(p); spot.material.color.set(p.ink); flakes.paint([p.ink, p.paper[0], p.moon]); p1.color.set(p.paper[0]); p2.color.set(p.paper[1]); },
    cut(v) { for (const l of layers) for (const m of l.mats) m.uniforms.cut.value = v; dartMat.uniforms.cut.value = v; },
    bare(on) { blank.visible = on; for (const l of [sky, moon, far, ground]) l.g.visible = !on && !api.boss; low.g.visible = !on && api.bared > 0 && !api.boss; },
    beat(b) { for (const m of paints) if (m.uniforms?.beat) m.uniforms.beat.value = b; },
    prepare(r) { r.setRenderTarget(tv.rt); r.clear(); r.render(tv.scene, tv.camera); } };
  api.use(first); return api;
}
