// The map: the game's own walking, way-finding and foes (core/), shown as the four fights are. The drawn stand as cards on a
// painted floor, what can be touched is clay. A foe who catches the sleuth cuts the channel to his fight (../clay-battle).
// It is a run against the clock (run.js): three maps, three landscapes to photograph on each. It begins and ends on the first page (menu.js).
import * as THREE from '../../vendor/three/three.module.js';
import { makeState, step, STEP } from '../../core/sim.js';
import { isWalkable, pathDistance } from '../../core/world.js';
import { makeClock } from '../../ui/clock.js';
import { makeLeaves } from '../../ui/leaves.js';
import { makeCards, shared } from '../paper-walk/billboards.js';
import { PALETTES } from '../clay-battle/palettes.js';
import { GAMMA_NAME, LOOKS } from '../clay-battle/gamma.js';
import { choose, chosen } from '../clay-battle/choice.js';
import { dye } from '../clay-battle/dye.js';
import { arrived, askData, askPicture } from '../clay-battle/ask.js';
import { SCENES } from '../clay-battle/scenes.js';
import { ON_MAP, bossOf, campsOf } from '../clay-battle/newscenes.js';      // the nine foes of sheet 1043: how tall each stands here, who holds a camp, who waits behind the door
import { FRAME } from '../clay-battle/frames.js';
import { CARD, COL, EDGE, HEAD, LOW, PLACE, ROW, SIZE, along, wideLeaves } from '../clay-battle/sizes.js';
import { bob } from '../clay-battle/float.js';
import { makeFlaps } from '../clay-battle/flaps.js';
import { figure } from '../clay-battle/type.js';
import { block, clay, knead, makeClay } from '../clay-battle/clay.js';
import { chosenFx, fxOf, makeCrt, makeOver } from '../clay-battle/crt.js';
import { FRAMED, makeScreen } from '../clay-battle/screen.js';
import { makeTv } from '../clay-battle/tv.js';
import { PLACES, NAMES } from './places.js';
import { makeLand, makeGround } from './land.js';
import { HOLLOW, clayColours, makeDent, makeThing } from '../clay-battle/things.js';
import { dyeWords, makeWord } from '../clay-battle/letters.js';
import { makeFallen } from '../clay-battle/fallen.js';
import { makeSounds } from '../clay-battle/sounds.js';
import { makeMusic } from '../clay-battle/music.js';
import { FULL, KINDS, START, THINGS, deal } from '../clay-battle/rules.js';
import { stream } from '../../core/rng.js';
import { makeShove } from '../clay-battle/shove.js';
import { makeWon } from '../clay-battle/won.js';
import { LYING, HEADLINES, FLING, HURRY, MAPS, QUICK, SHOTS, clockFace, flingTo, makeGrass, makeRun } from './run.js';
import { CARD as PHOTO, GRID, emptyPlace, makePhoto, pile } from './photo.js';
import { makeHand, makeSaved, makeStarts } from './saved.js';
import { makeMenu } from './menu.js';
import { makeHero } from './hero.js';
import { makeSigns } from './signs.js';
import { SENSES, aim as aimFor, lands, listen, opening } from './senses.js';
import { TELLS, makeEyes } from './eyes.js';
import { SNAP, hangSnap, makeSnap } from './snap.js';
import { makePick } from './pick.js';
import { makeBack } from './back.js';
import { makeJuice } from './juice.js';
import { makeTouch } from './touch.js';
import { makeCarry, roam } from './carry.js';
import { SAYS as OUT_SAYS, makeGate } from './gate.js';
import { makeTips } from './tips.js';
import { TAG, makeUseful } from './useful.js';
import { MAP_SAYS, makeMapLessons } from '../clay-battle/lessons.js';
import { ICON, even, makeHealth, makeWatch } from './column.js';
import { typed } from './photo.js';
import { CAP } from '../clay-battle/caption.js';
import { BELT, gunArt, kitArt, makeKit } from '../clay-battle/kit.js';
import { FIRST_GUN, GUNS, GUN_SAYS, lies, shuffled } from '../clay-battle/guns.js';
import { makeArmed } from './armed.js';
import { IDS, LAST, NOT_YET, PICKS, SAYS as KIT_SAYS, by, offer, rulesOf } from '../clay-battle/trinkets.js';

THREE.ColorManagement.enabled = false;
const Q = new URLSearchParams(location.search), W = 393, H = 852, wide = FRAMED, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), here = (p) => new URL(p, import.meta.url).href, ease = (v, dt, k) => v * Math.exp(-dt * k);

// ---------- the screen: as the owner laid it out (frames.js); the set hangs in the very place it has in a fight, and his health under it too ----------
const hand = makeHand(Q.has('mirror') && (Q.get('mirror') === '0' ? 'right' : 'left')), HANDED = hand.is === 'left', LEFTY = false, flip = (x) => x, swap = HANDED ? (x) => W - x : (x) => x;      // a left hand swaps only the pockets, what the thumbs press (the owner, 2026-12-18)
const F = FRAME.map, DENT = COL.wide(2) / 2 - 5, dentAt = (k) => [swap(F.pocket[k][0]), F.pocket[k][1]], AT = { tv: [flip(FRAME.tv[0] + FRAME.tv[2] / 2) - FRAME.tv[2] / 2, ...FRAME.tv.slice(1)], hp: [flip(FRAME.hp[0]), FRAME.hp[1]], blow: [LEFTY ? W - F.clock[0] + wideLeaves(3, 1) - CARD.w : F.clock[0], F.clock[1]], side: LEFTY ? -1 : 1, drum: [0, 0, FRAME.drum[2]] };      // how the picture is framed: ../clay-battle/frames.js
const CAM = { tilt: 47, tall: 20, at: F.at, fov: 30 };      // the higher camera of sheet S2: `tall` metres fit the height of the screen, his feet stand at `at`; 16 until the owner asked for more (2026-12-20: «Надо отдалить камеру»); ?tall=18 and ?tall=23 are the two beside it
if (Number(Q.get('tall') || Q.get('far'))) CAM.tall = Number(Q.get('tall') || Q.get('far'));
const FOES = { garden: 2.9, gate: 2.75, clocks: 3.0, hollow: 2.8 };
Object.assign(FOES, ON_MAP);

const glass = makeScreen(W, H), { phone } = glass;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: Q.has('still') }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(3); renderer.setSize(W, H, false); renderer.autoClear = false; phone.append(renderer.domElement); glass.attach(renderer);
const texture = async (f, wrap) => { const t = await dye(await askPicture(here(f)), f); t.flipY = false; t.anisotropy = 4; if (wrap) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; return t; };

// ---------- the land and those who walk it ----------
let run = makeRun(Number(Q.get('seed') || 30)), land, world, T, things, camps, state, ground, leaves, lamps, clock, plot, grass;
const [atlas, sheet, propsMap, heroMap, foesMap, groundMap, tv] = await Promise.all([askData(here('atlas.json')), askData(here('sleuth.json')), texture('art/props.webp'), texture('art/sleuth.webp'), texture('art/foes.webp'), texture('art/ground.webp', 1), makeTv()]);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(CAM.fov, W / H, 0.5, 90); scene.background = shared.fogInk.value;
const actor = makeHero(scene, { drawings: heroMap, sheet, big: F.him }), foes = makeCards(scene, foesMap, atlas.foes.size, atlas.foes.cells, 4), inGrass = clayColours(PALETTES.night.ui);

