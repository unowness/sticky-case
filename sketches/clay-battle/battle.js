// The fight on the screen: a painted stage, a clay interface and one last pass over both (pixels, or a soft line).
// What a move does is decided by rules.js, with nothing drawn; here it is played.
import * as THREE from '../../vendor/three/three.module.js';
import { PALETTES } from './palettes.js';
import { makeStage } from './stage.js';
import { SCENES, SET, COOL, MUZZLE } from './scenes.js';
import { FAR, FARS, FEET, FRAME, asks, switches, withFoe, withHero } from './frames.js';
import { CARD, COL, FOE, HEAD, ROW, SIZE, along, stand } from './sizes.js';
import { bob } from './float.js';
import { makeClay } from './clay.js';
import { chosenFx, makeCrt, makeOver } from './crt.js';
import { FRAMED, makeScreen } from './screen.js';
import { ORBIT, makeBag, WAITING } from './bag.js';
import { makeLoot } from './loot.js';
import { makeShove } from './shove.js';
import { makeCry } from './cry.js';
import { makeVoice } from './voice.js';
import { dyeWords, makeWord, putOut, wideOf } from './letters.js';
import { makeRanks } from './rank.js';
import { makeFallen } from './fallen.js';
import { makeAim } from './aim.js';
import { SAYS, makeSign } from './sign.js';
import { makeSounds } from './sounds.js';
import { arrived } from './ask.js';
import { stream } from '../../core/rng.js';
import { makeSpace } from './music.js';
import { FULL, SHOT, THINGS, aimed, deal, makeFight, spoils } from './rules.js';
import { FIRST_GUN, GUNS } from './guns.js';
import { makeBounce } from './bounce.js';
import { bounces } from './throws.js';
import { makeDrums } from './drums.js';
import { makeShot } from './shots.js';
import { makeHints } from './hints.js';
import { makeLessons } from './lessons.js';
import { BELT, kitArt, makeKit } from './kit.js';
import { even, makeHealth } from '../cel-walk/column.js';
import { IDS, by } from './trinkets.js';
import { makeFoePlay } from './foeplay.js';
import { makeSlip } from './slip.js';
import { HARM, makeTelly } from './harm.js';
// Opened by the map (?map=1, sketches/cel-walk): it waits to be called, and hands the sleuth back when one of the two is down.
const HOST = new URLSearchParams(location.search).has('map') && parent !== window ? parent : null;

THREE.ColorManagement.enabled = false;
const Q = new URLSearchParams(location.search), W = 393, H = 852, wide = FRAMED;
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.has('still'), smooth = (t) => t * t * (3 - 2 * t);

// Where everything stands is the owner's own layout: frames.js.
// A left hand swaps only what the thumbs hold: the drum, the thing in the hand and what waits; the picture and the words stay as they are (the owner, 2026-12-18:
// «на отзеркаленной версии меняем только контроллы местами»). `flip` stays for the places that once turned over with the picture.
const HANDED = Q.has('mirror'), LEFTY = false, flip = (x) => x, swap = HANDED ? (x) => W - x : (x) => x;
const [tvX, tvY0, tvW, tvH] = FRAME.tv, [, , DR] = FRAME.drum, [, , SR] = FRAME.hand, HIT = wideOf('Hit in', SIZE.label / 1.2);
const AT = { tv: [flip(tvX + tvW / 2) - tvW / 2, tvY0, tvW, tvH], hp: [flip(FRAME.hp[0]), FRAME.hp[1]], blow: [flip(FRAME.blow[0]), FRAME.blow[1]], side: LEFTY ? -1 : 1, leaf: LEFTY ? HIT + 8 + CARD.w / 2 : -CARD.w / 2, drum: [swap(FRAME.drum[0]), FRAME.drum[1], DR], stone: [swap(FRAME.hand[0]), FRAME.hand[1]] };

const glass = makeScreen(W, H), { phone } = glass;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: Q.has('still') }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(3); renderer.setSize(W, H, false); renderer.autoClear = false; phone.append(renderer.domElement); glass.attach(renderer);
const AIMS = asks('sign').includes('off');      // the glint of the one moment (sign.js), the owner's pick of 2026-12-20; ?sign=off: no moment, a held shot is aimed, as it was, for the bots' comparison
const FIRST = SCENES[Q.get('foe')] ? Q.get('foe') : 'garden', stage = await makeStage(W, H, FIRST, LEFTY), ui = makeClay(W, H, stage.tv.rt.texture, AT, true), drums = makeDrums(ui, DR), bag = makeBag(ui, AT.stone, FRAME.wait.map(([x, y, ...rest]) => [swap(x), y, ...rest]), HANDED ? 1 : -1, Q.get('queue') === 'rows' ? null : ORBIT[Q.get('queue')] || ORBIT.orbit), voice = makeVoice(Q.has('mute')), space = Q.has('mute') ? null : makeSpace(HOST?.music, Q.get('music')), sounds = makeSounds(Q.has('mute'), space), aim = makeAim(ui);

// ---------- what is shouted: with the stage, in its pixels and its paints ----------
const over = makeOver(W, H), line = (l) => along(l, W, LEFTY), ranks = makeRanks(stage.behind, over, W, LEFTY), cry = makeCry(stage.behind, W, LEFTY, (k) => { if (k === 1) shove('out'); }), loot = makeLoot(ui, over, phone, W, LEFTY), fallen = await makeFallen(W, H, phone, calmMotion);
// What is shouted takes the place of the foe's name in the strip at the top, where nobody stands (sizes.js); as it comes down it knocks the television aside (the owner,
// 2026-12-17: «как будто он расталкивает интерфейс прям, вот этот верхний»). So does what to do when the foe strikes. What a thing gives stands by the number it is added to.
const shout = { cap: SIZE.word, burst: 2.2, order: 5.6, high: 0, land: (k) => { if (k === 1) shove('aside'); } }, sign = (t, at) => makeWord(over, t, { ...line(at), cap: SIZE.figure, align: LEFTY ? 1 : -1, each: 45, glow: 0 });
// His health, the very block it is on the map and in the very same place (../cel-walk/column.js); BESIDE: where what is added to it or taken from it begins
const LEAF = FRAME.map.large.clock, health = makeHealth(ui, AT.hp, LEAF), BESIDE = health.ends + 9;
const PLUS = ROW.b(4) - 4;      // the foot of what a thing gives: with the foot of his health, a row under the counter
const SAY = { smash: makeWord(stage.behind, 'Smash!!', { ...line(HEAD), ...shout, each: 45 }), miss: makeWord(stage.behind, 'Miss!!', { ...line(HEAD), ...shout, each: 40 }), boss: makeWord(stage.behind, 'Boss!!', { ...line(HEAD), ...shout, each: 60 }),
  ...Object.fromEntries([12, 24].map((n) => [`time${n}`, sign(`+${n}`, stand(5, 6, PLUS))])), ...Object.fromEntries([1, 2, 4].map((n) => [`fear${n}`, sign(`+${n}`, stand(7, 8, PLUS))])),
  ...Object.fromEntries(Array.from({ length: 8 }, (_, k) => [`heal${k + 1}`, sign(`+${k + 1}`, stand(3, 4, PLUS).map((v, n) => (n % 2 ? v : v + BESIDE - COL.a(3))))])) };
// The moves that are left till his blow. Two signs for it were not understood, a thing he strikes with and a glove (the owner, 2026-12-17: «Непонятная иконка ударов вообще»): it is said in words.
const hitIn = (([a, b]) => makeWord({ root: ui.blow }, 'Hit in', { from: [a, 12], to: [b, 12], cap: SIZE.label, each: 30, order: 80, high: 4, glow: 0, air: 0 }))(LEFTY ? [0, HIT] : [-CARD.w - 8 - HIT, -CARD.w - 8]); hitIn.start();
// What a new player is shown (hints.js), and what he has learned (lessons.js): ?hints=1 as if he had never played, ?hints=0 none.
let shelf; try { shelf = localStorage; } catch { /* a closed window keeps nothing */ }
const SHOWN = Q.get('hints') !== '0', lessons = makeLessons(shelf, Q.get('hints') === '1'), hints = makeHints(ui, { drum: AT.drum, hand: [...AT.stone, SR], side: HANDED ? 1 : -1, W, calm: calmMotion });
// the weapons that are not only tapped (sign.js) say so in their own words, where the glint's stand
for (const [k, ...l] of [['flame', 'Tap when the', 'flame is high'], ['pump', 'Press and hold,', 'let go in time']]) hints.LESSONS[k] = { w: hints.make.over(...l), p: null, each: 1, does: () => ({}) };
// What his next blow takes stands beside his health, on its line and in the paint of «Hit in 1»: only when it is one move away
const TAKES = (BESIDE - AT.hp[0]) / LEAF;
const threats = {}; let threat = null; function threaten(v) { const w = v ? threats[v] ||= makeWord({ root: ui.hp }, `-${v}`, { from: [TAKES, SIZE.label / LEAF / 2], to: [TAKES + 48, SIZE.label / LEAF / 2], cap: SIZE.label / LEAF, align: -1, each: 30, order: 80, high: 4, glow: 0, air: 0 }) : null; if (w !== threat) { threat?.hide(); threat = w; w?.start(); } }
// the foe's name across the sky behind him: a letter goes out for every share of his health
const names = {}; let title = null;
function naming(id) { title?.hide(); const t = SCENES[id].name.split(' ').at(-1); title = names[id] ||= makeWord(stage.behind, t, { ...line(FOE), align: LEFTY ? -1 : 1, cap: SIZE.foe, each: 60, order: 3.2, high: 0 }); title.start(); }
function lives() { const v = duel.foe / duel.full0; title?.letters.forEach((l, k, a) => putOut(l, k >= Math.ceil(v * a.length))); }
const tvSpring = makeShove(LEFTY, calmMotion), shove = (how) => { if (how !== 'home') sounds.play('shove'); tvSpring.go(how); };      // the shout pushes the television (shove.js)
let shouting = 0; const say = async (name, ms) => {
  const w = SAY[name], loud = ['smash', 'miss', 'boss'].includes(name), mine = loud ? ++shouting : 0, turn = w.turn = (w.turn || 0) + 1; const named = (v) => { if (title) title.root.visible = v; }; if (loud) { named(false); for (const k of ['smash', 'miss', 'boss']) if (k !== name) SAY[k].hide(); } w.start(); await wait(ms); if (w.turn === turn) w.stop();      // another shout may have begun meanwhile
  if (loud) { await wait(260); if (!melting && mine === shouting) shove('home'); await wait(240); if (!melting && mine === shouting) named(true); }
};

