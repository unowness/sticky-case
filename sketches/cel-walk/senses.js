// WHAT A FOE OF THE MAP SEES AND HEARS (the owner, sheet 1087, 2026-12-24: he took «Вещь, брошенная из кармана на карту, работает: враг уходит с поста на звук камня, часы его останавливают, череп пугает» and «Подошёл к врагу
// сзади: бой начинается с твоего удара. Подошёл в лоб: начинает он»). Rules and numbers, nothing drawn: eyes.js shows them.
// One rule for the eyes: a foe sees what lies before him and nothing else (core/sim.js `inSight`). Whoever steps into it is run after, and that fight he begins; whoever comes at him out of it strikes first.
// The Cardboard Box is no rule of its own any more: it makes that first blow heavier (../clay-battle/rules.js OPEN).
import { inSight } from '../../core/sim.js';
import { findPath } from '../../core/path.js';
import { isWalkable } from '../../core/world.js';

// EVERY NUMBER, each a guess until he plays (measured by docs/concept/crawler/players.mjs)
export const SENSES = {
  half: 1.15,                 // radians to either side of where he looks: what he sees is twice as wide. How far it goes is T.enemies.aggroRadius, 4.2 m
  reach: 9,                   // m, so near a foe is for a thing to be thrown for him; with nobody so near it only falls into the grass before the sleuth, as it did
  ears: 6,                    // m, so far from where it lands a stone is heard, a skull and a clock seen
  apart: 0.9,                 // m, between what lies on the ground
  rest: 15,                   // s, so long after it is over the same foe does not fall for a thing of the same kind again: one stone does not hold him for ever
  stone: { far: [5, 4, 3], start: 0.45, pace: 2.4, looks: 2.5, stop: 0.7 },      // m from him, the furthest that will do; he pricks up his ears, runs to it and looks at it, and stops so far before it
  clock: { far: [1.1, 1.6], holds: 5 },                                           // it lies at his feet and he stands and stares: seconds
  skull: { far: [1.1, 1.6], pace: 4.4, runs: [6, 4.5, 3], cowers: 3 },            // he runs so far from it, at that pace, and dares not come back for so long
  home: 1.5,                  // m/s, how fast he goes back
};

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), LURES = ['stone', 'clock', 'skull'], ROUND = Array.from({ length: 16 }, (_, k) => k * Math.PI / 8);
const length = (from, points) => { let d = 0, q = from; for (const p of points) { d += far(p, q); q = p; } return d; };
// may he fall for it now: a stone is nothing to one who is after the sleuth already, a clock and a skull stop him too
const minds = (e, kind) => LURES.includes(kind) && !e.heard && !(e.deaf?.[kind] > 0) && !(e.hurry && e.post) && (kind !== 'stone' || !e.chasing);

// Where a thing flies when it is thrown, or null: nobody is near enough to mind it. `foes`: those he could throw it for, the ones he sees; `lies`: what lies or stands on the ground already; `goals`: where a foe is not wanted; `hop`: m, it comes down so far short of its place (`first`) and hops there; `shown(p)`: is that place on the screen, where he sees what comes of it.
// A stone goes past the foe, to the side away from the sleuth, so that he turns his back and leaves; a skull and a clock fall at his feet, on the sleuth's side.
export function aim(world, hero, foes, kind, lies, goals = [], hop = 0, shown = () => true) {
  const near = foes.filter((e) => minds(e, kind) && far(e, hero) <= SENSES.reach).sort((a, b) => far(a, hero) - far(b, hero)), free = (p) => isWalkable(world, p.x, p.z) && lies.every((q) => far(q, p) >= SENSES.apart);
  for (const e of near) for (const d of SENSES[kind].far) {
    const me = Math.atan2(hero.x - e.x, hero.z - e.z), spots = ROUND.map((a) => ({ a, x: e.x + Math.sin(me + a) * d, z: e.z + Math.cos(me + a) * d, back: Math.cos(a) })).filter((p) => (kind === 'stone' ? p.back < 0.3 : p.back > 0.3) && free(p));
    const worth = (p) => (kind === 'stone' ? -p.back + Math.min(4, ...goals.map((g) => far(g, p))) / 4 : p.back) + (shown(p) ? 1.2 : 0); spots.sort((a, b) => worth(b) - worth(a));
    for (const p of spots) { const way = findPath(world, e, p); const l = far(p, hero) || 1; if (way && length(e, way.points) <= d * 1.5) return { x: p.x, z: p.z, first: { x: p.x - (p.x - hero.x) / l * hop, z: p.z - (p.z - hero.z) / l * hop }, foe: e }; }
  }
  return null;
}