// ---------- the clay: the set, the health, four round pockets, the clock of the run with three slots for photographs ----------
const ui = makeClay(W, H, tv.rt.texture, AT), crt = makeCrt(W, H, true); ui.drum.visible = false;
const inHand = clayColours(PALETTES.night.ui), dent = clay(HOLLOW, { dent: 0.3 }), tvSpring = makeShove(LEFTY, calm), tvHome = ui.tv.position.clone();
const music = window.music = makeMusic(Q.has('mute') ? 'off' : Q.get('music')), sounds = makeSounds(Q.has('mute'), music), over = makeOver(W, H), line = (l) => along(l, W, LEFTY), late = makeWord(over, 'Time!!', { ...line(HEAD), cap: SIZE.word, burst: 2.2, each: 70, order: 400, land: (k) => { if (k === 1) { tvSpring.go('under'); sounds.play('shove'); } } }), fallen = await makeFallen(W, H, phone, calm);
// the last photograph is in: one shout for each map; and one for the moment when the nine of them show who it was
const DONE = ['Nailed It!', 'Hot Trail!', "Got 'Em All!", 'Gotcha!!'].map((t) => makeWord(over, t, { ...line(LOW), cap: SIZE.word, each: 55, order: 420 })), banner = makeWord(over, 'Evidence', { ...line(HEAD), cap: SIZE.word, each: 45, order: 420 }); let cheer = null;
// the name of the country, said large when he comes in and gone after so many seconds, so that nothing but what he needs stands at the top (sheets 1110 and 1112, 2026-12-25); and what a drink gives, over his head
const STAYS = 2.2;
const where = new THREE.Group(), COUNTRY = { garden: 'Garden', gate: 'Graveyard', clocks: 'Clocks', hollow: 'Hollow' }, signsOf = Object.fromEntries(Object.entries(COUNTRY).map(([p, t]) => [p, makeWord({ root: where }, t, { ...line(PLACE), cap: SIZE.word, align: 0, each: 30, order: 80, high: 10, glow: 0 })])); ui.root.add(where);
const gains = Array.from({ length: 8 }, (_, k) => makeWord(over, `+${k + 1}`, { ...line([156, H * F.at - 112, 238, H * F.at - 118]), cap: SIZE.figure, each: 45, order: 420, glow: 0 }));
// Four pockets for five kinds (the owner took one away, 2026-12-17). A kind takes the first free one and stays there; what can be drunk always has one, so the kind that is left over is only ever something
// to throw: it waits behind, as in a fight, and comes when a pocket is free.
const goods = Object.fromEntries(KINDS.map((k) => [k, makeThing(k, inHand)])), pockets = Array.from({ length: 4 }, (_, k) => {
  const [x, y] = dentAt(k), g = makeDent(ui, DENT, x, y, dent), badge = new THREE.Group(); badge.position.set(DENT * 0.72, DENT * 0.66, 44); g.add(badge); ui.mesh(knead(new THREE.CylinderGeometry(16, 16, 7, 18, 1).rotateX(Math.PI / 2), 0.6, 9), ui.M.hp, badge);
  return { kind: '', n: 0, g, thing: null, badge, hop: 0, b: null };
});
const picture = async (f) => { const t = await dye(await askPicture(here(`art/${f}.webp`)), f); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }, portrait = await picture('portrait'), scenes = Object.fromEntries(await Promise.all(MAPS.map(async (p) => [p, await Promise.all(Array.from({ length: SHOTS }, (_, k) => picture(`evidence-${p}-${k}`)))])));
const won = await makeWon(W, H, MAPS.flatMap((p) => scenes[p].map((m) => m.image)), calm), evidence = (p, k, size = CARD_AT[1]) => makePhoto(scenes[p][k], { size, no: MAPS.indexOf(p) * SHOTS + k + 1, line: HEADLINES[p][k] }), nameOf = (p, k) => HEADLINES[p][k].toLowerCase().replace(/[^a-z]+/g, '-'), saved = makeSaved(MAPS.flatMap((p) => HEADLINES[p].map((_, k) => nameOf(p, k))), Q.get('at') === 'gallery');
const SLOT = 0.122, SLOT_H = 43, CARD_AT = [ROW.m(8, 9), 0.98], slotAt = (k) => [flip(F.slots[0] - (SHOTS - 1 - k) * F.slots[2]), F.slots[1]], slots = Array.from({ length: SHOTS }, (_, k) => { const g = ui.spot(...slotAt(k), 0); ui.mesh(knead(block(36, SLOT_H, 4, 0.6), 0.4, 14), ui.M.hp, g, 0, 0, -6); ui.mesh(knead(block(31, 31, 1.5, 0.3), 0.2, 14), dent, g, 0, 3.6, -3.6); return { g, photo: null, hop: 0 }; });
// how long the coffee still holds: a cup in the first column and two leaves from the second on, as large as those of the clock; there only while it holds. `end`: where its row ends
const wake = { left: 0, stride: 0, x: 0, g: ui.spot(flip(F.cup[0]), F.cup[1]), leaves: makeFlaps(), cup: makeThing('coffee', inHand) }; wake.leaves.g.scale.setScalar(F.large.clock); wake.leaves.g.position.x = COL.a(2) - F.cup[0] + (CARD.w * 1.5 + CARD.gap) * F.large.clock; wake.end = COL.a(2) + wideLeaves(2) * F.large.clock; wake.cup.scale.setScalar(ICON.cup); wake.cup.position.z = 8; wake.g.add(wake.leaves.g, wake.cup); wake.g.visible = false;
// before the time that is left, a stopwatch, as the heart stands before his health across from it; it shakes with the last seconds
const watch = makeWatch(inHand); watch.g.scale.setScalar(ICON.timer); watch.g.position.set(LEFTY ? CARD.sign : (F.watch - F.clock[0]) / F.large.clock, -1, 4); ui.blow.add(watch.g);
function brew(s) { wake.left = s; if (T) T.hero.speed = wake.stride * (s > 0 ? QUICK.by : 1); }
let clockShown = ''; const setClock = () => { const t = clockFace(run.left), hot = run.left <= HURRY; if (t + hot !== clockShown) { clockShown = t + hot; ui.setBlow(t, hot); if (hot && run.going) clockJump = Math.max(clockJump, 0.5); } };
function count(p) { const b = p.badge; b.visible = p.n > 1; if (b.userData.num) b.remove(b.userData.num); b.userData.num = figure(p.n, SIZE.print, { face: ui.M.digit }); b.userData.num.position.z = 6; b.add(b.userData.num); }
// the order in which he found them is the order in which he throws them; the tray shows the same things sorted by kind
// four of them go into a fight, drawn by the map's own stream (rules.js, deal); `aside`: the rest, in the pockets till he is back
let bag = [], aside = [], dealer = null; const dealt = () => { const { hand, rest } = deal(bag, () => dealer.range(0, 1)); aside = rest; return hand; }; const SAYS = { '': 'An empty pocket', stone: 'Stones, throw one out', flask: 'Flask, drink', coffee: 'Coffee, drink', skull: 'Skull, throw it out', clock: 'Clock, throw it out' };
const pocket = (kind) => pockets.find((p) => p.kind === kind) || pockets.find((p) => !p.kind) || (THINGS[kind].drink ? pockets.findLast((p) => !THINGS[p.kind].drink) : pockets.at(-1)), fill = (p, kind) => { if (p.thing) p.g.remove(p.thing); p.kind = kind; p.n = 0; p.thing = kind ? goods[kind] : null; if (kind) p.g.add(p.thing); if (p.b) p.b.setAttribute('aria-label', SAYS[kind]); };
const carry = (kinds) => {
  bag = kinds; const all = new Set(bag), homeless = () => [...all].filter((k) => !pockets.some((p) => p.kind === k)); for (const p of pockets) if (p.kind && !all.has(p.kind)) fill(p, '');
  for (const k of homeless()) { const p = pocket(k); if (!p.kind || (THINGS[k].drink && !THINGS[p.kind].drink)) fill(p, k); } for (const p of pockets) { const n = bag.filter((k) => k === p.kind).length; if (n !== p.n || !p.badge.userData.num) { p.n = n; count(p); } }
};
let hp = FULL; const health = makeHealth(ui, AT.hp, F.large.clock); ui.setHp(hp);
// The trinkets of this run (../clay-battle/trinkets.js, the roguelike's first step, 2026-12-19): the row under the clock, the offer of three at the gate of every map and before the
// last fight. `?rogue=0`: the run as it was, with none; `?kit=monocle,star`: a run that begins with these.
const ROGUE = Q.get('rogue') !== '0', kitArtwork = await kitArt(), kit = makeKit(ui, even(kitArtwork, BELT.size), { line: F.belt, cell: (k) => COL.m(COL.n - k - (ROGUE ? 1 : 0)) }), stillness = calm || Q.has('still');
// the sky behind the offer (back.js) and how the offer answers (juice.js)
const backdrop = await makeBack({ over, W, H, held: stillness, places: NAMES }), juice = makeJuice({ ui, over, held: stillness }), kitPick = makePick(ui, phone, kitArtwork, { give: (b) => touch.give(b), juice, back: backdrop });
let worn = ROGUE ? (Q.get('kit') || '').split(',').filter((id) => IDS.includes(id)) : [], gated = -1, used = []; kit.set(worn);      // `used`: what works once a run and has worked (the coin)
const kitRules = () => rulesOf(worn);
// His weapon and the one that lies on this map (armed.js). `order`: how this run shuffled the four; `laid`: those that have lain on a map; `armsWas`: what both were at the gate, for when the time runs out
const gunsArt = await gunArt(), armed = makeArmed(ui, gunsArt, even(gunsArt, BELT.size), F.belt), FROM = GUNS[Q.get('gun')] ? Q.get('gun') : FIRST_GUN, shuffle = () => { const r = stream(run.seed + run.luck, 'guns'); return shuffled(() => r.range(0, 1)); };
let gun = FROM, lying = null, prize = null, order = shuffle(), laid = [], armsWas = { gun, lying }; const arm = (id) => { gun = id; armed.set(id); }, putDown = () => { if (prize) plot.remove(prize.m); prize = ROGUE && lying && land.nook ? armed.lay(lying, land.nook, plot) : null; }; arm(gun);
// a trinket heals him on the map (the bag, the camera, the socks): the number by the heart, and who did it jumps
function mends(v, field) { const n = Math.min(v, FULL - hp); if (n <= 0) return; setHp(hp + n); kit.flash(by(worn, field)); const g = gains[n - 1]; if (g) { g.start(); later.push({ s: 0.9, f: () => g.stop() }); } }
// A tap on a trinket of the row: its name and its rule, typed on a card of the dark clay of the television's glass frame (tvDark, dark in every colouring), under the one that is pressed, as near to its middle as the margins let it. Laid on the map
// the letters read at 1.2 : 1 on the pale path, and the interface's shadow drew each line twice (frame-critic, 2026-12-19).
const kitTell = { g: null, left: 0, box: null }, tellKit = (id, k) => { tell(KIT_SAYS[id], kit.place(k)[0]); kit.flash(id); }, tellGun = () => { tell(GUN_SAYS[gun], armed.place()[0]); armed.flash(); };
function tell(says, at) {      // `says`: the name and the rule; `at`: the middle of what it is about
  if (kitTell.g) ui.root.remove(kitTell.g); const g = kitTell.g = new THREE.Group(), PAD = [8, 4], LEAD = 1;
  const rows = [[says[0], 15], [says[1], 13]].map(([t, pt]) => typed(t, pt, pal.paper[0], 0.57)), size = (a) => a.geometry.parameters, w = Math.max(...rows.map((a) => size(a).width)) + PAD[0] * 2;
  const h = rows.reduce((t, a) => t + size(a).height, LEAD + PAD[1] * 2), x0 = Math.max(wake.left > 0 ? wake.end + BELT.gap : EDGE[0], Math.min(EDGE[1] - w, at - w / 2)), y0 = ROW.a(5); let y = y0 + PAD[1]; kitTell.box = [x0, 0, x0 + w, y0 + h]; rows.forEach((a) => { a.position.set(x0 + PAD[0] + size(a).width / 2, -(y + size(a).height / 2), 4); y += size(a).height + LEAD; g.add(a); });
  ui.mesh(knead(block(w, h, 6, 6), 0.5, 14), ui.M.tvDark, g, x0 + w / 2, -(y0 + h / 2), -4); ui.root.add(g); kitTell.left = 2.6; sounds.play('glint');
}

// the signs at the edge; a tap on one turns the camera until its photograph lies ahead
// What hangs at the top, boxes [left, top, right, bottom]: the set, the name of the place under it, the coffee; the clock and the photographs, the row of trinkets under them, what is typed under that, what a trinket says of itself. The signs
// at the edge keep under them, the things on the ground out of them (`clearOf`); one list for both, read from where each stands, so that neither falls behind when something moves
const hung = () => [[AT.tv[0], 0, AT.tv[0] + AT.tv[2], AT.tv[1] + AT.tv[3]], ...(wake.left > 0 ? [[F.cup[0] - 13, 0, wake.end, F.cup[1] + CARD.h / 2]] : []), health.box, [slotAt(0)[0] - F.slots[2] / 2, 0, W, F.clock[1] + CARD.h * F.large.clock / 2], ...(ROGUE ? [[kit.left, 0, W, kit.bottom]] : []), ...(door?.note ? [[EDGE[1] - 120, 0, W, door.note.foot]] : []), ...(kitTell.g?.visible ? [kitTell.box] : [])];
// And what stands at the foot, boxes [left, top, right]: the four pockets, each as high as its tag while it has one
const held = () => pockets.map((p, k) => { const [x, y] = dentAt(k), q = useful.all[k]; return [x - DENT - 4, y - (q.x > 0.5 && q.n ? TAG + 12 : DENT + 4), x + DENT + 4]; });
const signs = makeSigns(ui, { lies: hung, floor: held, seen: F.foot + 10, side: F.side, W, H, calm, colours: Object.fromEntries(NAMES.map((p) => [p, PLACES[p].sign])), label: (p) => `The picture ${{ garden: 'in the garden', gate: 'in the graveyard', clocks: 'among the clocks', hollow: 'under the mushrooms' }[p]}: turn that way`, felt: () => sounds.play('go'), give: (b) => touch.give(b), press(c) { if (mode !== 'walk') return back(); run.going = true; face(c.x - state.hero.x, c.z - state.hero.z); } });

// What a new player is told of his things (tips.js), and what he has learned (lessons.js): ?hints=1 as if he had never played, ?hints=0 none
let shelf, fresh = ''; try { shelf = localStorage; } catch { /* a closed window keeps nothing */ }
const tips = makeTips(over, { r: DENT, W, calm }), lessons = makeMapLessons(shelf, Q.get('hints') === '1'), useful = makeUseful(ui, pockets, { r: DENT, calm });      // `fresh`: the stone or the skull that came into its pocket last
const heals = (k) => (THINGS[k].drink || 0) * (k === 'coffee' ? kitRules().coffee : 1), holds = (k) => pockets.find((p) => p.kind === k);
// Which thing would do him good this moment, and how much health it gives (useful.js): what heals, when none of it is wasted; a cup besides, while somebody is after him, when no more time is left than it holds,
// and while he is told of it in words
const wanted = (p) => { if (mode !== 'walk' || !p.kind || !THINGS[p.kind].drink) return null; const n = heals(p.kind); if (hp <= FULL - n) return n; return p.kind === 'coffee' && wake.left <= 0 && (run.left <= QUICK.s || lessons.now === 'use' || lessons.now === 'coffee' || state.enemies.some((e) => e.chasing)) ? 0 : null; };
function teach(dt) {
  const drink = ['flask', 'coffee'].find((k) => holds(k) && hp <= FULL - heals(k)), about = { use: (!run.going || lessons.now === 'use') && bag.length > 0, drink, coffee: !drink && wake.left <= 0 && holds('coffee') && 'coffee', fling: fresh && holds(fresh) && fresh }, free = Q.get('hints') !== '0' && mode === 'walk' && (run.going || (about.use && !lessons.known('use'))) && !door?.note && !kitTell.g && !state.enemies.some((e) => e.chasing);
  const k = lessons.tick(dt, free, about, !run.going), p = k && k !== 'use' && holds(about[k]); tips.show(p ? TELLS[k === 'fling' && about[k]] || MAP_SAYS[k](heals(about[k])) : k === 'use' ? MAP_SAYS.use() : null, p ? dentAt(pockets.indexOf(p)) : null); return { p, lift: tips.frame(dt) };
}

const eyes = makeEyes({ scene, ui, calm });      // what the foes see and hear (senses.js)

// the things in the grass, under the same lamp
{ const key = new THREE.DirectionalLight('#ffffff', 2.4), fill = new THREE.DirectionalLight('#8888ff', 1.2); key.position.set(0.5, 1, 0.8); fill.position.set(-1, 0.4, -0.6); scene.add(key, fill, new THREE.AmbientLight('#ffffff', 1)); }
const spots = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0b0c1c', transparent: true, opacity: 0.55, depthWrite: false }), 40); spots.frustumCulled = false; spots.renderOrder = -4; scene.add(spots);
const lay = (t) => { t.g = makeThing(t.kind, inGrass); t.big = (t.kind === 'stone' ? 0.66 : 0.8) / 52; t.up = 1; plot.add(t.g); return t; };
// it lies there again after a while (run.js RETURN): it jumps up out of the grass in five drawings, `up` from 0 to 1
const sprout = (t) => { t.up = calm ? 1 : 0; plot.add(t.g); }, RISE = [0.3, 0.8, 1.22, 0.94, 1], risen = (t, dt) => { t.up = Math.min(1, t.up + dt / 0.42); return RISE[Math.floor(t.up * 4)]; };
// under the numbers and under his pockets a thing on the ground draws itself in: there it was read as one of them («Things lying on the ground read as part of the interface», the critic, 2026-12-17)
// and by the pockets, each for itself, for they lie as an arc: a stone by the shoes was read as a fifth trinket
const clearOf = (x, y) => Math.max(0.001, Math.min(1, (y - health.box[3]) / 34, (F.foot + 62 - y) / 34, ...hung().map(([a, , b, low]) => Math.max(y - low, a - x, x - b) / 34), ...held().map(([a, high, b]) => Math.max(high - y, a - x, x - b) / 34)));