// ---------- the last pass ----------
const crt = makeCrt(W, H);
let pal = PALETTES.alley;
function look(p, f) { if (p) { pal = PALETTES[p]; stage.paint(pal); ui.paint(pal); drums.paint(pal); moment?.paint(pal); crt.dark(pal.ink); dyeWords(pal); hints.paint(pal); look.p = p; } if (f) { stage.cut(crt.use(f).cut); look.f = f; } document.querySelectorAll('.lab button').forEach((b) => b.classList.toggle('on', b.dataset.k === stage.now || b.dataset.k === look.f)); }
if (wide) { const lab = document.createElement('div'); lab.className = 'lab'; const b = (k, t, f) => { const n = document.createElement('button'); n.dataset.k = k; n.textContent = t; n.onclick = f; lab.append(n); }; for (const k in SCENES) b(k, SCENES[k].name, () => { if (!s.busy) begin(k); }); lab.append(document.createElement('hr')); for (const [k, t] of [['tv', 'PIXELS AND LINES'], ['pixels', 'PIXELS'], ['lines', 'LINES'], ['soft', 'SOFT LINE']]) b(k, t, () => look(null, k)); switches(lab, [['sign', AIMS ? 'off' : '', [['', 'GLINT'], ['off', 'AIM BY HOLDING']]], ['far', `${FARS.indexOf(FAR)}`, [['1', 'STEP BACK'], ['2', 'FURTHER'], ['3', 'FURTHEST'], ['0', 'AS IT WAS']]]]); document.body.append(lab); const island = document.createElement('i'); island.className = 'island'; phone.append(island); }
look(null, chosenFx(Q.get('fx')));      // the address, else the player's two switches (crt.js)

// ---------- the television: whose face is on, with a breath of snow between ----------
const { foe, hero } = stage, ready = () => hero.show(duel.full[duel.top] ? 'aim' : 'empty');      // with a dart in the barrel, or without
const on = (share) => { const f = SCENES[stage.now].foe, w = f.h * f.size[0] / f.size[1]; return [FEET[0] + f.dx + (share[0] - f.feet[0]) * w, FEET[1] + f.dy - (SCENES[stage.now].up || 0) + (share[1] - f.feet[1]) * f.h]; }, FACE = () => (stage.boss ? [...SET.at] : on(SCENES[stage.now].foe.face)), CHEST = () => (stage.boss ? [...SET.at] : on(SCENES[stage.now].foe.chest));
const TOPS = CARD.h * LEAF / 2, grown = { x: 0, to: 0 };      // the last fight: how far the set has come out of its corner (SET in scenes.js)
let channel = 'me-calm', tvJump = 0, queue = 0, snow = 0, knobTo = 0, weak = 0, roll = 0, nextFit = 2.5, idle = 0, lean = 0;
// 'me' is his face at rest: calm, or weak when little health is left
async function show(...list) {
  const mine = ++queue;
  for (let [name, ms] of list) { if (stage.boss && grown.to) name = name === 'me-fire' || name === 'me-proud' ? 'foe-scared' : name === 'clock-mad' ? 'foe-mad' : name.startsWith('me') ? 'foe-calm' : name; if (name === 'me') name = duel.hp <= 6 ? 'me-weak' : 'me-calm'; if (name !== channel) { tvJump = 1; snow = 1; knobTo -= Math.PI / 3; channel = name; stage.tv.show(name); await wait(70); snow = 0; } if (ms) await wait(ms); if (mine !== queue) return; }
}
// ?harm=1: the set tells what a blow did to him and how much it took (harm.js); while it does, whatever else it is asked for waits
const telly = HARM ? await makeTelly(stage.tv, { calm: calmMotion }) : null; if (telly) show = telly.guard(show);

// ---------- the fight ----------
const POCKETS = ['stone', 'coffee', 'skull', 'flask', 'clock', 'stone', 'coffee'];      // in his pockets when nobody sent him from the map
const setHp = (v) => ui.setHp(v);
const kit = makeKit(ui, even(await kitArt(), BELT.size), { line: FRAME.belt, axis: AT.stone[0] }), flash = (id) => { if (id && kit.flash(id)) sounds.play('glint'); };      // the trinkets he wears: not seen here (the owner struck the row out of his layout, 2026-12-24), but the one that bends a rule comes up over his hand and jumps (kit.js)
let duel = makeFight(FIRST); const s = { busy: false, next: null, hits: 0, misses: 0, guard: false, dry: false, free: 0, hint: null };
let lost = 0, torn = 0, sky = 0, skyRed = false, angle = 0, angleTo = 0, kick = 0, press = 0, hpJump = 0, blowJump = 0, flare = 0, melting = false; let map = 0; const flights = [], set = { x: 0, to: 0 }, gone = { x: 0, to: 0 };      // `set`: how far the scenery is struck; `gone`: the television has left
let hold = null, tail = null, spinning = null, moment = null;      // what the finger holds; what still moves though he may press again; the roulette's drum while it runs (runWheel)
// The weight of a hit and the wait after it are two things (2026-12-20: «надо динамичнее бои делать»): a foe is thrown back, a hat flies, a fright shakes him as long as before, but he is free to act
// after the first third of it (FREE, ms). His next move, or the foe's blow, cuts the rest short and `end` puts everything in its place; a blow and a death wait for the whole of it (`done`).
const FREE = { hit: 230, crit: 400, land: 290, burn: 200, struck: 320, dodged: 140, missed: 140, drunk: 60, dry: 60 };
function trail(play, end) { if (tail) tail.on = false; const t = tail = { on: true, end }; t.done = play(t).then(() => { if (tail === t) cutTail(); }); }
function letGo() { if (hold?.kind === 'look') view.to = 0; if (hero.now === 'windup') ready(); hold = null; }      // whatever the finger held
const flicked = (h, e) => {      // the end of a finger's way: how fast it went, a point a ms, and whether that was a flick up
  const end = h.trail.at(-1)[0], still = e.timeStamp - end > 90, [t0, x0, y0] = still ? h.trail.at(-1) : h.trail.find((q) => end - q[0] < 120), took = Math.max(8, end - t0), vx = (h.at[0] - x0) / took, vy = (h.at[1] - y0) / took; return { vx, vy, up: vy < -0.25 && y0 - h.at[1] > SLIP * 0.8 };
};
function cutTail() { const t = tail; if (!t) return; tail = null; t.on = false; t.end(); }
const calm = () => { foe.show('wait'); foe.dx = 0; foe.sx = foe.sy = 1; };      // he stands again
// the fight is over, or not begun: nothing can be pressed but what stands there by itself (the spoils, Play Again)
const closed = () => melting || loot.on || fallen.on || !duel.hp || !duel.foe;
// The chance in a fight, the wheel of the roulette and the chamber of the silver dart, is the world's own (core/rng.js): the map sends a number for every fight (walk.js); opened by itself, the page counts on from its ?seed
let bounce = null;      // a thrown thing after it has hit (bounce.js)
let fights = 0; const chance = (seed = (Number(Q.get('seed')) || 1) + fights++) => stream(seed, 'fight').next;
// a new fight: another place, another foe; the sleuth and the interface stay
function enter(id, hp = FULL, things = Q.get('things')?.split(',').filter((k) => THINGS[k]) || deal(POCKETS, Math.random).hand, worn = (Q.get('kit') || '').split(',').filter((k) => IDS.includes(k)), spent = [], sneak = false, gun = GUNS[Q.get('gun')] ? Q.get('gun') : FIRST_GUN, more = {}) { cutTail(); letGo(); bounce?.leave(); s.next = null; loot.hide(); hints.show(null); hints.tell(null); threaten(0); s.dry = false; s.free = 0; tvSpring.reset(); grown.x = grown.to = 0; ui.tv.visible = true; ui.limbs.visible = false; ui.unstick(); duel = makeFight(id, hp, map, worn, spent, { sneak, gun, ...more, rnd: chance(more.seed) }); kit.set(worn); drums.arm(gun, duel.silver); stage.arm(gun); stage.use(id); channel = 'me-calm'; angle = angleTo = 0; set.x = set.to = gone.x = gone.to = 0; melting = false; bag.fill(things); foe.dy = foe.dx = 0; foe.sx = foe.sy = 1; setHp(hp); ui.setBlow(duel.blow - duel.dazzled); if (stage.boss) title = title?.hide(); else naming(id); lives(); look(SCENES[id].pal); tvJump = 1; weak = 1; idle = 0; show(['me']); ready(); moment?.reset(worn, gun); dodge.enter(more.seed); }
// The face in the corner was never his: the picture turns, the set shakes, jumps down and stands before him.
async function comeOut() {
  const id = duel; await wait(900); if (duel !== id) return; sounds.play('static'); stage.tv.show('foe-calm'); channel = 'foe-calm'; queue++; tvJump = 1; await wait(900); if (duel !== id) return; tvJump = 1.4; stage.tv.show('foe-grin'); channel = 'foe-grin'; sounds.play('foe'); await wait(500); if (duel !== id) return;
  grown.to = 1; naming('set'); lives(); ui.limbs.visible = true; sounds.play('throw'); await wait(620); if (duel !== id) return; kick = 1.6; tvJump = 1; sounds.play('fall', 'set'); impact(80); await wait(500);
}
// The nine foes of sheet 1043 (foes.js), behind a switch (newscenes.js): what a trick does is shown by foeplay.js, which is told when a fight begins and when a foe is beaten here, when he has had his turn and has struck in after(), and once a frame.
const play = makeFoePlay({ W, ui, stage, bag, hints, sounds, show, lives, s, calm: calmMotion, flip, closed, sign: (t, at) => sign(t, at), face: FACE, chest: CHEST, fly: (o) => fly(o), strike: (v) => strike(v), hurtFoe: (v, how) => hurtFoe(v, how), impact: (ms) => impact(ms), body: () => body(), star: () => [flip(STAR[0]), STAR[1]], lands: (kind, r) => LANDS[kind](r), counter: () => { ui.setBlow(duel.blow, duel.blow === 1); blowJump = 1; sounds.play('flip'); }, kick: (v) => { kick = v; }, get duel() { return duel; }, get named() { return !title || title.root.visible; } });
{ const plain = [enter, downFoe], ids = Object.keys(SCENES); downFoe = () => { play.beaten(); return plain[1](); };
  // a foe who is read late (newscenes.js): entered when his sheets have come; and while this fight goes on, the one this page would open next is read
  enter = (...how) => { if (!stage.has(how[0])) { stage.ready(how[0]).then(() => enter(...how)); return; } telly?.ready(how[0]); plain[0](...how); play.enter(duel); if (!HOST) stage.ready(ids[(ids.indexOf(how[0]) + 1) % ids.length]); }; }