const stand = (e, at) => { e.to = null; e.way = null; e.hurry = 0; e.wait = 1e9; e.facing = Math.atan2(at.x - e.x, at.z - e.z); };
const send = (world, e, to, pace, stop = 0) => { const way = findPath(world, e, to)?.points || []; if (stop && way.length) { const p = way.at(-1), q = way.at(-2) || e, d = far(p, q); if (d > stop) way[way.length - 1] = { x: p.x + (q.x - p.x) * stop / d, z: p.z + (q.z - p.z) * stop / d }; else way.pop(); } e.to = way[0] || null; e.way = way.slice(1); e.hurry = e.to ? pace : 0; };
// where he runs from a skull: the way that takes him furthest from it and from the sleuth
function refuge(world, e, from, hero) {
  for (const d of SENSES.skull.runs) { const all = ROUND.map((a) => ({ x: e.x + Math.sin(a) * d, z: e.z + Math.cos(a) * d })).filter((p) => isWalkable(world, p.x, p.z) && far(p, from) > d * 0.8).sort((a, b) => far(b, from) + far(b, hero) - far(a, from) - far(a, hero)); for (const p of all.slice(0, 5)) { const way = findPath(world, e, p); if (way && length(e, way.points) < d * 1.5) return p; } }
  return null;
}
// It has come down at `at`: who minds it does what he does. Answers with those who do.
export function lands(state, world, kind, at) {
  const all = state.enemies.filter((e) => minds(e, kind) && far(e, at) <= SENSES.ears); for (const e of all) {
    e.heard = { kind, at: { x: at.x, z: at.z }, step: 'starts', left: SENSES[kind].start || 0 }; e.chasing = false; stand(e, at);
    if (kind === 'clock') Object.assign(e.heard, { step: 'holds', left: SENSES.clock.holds }); if (kind !== 'stone') e.lost = true;      // `lost`: he sees nothing meanwhile (core/sim.js)
    if (kind === 'skull') { e.heard.step = 'runs'; const to = refuge(world, e, at, state.hero); if (to) send(world, e, to, SENSES.skull.pace); }
  }
  return all;
}
// a step of the world's time for all of them
export function listen(state, world, dt) {
  for (const e of state.enemies) {
    for (const k in e.deaf) e.deaf[k] = Math.max(0, e.deaf[k] - dt); const h = e.heard; if (!h) continue;
    if (e.chasing) { over(e, h.kind); continue; }      // he has seen the sleuth on his way
    h.left -= dt; const come = !e.to;
    if (h.step === 'starts' && h.left <= 0) { h.step = 'goes'; send(world, e, h.at, SENSES.stone.pace, SENSES.stone.stop); }
    else if (h.step === 'goes' && come) { h.step = 'looks'; h.left = SENSES.stone.looks; stand(e, h.at); }
    else if (h.step === 'runs' && come) { h.step = 'cowers'; h.left = SENSES.skull.cowers; const { x, z } = h.at; stand(e, { x: e.x * 2 - x, z: e.z * 2 - z }); }
    else if (['looks', 'holds', 'cowers'].includes(h.step) && h.left <= 0) { h.step = 'back'; e.lost = false; send(world, e, e.home, SENSES.home); }
    else if (h.step === 'back' && come) over(e, h.kind);
  }
}
function over(e, kind) { e.heard = null; e.lost = false; (e.deaf ??= {})[kind] = SENSES.rest; if (!e.chasing) e.wait = 0.6; }

// WHO BEGINS THE FIGHT when the two have met: the sleuth, if the foe had not seen him; else the foe. (rules.js makeFight takes it as `sneak` or `first`.)
export const opening = (e, hero, T) => (!e.chasing && !inSight(e, hero, T.enemies) ? { sneak: true } : { first: true });