// THE DOOR, the rule of a map (carry.js: the rules and every number; gate.js: the door): the game's own since 2026-12-24, on the owner's «да, сделай дверь основной». `?door=0`: the game before it, where nobody wakes and there is no door, for the bots' comparison; no button turns it off (the owner had pressed one and lost his door and his bosses, 2026-12-24), and the `?carry=0` such a page still has in its address means nothing now.
// The first picture wakes the map: a foe runs to each of the two that are left. With all three the door opens, and behind it stands the master of the map (rules.js MASTER). He is beaten, the evidence is looked at, the next map comes.
const OUT = Q.get('door') !== '0', SHOUT = [28, 416, 365, 392], TOLD = 7, door = OUT ? makeGate({ scene, over, inks: inGrass, small: inHand, calm }) : null;
const woken = OUT && makeWord(over, 'Busted!!', { ...line(SHOUT), cap: SIZE.word, burst: 2.2, each: 70, order: 400 });
// a map is laid: his hands are empty, its boss is behind the door, which stands shut (a master of the four is then not in his camp; a big one has none); the run goes on by «he is out of the door» and not by «all three» (run.js `full`)
function carryLaid() { const haul = run.haul ??= makeCarry(MAPS.length); haul.enter(run.n); run.full = () => haul.gone; state.enemies = roam(state.enemies, camps, bossOf(run.n, run.base())); door.lay(world, camps); door.hush(); woken.hide(); signs.add(door.sign(haul.full, carryGo)); }
// a picture is in its slot: what is left to do is typed under them, the clock and the trinkets, ending where they end; and if it is the one that wakes the map, the word and the foes' cry
function carryStored() {
  const hidden = kitRules().hidden, was = run.haul.awake(hidden); run.haul.take(photo.k); door.tell(OUT_SAYS.left[run.haul.left()], [EDGE[1], ROW.a(5) + CAP], 1, 'left'); const { note } = door; later.push({ s: TOLD, f: () => { if (door.note === note) door.hush(); } });
  if (was || !run.haul.awake(hidden)) return;
  run.haul.wake(state, world, T, hidden ? land.hear : 0); woken.start(); sounds.play('foe'); show(['foe-mad', 900], ['me-scared', 900], ['me']); later.push({ s: 1.5, f: () => woken.stop() }, { s: 2, f: () => woken.hide() });
}
// the door is pressed, in the grass or on its drop at the edge: he walks to it from wherever he is
function carryGo() { if (mode !== 'walk') return back(); run.going = true; still = 0; want = door.at; commands.push({ type: 'tapGround', x: world.start.x, z: world.start.z }); }
// he is at the open door, having pressed it: its master waits behind it
function carryOut() { want = null; door.hush(); sounds.play('card'); return master(); }
// every frame: the words; a picture not yet carried out is loose in its slot; what is typed goes with its moment
function carryHands(dt, beat) {
  woken.frame(dt, beat, calm ? 0 : 2); door.notes(dt); if (!calm && mode === 'walk') slots.forEach((q, k) => { if (run.haul.held.includes(k)) q.g.rotation.z += Math.sin(time * 5.2 + k * 1.9) * 0.075; });
  if (door.note && (mode !== 'walk' || !run.haul.held.length)) door.hush();
}

// A map is laid: the land, its things, its foes, the time for it. The old one is taken up with everything that stood on it.
let bagWas = [...START], hpWas = FULL;
function settle(again) {
  if (T) brew(0); if (plot) { scene.remove(plot); plot.traverse((o) => o.geometry?.dispose()); }
  plot = new THREE.Group(); scene.add(plot); land = makeLand(run.seedOf(run.n), run.base()); dealer = stream(run.seedOf(run.n), 'deal'); ({ world, T, things, camps } = land); wake.stride = T.hero.speed; state = makeState(world, null, T); clock = makeClock('puppet', T);
  state.enemies.forEach((e) => { e.place = camps.find((c) => c.id === e.camp).place; }); ground = makeGround(land, groundMap, shared); plot.add(ground.mesh);
  { const who = campsOf(run.seedOf(run.n), atlas.foes.cells, tv, bossOf(run.n, run.base())); state.enemies.forEach((e) => { e.country = e.place; e.place = who[e.place]; }); }      // one of the nine may hold a camp (../clay-battle/foes.js holders): from here on `place` says who he is, `country` whose land he stands in; `home` is the spot he strolls round and goes back to (core/sim.js: until 2026-12-24 the country's name was written over it, and whoever stood at his camp neither strolled nor saw anybody)
  const props = makeCards(plot, propsMap, atlas.props.size, atlas.props.cells, land.cards.length); for (const c of land.cards) props.add({ ...c, shadow: c.shadow ?? 1 });
  leaves = makeLeaves(world, plot); if (place) leaves.flat(PLACES[place].grass); things.forEach(lay); grass = makeGrass(things); lamps = world.crystals.map((c, k) => { const s = makeSnap(scenes[run.base()][k]); plot.add(s.g); return { c, ...s }; }); signs.set(world.crystals.map((c, k) => ({ c, place: land.placeOf(c.x, c.z) })));
  if (again) run.again(); else { run.open(world, T.hero.speed); bagWas = [...bag]; hpWas = hp; } shoes(); for (const q of slots) { if (q.photo) q.g.remove(q.photo.g); q.photo = null; } for (const f of flights) ui.root.remove(f.g); commands.length = flights.length = later.length = 0; want = near = prize = null; bend = acc = 0; actor.forget();
  if (again) { arm(armsWas.gun); lying = armsWas.lying; putDown(); } else lying = null;      // a new map gets its weapon at the gate, when it is known what he wears
  yaw = yawTo = Math.PI * 0.25; focus.set(state.hero.x, 0, state.hero.z);
  if (OUT) carryLaid();
}

// What the shoes-kind trinkets do to a map: the pace (the time of the map was reckoned at his own pace before it), and nobody gives chase. Every time a map is laid, again too.
// The pace from the map's plain one, kept once (`land.walk`): T is land.T, and settle and the gate both call this (it made 1.25 into 1.56, the line-editor, 2026-12-19)
function shoes() { const k = kitRules(); land.walk ??= T.hero.speed; wake.stride = T.hero.speed = land.walk * k.pace; land.hear ??= T.enemies.aggroRadius; T.enemies.aggroRadius = k.hidden ? 0 : land.hear * k.loud; T.enemies.sight = SENSES.half; land.stroll = k.stroll; strolled = 0; }
let strolled = 0;      // seconds on foot since the socks healed him last
// Once a map, at its gate, after the pick: the seconds of the wind-up key and the lunchbox's coffee; what he has then is what he has if the time runs out.
function gate() { const k = kitRules(); shoes(); if (gated === run.n) return; gated = run.n; if (k.wind) { run.left += k.wind; run.entry += k.wind; clockJump = 1.5; kit.flash(by(worn, 'wind')); } if (k.lunch) { carry([...bag, k.lunch]); const q = pockets.find((p) => p.kind === k.lunch); if (q) q.hop = 1; kit.flash(by(worn, 'lunch')); } bagWas = [...bag]; hpWas = hp;
  if (ROGUE) { lying = lies(order, gun, worn, laid); laid.push(lying); armsWas = { gun, lying }; putDown(); } }
// One of three, at the gate of a map or before the last fight (pick.js). The map stands behind the sky of the place meanwhile; the clock waits for his first step anyway.
async function pickTrinket() {
  if (!ROGUE || worn.length >= PICKS) return gate(); mode = 'pick'; want = null; const rnd = stream(run.seedOf(run.n) * 7 + worn.length + run.luck, 'kit'), list = offer(worn, () => rnd.range(0, 1), run.last() && run.full() ? LAST : undefined, [...NOT_YET, ...(GUNS[gun].but || [])]); if (!list.length) { mode = 'walk'; return gate(); }
  kitPick.paint(pal, place); show(['me-look', 1600], ['me']); const id = await kitPick.offer(list, sounds.play, (id) => [...kit.place(worn.length, id), BELT.size]); worn = [...worn, id]; kit.set(worn); kit.flash(id); juice.answer(worn, id, kit.place(worn.length - 1), { kit, play: sounds.play, later: (s, f) => later.push({ s, f }), heart: (v) => { hpJump = v; }, set: (v) => { jump = v; } }); mode = 'walk'; gate();
  later.push({ s: stillness ? 0 : 0.17, f() { if (mode === 'walk') show(['me-proud', 800], ['me']); } });      // the set changes its channel when he has seen the thing caught, not over it
}

// ---------- two sheets that can cover the land: the crooked paper under a thing looked at, the bare sky under the album ----------
const flatCam = new THREE.OrthographicCamera(0, W, 0, -H, -50, 50), paper = new THREE.Scene(), view = new THREE.Scene(), bare = new THREE.Scene(), p1 = new THREE.MeshBasicMaterial(), p2 = new THREE.MeshBasicMaterial({ depthTest: false });
{ const a = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, H * 2), p1), b = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-20, -H * 0.62], [W + 20, -H * 0.5], [W + 20, -H - 20], [-20, -H - 20]].map(([x, y]) => new THREE.Vector2(x, y)))), p2); a.position.set(W / 2, -H / 2, -2); b.renderOrder = 1; paper.add(a, b); }
// the sky of the fights with nothing under it (../clay-battle/cut_sky.py); it drifts
const skies = {}; const airs = [0, 1].map((k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false })); m.renderOrder = k; view.add(m); return m; });
async function openSky(name) {
  const one = async (n) => { const t = await dye(await askPicture(here(`../clay-battle/art/${name}-${n}.webp`)), `${name}-${n}`); t.wrapS = THREE.MirroredRepeatWrapping; return t; }, t = skies[name] ||= await Promise.all(['open', 'low'].map(one)), w = 660;
  airs.forEach((m, k) => { const h = w * t[k].image.height / t[k].image.width; m.material.map = t[k]; m.material.needsUpdate = true; m.scale.set(w, h, 1); m.position.set(W / 2, k ? -H - 20 + h / 2 : 10 - h / 2, 0); });
}
const album = new THREE.Group(); album.visible = false; ui.scene.add(album);
// all the evidence of the run on the sky: nine places, a row for a map, the first one at the top (photo.js, pile); those of this map fall on it one after another
function openAlbum() {
  album.clear(); album.visible = true; const list = [], size = GRID, at = (row, k) => { const p = pile(row * SHOTS + k); return [p.x, p.y - 22]; }; for (let n = 0; n < MAPS.length * SHOTS; n++) { const { cloud, sky, word } = PALETTES[PLACES[run.base()].pal], m = emptyPlace(n + 1, cloud, '#' + new THREE.Color(sky[0]).lerp(new THREE.Color(word.face), 0.3).getHexString()), [x, y] = at(Math.floor(n / SHOTS), n % SHOTS); m.position.set(x, -y, 10); m.scale.setScalar(size * 0.95); album.add(m); } MAPS.forEach((p, row) => { if (row <= run.n) run.shots[row].forEach((on, k) => { if (on) list.push({ p, row, k }); }); });
  return list.map(({ p, row, k }, n) => { const ph = evidence(p, k, GRID), [x, y] = at(row, k); ph.g.scale.setScalar(size); album.add(ph.g); return { ph, g: ph.g, x, y, col: k, row, lean: pile(row * SHOTS + k).lean, at: row < run.n ? -1 : 0.25 + k * 0.28, n }; });
}