moment = AIMS ? null : makeSign({ W, H, ui, sounds, calm: calmMotion, drums, burst: () => { hold = null; shoot('burst'); }, at: AT.drum }); moment?.paint(pal);      // with ?sign=off there is none, and every line that asks for it is passed over
bounce = makeBounce({ ui, bag, W, H, sounds, lessons, hints, calm: calmMotion, shown: SHOWN, size: bag.size0 });
const dodge = makeSlip({ W, ui, drums, phone, sounds, lessons, foe, s, calm: calmMotion, shown: SHOWN, lean: (v) => { lean = v; }, lunge: () => SCENES[stage.now].foe.lunge, pal: () => pal, drum: AT.drum });
// The press camera: its flash goes off as he sees the foe, who starts back as from a skull, and the number of his first blow jumps away. The rules know it from the start (rules.js `dazzled`). A foe who was to begin does not (`blinded`).
let white = 0; function shutter() { if (!(duel.dazzled || duel.blinded) || duel.moves || closed()) return; white = 1; sounds.play('photo'); flash(by(duel.worn, 'dazzle')); if (duel.dazzled) LANDS.skull({ fear: duel.dazzled }); else show(['foe-scared', 1500], ['me']); }
// Who begins (rules.js OPEN): he came from behind, and his blow is the first thing that happens; or the foe had seen him, and strikes before he has moved. `EYES`: ms, so long he looks at the foe before that. The set steps out first, and then strikes: in one
// move, so that no press in between can take the place of the blow.
const EYES = 700, greet = async (id) => { if (id.sneaked) { flash(by(id.worn, 'sneak')); await hurtFoe(id.sneaked, 'crit'); } else if (id.first) { await wait(EYES); if (duel === id) await strike(id.first); } }, opened = () => { if (!stage.boss && (duel.sneaked || duel.first)) act(() => greet(duel)); };
const begin = (...how) => { enter(...how); if (stage.boss) act(async () => { const id = duel; await comeOut(); if (duel !== id) return; shutter(); await greet(id); }); };      // a fight that nothing else is waiting for
await Promise.race([stage.arm(Q.get('gun')), wait(1500)]); begin(FIRST);
const fly = (o) => new Promise((done) => flights.push({ t: 0, done, ...o }));
async function impact(ms = 95) { if (calmMotion) return; stage.bare(true); await wait(ms); stage.bare(false); }
const STAR = withFoe([322, 322]), HURT = FRAME.hurt, body = () => [foe.x + foe.dx - foe.w * 0.3, foe.y - foe.h * 0.8, foe.w * 0.6, foe.h * 0.5];      // the number falls on his coat, under the face, where the blow went in
async function hurtFoe(v, how) {
  cutTail(); s.hits++; lives(); foe.show('hit'); foe.dx = SCENES[stage.now].foe.hit; kick = how === 'crit' ? 1.8 : 1; ui.pop(flip(STAR[0]), STAR[1], v, how === 'crit' ? 1.15 : how === 'graze' ? 0.8 : 0.95); impact(how === 'crit' ? 170 : 95);
  // the place answers: a set that is hit hard loses its channel, a sky is lit from behind
  if (stage.boss) { torn = how === 'crit' ? 1 : 0.6; if (how === 'crit') { lost = 1.7; sounds.play('static', 'crit'); } } else if (how === 'crit') { sky = 1.42; skyRed = false; }
  if (how === 'crit') { sounds.play('crit'); say('smash', 620); show(['foe-hit', 500], ['me-proud', 800], ['me']); } else if (how !== 'own') show(['foe-hit', 900], ['foe-mad', 700], ['me']);
  trail(() => wait(how === 'crit' ? 700 : 480), calm); await wait(how === 'crit' ? FREE.crit : FREE.hit);
}
// the end of a move: is he down, what burns, and whose turn it is
async function after() {
  lessons.seen(s.hint); s.hint = null; if (!duel.foe) return downFoe(); const r = duel.turn();
  if (r.burnt) { await wait(120); cutTail(); lives(); flare = 1; sounds.play('burn'); foe.show('hit'); foe.dx = SCENES[stage.now].foe.hit; stage.flakes.loose(body(), 8); ui.pop(flip(STAR[0]), STAR[1], r.burnt, 0.8); show(['foe-burnt', 800], ['me']); trail(() => wait(460), calm); await wait(FREE.burn); if (!duel.foe) return downFoe(); }
  ui.setBlow(r.blow ? 0 : duel.blow, duel.blow === 1); sounds.play('flip'); blowJump = 1; await play.turned(r); if (r.blow) { await tail?.done; await strike(r.blow); await play.struck(r); }
}
// What a thing does when it lands, a line for a kind.
const LANDS = {
  stone: () => { stage.flakes.loose(body(), 7); },
  // he is frightened: he shrinks back, and his blow is further off
  skull: (r) => { show(['foe-scared', 1500], ['me']); say(`fear${r.fear}`, 700); ui.setBlow(duel.blow); blowJump = 1; sounds.play('flip'); trail(async (t) => { for (let k = 0; k < 9 && t.on; k++) { foe.dx = 14 + (k % 2 ? 5 : -5); foe.sy = 0.9; foe.sx = 0.95; await wait(75); } }, calm); },
  // the glass is gone and he burns: fire.js keeps it alight as long as the rules say
  flask: () => { stage.flakes.loose(body(), 16); flare = 1; sounds.play('burn'); show(['foe-burnt', 1200], ['me']); },
  clock: (r) => { show(['clock-mad', 1300], ['me']); sounds.play('time'); say(`time${r.time}`, 780); },
  // hot, quick, and over before he has understood it
  coffee: () => { stage.flakes.loose(body(), 9); },
};
const YELL = 2.4, HELD = 500, OUT = 600;      // seconds of the cry, from its first third on the cel burns; ms: he is gone and the letters still stand; they drop, and an empty moment
// First he goes, then the letters, then his own reel begins (the owner, 2026-12-17)
async function downFoe() {
  s.next = null; melting = true; letGo(); await tail?.done; shouting++; title?.hide(); SAY.smash.hide(); foe.show('hit'); aside.to = away.to = 1; show([stage.boss ? 'foe-burnt' : 'foe-hit', YELL * 1000 + 400]); ranks.ready(duel.rank()); (space || voice).cry(stage.now, YELL); cry.start(); kick = 1;
  const t0 = performance.now(), box = [foe.x - foe.w / 2, foe.y - foe.h, foe.w, foe.h]; for (let k = 0; ; k++) {      // twelve drawings a second: he stretches on the cry, then holes run through him
    const t = (performance.now() - t0) / 1000 / YELL, burnt = Math.max(0, (t - 0.34) / 0.6), j = calmMotion ? 0 : 1 - burnt * 0.6; if (t >= 1) break;
    foe.sy = 1 + Math.min(1, t * 5) * 0.13 + burnt * 0.12; foe.sx = 1 - Math.min(1, t * 5) * 0.06 - burnt * 0.1; foe.dx = SCENES[stage.now].foe.hit - 22 + (k % 2 ? 5 : -5) * j; lean = (k % 2 ? 1.6 : -1.6) * j; stage.melt(burnt); if (stage.boss && burnt > 0.35) { const q = (burnt - 0.35) / 0.65; snow = 1; foe.sy = Math.max(0.035, 1 - q * 2.2); foe.sx = q < 0.55 ? 1 + q * 0.5 : Math.max(0.01, 1.28 * (1 - (q - 0.55) / 0.4)); if (q > 0.96) { if (ui.tv.visible) { sounds.play('dry'); kick = 1; } ui.tv.visible = false; } }      // switched off: a line, a dot, nothing
   
    if (burnt > 0 && burnt < 0.85) stage.flakes.loose([box[0] + box[2] * 0.2, box[1] + box[3] * burnt * 0.7, box[2] * 0.6, box[3] * 0.3], 5); await wait(83);
  }
  stage.melt(1); snow = 0; if (stage.boss) ui.tv.visible = false; lean = foe.dx = 0; foe.sx = foe.sy = 1; await wait(HELD); cry.stop(); await wait(OUT); cry.hide(); await cool(); const taken = stage.boss ? null : await loot.offer(spoils(stage.now, ranks.now.n, duel.hp, Math.random), sounds.play); if (HOST) return leave('won', taken);
  snow = 1; crt.snow.value = 1; await wait(160); ranks.hide(); const ids = Object.keys(SCENES), left = duel.hp; enter(ids[(ids.indexOf(stage.now) + 1) % ids.length], Math.min(FULL, left + 6), taken ? [...bag.kinds(), taken] : undefined); s.next = null; aside.to = away.to = 0; aside.x = away.x = 1; snow = 0; crt.snow.value = 0;
  if (stage.boss) return comeOut(); for (let k = 7; k >= 0; k--) { foe.dy = k * k * 7; await wait(55); }
}
// He turns round with the revolver on his finger where he stood. Then the set is struck round him: the television goes up, the
// ground and the horizon sink, the moon is hauled away, until there is only the sky of two paints, and it moves. In the middle
// of it he pulls the hat down and holds his hand out to us: the pose of his key art.
const grow = { on: false, u: 0, told: false };
async function cool() {
  const c = stage.cool, g = stage.gun; Object.assign(grow, { on: true, u: 0, told: false }); stage.pose(true); c.show('turn'); g.g.visible = true; show(['me-proud']); sounds.play('spin');
  for (let k = 0; k < 10; k++) { g.turn = k * 72 - 60; if (k === 2) gone.to = set.to = 1; await wait(75); }
  g.g.visible = false; c.show('pull'); await wait(420); while (set.x < 1) await wait(30);
  c.show('cool'); grow.told = true; sounds.play('pose'); impact(90); ranks.mark(); setTimeout(() => { if (grow.on) { sounds.play('crit'); ranks.word(); } }, 420);      // the hand is out, the mark falls behind him, the word before him: from now on he only comes to rest
  let enough = false; setTimeout(() => addEventListener('pointerdown', () => { enough = true; }, { once: true }), 350); for (let k = 0; k < 40 && !enough; k++) await wait(83);      // a tap cuts it short
  grow.on = false; ranks.stop();
}
// His blow. He grins and draws back, the middle of the drum swells, and the sleuth lies low as long as a thumb holds it (dodge.js, slip.js): let go while the blow goes by, and it finds him after all.
async function strike(v) {
  const f = SCENES[stage.now]; telly?.cut(); show(['foe-grin']); let safe = await dodge.strike(map); const beat = (ms) => (safe ? dodge.pass(ms) : wait(ms)); sounds.play('blow', stage.now);
  if (stage.boss) {      // it comes at him whole, and everything is snow for a moment; then another channel
    for (const k of [1.62, 1.4, 1.5]) { foe.sx = foe.sy = k; foe.dx = -78 * FAR.foe + SET.left / 1.4; foe.dy = 62 * FAR.foe; crt.snow.value = k === 1.62 ? 0.8 : 0.35; if (k === 1.62) { kick = 1.4; tvJump = 1.2; sounds.play('static'); if (!safe) impact(70); } await beat(k === 1.5 ? (safe ? 150 : 230) : 70); }
    crt.snow.value = 0; stage.channel(stage.tune + 1); foe.sx = foe.sy = 1; foe.dx = foe.dy = lean = 0;
  } else {
  // his own drawing of the blow lands a size too large round the point it hits, settles, and only then the sleuth flies back
  const b = stage.blow, at = f.strike.at; stage.strike(true); for (const k of [1.14, 0.97, 1]) { b.sx = b.sy = k; b.dx = (at[0] - b.x) * (1 - k); b.dy = (at[1] - b.y) * (1 - k); if (k === 1.14) { kick = 1; if (!safe) impact(70); } await beat(k === 1 ? (safe ? 150 : 230) : 70); }
  stage.strike(false); foe.sx = foe.sy = 1; foe.dx = foe.dy = lean = 0; }
  safe = await dodge.end(); if (safe) { lessons.done('duck'); moment?.moment.soon(); }
  if (safe) { sounds.play('dodge'); show(['me-proud', 1000], ['me']); const healed = duel.dodged(); if (healed) { flash(by(duel.worn, 'duck')); setHp(duel.hp); hpJump = 1; } say('miss', 420); await wait(FREE.dodged); if (duel.countered) { flash(by(duel.worn, 'counter')); await hurtFoe(duel.countered, 'hit'); if (!duel.foe) return downFoe(); } } else {
    const had = duel.hp, left = duel.take(v); if (duel.eased) { flash(by(duel.worn, 'armour')); v -= duel.eased; } if (duel.saved) flash(by(duel.worn, 'coin')); if (duel.rules.pain) flash(by(duel.worn, 'pain')); hero.show('struck'); setHp(left); hpJump = 1; kick = 1.5; sounds.play('hurt'); sky = 1.25; skyRed = true; sounds.play('flip'); if (stage.boss) torn = 1.3; if (telly) telly.blow(stage.now, had, left); else show(['me-dizzy', 1000], [left ? 'me-mad' : 'me-scared', 800], ['me']); ui.pop(flip(HURT[0]), HURT[1], v, 1.15, true); impact(); trail((t) => hatOff(!left, t), () => { stage.hat.g.visible = false; if (left && hero.now === 'struck') ready(); }); if (!left) { await tail?.done; return downMe(); } await wait(FREE.struck);
  }
  ui.setBlow(duel.blow); sounds.play('flip');
}
async function downMe() {       // flat on his back, the soles to us; then the same fight again
  hero.show('down'); kick = 1.2; sounds.play('fall'); show(['me-scared', 900], ['foe-grin']); for (const [x, y] of [[1.06, 0.8], [0.98, 1.06], [1, 1]]) { hero.sx = x; hero.sy = y; await wait(80); } await wait(1500);
  sounds.play('static'); await blizzard(0, 1); crt.dark(fallen.PAL.ink); const shown = fallen.show(sounds.play); await blizzard(1, 0); await shown; sounds.play('static'); await blizzard(0, 1); fallen.hide(); if (HOST) return leave('lost'); ready(); enter(stage.now); await blizzard(1, 0); if (stage.boss) await comeOut();
}
async function hatOff(lost, t) {       // up off his head, over, and back on it: seven drawings' time; a beaten man's hat never comes back
  const h = stage.hat; h.g.visible = true; for (const [x, y, a] of [[-8, 62, -14], [0, 6, 0], [4, -12, 16], [6, -18, 34], [4, -10, 48], [0, 12, 40], [-8, 48, 18]].slice(0, lost ? 5 : 7)) { h.dx = x * FAR.him; h.dy = y * FAR.him; h.turn = a; await wait(90); if (!t.on) return; }
}
// Whatever he does too early is kept and done as soon as he is free, the last thing he did, so that a quick thumb is never ignored.
// `hand`: it is done with the thing in his hand
async function act(f, hand) { if (closed()) return; if (s.busy) { s.next = { f, hand }; return; } cutTail(); s.busy = true; idle = 0; moment?.close(); try { await f(); } finally { s.busy = false; } if (s.next) { const n = s.next; s.next = null; act(n.f, n.hand); } }
// The roulette (guns.js): before every shot the drum runs by itself, slows and stands with the dart that chance chose at the top, before the hammer; the dart swells there for a moment, black or red or green, and that one
// flies (the owner, 2026-12-24: «При каждом выстреле он быстро прокручивается, и ты видишь результат, какая пуля вылетает»). It is made to be seen thirty times: half a second, always as long, and whoever presses
// the drum again meanwhile hurries it. For whoever asked for less motion it does not run: the dart is there at once and stands a little longer. guess: the numbers
const WHEEL = { ms: 540, round: 2, shows: 130, calm: 260, hurry: 2.5 };
async function runWheel() {
  const w = duel.spin(); if (!w) return; const n = duel.holds;      // an empty drum only clicks
  if (calmMotion) { angleTo -= w.went * drums.notch; angle = angleTo; } else await new Promise((done) => { spinning = { u: 0, gone: 0, far: (w.went + n * WHEEL.round) * drums.notch, pace: 1, done }; });
  drums.mark(duel.top); sounds.play(w.tint ? 'sign' : 'load'); await wait(calmMotion ? WHEEL.calm : WHEEL.shows); drums.mark(-1);
}
// a click for every chamber that passes the hammer, one a frame at most
function turnWheel(dt) { const w = spinning; if (!w) return; w.u = Math.min(1, w.u + dt * 1000 / WHEEL.ms * w.pace); const at = w.far * (1 - (1 - w.u) ** 2.2), d = at - w.gone; if (Math.floor(at / drums.notch) > Math.floor(w.gone / drums.notch)) sounds.play('wheel'); w.gone = at; angle -= d; angleTo -= d; if (w.u >= 1) { spinning = null; w.done(); } }
const shoot = (how = 'sure') => act(async () => {
  press = 1; if (duel.wheel) await runWheel(); const r = duel.shoot(how); if (r) { how = r.how; bent(r); } if (!r) { s.dry = true; sounds.play('dry'); show(['me-scared', 500], ['me']); await wait(FREE.dry); return; }       // a dry click: turn the drum
  if (!r.lost) lessons.done('shoot'); if (moment && (how === 'crit' || how === 'full') && !duel.wheel) lessons.done(moment.teaches); angleTo -= drums.notch * r.went; hero.show('recoil'); kick = 0.6; sounds.play('shot'); show(['me-fire']); setTimeout(() => { if (hero.now === 'recoil') ready(); }, 330);
  const to = FACE(), plain = duel.gun === FIRST_GUN; if (how === 'graze') to[0] += 22; if (r.lost) { to[0] += 96 * FAR.foe; to[1] -= 46; }      // only the revolver's dart stays on him a moment (shots.js: the others)
  await fly({ dart: plain ? stage.dart() : makeShot(duel.gun, stage.air, r.tint), from: [MUZZLE[0] + SET.step[0] * grown.x, MUZZLE[1] + SET.step[1] * grown.x], to, ms: r.lost ? 230 : 150, small: 0.42 * FAR.foe / FAR.him, turn: Math.atan2(MUZZLE[1] - to[1], to[0] - MUZZLE[0]), stay: plain && how !== 'graze' ? 420 : 0 });
  if (r.lost) { sounds.play('miss'); show(['foe-grin', 900], ['me']); say('miss', 420); await wait(FREE.missed); await after(); return; }
  await landed(r, how, plain); await after();
});
const landed = async (r, how, sticks) => { sounds.play('stuck'); if (r.burns) { flare = 1; sounds.play('burn'); } if (stage.boss) { tvJump = 1; if (sticks) ui.stick(); } if (r.healed) { setHp(duel.hp); hpJump = 0.7; sounds.play('flip'); say(`heal${r.healed}`, 800); } await hurtFoe(r.hurt, how); };
const bent = (r) => { if (r.lucky) flash(by(duel.worn, 'last')); for (const k of ['hip', 'silver', 'row', 'snap', 'scare']) if (r[k]) flash(by(duel.worn, k)); if (r.stuck) { flash(by(duel.worn, 'stick')); ui.setBlow(duel.blow, duel.blow === 1); blowJump = 1; } };      // the trinkets that had a hand in it
// the boomerang: what he threw flies back and lies in his hand again, before the next one
const comesBack = async (thing, from) => { flash(by(duel.worn, 'back')); ui.root.add(thing.g); sounds.play('throw'); await fly({ thing, big: thing.g.scale.x, from, to: [AT.stone[0], AT.stone[1]], ms: 420, small: 1 / (0.34 * FAR.foe), spin: 7, arc: 60 }); bag.put(thing); };
// the thing in his hand, whatever it is, from where it is seen, wherever on it the finger was; the next one rolls into the hand behind it
const WIDE = 84 * FAR.foe / FARS[1].foe;      // how far past the middle of his chest still hits him: it goes with how large he stands
const heads = (vx, vy, from) => { const speed = Math.hypot(vx, vy), reach = Math.min(1, speed / 0.9), short = reach < 0.45, [fx, cy] = CHEST(), cx = flip(fx), y = from[1] + (cy - from[1]) * (short ? 0.45 : 1), x = from[0] + vx / -vy * (from[1] - y); return { x, y, short, good: !short && Math.abs(x - cx) < WIDE }; };
const throwThing = (vx, vy) => act(async () => {
  if (!bag.size) return; const from = [AT.stone[0] + back[0], AT.stone[1] + back[1]], thing = bag.take(); back = [0, 0]; hero.show('throw'); sounds.play('throw'); show(['me-fire']); setTimeout(() => { if (hero.now === 'throw') ready(); }, 360);
  const speed = Math.hypot(vx, vy), { x, y, short, good } = heads(vx, vy, from);
  await fly({ thing, big: thing.g.scale.x, from, to: good ? [x, y] : [x, y - (short ? -40 : 90)], ms: 300, small: 0.34 * FAR.foe, spin: -7 * Math.sign(vx || 1), arc: 40 }); const lives = good && bounces(thing.kind); if (!lives) bag.drop(thing);
  if (good) { lessons.done('throw'); const r = duel.toss(thing.kind, speed > 1.6); sounds.play('land', thing.kind); if (thing.kind === 'stone' && duel.rules.stone) flash(by(duel.worn, 'stone')); if (r.lit) flash(by(duel.worn, 'light')); if (r.twice && duel.rules.hates > 2) flash(by(duel.worn, 'hates')); if (r.ground) { flash(by(duel.worn, 'grind')); sounds.play('load'); press = 0.5; } const hit = hurtFoe(r.hurt, r.twice ? 'crit' : thing.kind === 'stone' ? 'hit' : 'own'); if (duel.foe) LANDS[thing.kind](r); if (lives && duel.foe && !s.next && duel.full[duel.top]) { bounce.keeps = !!r.back; await shotDown(thing, [x, y], !!r.back); } else { if (lives) bag.drop(thing); await Promise.all([hit, wait(FREE.land)]); } if (r.back) await comesBack(thing, [x, y]); if (r.free && duel.foe) return refill(); } else { s.misses++; sounds.play('miss'); show(['foe-grin', 900], ['me']); await wait(FREE.missed); if (duel.missed().back) await comesBack(thing, [x, y - (short ? -40 : 90)]); }
  await after(); refill();
}, true);
// It hangs over him, and the drum was pressed: a dart goes up, sticks to it, and both come down on his face. It is a shot, with whatever dart lies before the hammer; the move is still the one of the throw
const shotDown = async (thing, from, home) => {      // `home`: the boomerang brings it back afterwards
  const id = duel; if (await bounce.up(thing, from, duel.rules.sharp) !== 'hit' || duel !== id) return; const r = duel.shoot(GUNS[duel.gun].trick || 'crit'), at = [...bounce.at], to = FACE(); if (!r) return home || bag.drop(thing);
  bent(r); press = 1; angleTo -= drums.notch * r.went; hero.show('recoil'); kick = 0.6; sounds.play('shot'); show(['me-fire']); setTimeout(() => { if (hero.now === 'recoil') ready(); }, 330); const dart = duel.gun === FIRST_GUN ? stage.dart() : makeShot(duel.gun, stage.air, r.tint);
  await fly({ dart, from: [MUZZLE[0] + SET.step[0] * grown.x, MUZZLE[1] + SET.step[1] * grown.x], to: at, ms: 100, small: 0.7, turn: Math.atan2(MUZZLE[1] - at[1], at[0] - MUZZLE[0]) }); sounds.play('stuck'); await impact(45);
  await fly({ thing, big: thing.g.scale.x, from: at, to: [flip(to[0]), to[1]], ms: 120, small: 0.7, spin: 3, arc: 0 }); stage.flakes.loose(body(), 9); if (!home) bag.drop(thing); await landed(r, r.how === 'sure' ? 'hit' : 'crit', false);
};
const refill = () => { if (!bag.size && !HOST) setTimeout(() => { if (!bag.size) bag.fill(deal(POCKETS, Math.random).hand); }, 500); };      // only when nobody sent him: the page by itself never runs dry
// The thing in his hand, used on himself: it flies to his mouth and he drinks. Coffee is quick, a flask costs a move. What cannot be drunk, or is not needed, only shakes.
const LIPS = withHero([128, 366]);
const refused = () => { refuse = 1; sounds.play('dry'); };
const drink = () => act(async () => {
  const r = duel.use(bag.kinds()[0]); if (!r) return refused(); lessons.done('drink'); if (r.hot) flash(by(duel.worn, 'coffee')); const thing = bag.take(), to = [flip(LIPS[0] + SET.step[0] * grown.x), LIPS[1] + SET.step[1] * grown.x]; back = [0, 0]; sounds.play('grab');
  await fly({ thing, big: thing.g.scale.x, from: [thing.x, thing.y], to, ms: 220, small: 0.5 * FAR.him, spin: HANDED ? -1.7 : 1.7, tumble: 0, arc: 60 }); show(['me-drink', 1200], ['me']); sounds.play(r.kind === 'coffee' ? 'sip' : 'drink'); for (let k = 0; k < 3; k++) { thing.g.position.y += k % 2 ? -5 : 5; await wait(80); } bag.drop(thing); ready();
  setHp(duel.hp); hpJump = 0.7; sounds.play('flip'); if (r.ground) { flash(by(duel.worn, 'grind')); sounds.play('load'); press = 0.5; } say(`heal${r.heal}`, 800); await wait(FREE.drunk); if (!r.free) await after(); refill();
}, true);