// ---------- the camera: it follows and turns by eighths ----------
let yaw = Math.PI * 0.25, yawTo = yaw; const focus = new THREE.Vector3(), fwd = { x: 0, z: -1 }, v3 = new THREE.Vector3(), tilt = CAM.tilt * Math.PI / 180; let dist = 0;
function stand(tall) { CAM.tall = tall; dist = tall / 2 / Math.tan(CAM.fov / 2 * Math.PI / 180); shared.fogNear.value = dist + tall * 0.5; shared.fogFar.value = dist + tall * 1.42; } stand(CAM.tall);
shared.light.value.set(-Math.cos(yaw) * 0.75 + Math.sin(yaw) * 0.66, Math.sin(yaw) * 0.75 + Math.cos(yaw) * 0.66).normalize(); shared.tall.value = 0.96 / Math.cos(tilt); shared.torn.value = 0; shared.grain.value = 1; shared.leaveAt.value.set(1.1, 1.14);
function aim(dt) {
  yaw += (yawTo - yaw) * (1 - Math.exp(-dt * 9)); fwd.x = -Math.sin(yaw); fwd.z = -Math.cos(yaw); const down = (CAM.at - 0.5) * CAM.tall / Math.sin(tilt), x = focus.x + fwd.x * down, z = focus.z + fwd.z * down;
  camera.position.set(x - fwd.x * dist * Math.cos(tilt), dist * Math.sin(tilt), z - fwd.z * dist * Math.cos(tilt)); camera.lookAt(x, 0, z); camera.updateMatrixWorld(); shared.right.value.set(Math.cos(yaw), 0, -Math.sin(yaw));
}
const project = (x, y, z) => { v3.set(x, y * shared.tall.value, z).project(camera); return [(v3.x * 0.5 + 0.5) * W, (0.5 - v3.y * 0.5) * H]; }, ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const onGround = (x, y) => { ray.setFromCamera(new THREE.Vector2(x / W * 2 - 1, 1 - y / H * 2), camera); return ray.ray.intersectPlane(plane, new THREE.Vector3()); }, across = (x, z) => x * Math.cos(yaw) - z * Math.sin(yaw);

// ---------- the colours of the place he stands in ----------
let place = '', named = 0, pal = PALETTES.night; const fog = new THREE.Color();
function enterPlace(p) { if (p === place) return; place = p; pal = PALETTES[PLACES[p].pal]; ui.paint(pal); named = 0; crt.dark(pal.ink); dyeWords(pal); for (const k in signsOf) signsOf[k].hide(); tv.mat.userData.paint(pal); p1.color.set(pal.paper[0]); p2.color.set(pal.paper[1]); fog.set(PLACES[p].fog); leaves.flat(PLACES[p].grass); }

// ---------- the television ----------
let channel = 'me-calm', queue = 0, snow = 0, jump = 0, knobTo = 0, weak = 1, nextFit = 2, hpJump = 0, clockJump = 0, still = 0;
// 'me' is his face at rest: hurried, weak or calm
async function show(...list) { const mine = ++queue; for (let [name, ms] of list) { if (name === 'me') name = run.going && run.left <= HURRY ? 'me-late' : hp <= 6 ? 'me-weak' : 'me-calm'; if (name !== channel) { jump = snow = 1; knobTo -= Math.PI / 3; channel = name; tv.show(name); await wait(70); snow = 0; } if (ms) await wait(ms); if (mine !== queue) return; } }
tv.show('me-calm');

// ---------- what happens ----------
let mode = 'walk', want = null, bend = 0, acc = 0, turned = false, near = null; const commands = [], flights = [], later = [];      // menu | gallery | walk | look | photo | over | album | snow | fight
const setHp = (v) => { hp = Math.max(0, Math.min(FULL, v)); ui.setHp(hp); hpJump = 1; };
function pick(t) {
  bend = 0.44; want = null; state.hero.path = []; const dx = t.x - state.hero.x, dz = t.z - state.hero.z; if (Math.hypot(dx, dz) > 0.05) { state.hero.facing = Math.atan2(dx, dz); }
  later.push({ s: 0.22, f() { if (!grass.take(t)) return; plot.remove(t.g); const p = pocket(t.kind), g = makeThing(t.kind, inHand); ui.root.add(g); sounds.play('pick', t.kind); flights.push({ g, from: project(t.x, 0.2, t.z), to: dentAt(pockets.indexOf(p)), t: 0, done() { ui.root.remove(g); if (bag.filter((k) => k === t.kind).length < 9) carry([...bag, t.kind]); p.hop = 1; if (['stone', 'skull'].includes(t.kind)) fresh = t.kind; } }); show(['me-fire', 500], ['me']); } });
}
// He takes the weapon that lies there, and the one he had lies in its place (armed.js)
function swapGun() {
  const t = prize, dx = t.x - state.hero.x, dz = t.z - state.hero.z; bend = 0.44; want = null; state.hero.path = []; if (Math.hypot(dx, dz) > 0.05) state.hero.facing = Math.atan2(dx, dz);
  later.push({ s: 0.22, f() { const id = t.gun, g = armed.flying(id); lying = gun; gun = id; if (ready) guest.contentWindow.postMessage({ arm: id }, location.origin); t.change(lying); sounds.play('take'); show(['me-proud', 900], ['me']); flights.push({ g, flat: true, from: project(t.x, 0.6, t.z), to: armed.place(), t: 0, done() { ui.root.remove(g); if (gun !== id) return; arm(id); tellGun(); } }); } });
}
function use(k) {
  const p = pockets[k]; if (mode !== 'walk') return back(); if (!p.n) return;
  const kind = p.kind, { drink } = THINGS[kind]; if (drink && (hp < FULL || kind === 'coffee')) { const n = Math.min(drink * (kind === 'coffee' ? kitRules().coffee : 1), FULL - hp), g = gains[n - 1]; if (kind === 'coffee' && kitRules().coffee > 1) kit.flash(by(worn, 'coffee')); carry(bag.toSpliced(bag.lastIndexOf(kind), 1)); p.hop = 1; lessons.done('use'); if (g) lessons.done('drink'); if (kind === 'coffee') { lessons.done('coffee'); brew(QUICK.s); } if (g) { setHp(hp + n); g.start(); later.push({ s: 0.9, f: () => g.stop() }); } sounds.play(kind === 'coffee' ? 'sip' : 'drink'); show(['me-drink', 1300], ['me']); return; }
  if (drink) { p.no = 1; sounds.play('dry'); return; }      // a flask when he is whole only shakes, as in a fight: it is worth too much to be lost by a slip
  fling(p, k);
}
// What cannot be drunk flies out of its pocket (the owner, 2026-12-24: «чтобы ты их выкидывал как-то»): ahead of him, down, one hop, and it lies there to be taken again (run.js flingTo, makeGrass).
// With a foe in sight and near it flies for him, by itself: a stone past him, a clock and a skull at his feet (senses.js; the owner, sheet 1087)
function fling(p, k) {
  const { kind } = p, h = state.hero, lies = [...things, ...flights.map((f) => f.lands), prize, OUT && door.at, ...world.crystals.map((c) => c.stand)].filter(Boolean), seen = state.enemies.filter((e) => { const [x, y] = project(e.x, 1, e.z); return x > 0 && x < W && y > 0 && y < F.foot; }), shown = (q) => { const at = project(q.x, 0.3, q.z); return at[0] > 24 && at[0] < W - 24 && clearOf(...at) > 0.9; },
    t = { kind, phase: time % 6, flung: true, leap: 0, ...(aimFor(world, h, seen, kind, lies, world.crystals.map((c) => c.stand), FLING.hop, shown) || flingTo(world, { x: h.x, z: h.z, facing: h.facing, pace: h.moving ? T.hero.speed : 0 }, lies)) }, g = makeThing(kind, inHand);
  lessons.done('use'); lessons.done('fling'); carry(bag.toSpliced(bag.lastIndexOf(kind), 1)); p.hop = 0.7; ui.root.add(g); sounds.play('throw'); show(['me-fire', 500], ['me']);
  flights.push({ g, lands: t, from: dentAt(k), get to() { return raw(t.first.x, 0.26, t.first.z); }, small: 0.8 / 52 * metre(h.x, h.z), t: 0, done() { ui.root.remove(g); lay(t); const gone = grass.drop(t); if (gone) plot.remove(gone.g); sounds.play('land', kind); const who = lands(state, world, kind, t); if (who.length) { eyes.sound(t); tv.who = SCENES[who[0].place].foe.faces; show([{ stone: 'foe-calm', skull: 'foe-scared', clock: 'clock-mad' }[kind], 1100], ['me-proud', 700], ['me']); } } });
}
// one hop on from where it came down, and it rests
function leaps(t, dt) { t.leap = calm ? 1 : Math.min(1, t.leap + dt / 0.34); const u = t.leap, { x, z } = t.first; t.g.position.set(x + (t.x - x) * u, 0.26 + Math.sin(u * Math.PI) * 0.6, z + (t.z - z) * u); t.g.rotation.x = -0.5 - (1 - u) * 5; }
const look = { p: null, t: 0, turn: [0, 0] };
function back() { if (mode === 'look') { mode = 'walk'; look.p.hop = 0.6; look.p = null; } if (mode === 'photo') putAway(); if (mode === 'album') album.tapped = true; }

// The shutter: everything is white for a moment, the card slides up out of the set's lower edge and the picture comes out on it. The
// clock stands while he looks, everything else leaves the screen (`apart`) and the land goes dark, so that the picture lies alone in the middle, as
// large as the screen is wide. Put away, it flies to its slot and the rest comes back; the third one ends the map. A tap on one in its slot takes it out again to be looked at,
// and the clock stands then too (the owner, 2026-12-17: «можно тапнуть фотку, чтобы заново ее открыть. Таймер останавливается»): `again`.
const photo = { now: null, t: 0, off: 0, k: 0, again: false, hop: 0 };
const apart = { x: 0, to: 0, tv: 0, dark: true, dim: new THREE.Mesh(new THREE.PlaneGeometry(W * 2, H * 2), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false })), homes: [where, ...slots.map((q) => q.g), ui.blow, wake.g, ...pockets.map((p) => p.g)].map((g) => [g, g.position.x, g.position.y, g.position.y < -H / 2 ? -240 : 300]) };
apart.dim.position.set(W / 2, -H / 2, 0); apart.dim.renderOrder = 5; over.root.add(apart.dim);
// The thing that hung there is the thing that comes to him: the card begins where it was, as large as it was (`from`)
function shoot(k) {
  mode = 'photo'; const p = evidence(run.base(), k), { c, g } = lamps[k], [x, y] = raw(c.x, SNAP.up, c.z); photo.from = [Math.max(-60, Math.min(W + 60, x)), Math.max(-60, Math.min(H + 60, y)), SNAP.wide * metre(c.x, c.z) / PHOTO[0]]; g.visible = false; p.g.position.z = 200; ui.root.add(p.g); Object.assign(photo, { now: p, t: 0, off: 0, k, again: false }); run.shot(k); saved.add(nameOf(run.base(), k)); sounds.play('photo'); show(['me-find']); white = 1;
}
function takeOut(k) {
  if (mode !== 'walk') return back(); if (!slots[k].photo) return; mode = 'photo'; const p = evidence(run.base(), k); ui.root.add(p.g); Object.assign(photo, { now: p, t: 0, off: 0, k, again: true }); slots[k].photo.g.visible = false;
}
// a press that comes before the picture has arrived only shakes it: he may still be pressing his way to it
function putAway() { if (photo.off) return; if (photo.t < (photo.again ? 0.25 : 0.6)) { photo.hop = 1; return; } photo.off = 0.001; if (!photo.again) commands.push({ type: 'close' }); }
function stored() {
  const q = slots[photo.k]; ui.root.remove(photo.now.g); if (photo.again) { q.photo.g.visible = true; q.hop = 0.6; photo.now = null; sounds.play('card'); mode = 'walk'; return; } if (!q.photo) { q.photo = makePhoto(scenes[run.base()][photo.k]); q.photo.g.scale.setScalar(SLOT); q.photo.g.position.z = 3; q.g.add(q.photo.g); } q.hop = 1; photo.now = null; sounds.play('card'); show(['me-proud', 800], ['me']); mode = 'walk'; if (OUT) carryStored(); if (run.full()) finish();
}
// all three: the evidence on the open sky, and the next map. After the last one the nine straighten themselves, go blank and come out again as one
// portrait: the set that hung in the corner all the time. Then it is his turn (boss).
let sheetOf = null;
// `from`: how much of the screen snows already
async function finish(from = 0) {
  mode = 'snow'; run.going = false; if (!from) { await wait(300); sounds.play('static'); } await blizzard(from, 1); await openSky(run.base()); sheetOf = { list: openAlbum(), t: 0, turn: Infinity }; banner.start(); mode = 'album'; album.tapped = false; dyeWords(PALETTES[PLACES[run.base()].pal]); blizzard(1, 0); await wait(1300); sounds.play('done'); cheer = DONE[run.n]; cheer.start();
  const linger = async (n) => { for (let k = 0; k < n && !album.tapped; k++) await wait(60); album.tapped = false; };      // a press that came while the photographs were still falling counts
  await linger(run.last() ? 36 : 80);
  if (run.last()) { cheer.hide(); cheer = null; sheetOf.turn = sheetOf.t; sounds.play('photo'); await wait(4300); sounds.play('crit'); cheer = DONE[3]; cheer.start(); await linger(60); } mode = 'snow'; sounds.play('static'); await blizzard(0, 1); album.visible = false; sheetOf = null; banner.hide(); cheer.hide(); cheer = null; dyeWords(pal); if (run.last()) return void lastPick();
  run.next(); settle(); show(['me']); mode = 'walk'; aim(0); await blizzard(1, 0); await pickTrinket();
}
// the pick before the last fight, and the fight
async function lastPick() { if (ROGUE && worn.length < PICKS) { show(['me']); aim(0); await blizzard(1, 0); await pickTrinket(); mode = 'snow'; sounds.play('static'); await blizzard(0, 1); } bagWas = [...bag]; return boss(); }
// the last fight is his with all his health; lost, it begins again with what he had; won, the case is closed and the first page comes
async function boss() { await fightReady(); setHp(FULL); carry([...bagWas]); against = 'set'; mode = 'fight'; guest.contentWindow.postMessage({ foe: 'set', hp, things: dealt(), map: run.n, kit: worn, gun, spent: used, seed: chance('set') }, location.origin); guest.classList.add('on'); guest.focus(); }
async function ending() {
  mode = 'snow'; const shown = won.show(clockFace(run.spent), sounds.play); await blizzard(1, 0); const next = await shown; sounds.play('static'); await blizzard(0, 1); won.hide(); dyeWords(pal); if (next === 'again') return void newRun(1); await firstPage();
}
// ---------- the first page, the gallery, a new run ----------
// the two switches of the screen (crt.js), turned in Settings: kept with his other choices, the map's look at once, and the fight's when it is there
const screen = { get pixels() { return chosen('pixels'); }, get lines() { return chosen('lines'); }, to(k, on) { choose(k, on); const f = fxOf(chosen('pixels'), chosen('lines')); effect(f); if (guest.src) guest.contentWindow?.postMessage({ fx: f }, location.origin); } };
const menu = await makeMenu({ ui, over, view, phone, W, H, calm, saved, hand, screen, looks: { now: GAMMA_NAME, all: await Promise.all(LOOKS.map(async ([id, label]) => ({ id, label, map: await picture(`look-${id}`) }))), to: repaint }, thing: (k) => makeThing(k, inHand), sky: openSky, play: sounds.play, face: (...list) => show(...list), lefty: LEFTY, go: (to) => (to === 'new' ? newRun() : to === 'quit' ? quit() : toPage(to)), give: (b) => touch.give(b), cards: MAPS.flatMap((p) => HEADLINES[p].map((_, k) => ({ id: nameOf(p, k), place: p, dark: [PALETTES[PLACES[p].pal].cloud, PALETTES[PLACES[p].pal].sky[0]], card: (size) => evidence(p, k, size) }))) });
async function toPage(name) { if (away && name === 'menu') return void backToPlay(); mode = 'snow'; sounds.play('static'); await blizzard(0, 1); if (hand.changed && name === 'menu') { const u = new URL(location.href); u.searchParams.delete('mirror'); u.searchParams.delete('at'); location.replace(u); return; }      // the other hand: the set is built anew, with everything on the other side
  dyeWords(PALETTES.night); await menu.to(name); mode = name; await blizzard(1, 0); }