// ---------- the thumb ----------
const button = (label, x, y, r) => { const b = document.createElement('button'); b.setAttribute('aria-label', label); Object.assign(b.style, { left: x - r + 'px', top: y - r + 'px', width: r * 2 + 'px', height: r * 2 + 'px' }); phone.append(b); return b; };
const FIRES = `Fire: tap. A tap ${SAYS} is a critical shot. Turn to reload`, drumB = button(AIMS ? 'Fire: tap, or hold and let go when the beads meet the ring. Turn to reload' : FIRES, AT.drum[0], AT.drum[1], DR), handB = button('', AT.stone[0], AT.stone[1], SR);
// the television opens Settings on the map's page, while the fight waits (walk.js)
const settings = () => act(async () => { if (HOST) HOST.postMessage({ fight: 'settings' }, location.origin); }), choose = (k) => { if (closed() || hold || !bag.choose(k)) return; lessons.done('swap'); if (s.next?.hand) s.next = null; sounds.play('grab'); };      // what he had in mind for the other thing is forgotten
const tvB = button('Settings', AT.tv[0] + AT.tv[2] / 2, AT.tv[1] + AT.tv[3] / 2, AT.tv[3] / 2); tvB.hidden = !HOST; tvB.onclick = (e) => { if (!e.detail) settings(); };      // the buttons are for a keyboard and a screen reader; a finger is found by `meant`
const nextB = Array.from({ length: WAITING }, (_, k) => { const b = button('', ...bag.slot(k + 1).slice(0, 2), 27); b.onclick = (e) => { if (!e.detail) choose(k + 1); }; return b; });
// Which thing a finger means: the one it lies on, the front one first; else the nearest within SLACK points of its edge. A small thing counts as 44 points wide (2026-12-20: «Нужно лучше определять
// клик в предмет»). A thing on the ring goes round (bag.js, where): in front of the hand it comes first, behind it after the hand, which
// covers it: where it stands clear of the hand it is the one that is meant, or a finger on it would drink what the hand holds (frame-critic, 2026-12-20).
const LOOK = FAR === FARS[0] ? -32 : -20;      // how far he looks to the right: from further off his coat stands clear of the left edge, and is not to be cut by a sliver
const SLACK = 14, LEAST = 22, SLIP = 26;      // SLIP: a finger that wandered no further has tapped
function meant([x, y]) {
  const round = (cx, cy, r) => Math.hypot(x - cx, y - cy) - Math.max(LEAST, r), front = [], last = [];
  for (let k = 1; k <= Math.min(WAITING, bag.size - 1); k++) { const [wx, wy, near = 0] = bag.where ? bag.where(k) || [0, -99, -1] : bag.slot(k).slice(0, 2); (near > 0 ? front : last).push(['wait', round(wx, wy, 0), k]); }
  const [tx, ty, tw, th] = AT.tv, all = [...front, ...(bag.size ? [['stone', round(AT.stone[0], AT.stone[1], SR)]] : []), ...last, ['drum', round(AT.drum[0], AT.drum[1], DR)]]; if (HOST && !stage.boss) all.push(['tv', Math.hypot(Math.max(tx - x, 0, x - tx - tw), Math.max(ty - y, 0, y - ty - th)) * 2]);      // it opens Settings: half the slack
  return all.find(([, d]) => d <= 0) || all.filter(([, d]) => d < SLACK).sort((a, b) => a[1] - b[1])[0] || ['look'];
}
// In the last fight the television stands before him as the foe: a still tap on it opens Settings, as everywhere, a drag looks round
const onSet = ([x, y]) => HOST && stage.boss && ui.tv.visible && Math.abs(x - ui.tv.position.x) < ui.tv.scale.x * AT.tv[2] / 2 && Math.abs(y + ui.tv.position.y) < ui.tv.scale.y * AT.tv[3] / 2;
let told = '';
function label() { const kinds = bag.kinds(); if (told === `${duel.gun} ${kinds}`) return; told = `${duel.gun} ${kinds}`; if (!AIMS) drumB.setAttribute('aria-label', duel.wheel ? `Fire: tap. The drum spins, the red dart is a critical shot${GUNS[duel.gun].heals ? ', the green one heals' : ''}. Turn to reload` : moment.pumps ? 'Fire: hold, and let go before the cork bursts out. Turn to reload' : moment.teaches === 'flame' ? 'Fire: tap. A tap while the flame is high is a critical shot. Turn to reload' : FIRES); handB.setAttribute('aria-label', kinds.length ? `${kinds[0]}. Swipe up to throw${THINGS[kinds[0]].drink ? ', tap to drink' : ''}` : 'Nothing to throw'); nextB.forEach((b, k) => { b.style.display = kinds[k + 1] ? '' : 'none'; b.setAttribute('aria-label', `Take the ${kinds[k + 1]} in hand`); }); }
const point = (e) => { const b = phone.getBoundingClientRect(), k = W / b.width; return [(e.clientX - b.left) * k, (e.clientY - b.top) * k]; }, turnOf = ([x, y]) => (Math.hypot(x - AT.drum[0], y - AT.drum[1]) < SLIP ? null : Math.atan2(y - AT.drum[1], x - AT.drum[0]) * 180 / Math.PI);
let back = [0, 0], refuse = 0; const view = { x: 0, to: 0 }, aside = { x: 0, to: 0 }, away = { x: 0, to: 0 };      // `aside`: the sleuth steps out of the picture's way; `away`: so does what the thumb holds
const duck = () => { if (s.guard) dodge.any(); };
// while he strikes a finger is slip.js's; else a press is answered at once, by the thing that is meant
phone.addEventListener('pointerdown', (e) => {
  if (s.guard) return; const own = e.target.closest('button'); if (hold || closed() || (own && ![drumB, handB, tvB, ...nextB].includes(own))) return;
  const p = point(e), now = performance.now(); 
  const [kind, , k] = meant(p), keep = (h) => { phone.setPointerCapture(e.pointerId); hold = { kind, id: e.pointerId, p, ...h }; };
  if (kind === 'tv') { tvJump = 1; settings(); } else if (kind === 'wait') choose(k); else if (kind === 'look') keep({ from: view.to, t: now, set: onSet(p) });
  else if (kind === 'drum' && bounce.press()) press = 1; else if (kind === 'drum') { keep({ t: now, a: turnOf(p), sum: 0, all: 0, loaded: 0, owed: 0, moved: false, turning: false, crit: !!moment?.pressed() }); press = 1; if (spinning) spinning.pace = WHEEL.hurry; }
  else { if (s.next?.hand) s.next = null; keep({ at: p, t: now, trail: [[e.timeStamp, ...p]] }); sounds.play('grab'); }      // he winds up as soon as he is free (frame)
}, true);
// a dart goes in at every sixth of a turn; one that he turned in while he was busy goes in when he is free
const loadOne = () => { if (!duel.load()) return false; press = 0.5; if (duel.loading === duel.half + 1) flash(by(duel.worn, 'load')); return true; }, pay = (h) => { while (h.owed && loadOne()) { h.owed--; h.loaded++; } h.owed = 0; };
addEventListener('pointermove', (e) => {
  if (!hold || e.pointerId !== hold.id) return; const p = point(e), h = hold;
  if (h.kind === 'look') view.to = Math.max(LOOK, Math.min(32, h.from + (p[0] - h.p[0]) * (LEFTY ? -0.5 : 0.5)));
  if (h.kind === 'stone') { h.at = p; h.trail.push([e.timeStamp, ...p]); if (h.trail.length > 24) h.trail.shift(); }
  if (h.kind === 'drum' && !(moment?.pumps && duel.full[duel.top] && !h.turning)) {      // a held, aimed shot forgives a drifting thumb, and so does the cork under pressure; near the middle of the drum a finger has no direction
    const aiming = !moment && !s.busy && duel.full[duel.top] && performance.now() - h.t > SHOT.hold; if (!h.moved && Math.hypot(p[0] - h.p[0], p[1] - h.p[1]) < (aiming ? SLIP : 12)) return; h.moved = true;
    const a = turnOf(p); if (a === null || h.a === null) { h.a = a; return; }
    let d = a - h.a; if (d > 180) d -= 360; if (d < -180) d += 360; h.a = a; h.sum += d; h.all += d; if (!spinning) { angle += d; angleTo += d; } if (Math.abs(h.all) > 24) h.turning = true;
    if (!s.busy) pay(h); while (Math.abs(h.sum) >= 60) { h.sum -= Math.sign(h.sum) * 60; if (s.busy) { if (h.owed < duel.most && duel.full.filter((f) => !f).length > h.owed) { h.owed++; press = 0.5; sounds.play('load'); } } else if (loadOne()) { h.loaded++; sounds.play('load'); } }
  }
});
// let go, the drum clicks on to the first dart of its row (rules.js, settle). A full one stays where it was turned to; when it is not full, a turn that put nothing in goes back
const settle = (loaded) => { const n = duel.holds, at = Math.round(-angleTo / drums.notch), near = loaded || duel.full.every(Boolean) ? at : duel.top, off = ((duel.settle(near) - at) % n + n) % n; angleTo -= (off > n / 2 ? off - n : off) * drums.notch; };
addEventListener('pointerup', (e) => {
  if (!hold || e.pointerId !== hold.id) return; const h = hold; hold = null; const ms = performance.now() - h.t;
  if (h.kind === 'look') { view.to = 0; const p = point(e); if (h.set && ms < 500 && Math.hypot(p[0] - h.p[0], p[1] - h.p[1]) < SLIP) { tvJump = 1; settings(); } }
  if (h.kind === 'drum') {
    angleTo = Math.round(angleTo / drums.notch) * drums.notch; if (!h.turning) { const how = moment ? (h.crit ? 'crit' : moment.let()) : s.busy ? 'sure' : aimed(ms, duel.worn); if (!moment && how === 'crit' && aimed(ms) !== 'crit' && !duel.rules.hip) flash(by(duel.worn, 'sharp')); shoot(how); return; }
    if (!s.busy) pay(h); settle(h.loaded); if (['aim', 'empty'].includes(hero.now)) ready(); if (h.loaded || h.owed) act(async () => { pay(h); settle(h.loaded); ready(); if (h.loaded) { s.dry = false; lessons.done('reload'); await after(); } });
  }
  if (h.kind === 'stone') {      // flung up it flies; a tap on what can be drunk drinks it; let go anywhere else it rolls back
    const { vx, vy, up } = flicked(h, e); back = [h.at[0] - h.p[0], h.at[1] - h.p[1]];
    if (hero.now === 'windup') ready(); if (up) throwThing(vx, vy); else if (ms < 500 && Math.hypot(...back) < SLIP) { if (THINGS[bag.kinds()[0]]?.drink) drink(); else refused(); }
  }
});
addEventListener('pointercancel', letGo);
drumB.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && bounce.press()) { press = 1; return; } if (e.key === 'Enter' || e.key === ' ') s.guard ? duck() : moment?.pumps && duel.full[duel.top] ? hold ||= { kind: 'drum', id: 'key', p: AT.drum, t: performance.now(), all: 0 } : e.repeat || shoot(moment?.pressed() ? 'crit' : 'sure'); if (e.key === 'r' && !s.busy && duel.load()) act(after); });
drumB.addEventListener('keyup', (e) => { if (hold?.id === 'key' && (e.key === 'Enter' || e.key === ' ')) { hold = null; shoot(moment.let()); } });      // the cork: held with a key too
handB.addEventListener('keydown', (e) => { if (!bag.size || s.busy) return; if (e.key === 'Enter') throwThing(0.05, -1.3); if (e.key === 'd') drink(); });