// Other colours: every sheet is painted as it is read (dye.js), so the page is read anew, under the snow of a turned channel, and comes back to the same place.
async function repaint(id) { choose('gamma', id); if (away) keep(); await wait(240); mode = 'snow'; sounds.play('static'); await blizzard(0, 1); const u = new URL(location.href); for (const k of ['gamma', 'mirror', 'at']) u.searchParams.delete(k); u.hash = 'settings'; history.replaceState(null, '', u); location.reload(); }
// Settings from the television, in the middle of a run (the owner, 2026-12-18: «и настройки добавь по тапу в телек»): the run waits; Back goes back to it. A new hand or new colours
// need the page read again: the run is kept for that moment (sessionStorage), and he comes back at the gate of the same map with the time, the health and the things he had when he left.
const KEPT = 'sticky-case.run'; let away = null;
const tvB = document.createElement('button'); tvB.setAttribute('aria-label', 'Settings'); Object.assign(tvB.style, { left: `${AT.tv[0]}px`, top: `${AT.tv[1]}px`, width: `${AT.tv[2]}px`, height: `${AT.tv[3]}px` }); tvB.onclick = () => { if (mode === 'look') back(); if (['walk', 'pick'].includes(mode)) settingsFrom(mode); }; tvB.drawn = [AT.tv[2] / 2, AT.tv[3] / 2 - 8]; tvB.felt = () => { sounds.play('menu'); knobTo -= Math.PI / 3; }; phone.append(tvB);
async function settingsFrom(from) { away = { from, going: run.going }; run.going = false; want = null; mode = 'snow'; if (from === 'fight') sounds.play('menu'); sounds.play('static'); await blizzard(0, 1); if (from === 'fight') guest.classList.remove('on'); dyeWords(PALETTES.night); await menu.to('settings', true); mode = 'settings'; await blizzard(1, 0); }
async function backToPlay() {
  const a = away; away = null; mode = 'snow'; sounds.play('static'); await blizzard(0, 1);
  if (hand.changed) { away = a; keep(); const u = new URL(location.href); for (const k of ['mirror', 'at']) u.searchParams.delete(k); u.hash = ''; history.replaceState(null, '', u); return void location.reload(); }
  await menu.to(''); dyeWords(pal); if (a.from === 'fight') { guest.classList.add('on'); guest.focus(); } mode = a.from; run.going = a.going; last = performance.now(); await blizzard(1, 0); if (a.owed) owed(a.owed);
}
// Out of the run, to the first page: Quit Run in Settings, asked twice (menu.js). What he photographed stays in the gallery. A fight that was going on is taken off the screen with its page, and read anew for the next one.
async function quit() { const { from } = away; away = null; kitPick.hide(); if (from === 'fight') { ready = false; guest.contentWindow.location.reload(); } state.enemies = []; state.battle = null; near = against = null; await toPage('menu'); }
// what he had not finished when the page was read anew: the last fight or the one behind the door, which begins again, or a pick, at the gate of a map or before the last fight. The same three come, for they are drawn from the map's own number.
const owing = () => (away?.from === 'fight' && against === 'set' ? 'boss' : away?.from === 'fight' && against === 'master' ? 'master' : away?.from !== 'pick' ? away?.owed || '' : run.last() && run.full() ? 'last' : 'gate'), owed = (which) => (which === 'boss' ? boss() : which === 'master' ? master() : which === 'last' ? lastPick() : pickTrinket());
const keep = () => sessionStorage.setItem(KEPT, JSON.stringify({ seed: run.seed, luck: run.luck, n: run.n, shots: run.shots, spent: run.spent, left: run.left, entry: run.entry, bag, hp, bagWas, hpWas, begun, worn, gated, used, gun, lying, laid, armsWas, owed: owing() }));
async function resume(d, settings) {
  run = makeRun(d.seed, d.luck); Object.assign(run, { n: d.n, shots: d.shots, spent: d.spent }); begun = d.begun; worn = d.worn || []; gated = d.gated ?? -1; used = d.used || []; kit.set(worn); order = shuffle(); laid = d.laid || []; await menu.to(''); dyeWords(pal); carry([...d.bag]); setHp(d.hp); settle();
  Object.assign(run, { left: d.left, entry: d.entry }); bagWas = d.bagWas; hpWas = d.hpWas; arm(d.gun || FIRST_GUN); lying = d.lying || null; armsWas = d.armsWas || { gun, lying }; putDown(); place = ''; enterPlace(land.placeOf(state.hero.x, state.hero.z)); show(['me']); mode = 'walk'; aim(0);
  if (OUT) { run.haul.restore(run.shots, run.n, d.owed === 'boss' ? 'last' : d.owed); if (!run.haul.gone && !run.haul.full()) run.shots[run.n].fill(false); }      // what he held when the page was read anew is not carried out, but the fight behind the door keeps it
  if (settings) { away = { from: 'walk', going: false, owed: d.owed }; dyeWords(PALETTES.night); await menu.to('settings', true); mode = 'settings'; } await blizzard(1, 0); if (d.owed && !settings) owed(d.owed);
}
async function firstPage() { near = null; state.enemies = []; dyeWords(PALETTES.night); await menu.to('menu'); mode = 'menu'; await blizzard(1, 0); }
// with two stones and a cup of coffee, whole, on the first map
// `from`: how much of the screen snows already
async function newRun(from = 0) {
  { mode = 'snow'; if (!from) sounds.play('static'); await blizzard(from, 1); run = anew(); } worn = []; gated = -1; used = []; kit.set(worn); arm(FROM); order = shuffle(); laid = []; await menu.to(''); dyeWords(pal); carry([...START]); setHp(FULL); settle(); place = ''; enterPlace(land.placeOf(state.hero.x, state.hero.z)); show(['me']); mode = 'walk'; aim(0); await blizzard(1, 0); await pickTrinket();
}
// every new run begins on another land with its own luck (saved.js, starts), after a new launch too; `?seed=30` asks for one land, and the runs after it go on by its list, always the same
let begun = 0; const starts = makeStarts(), anew = () => { if (Q.has('seed')) return makeRun(run.seedOf(begun++ ? MAPS.length : 0)); const s = starts.next(); return makeRun(s.seed, s.luck); };
// the time is out: the word, and the same map again with what he had at its gate
async function timeOut() {
  mode = 'over'; want = null; late.start(); sounds.play('over'); show(['me-late', 2600]); clockJump = 1; await wait(2100); late.stop(); tvSpring.go('home'); await wait(250); mode = 'snow'; sounds.play('static'); await blizzard(0, 1); late.hide(); const shown = fallen.show(sounds.play); await blizzard(1, 0); await shown; sounds.play('static'); await blizzard(0, 1); fallen.hide(); dyeWords(pal); carry([...bagWas]); setHp(hpWas); settle(true); show(['me']); mode = 'walk'; aim(0); await blizzard(1, 0);
}

// the fight is another page in the same set: loaded while he walks, called by a blizzard, and it answers with who fell
const guest = document.createElement('iframe'); guest.title = 'The fight'; guest.tabIndex = -1; let ready = false, against = null; const loadGuest = () => { if (!guest.src) { guest.src = here(`../clay-battle/index.html?map=1&fx=${look.fx}&gamma=${GAMMA_NAME}${HANDED ? '&mirror=1' : ''}${Q.has('fps') ? '&fps=1' : ''}${Q.has('hints') ? `&hints=${Q.get('hints')}` : ''}${Q.has('mute') ? '&mute=1' : ''}`); phone.append(guest); } };
async function blizzard(from, to) { if (calm) { crt.snow.value = to; await wait(120); return; } for (let k = 0; k <= 4; k++) { crt.t.value = Math.random() * 90; crt.snow.value = from + (to - from) * k / 4; await wait(40); } crt.snow.value = to > 0.5 ? 1 : 0; }      // a fifth of a second each way; a third until 2026-12-20
// It snows until the fight's page is there. One picture of its sixty lost on the way, and it never came: after 20 s it is asked for again
async function fightReady() { loadGuest(); for (let n = 1; !ready; n++) { crt.t.value = Math.random() * 90; await wait(60); if (n % 333 === 0) guest.contentWindow.location.reload(); } }
// the number a fight takes its chance from (../clay-battle/battle.js): of the run, the map and the one he meets
const chance = (who) => stream(run.seed + run.luck, `fight ${run.n} ${who}`).int(1, 2 ** 31);
async function meet(e, place, more) {
  mode = 'snow'; want = null; against = e; tv.who = SCENES[place].foe.faces; loadGuest(); show(['foe-mad', 900]); sounds.play('static'); await blizzard(0, 1); await fightReady();
  mode = 'fight'; guest.contentWindow.postMessage({ foe: place, hp, things: dealt(), map: run.n, kit: worn, gun, spent: used, seed: chance(e.id || e), ...more }, location.origin); guest.classList.add('on'); guest.focus();
}
// a foe of the map, and the master behind its door: he is fought with the health there is, and lost to him the run is over, as with any foe of the map
const caught = (e) => meet(e, e.place, opening(e, state.hero, T)), master = () => meet('master', bossOf(run.n, run.base()), { master: true });
addEventListener('message', async (m) => {
  if (m.source !== guest.contentWindow || m.origin !== location.origin) return; const d = m.data; if (d.fight === 'ready') { ready = true; return; } if (mode !== 'fight') return; if (d.fight === 'settings') return void settingsFrom('fight');
  if (d.spent) used = d.spent; if (against === 'set') { guest.classList.remove('on'); last = performance.now(); if (d.fight === 'won') return void ending(); return void boss(); }
  if (d.fight === 'lost') { guest.classList.remove('on'); last = performance.now(); crt.snow.value = 1; return void newRun(1); }      // Play Again was pressed (fallen.js): a new run; what he has found stays in the gallery
  const e = against; carry([...aside, ...d.things]); aside = []; used = d.spent || used; state.battle = null; state.mode = 'map'; state.goal = null; state.hero.path = []; commands.length = 0;
  if (e === 'master') { setHp(FULL); if (d.time) run.left += d.time; near = null; run.haul.leave(); guest.classList.remove('on'); last = performance.now(); crt.snow.value = 1; return void finish(1); }      // the evidence is out: the album, and the next map, which he begins with all his health
  state.enemies = state.enemies.filter((q) => q !== e); setHp(d.hp); near = null; show(['me-proud', 900], ['me']); later.push({ s: 0.5, f: () => mends(kitRules().mend, 'mend') }); if (d.taken) { const p = pocket(d.taken); later.push({ s: 0.4, f() { p.hop = 1; sounds.play('pick', d.taken); } }); }      // what he took of him is in the pocket (rules.js, spoils)
  if (d.time) { run.left += d.time; later.push({ s: 0.5, f() { clockJump = 2; sounds.play('time'); } }); }
  guest.classList.remove('on'); last = performance.now(); mode = 'walk'; aim(0); await blizzard(1, 0);
});