// ---------- the frame: fingers and planes move every frame, drawings and clay eight to twelve times a second ----------
// Which hint is there now: none while anything moves, and a moment after; the one of the throw stays while he carries the thing. The one of the glint waits for it and says «now» by its arrow.
const REST = 0.3;      // s
function teach(dt, now, beat) {
  const kinds = bag.kinds(), kind = kinds[0], there = away.x < 0.05 && !closed(), free = there && !s.busy, hated = kind === duel.hates, thirst = duel.hp < FULL && !s.busy && (!hated || duel.hp <= FULL / 2); s.free = free ? s.free + dt : 0;
  const k = kinds.indexOf(duel.hates, 1), at = k > 0 ? bag.where(k) : null, drink = THINGS[kind]?.drink || 0; let want = null;
  if (SHOWN && free) want = hold?.kind === 'drum' ? (hold.turning ? null : hints.now) : hold?.kind === 'stone' ? (hints.now === 'throw' ? 'throw' : null) : s.free > REST ? lessons.next({ dart: duel.full[duel.top], dry: s.dry, kind, drink: !!drink, thirst: duel.hp <= FULL - drink, bane: !!at, glint: !!moment && !duel.rules.hip && !duel.wheel && moment.teaches, quick: !moment?.pumps }) : null;
  hints.show(want); if (want) s.hint = want; const sip = thirst && !!drink, taught = SHOWN && !lessons.known('drink'); hints.tell(SHOWN && there && hold?.kind !== 'stone' && (!sip || taught) ? kind : null, hated, sip); threaten(SHOWN && free && duel.blow === 1 ? duel.next : 0); threat?.frame(dt, beat, 0);
  return { ...hints.frame(dt, !!moment?.on), thirst: thirst && !(sip && taught), halt: hints.now === 'swap' ? k : 0 };
}
let last = performance.now(), time = 0, awake = !HOST, low = 0, flow = 0, shine = -1, nextShine = moment ? Infinity : 2, beatWas = -1; const ease = (v, dt, k) => v * Math.exp(-dt * k), tvX0 = ui.tv.position.x, tvY = ui.tv.position.y;
function frame(now) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; time += dt; glass.tick(dt); if (telly?.frame(dt)) { nextFit = Math.max(nextFit, 0.5); roll = 0; if (calmMotion) tvJump = snow = weak = 0; } const beat = Math.floor(time * 10), tw = beat / 10, fresh = beat !== beatWas; beatWas = beat;
  view.x += (view.to - view.x) * (1 - Math.exp(-dt * 8)); aside.x += (aside.to - aside.x) * (1 - Math.exp(-dt * 7)); away.x += (away.to - away.x) * (1 - Math.exp(-dt * 9)); gone.x += (gone.to - gone.x) * (1 - Math.exp(-dt * 6)); ui.leaves(dt); refuse = ease(refuse, dt, 6); tvSpring.frame(dt);
  // the clay floats (float.js); what the thumbs hold sinks and the numbers leave by their own side for the picture; a shout parts the two corners, and in the last
  // fight, where his health has the corner of the set, presses it down to its own place. There the leaves of his health have their tops on the top of the name's first letter (the owner, 2026-12-24:
  // «выровняй там полоску здоровья по верхней линии надписи»): TOPS, their middle from that line
  const [a, b, c, d] = ['drum', 'hp', 'blow', 'tv'].map((n) => bob(n)), side = LEFTY ? -1 : 1, rise = grown.x * (AT.hp[1] - (FOE[1] - SIZE.foe + TOPS)) * (1 - Math.min(1, Math.abs(tvSpring.x) / 120)); ui.drum.position.x = AT.drum[0] + a.x; ui.drum.position.y = -AT.drum[1] + a.y - away.x * 400; ui.hp.position.set(AT.hp[0] - side * away.x * 170 + b.x, -AT.hp[1] + b.y + (bob(SCENES.set.name.split(' ').at(-1)).y - b.y) * grown.x + rise, 0); kit.g.position.y = -away.x * 400;      // beside the name it floats with the name, or the line they share would come apart; the trinkets leave with the drum they lie over
  ui.blow.position.set(AT.blow[0] + side * away.x * 190 - tvSpring.x * 1.3 + c.x, -AT.blow[1] + c.y, 0); ui.tv.position.set(tvX0 + tvSpring.x + d.x, tvY + gone.x * 320 - tvSpring.y + d.y, 0); hero.dx = -84 * aside.x + SET.step[0] * grown.x; hero.dy = 18 * aside.x + SET.step[1] * grown.x; kick = ease(kick, dt, 9); press = ease(press, dt, 11); tvJump = ease(tvJump, dt, 7); hpJump = ease(hpJump, dt, 7); blowJump = ease(blowJump, dt, 7); flare = ease(flare, dt, 5);
  // the scenery goes by twelve drawings a second, as everything painted does; what is left of it drifts
  set.x = Math.max(0, Math.min(1, set.x + Math.sign(set.to - set.x) * dt / 1.25)); if (fresh) { stage.clear(set.x); if (set.x > 0 && !calmMotion) flow += 0.009 * smooth(set.x); else if (!set.x) flow = 0; stage.drift(flow); if (stage.boss) { stage.roll(calmMotion ? 0 : beat * 2.2); } stage.flare(calmMotion ? (sky > 0.5 ? 0.35 : 0) : skyRed ? (sky > 0.35 ? Math.min(1, sky * 1.4) : 0) : sky > 0.82 ? 1 : sky > 0.66 ? 0 : sky > 0.4 ? 0.8 : 0, skyRed); }
  // white noise behind the last foe: it comes at once, holds for half a second and lets the pattern through again
  if (white > 0) { white = Math.max(0, white - dt / 0.3); crt.white.value = calmMotion ? 0 : white; }      // the flash of the camera, as on the map
  lost = Math.max(0, lost - dt * 1.6); torn = ease(torn, dt, 4.5); sky = Math.max(0, sky - dt * 2.4); if (stage.boss) stage.noise(calmMotion ? (lost > 0 ? 0.5 : 0) : Math.min(1, lost * 1.7), calmMotion ? 0 : torn > 0.02 ? torn : 0, calmMotion ? 1 : Math.floor(now / 50) % 97);
  if (grow.on) {      // one movement from the first turn to the rest: even while he plays, then slower and slower
    grow.u = calmMotion ? 1 : grow.told ? grow.u + (1 - grow.u) * (1 - Math.exp(-dt / COOL.rest)) : Math.min(COOL.told, grow.u + dt * COOL.pace); const [x, y, k] = COOL.from.map((a, n) => a + (COOL.to[n] - a) * grow.u), c = stage.cool, g = stage.gun, [hx, hy] = COOL.heart[c.now];
    c.sx = c.sy = k; c.dx = x + (COOL.foot[0] - hx) * k - c.x; c.dy = y + (COOL.foot[1] - hy) * k - c.y; g.sx = g.sy = k; g.dx = x + (COOL.gunAt[0] - hx) * k - g.x; g.dy = y + (COOL.gunAt[1] - hy) * k - g.y;
  }
  const sway = calmMotion ? 0 : Math.sin(time * 0.5) * 6 * (1 - set.x), shake = calmMotion ? 0 : kick * 9 * Math.sin(now / 17); if (!calmMotion) { stage.beat(beat); stage.pan((view.x + sway) * 0.42); ui.beat(Math.floor(time * 7)); }
  foe.turn = lean + (calmMotion ? 0 : Math.sin(tw * 1.3) * 0.9); low += ((dodge.low ? 1 : 0) - low) * (1 - Math.exp(-dt * 26));      // `low`: he ducks
  for (const l of stage.layers) { const d = l === hero ? low : 0; l.g.position.set(l.x + (view.x + sway) * l.depth + shake * l.depth + l.dx, -(l.y + Math.abs(shake) * l.depth * 0.5 + l.dy + d * 26 * FAR.him), 0); l.g.rotation.z = -l.turn * Math.PI / 180; l.g.scale.set(l.sx * (1 + d * 0.1), l.sy * (1 - d * 0.36), 1); }
  // now and then the iron of his heel catches the light
  if (!calmMotion) { nextShine -= dt; if (nextShine < 0 && shine < 0 && hero.now !== 'down') { shine = 0; nextShine = 4 + Math.random() * 4; sounds.play('glint'); } if (shine >= 0) { shine += dt / 0.75; if (shine > 1) shine = -1; } if (fresh || shine < 0) stage.shine(shine); }
  stage.fire.frame(dt, beat, foe, duel.burn > 0 && !melting, flare);
  // the clay: what is touched is squashed, the set jumps on its feet when the channel turns
  const alive = calmMotion ? 0 : tw, shown = teach(dt, now, beat), deep = Math.max(press, shown.press); turnWheel(dt); angle += (angleTo - angle) * (1 - Math.exp(-dt * 22)); ui.turn.rotation.z = -(angle + shown.spin) * Math.PI / 180; { const { air = 0, shake = 0 } = moment?.out || {}, k = 1 + deep * 0.05 + air * 0.1; ui.drum.scale.set(k, k, 1 - deep * 0.5); ui.drum.position.z = -deep * 60; ui.drum.position.x += shake * 5; ui.drum.rotation.z = shake * 0.05; } drums.show(duel.full, duel.tint, calmMotion ? 1 : dt);
  ui.tv.rotation.set(0.05 + Math.sin(alive * 1.1) * 0.015, 0.16 + Math.sin(alive * 0.8) * 0.03 + tvJump * 0.1, -tvJump * 0.07 * Math.sin(now / 45) + tvSpring.turn); ui.tv.scale.set(1 + tvJump * 0.05, 1 - tvJump * 0.07, 1); ui.feelers.forEach((f, k) => { f.rotation.z = tvJump * 0.35 * Math.sin(now / 30 + k * 2) + Math.sin(alive * 1.7 + k) * 0.04; }); ui.knob.rotation.z += (knobTo - ui.knob.rotation.z) * (1 - Math.exp(-dt * 18));
  // the last fight: the set is the foe. It goes where a foe's board would: his steps, his size, his lean
  if (stage.boss) {
    grown.x += (grown.to - grown.x) * (1 - Math.exp(-dt * 7)); const g = grown.x, k = SET.wide / AT.tv[2], home = [AT.tv[0] + AT.tv[2] / 2, AT.tv[1] + AT.tv[3] / 2], hop = Math.sin(Math.min(1, g) * Math.PI) * 90, rock = calmMotion ? 0 : Math.sin(tw * 2.4) * 0.035, big = 1 + (k - 1) * g;
    ui.tv.position.set(home[0] + (flip(SET.at[0] + foe.dx * 1.4) - home[0]) * g, -(home[1] + (SET.at[1] + foe.dy - home[1]) * g) + hop + (calmMotion ? 0 : Math.abs(Math.sin(tw * 2.4)) * 4 * g), g > 0.02 ? -30 : 0); ui.tv.scale.x *= big * foe.sx; ui.tv.scale.y *= big * foe.sy; ui.tv.scale.z *= big; ui.tv.rotation.z += (rock - lean * Math.PI / 180) * g; ui.tv.rotation.y += (LEFTY ? 0.1 : -0.34) * g;
    stage.under(ui.tv.visible ? g : 0); const { legs, arms, hip } = ui.limbs.userData, a = calmMotion ? 0 : tw; legs.forEach((l, n) => { l.rotation.z = -rock * 1.4 + (n ? 0.05 : -0.05); }); arms.forEach((l, n) => { const up = !SET.both && n === (LEFTY ? 0 : 1) ? Math.max(0, Math.min(1, (foe.sx - 1) / 0.12)) : 1; l.visible = up > 0.05; if (n) { hip.visible = !l.visible; hip.rotation.z = Math.sin(a * 2.4 + 1.7) * 0.05; } l.scale.setScalar(Math.max(0.05, up)); l.rotation.z = (n ? 1 : -1) * (foe.sx > 1.3 ? -2.25 : 0.1 + Math.sin(a * 2.4 + n * 1.7) * 0.16 + (foe.sx > 1.1 ? 0.5 : 0)); });
  }
  health.frame(hpJump, Math.sin(now / 24)); if (!calmMotion) ui.heartbeat(time); ui.blow.rotation.z = Math.sin(now / 24) * blowJump * 0.1; ui.blow.scale.setScalar(1 + blowJump * 0.14);
  if (ui.star.visible) { const u = ui.star.userData; u.t += dt; const k = u.t < 0.05 ? 0.6 : u.t < 0.12 ? 1.2 : 1; ui.star.scale.setScalar(k * u.big); ui.star.rotation.set(0.1, -0.12, 0.08); if (u.t > 0.62) ui.star.visible = false; }
  // a held shot is an aimed one; the hand begins to count when he is free to fire
  if (hold?.kind === 'stone' && !s.busy && (hero.now === 'aim' || hero.now === 'empty')) hero.show('windup');
  if (hold?.kind === 'drum' && s.busy) hold.t = now; if (!moment && hold?.kind === 'drum' && !hold.turning && !s.busy && duel.full[duel.top] && now - hold.t > SHOT.hold) { const [x, y] = FACE(); aim.frame(now - hold.t, [flip(x), y], beat); press = Math.max(press, 0.4); } else aim.hide();
  // the thing in the hand: under the finger, or rolling back to its place
  if (hold?.kind === 'stone') back = [hold.at[0] - hold.p[0], hold.at[1] - hold.p[1]]; else { const k = Math.exp(-dt * 14); back = [back[0] * k, back[1] * k]; }
  if (bag.orbit) nextB.forEach((b, k) => { const p = bag.where(k + 1), on = !!p; b.style.display = on ? '' : 'none'; if (on) Object.assign(b.style, { left: p[0] - 27 + 'px', top: p[1] - 27 + 'px' }); });      // on the ring the buttons go with their things
  kit.g.visible = !melting && !fallen.on && !loot.on; kit.frame(dt); label(); bag.frame(dt, [back[0] + Math.sin(now / 22) * refuse * 7, back[1] - shown.lift], hold?.kind === 'stone', away.x, calmMotion ? 0 : tw, shown.thirst, duel.hates, shown.halt); loot.frame(dt, beat); cry.frame(dt, beat, calmMotion ? 0 : 2.6); title?.frame(dt, beat, 0); hitIn.frame(dt, beat, calmMotion || duel.blow > 1 ? 0 : 1); for (const k in SAY) SAY[k].frame(dt, beat, calmMotion ? 0 : 1.2); ranks.frame(dt, beat, calmMotion ? 0 : 1.2); fallen.frame(dt, beat); stage.flakes.frame(dt);
  for (const f of [...flights]) {
    f.t = Math.min(1, f.t + dt * 1000 / f.ms); const k = f.t, x = f.from[0] + (f.to[0] - f.from[0]) * k, y = f.from[1] + (f.to[1] - f.from[1]) * k - Math.sin(k * Math.PI) * (f.arc || 0), z = 1 + (f.small - 1) * k;
    if (f.dart) { f.dart.position.set(x, -y, 0); f.dart.scale.setScalar(z); f.dart.rotation.z = f.turn; } else { const { g, turn } = f.thing; g.position.set(x, -y, 0); g.scale.setScalar(z * f.big); turn.rotation.z = 0.1 + f.spin * k; turn.rotation.x = -k * (f.tumble ?? 5); }
    if (f.t >= 1) { if (f.dart) setTimeout(() => stage.air.remove(f.dart), f.stay || 0); flights.splice(flights.indexOf(f), 1); f.done(); }      // the cup holds on to him a moment
  }
  // the set lives by itself: a weak signal every few seconds, a slipped picture; while nothing happens the foe looks in, he looks round, he nods off
  if (!calmMotion) { weak = ease(weak, dt, 2.2); roll = roll > 0.004 ? ease(roll, dt, 5) : 0; nextFit -= dt; if (nextFit < 0) { nextFit = 2 + Math.random() * 4; weak = 0.4 + Math.random() * 0.6; tvJump = Math.max(tvJump, weak * 0.4); if (Math.random() < 0.4) roll = 0.99; if (!s.busy && !hold) { idle++; if (idle > 8) show(['me-sleep']); else if (idle % 3 === 2) show(idle % 2 ? ['me-look', 1200] : ['foe-grin', 900], ['me']); } } }
  const sn = stage.tv.snow.material.uniforms; sn.weak.value = weak; sn.bar.value = calmMotion ? 2 : 1.2 - (time * 0.32) % 1.6; stage.tv.mat.uniforms.tear.value = weak * 0.16 + tvJump * 0.1; stage.tv.mat.uniforms.roll.value = roll;
  stage.tv.face.position.set(0, calmMotion ? 0 : (beat % 2) * 0.008, 0); stage.tv.snow.material.uniforms.on.value = snow; stage.tv.snow.material.uniforms.t.value = now % 97;
  play.frame(dt, beat); dodge.frame(dt); bounce.frame(dt); if (bounce.on && s.next) bounce.leave();
  { const there = !s.guard && !closed() && duel.full[duel.top]; moment?.frame(dt, beat, !s.busy && !hold && there && !duel.wheel, !s.busy && hold?.kind === 'drum' && !hold.turning && there, there); } draw(); if (awake) requestAnimationFrame(frame);
}
function draw() {
  renderer.setClearColor(0, 0); stage.prepare(renderer);
  ui.root.visible = !fallen.on; if (fallen.on) crt.draw(renderer, fallen.scene, fallen.camera, ui.scene, ui.camera, fallen.PAL.ink); else { const deep = stage.boss && ui.tv.visible && grown.x > 0.02; if (deep) stage.fore(); crt.draw(renderer, stage.scene, stage.camera, ui.scene, ui.camera, pal.ink, over, deep ? ui.tv : null); }
}
// ---------- the map's side of it ----------
async function blizzard(from, to) { if (calmMotion) { crt.snow.value = to; await wait(120); return; } for (let k = 0; k <= 5; k++) { crt.t.value = Math.random() * 90; crt.snow.value = from + (to - from) * k / 5; await wait(55); } crt.snow.value = to > 0.5 ? 1 : 0; }
async function leave(how, taken = null) { await blizzard(0, 1); HOST.postMessage({ fight: how, hp: duel.hp, things: taken ? [...bag.kinds(), taken] : bag.kinds(), taken, time: duel.time, spent: duel.used() }, location.origin); awake = false; }
if (HOST) addEventListener('message', async (e) => {
  if (e.source !== HOST || e.origin !== location.origin) return; if (e.data.fx) { look(null, chosenFx(e.data.fx)); return; }      // the switches turned in Settings on the map
  if (e.data.arm) return void stage.arm(e.data.arm);      // he has taken another weapon on the map: it is drawn into his hand before the next fight
  if (!e.data.foe) return; const { foe: id, hp, things, kit: worn = [], spent = [], sneak = false, first = false, gun = FIRST_GUN, master = false, seed } = e.data; map = e.data.map || 0;
  for (;;) try { await stage.ready(id); break; } catch { await wait(1500); }      // a foe of the nine met for the first time (newscenes.js: read late): the snow stays on till his sheets have come, and with the net gone they are asked for until it is back
  ready(); ranks.hide(); stage.hat.g.visible = false; aside.to = aside.x = away.to = away.x = 0; s.next = null; begin(id, hp, things, worn, spent, sneak, gun, { master, seed, first }); if (!awake) { awake = true; last = performance.now(); requestAnimationFrame(frame); } await Promise.race([stage.arm(gun), wait(1500)]); await blizzard(1, 0); opened(); if (master) { sounds.play('foe'); say('boss', 700); } if (!stage.boss) shutter();      // `master`: he waited behind the door of the map (../cel-walk/carry.js), and it is shouted before his name
});
if (!HOST && !stage.boss) shutter();      // a fight opened by its own address (?kit=camera)
if (Q.has('end')) (async () => { for (;;) { await fallen.show(sounds.play); fallen.hide(); } })();      // ?end: the end of a run by itself
requestAnimationFrame(frame); HOST?.postMessage({ fight: 'ready' }, location.origin);
window.fight = { dodge, bounce, drums, hints, lessons, sign: moment, kit, drink, loot, shove, enterMap: (n) => { map = n; }, grown, enter, SCENES, SAY, ranks, fallen, downMe, AT, lean: (v) => { lean = v; }, s, get duel() { return duel; }, shoot, throwThing, duck, cool, bag, hero, foe, stage, ui, set, look, show, tv: () => channel, telly, fx: () => look.f };
window.sketchReady = true; arrived(); window.clipStep = () => {};