// ---------- the finger ----------
// The camera turns by eighths. The ground goes with the finger, as a plate turned on a table with the sleuth in its middle; however short
// the stroke, it is worth an eighth. Two fingers on a touchpad, a wheel, the arrows and Q, E do the same. What a finger presses is found in touch.js.
const EIGHTH = Math.PI / 4, GAIN = 1.4, PIVOT = [W / 2, H * CAM.at], rest = () => Math.round(yawTo / EIGHTH), turnBy = (n) => { if (mode === 'walk') yawTo = (rest() + n) * EIGHTH; };
const face = (dx, dz) => { const to = Math.atan2(-dx, -dz), near = yawTo + Math.atan2(Math.sin(to - yawTo), Math.cos(to - yawTo)); yawTo = Math.round(near / EIGHTH) * EIGHTH; };
const around = (a, b) => { const x = a[0] - PIVOT[0], y = (a[1] - PIVOT[1]) / Math.sin(tilt); return (x * (b[1] - a[1]) / Math.sin(tilt) - y * (b[0] - a[0])) / Math.max(x * x + y * y, 110 * 110); };
let spin = null, mark = null, marked = null;      // the stroke that turns the ground; the ring under a finger that is still down, its age in seconds; the ring of the walk it became
const stroke = {
  // nothing lies under it: on the land a ring at once; a photograph or the album goes on the press itself, for there is nothing to turn
  down(p) { if (mode === 'photo' || mode === 'album') { back(); return true; } const g = mode === 'walk' && onGround(...p); if (g) mark = { x: g.x, z: g.z, age: 0 }; return false; },
  move(p, was) { mark = null; if (mode === 'walk') { spin ||= { yaw: yawTo, sum: 0 }; spin.sum += around(was, p); yawTo = spin.yaw + spin.sum * GAIN; } if (mode === 'look') look.turn = [look.turn[0] + (p[1] - was[1]) * 0.012, look.turn[1] + (p[0] - was[0]) * 0.012]; },
  end(p, from, slid) { const s = spin; spin = null; if (slid) mark = null; if (!s || mode !== 'walk') return; const n = Math.round(s.yaw / EIGHTH), to = rest(); yawTo = (to === n && slid ? n + Math.sign(s.sum) : to) * EIGHTH; },
  drop() { if (spin && mode === 'walk') yawTo = rest() * EIGHTH; spin = mark = null; },
  tap(p) { if (mode !== 'walk') return back(); const g = mark || onGround(...p); want = null; run.going = true; still = 0; sounds.play('go'); if (g) commands.push({ type: 'tapGround', x: Math.max(0, Math.min(world.N - 0.01, g.x)), z: Math.max(0, Math.min(world.N - 0.01, g.z)) }); },
};
// The things of the land as they are drawn now: the clay stands as high as it is, the cards are stretched by the camera's tilt (`project`). `spare`: how far past its edge a finger may miss it; a thing in the grass
// more than a foe, for to walk past a foe is also a way
const raw = (x, y, z) => project(x, y / shared.tall.value, z), metre = (x, z) => { const [a] = project(x, 0, z), [b] = project(x + shared.right.value.x, 0, z + shared.right.value.z); return Math.abs(b - a); };
function pressable() {
  if (mode !== 'walk') return []; const list = [], put = (key, at, half, spare, act) => { if (at[0] > -10 && at[0] < W + 10 && at[1] > 20 && at[1] < H) list.push({ key, at, half, spare, felt() { sounds.play('go'); mark = { x: key.x, z: key.z, age: 0 }; }, let(no) { if (no) mark = null; }, act() { run.going = true; still = 0; want = null; act(); } }); };
  for (const t of things) { const at = raw(t.x, t.g.position.y, t.z), r = 26 * t.big * metre(t.x, t.z); if (clearOf(...at) > 0.35) put(t, at, [r, r], 18, () => { want = t; commands.push({ type: 'tapGround', x: t.x, z: t.z }); }); }
  if (prize) { const at = raw(prize.x, prize.up, prize.z), r = prize.wide * 0.45 * metre(prize.x, prize.z); if (clearOf(...at) > 0.35) put(prize, at, [r, r], 14, () => { want = prize; commands.push({ type: 'tapGround', x: prize.x, z: prize.z }); }); }
  for (const { c, g } of lamps) if (g.visible) { const m = metre(c.x, c.z); put(c, raw(c.x, g.position.y, c.z), [SNAP.wide / 2 * m, SNAP.wide * 0.55 * m], 14, () => commands.push({ type: 'tapCrystal', id: c.id })); }
  if (OUT && run.haul.full()) { const [x, low] = raw(door.at.x, 0, door.at.z), [, top] = raw(door.at.x, door.tall, door.at.z), h = (low - top) / 2; put(door.at, [x, low - h], [0.8 * metre(door.at.x, door.at.z), h], 10, carryGo); }      // the door, once he has all three
  for (const f of state.enemies) { const [x, low] = project(f.x, 0, f.z), [, top] = project(f.x, FOES[f.place], f.z), h = (low - top) / 2; put(f, [x, low - h], [h * 0.72, h], 6, () => commands.push({ type: 'tapEnemy', id: f.id })); }
  return list;
}
const touch = makeTouch(phone, W, { land: pressable, stroke, calm }), tap = (x, y) => { const t = touch.find([x, y]); if (t) t.act(); else stroke.tap([x, y]); };
let roll = { sum: 0, need: 40, t: 0 }; phone.addEventListener('wheel', (e) => { e.preventDefault(); if (e.timeStamp - roll.t > 160) roll = { sum: 0, need: 40 }; roll.t = e.timeStamp; roll.sum += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(roll.sum) > roll.need) { turnBy(-Math.sign(roll.sum)); roll.sum = 0; roll.need = 420; } }, { passive: false });
slots.forEach((q, k) => { const b = document.createElement('button'), [x, y] = slotAt(k); b.setAttribute('aria-label', `Evidence ${k + 1} of this map, look at it again`); Object.assign(b.style, { left: x - F.slots[2] / 2 + 'px', top: y - 27 + 'px', width: `${F.slots[2]}px`, height: '54px', borderRadius: '8px' }); b.hidden = true; b.felt = () => sounds.play('page'); b.onclick = () => takeOut(k); phone.append(b); q.b = b; });
// the row of trinkets can be touched, on the map and while the next one is offered: each says what it does (tellKit), on the press itself, for nothing is done by it
// 44 points round the middle of what is drawn, cut halfway to a neighbour that lies nearer (placed again whenever what he wears changes)
const armB = document.createElement('button'); Object.assign(armB.style, { height: '44px', borderRadius: '12px' }); armB.hidden = armB.now = true; armB.onclick = () => tellGun(); phone.append(armB);      // his weapon too
const kitB = Array.from({ length: PICKS }, (_, k) => { const b = document.createElement('button'); Object.assign(b.style, { height: '44px', borderRadius: '12px' }); b.hidden = b.now = true; b.onclick = () => { if (worn[k]) tellKit(worn[k], k); }; phone.append(b); return b; });
const pocketB = []; pockets.forEach((p, k) => { const b = document.createElement('button'), [x, y] = dentAt(k); p.b = b; b.drawn = [DENT, DENT]; b.setAttribute('aria-label', SAYS[p.kind]); Object.assign(b.style, { left: x - 44 + 'px', top: y - 46 + 'px', width: '88px', height: '92px' }); b.felt = () => { if (mode === 'walk') sounds.play(p.n ? 'grab' : 'dry'); }; b.onclick = () => use(k); pocketB.push(b); phone.append(b); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (['walk', 'pick'].includes(mode)) settingsFrom(mode); else if (mode === 'settings') menu.press('tv'); else back(); } const n = { ArrowLeft: 1, q: 1, ArrowRight: -1, e: -1 }[e.key]; if (n) turnBy(n); });

// ---------- the rules, sixty steps a second ----------
function rules(dt) {
  for (const l of [...later]) if ((l.s -= dt) <= 0) { later.splice(later.indexOf(l), 1); l.f(); }
  if (mode !== 'walk') { acc = 0; if (mode === 'photo' && !photo.again) step(state, world, commands.splice(0), STEP, T); return; }
  const t = run.tick(dt); if (t === 'over') return void timeOut(); if (t === 'second' && run.left <= HURRY) { sounds.play('tick'); if (Math.ceil(run.left) === HURRY) show(['me']); }
  if (run.going) grass.tick(dt).forEach(sprout);
  if (land.stroll && run.going && state.hero.moving && (strolled += dt) >= land.stroll) { strolled = 0; mends(1, 'stroll'); }
  if (wake.left > 0 && run.going) { wake.left -= dt; if (wake.left <= 0) { brew(0); sounds.play('cold'); } }
  acc += dt; while (acc >= STEP && mode === 'walk') {
    acc -= STEP; const h = state.hero; if (bend > 0) { if (bend < 0.2 && commands.length) bend = 0; bend -= STEP; state.t += STEP; h.px = h.x; h.pz = h.z; continue; }
    step(state, world, commands.splice(0), STEP, T); listen(state, world, STEP);
    // the fight is read from the world's state, not only from its one event: a foe that caught him while the picture flew to its pocket (the step of the 'photo' branch, at the top of rules) left an event nobody read, and he stood beside it for ever (2026-12-18 «Зависает перед дракой иногда»)
    if (state.mode === 'battle') return void caught(state.enemies.find((q) => q.camp === state.battle.camp));
    for (const e of state.events) {
      if (e.type === 'poiOpen') return void shoot(world.crystals.findIndex((q) => q.id === e.id));
    }
    if (OUT && want?.gate) { if (run.haul.atGate(h, world)) return void carryOut(); if (!h.path.length && !h.moving && !commands.length) want = null; continue; }      // «carry it out»: the door he pressed
    if (want) { const d = Math.hypot(want.x - h.x, want.z - h.z); if (d < 0.85) want === prize ? swapGun() : pick(want); else if (!h.path.length && !h.moving && !commands.length) want = null; }
  }
}

// ---------- the frame ----------
const m4 = new THREE.Matrix4(), under = new THREE.Color(), air = new THREE.Color(), WHITE = new THREE.Color('#fff');
let last = performance.now(), time = 0, white = 0;
carry([...START]); settle(); enterPlace(land.placeOf(state.hero.x, state.hero.z)); shared.fogInk.value.copy(fog);
function people(dt, alpha) {
  clock.tick(state, alpha); const live = [state.hero.px + (state.hero.x - state.hero.px) * alpha, state.hero.pz + (state.hero.z - state.hero.pz) * alpha], k = 1 - Math.exp(-dt * 9); focus.x += (live[0] - focus.x) * k; focus.z += (live[1] - focus.z) * k; aim(dt);
  shared.time.value = clock.world; shared.gust.value = clock.gust; enterPlace(land.placeOf(focus.x, focus.z)); shared.fogInk.value.lerp(fog, 1 - Math.exp(-dt * 3));

  // the sleuth: smooth under the camera, his steps come from the way he goes (hero.js)
  const h = { x: live[0], z: live[1], facing: state.hero.facing, moving: state.hero.moving }, breath = h.moving || bend > 0 ? 1 : 1 + 0.012 * Math.round(Math.sin(clock.world * 2.4)), land4 = PLACES[land.placeOf(h.x, h.z)];
  under.set(pathDistance(world, h.x, h.z) < 0.8 ? land4.path[2] : land4.floor[2]); air.set(land4.floor[3]).multiplyScalar(1 / Math.max(air.r, air.g, air.b)).lerp(WHITE, 0.8); actor.paint(under, air, dt);
  if (actor.frame({ ...h, bend: bend > 0, breath, calm }, yaw, tilt, time)) sounds.play('step');
  const at = project(h.x, 1.05, h.z), dpr = crt.use(look.fx).s.width / W; v3.set(h.x, 0, h.z).applyMatrix4(camera.matrixWorldInverse); shared.heroAt.value.set(at[0] * dpr, (H - at[1]) * dpr, -v3.z); shared.hole.value = 1464 / CAM.tall * dpr;

  // each foe is one painted drawing, rocked from foot to foot like a puppet on a stick
  let closest = null, best = 7; state.enemies.forEach((e, n) => {
    const p = clock.pose(e.id, { x: e.px + (e.x - e.px) * alpha, y: 0, z: e.pz + (e.z - e.pz) * alpha, facing: e.facing }), moving = Math.hypot(e.x - e.px, e.z - e.pz) > 1e-4, run = e.chasing || e.hurry ? 2 : 1, b = Math.floor(clock.world * 3 * run + n) % 2, a = across(Math.sin(e.facing), Math.cos(e.facing)); if (Math.abs(a) > 0.25) e.flip = a < 0 ? 1 : -1;
    foes.put(n, { x: p.x, z: p.z, lift: moving && b ? 0.1 : 0, name: e.place, height: FOES[e.place] * (1 - 0.09 * touch.give(e)), anchor: atlas.foes.anchor[e.place], flip: e.flip || 1, lean: moving ? (b ? 0.06 : -0.06) * run * 0.8 : 0.012 * Math.round(Math.sin(clock.world * 2 + n)), solid: true, tone: eyes.foe(n, e, { top: project(p.x, FOES[e.place] + 0.25, p.z), clear: clearOf, fwd, dt }) });
    const d = Math.hypot(e.x - state.hero.x, e.z - state.hero.z); if (d < best) { best = d; closest = e; }
  }); foes.trim(state.enemies.length); if (!state.enemies.length) near = null;
  if (closest && !ready) loadGuest();
  const now = closest && `${closest.id}${closest.chasing ? '!' : ''}`; if (now !== near && mode === 'walk') { near = now; if (closest) { if (closest.chasing) sounds.play('foe'); tv.who = SCENES[closest.place].foe.faces; closest.chasing ? show(['foe-mad', 700], ['me-scared', 900], ['foe-mad']) : show(['foe-grin', 1400], ['me-scared', 700], ['foe-grin']); } else show(['me']); }

  // the clay in the grass: it hops now and then, so that it is seen; the photographs hang and turn (snap.js)
  let n = 0; const spot = (x, z, s) => { spots.setMatrixAt(n++, m4.makeScale(s, 1, s * 0.8).setPosition(x, 0.015, z)); };
  for (const t of things) { const b = clock.world * 1.6 + t.phase, hop = Math.max(0, Math.sin(b) - 0.75) * 1.1, seen = clearOf(...project(t.x, 0.26, t.z)); const g = touch.give(t); const rise = risen(t, dt); t.g.scale.setScalar(t.big * rise * seen * (1 - 0.26 * g)); t.g.position.set(t.x, 0.26 + hop * (1 - Math.max(0, g)), t.z); t.g.rotation.set(-0.5, yaw + Math.sin(clock.world * 0.9 + t.phase) * 0.5, 0.12, 'YXZ'); spot(t.x, t.z, (0.36 - hop * 0.3) * rise * seen); if (t.leap < 1) leaps(t, dt); }
  if (prize) { const seen = clearOf(...project(prize.x, prize.up, prize.z)), hop = prize.frame(dt, clock.world, camera, seen, touch.give(prize)); spot(prize.x, prize.z, (0.52 - hop * 0.3) * seen); }
  lamps.forEach((l, k) => { const { c, g } = l, p = touch.give(c); hangSnap(l, c, { time: clock.world, yaw, give: p }); ground.uniforms.gems.value[k].set(c.x, c.z, g.visible ? 1.35 + Math.sin(clock.world * 1.6) * 0.08 + p * 0.45 : 0); }); spots.count = n; spots.instanceMatrix.needsUpdate = true;
  if (OUT) door.frame(dt, { open: run.haul.full(), yaw, time: clock.world, give: touch.give(door.at), gem: ground.uniforms.gems.value[3] });
  if (mark) mark.age = Math.min(0.14, mark.age + dt); if (state.marker !== marked) { marked = state.marker; if (marked && mark) marked.at -= mark.age; mark = null; } else if (mark && !touch.down && !commands.length) mark = null;      // one ring: it begins under the finger, waits there, and the walk goes on with it
  const m = mark || state.marker; ground.uniforms.mark.value.set(m ? m.x : 0, m ? m.z : 0, m ? m.age ?? state.t - m.at : 9, m && m.ok !== false ? 1 : 0); leaves({ x: focus.x + fwd.x * 3, z: focus.z + fwd.z * 3 }, clock.world, clock.wind, clock.gust);
}
let side = 0;      // 1: the numbers are out of the picture, for the cry of the clock
function hands(dt, now) {
  const beat = Math.floor(time * 10), alive = calm ? 0 : beat / 10; jump = ease(jump, dt, 7); hpJump = ease(hpJump, dt, 8); clockJump = ease(clockJump, dt, 4); if (!calm) ui.beat(Math.floor(time * 7));
  ui.tv.rotation.set(0.05 + Math.sin(alive * 1.1) * 0.015, (LEFTY ? -1 : 1) * 0.16 + Math.sin(alive * 0.8) * 0.03 + jump * 0.1, -jump * 0.07 * Math.sin(now / 45) + tvSpring.turn); tvSpring.frame(dt); ui.leaves(dt); const air = bob('tv'); ui.tv.position.set(tvHome.x + tvSpring.x + air.x, tvHome.y - tvSpring.y + 300 * apart.tv + air.y, tvHome.z); side += ((mode === 'over' ? 1 : 0) - side) * (1 - Math.exp(-dt * 9)); apart.out = side * (LEFTY ? -230 : 230);
  wake.x += ((wake.left > 0 ? 1 : 0) - wake.x) * (1 - Math.exp(-dt * 12)); wake.g.visible = wake.x > 0.03; wake.g.scale.setScalar(Math.max(0.001, wake.x)); if (wake.left > 0) wake.leaves.set(String(Math.ceil(wake.left)).padStart(2)); wake.leaves.frame(dt); wake.cup.rotation.set(0.15, -0.3, Math.sin(time * 9) * 0.1 * wake.x); watch.g.rotation.set(0.1, -0.2, calm ? 0 : run.going && run.left <= HURRY ? Math.sin(now / 22) * 0.22 : Math.sin(alive * 1.3) * 0.05);
  where.visible = side < 0.3; { const g = 1 - 0.06 * (touch.give(tvB) || touch.give(menu.set)); ui.tv.scale.set(g * (1 + jump * 0.05), g * (1 - jump * 0.07), 1); } ui.knob.rotation.z += (knobTo - ui.knob.rotation.z) * (1 - Math.exp(-dt * 14)); ui.feelers.forEach((f, k) => { f.rotation.z = jump * 0.3 * Math.sin(now / 50 + k) + Math.sin(alive * 1.3 + k) * 0.05; });
  if (!calm) ui.heartbeat(time); { const b = bob('health'); ui.hp.visible = !menu.on; ui.hp.position.set(AT.hp[0] - apart.out + b.x, 300 * apart.tv - AT.hp[1] + b.y, 0); health.frame(hpJump, Math.sin(now / 24)); } setClock(); watch.set(run.left / (run.entry || run.left || 1)); if (place && mode === 'walk') { if (!named) signsOf[place].start(); if ((named += dt) > STAYS) signsOf[place].stop(); } ui.blow.rotation.z = Math.sin(now / 24) * clockJump * 0.1; ui.blow.scale.setScalar(F.large.clock * (1 + clockJump * 0.16));
  slots.forEach((q, k) => { q.hop = ease(q.hop, dt, 4); q.g.rotation.z = (k - 1) * -0.04 + Math.sin(now / 30) * q.hop * 0.12; q.g.scale.setScalar(F.large.slots * (1 + q.hop * 0.35) * (1 - 0.12 * touch.give(q.b))); }); late.frame(dt, beat, calm ? 0 : 2); cheer?.frame(dt, beat, calm ? 0 : 1.2); banner.frame(dt, beat, 0); for (const k in signsOf) signsOf[k].frame(dt, beat, 0); for (const g of gains) g.frame(dt, beat, calm ? 0 : 1.2); menu.frame(dt, beat); fallen.frame(dt, beat); won.frame(dt, beat); kit.g.visible = !menu.on && ROGUE; kit.frame(dt); armed.frame(dt, !menu.on && ROGUE); kitPick.frame(dt, beat); backdrop.frame(dt, !menu.on); juice.frame(dt, !menu.on, kit); kit.g.position.y += 300 * apart.tv; kit.g.position.x = armed.g.position.x = apart.out; armed.g.position.y = kit.g.position.y; if (kitTell.g) { kitTell.left -= dt; kitTell.g.visible = kitTell.left > 0 && ['walk', 'pick'].includes(mode); if (kitTell.left <= 0) { ui.root.remove(kitTell.g); kitTell.g = null; } }
  signs.frame(dt, beat, { x: state.hero.x, z: state.hero.z, at: PIVOT, right: shared.right.value, fwd, squash: Math.sin(tilt), project, lit: (c) => lamps.find((l) => l.c === c).g.visible, on: mode === 'walk' && !woken?.on });
  eyes.frame(dt, beat, state.enemies.length, mode === 'walk'); if (OUT) carryHands(dt, beat);
  // all of it floats (float.js); for a photograph it leaves by the nearer edge
  const alone = photo.now && !photo.off ? 1 : 0, leave = (x, to) => (calm ? to : x + (to - x) * (1 - Math.exp(-dt * (to ? 11 : 8)))); apart.to = alone || kitPick.on ? 1 : 0; if (apart.to) apart.dark = !!alone; apart.x = leave(apart.x, apart.to); apart.tv = leave(apart.tv, alone);      // the set leaves for a photograph, not for a pick: it is the way to Settings
  apart.homes.forEach(([g, x, y, go], k) => { const b = g === where ? bob(0, 0) : bob(`home${k}`); g.position.x = x + b.x + (k > 0 && k < 1 + SHOTS ? apart.out : 0); g.position.y = y + go * apart.x + b.y; }); apart.dim.visible = apart.x > 0.01 && !menu.on && apart.dark; apart.dim.material.opacity = apart.x * 0.72; apart.dim.material.color.set(pal.ink);
  if (photo.now) {      // from where it hung, a little crooked; and away to its slot
    photo.t += dt; const g = photo.now.g, u = calm ? 1 : 1 - (1 - Math.min(1, Math.max(0, photo.t - 0.16) / 0.42)) ** 3, [sx, sy] = slotAt(photo.k); if (photo.off) photo.off = Math.min(1, photo.off + dt / 0.36); const o = photo.off * photo.off; photo.now.dev = photo.again ? 1 : Math.min(1, (photo.t - 0.4) / 2); const w = photo.again ? Math.max(o, 1 - u) : o, [fx, fy, fs] = photo.again ? [W / 2, CARD_AT[0], CARD_AT[1]] : photo.from.map((v, n) => v + ([W / 2, ...CARD_AT][n] - v) * u);      // taken out again, it comes from its slot
    g.position.set(fx + (sx - fx) * w, -(fy + (sy - fy) * w), 200 - 190 * o); photo.hop = ease(photo.hop, dt, 9); g.scale.setScalar((fs + (SLOT * F.large.slots - fs) * w) * (1 - 0.05 * photo.hop)); g.rotation.z = (-0.03 + (1 - u) * 0.3) * (1 - o) + Math.sin(beat * 0.5) * 0.004; if (photo.off >= 1) stored();
  }
  if (sheetOf) { sheetOf.t += dt; for (const c of sheetOf.list) { const u = c.at < 0 ? 1 : Math.max(0, Math.min(1, (sheetOf.t - c.at) / 0.22)); c.g.visible = u > 0; c.g.position.set(c.x, -c.y, 30 + c.n); const q = (sheetOf.t - sheetOf.turn - c.n * 0.16) / 0.5; if (q > 0) { if (q > 1 && !c.done) { c.done = true; c.ph.turn(portrait, c.col, c.row); sounds.play('card'); } c.ph.dev = calm ? 1 : q < 1 ? 1 - q : Math.min(1, (q - 1) / 4); } c.g.rotation.z = (c.lean + (1 - u) * 0.5) * (q > 0 ? Math.max(0, 1 - q) ** 2 : 1); c.g.scale.setScalar(GRID * (1 + (1 - u) * 1.6)); } } if (sheetOf || menu.on) { airs.forEach((m, k) => { if (m.material.map && !calm) m.material.map.offset.x = beat * 0.009 * (k ? 1.35 : 1); }); }
  if (look.p) look.t = Math.min(1, look.t + dt / 0.22); const tip = teach(dt), stands = useful.frame(dt, time, (p) => { const n = wanted(p); return n && tip.p === p ? 0 : n; });      // while it is said in words how much it heals, the tag is not there, as in a fight
  pockets.forEach((p, k) => {
    p.hop = ease(p.hop, dt, 6); p.no = ease(p.no || 0, dt, 6); p.g.scale.setScalar(1 - 0.12 * touch.give(p.b)); const base = { stone: 0.95, clock: 0.83, coffee: 0.82 }[p.kind] || 0.88, up = look.p === p ? 1 - (1 - look.t) ** 3 : 0, [x, y] = dentAt(k); p.g.renderOrder = up ? 5 : 0; if (!p.thing) return;
    p.thing.position.set((W / 2 - x) * up + (calm ? 0 : Math.sin(time * 45) * p.no * 7), (y - H * 0.47) * up + Math.abs(Math.sin(p.hop * 7)) * p.hop * 26 + (tip.p === p ? tip.lift : 0) + stands[k], 16 + up * 200); p.thing.scale.setScalar(base * (1 + up * 3.2)); p.thing.rotation.set(up ? look.turn[0] * up : 0.1, up ? (look.turn[1] + (touch.down ? 0 : Math.sin(time * 0.8) * 0.25)) * up : -0.2 + Math.sin(alive * 0.7 + k) * 0.14, up ? 0 : Math.sin(alive * 0.9 + k * 2) * 0.06);
  });
  for (const f of [...flights]) { f.t = Math.min(1, f.t + dt / 0.4); const k = f.t * f.t, x = f.from[0] + (f.to[0] - f.from[0]) * k, y = f.from[1] + (f.to[1] - f.from[1]) * k - Math.sin(f.t * Math.PI) * 110; f.g.position.set(x, -y, 120); f.g.scale.setScalar((0.8 + Math.sin(f.t * Math.PI) * 0.5 + 0.15 * f.t) * (1 + ((f.small || 1) - 1) * k)); f.flat ? f.g.rotation.set(0, 0, Math.sin(f.t * Math.PI) * 0.5) : f.g.rotation.set(f.t * 5, f.t * 4, 0); if (f.t >= 1) { flights.splice(flights.indexOf(f), 1); f.done(); } }
  // the set lives by itself, as in the fight
  if (!calm) { weak = ease(weak, dt, 2.2); nextFit -= dt; if (nextFit < 0) { nextFit = 2.5 + Math.random() * 5; weak = 0.4 + Math.random() * 0.5; jump = Math.max(jump, weak * 0.35); if (mode === 'walk' && !near && !state.hero.moving) { still++; if (still > 6) show(['me-sleep']); else if (still % 3 === 2) show(['me-look', 1300], ['me']); } else still = 0; } } const u = tv.snow.material.uniforms; u.weak.value = weak; u.bar.value = calm ? 2 : 1.2 - (time * 0.32) % 1.6; u.on.value = snow; u.t.value = now % 97; tv.mat.uniforms.tear.value = weak * 0.16 + jump * 0.1; tv.mat.uniforms.beat.value = beat; tv.face.position.y = calm ? 0 : (beat % 2) * 0.008;
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; touch.frame(dt); const none = !['walk', 'look'].includes(mode); for (const b of pocketB) if (b.hidden !== none) b.hidden = none; if (kitB.was !== `${worn} ${gun}`) { kitB.was = `${worn} ${gun}`; armB.setAttribute('aria-label', `Your weapon, ${GUN_SAYS[gun][0]}: ${GUN_SAYS[gun][1]}`); const c = [armed.place()[0], ...worn.map((_, k) => kit.place(k)[0])], half = (a, b) => (b === undefined ? 22 : Math.min(22, Math.abs(a - b) / 2)); [armB, ...kitB].forEach((b, k) => { if (k >= c.length) return; const right = half(c[k], c[k - 1]), left = half(c[k], c[k + 1]); Object.assign(b.style, { top: `${kit.line - 22}px`, left: `${c[k] - left}px`, width: `${left + right}px` }); }); }
  kitB.forEach((b, k) => { const no = !worn[k] || !['walk', 'pick'].includes(mode); if (b.hidden !== no) { b.hidden = no; b.setAttribute('aria-label', worn[k] ? `${KIT_SAYS[worn[k]][0]}: ${KIT_SAYS[worn[k]][1]}` : ''); } }); { const no = !ROGUE || !['walk', 'pick'].includes(mode); if (armB.hidden !== no) armB.hidden = no; } { const no = !(['walk', 'look'].includes(mode) || (mode === 'pick' && kitPick.open)); if (tvB.hidden !== no) tvB.hidden = no; } kitPick.rest(mode !== 'pick'); for (const q of slots) { const no = !q.photo || mode !== 'walk'; if (q.b.hidden !== no) q.b.hidden = no; } music?.now({ scene: mode === 'settings' ? 'menu' : mode, found: run.shots[run.n].filter(Boolean).length, map: run.n, place, left: run.left, foe: against?.place || against }); if (mode === 'fight' || document.hidden) return; time += dt; glass.tick(dt, !!guest.src && !ready); rules(dt); if (mode === 'walk' || (mode === 'snow' && state)) people(dt, acc / STEP); if (white > 0) { white = Math.max(0, white - dt / 0.3); crt.white.value = calm ? 0 : white; } hands(dt, now);
  draw();
}
function draw() {
  const sheet = sheetOf || menu.on ? view : mode === 'look' ? paper : backdrop.whole ? bare : scene; const still = won.on ? won : fallen.on ? fallen : null; ui.root.visible = !sheetOf && !still && !menu.on; renderer.setClearColor(0, 0); renderer.setRenderTarget(tv.rt); renderer.clear(); renderer.render(tv.scene, tv.camera);
  if (still) crt.draw(renderer, still.scene, still.camera, ui.scene, ui.camera, still.PAL.ink); else crt.draw(renderer, sheet, sheet === scene ? camera : flatCam, ui.scene, ui.camera, pal.ink, over);
}

// ---------- on a computer: the places and the three looks beside the phone ----------
const go = (p) => { const c = camps.find((q) => q.place === p), t = world.start, l = Math.hypot(c.x - t.x, c.z - t.z), k = Math.max(0, 1 - 6.2 / l), q = { x: t.x + (c.x - t.x) * k, z: t.z + (c.z - t.z) * k }; Object.assign(state.hero, { ...q, px: q.x, pz: q.z, path: [], facing: Math.atan2(c.x - q.x, c.z - q.z) }); focus.set(q.x, 0, q.z); yawTo = yaw = Math.round(Math.atan2(q.x - c.x, q.z - c.z) / (Math.PI / 4)) * (Math.PI / 4); };
function effect(k) { look.fx = k; crt.use(k); }
// a stage of the game by itself, without playing up to it: ?at=level&n=2, ?at=master&n=2 (behind the door of the second map), ?at=nine, ?at=boss, ?at=end; and the pages ?at=gallery (with all nine), ?at=settings
const NTH = Math.min(MAPS.length, Math.max(1, Number(Q.get('n')) || 1)) - 1;
// he comes there as he would have come by playing: so many trinkets out of the offers of his run, and what he would have found on the way
function asPlayed(picks) { if (!ROGUE || worn.length) return; const rnd = stream(run.seedOf(0), 'stage'), next = () => rnd.range(0, 1); while (worn.length < picks) worn = [...worn, offer(worn, next, undefined, NOT_YET)[0]]; kit.set(worn); carry([...START, ...LYING.slice(0, picks * 2)]); }
const LATER = {
  async gallery() { await toPage('gallery'); }, async settings() { await toPage('settings'); },
  upTo(n, where) { run.n = n; settle(); run.shots.forEach((s, m) => s.fill(m < n || !!where)); if (OUT) run.haul.restore(run.shots, n, where); },
  all() { this.upTo(MAPS.length - 1, 'last'); },
  level() { asPlayed(NTH); this.upTo(NTH, ''); people(0, 0); pickTrinket(); }, master() { asPlayed(NTH + 1); this.upTo(NTH, 'master'); mode = 'snow'; crt.snow.value = 1; master(); },
  nine() { asPlayed(MAPS.length); this.all(); finish(); }, boss() { asPlayed(PICKS); this.all(); mode = 'snow'; crt.snow.value = 1; bagWas = [...bag]; boss(); }, end() { run.spent ||= 272; ending(); } };
// ON A COMPUTER, beside the phone: the stages of the game in the order in which they are played, and nothing else (the owner, 2026-12-24: «Справа сделай только переключатели по стадиям в игре, типа все боссы по очереди»).
// Each opens the page anew at its stage, so it works whatever is on the screen; the buttons before them did nothing outside of a walk («Справа не все нажимается»).
if (wide) {
  const lab = document.createElement('div'); lab.className = 'lab'; const name = (m) => SCENES[bossOf(m, MAPS[m])].name.toUpperCase();
  for (const [text, at, n] of [['START'], ...MAPS.flatMap((p, m) => [[`LEVEL ${m + 1}`, 'level', m + 1], [`BOSS ${m + 1}: ${name(m)}`, 'master', m + 1]]), ['ALL NINE PICTURES', 'nine'], ['LAST BOSS: THE TELEVISION', 'boss'], ['THE GAME IS WON', 'end']]) {
    const b = document.createElement('button'); b.textContent = text; lab.append(b);
    b.onclick = () => { const u = new URL(location.href); u.hash = ''; for (const k of ['at', 'n', 'carry', 'door', 'poi']) u.searchParams.delete(k); if (at) u.searchParams.set('at', at); if (n) u.searchParams.set('n', n); location.href = u; };
  }
  document.body.append(lab); const i = document.createElement('i'); i.className = 'island'; phone.append(i);
}
effect(chosenFx(Q.get('fx'))); if (PLACES[Q.get('at')]) go(Q.get('at')); const kept = sessionStorage.getItem(KEPT); if (kept) { sessionStorage.removeItem(KEPT); const hash = location.hash; history.replaceState(null, '', location.pathname + location.search); await resume(JSON.parse(kept), hash === '#settings'); } else if (location.hash === '#settings') { history.replaceState(null, '', location.pathname + location.search); await toPage('settings'); } else if (LATER[Q.get('at')]) LATER[Q.get('at')](); else if (!Q.has('at')) await firstPage(); else if (['walk', 'pick'].includes(Q.get('at'))) { people(0, 0); pickTrinket(); } crt.snow.value = 0;      // ?at=walk: straight into a run
// `hung`, `held`, `row`: where what hangs at the top, what stands at the foot and the row of trinkets are now, for the checks
window.map = { get lamps() { return lamps; }, tv, health, armed, tips, useful, lessons, hung, held, get row() { return [kit.left, kit.top, EDGE[1], kit.bottom]; }, signs, get gun() { return gun; }, set gun(id) { arm(id); }, get prize() { return prize; }, get lying() { return lying; }, swapGun, sounds, touch, quit, settingsFrom, pressable, fightWith: (p) => caught(state.enemies.find((q) => q.place === p)), kit, kitPick, backdrop, juice, pickTrinket, get worn() { return worn; }, set worn(v) { worn = v; kit.set(worn); }, ui, over, view, menu, saved, newRun, firstPage, toPage, get bag() { return bag; }, boss, ending, won, evidence, fallen, stand, carry, actor, get state() { return state; }, get world() { return world; }, get land() { return land; }, get things() { return things; }, get run() { return run; }, settle, shoot, takeOut, wake, brew, finish, timeOut, photo, slots, pockets, pocket, look, commands, go, tap, use, back, project, turn: turnBy, yaw: () => yawTo, mode: () => mode, against: () => against, hp: () => hp, setHp, count, guest, info: () => renderer.info.render, near: () => near, channel: () => channel };
window.carry = OUT ? { get haul() { return run.haul; }, door, go: carryGo, out: carryOut, woken } : null;
// the sixth dart goes into the loader's drum (index.html), and the loader is taken off the first picture that is drawn
await window.loaded?.(); requestAnimationFrame(frame); requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector('.wait')?.remove())); setTimeout(loadGuest, 2500); window.sketchReady = true; arrived(); window.clipStep = () => {};
