// THE DOOR, the rule of a map since 2026-12-24 (the owner: «да, сделай дверь основной»); `?door=0` (walk.js) is the game before it. Rules and numbers, nothing drawn.
// Since the evening of that day it lets him out with all three pictures and not before, and behind it waits the boss of the map («С одним предметом надо 3 собрать на карте, потом идешь в дверь, там босс уровня,
// потом следующий уровень. И так как бы 3 уровня, в конце босс телевизор»). For half a day one picture was enough and each one carried out made the last foe weaker: that choice is gone, and so are its numbers.
// The first picture wakes the map: two foes run to the two pictures that are left and stand there, the other two stay at their camps. Between them nobody is after him («лучше расставить их чуть по точкам, а то ты не успеваешь
// собрать боеприпасы полечиться»). Nobody stands at the door any more: the fight there is the one behind it.
import { isWalkable } from '../../core/world.js';
import { findPath } from '../../core/path.js';
import { SHOTS } from './run.js';

// EVERY NUMBER of the loop, each a guess until he plays (the bots that set them: docs/concept/crawler/players.mjs; the tables: docs/decisions/2026-12.md)
export const CARRY = {
  run: 5.5,                   // m/s, how fast a woken foe runs to his post, not at him: so fast that he sees them stand there and not come
  chase: 3.2,                 // m/s, how fast he runs after him who comes near his post (4.2 m; he gives up 9 m from it: land.js). He walks 3.67
  roam: 1.2,                  // m, how far from his post he strolls (2.5 at his own camp)
  before: 2.2,                // m, how far before a picture he stands, on the way to it
  gate: 1.2,                  // m, so near the door he goes through it, once he has pressed it
  late: 1,                    // the Fake Mustache («Nobody chases you»): so many pictures are free before the map wakes for him all the same
  door: [1.6, 1.25, 2],       // m, how far from the place where he came in the door stands: the first of these that finds free ground
};

// Who walks on a map: everybody but who waits behind its door. That is one of the big ones (../clay-battle/foes.js BOSSES), who has no camp, so all four camps are held; without the nine (?foes=0) it is the country's own
// master, and his camp stands empty
export const roam = (enemies, camps, boss) => enemies.filter((e) => camps.find((c) => c.id === e.camp).place !== boss);

// The posts of a woken map, in the order in which they are manned: every picture that is not in his hands, the nearest to the door first. Its keeper
// stands before it, on the side he comes from. Whoever is left over stays at his camp.
export function posts(world, held) {
  const s = world.start, far = (q) => Math.hypot(q.x - s.x, q.z - s.z);
  return world.crystals.filter((q, k) => !held.includes(k)).sort((a, b) => far(a) - far(b)).map((q) => {
    const way = findPath(world, q.stand, s)?.points || [s]; let from = q.stand, left = CARRY.before;      // back along the way to the door, so far
    for (const p of way) { const d = Math.hypot(p.x - from.x, p.z - from.z); if (d >= left) return { x: from.x + (p.x - from.x) * left / d, z: from.z + (p.z - from.z) * left / d }; left -= d; from = p; } return { x: from.x, z: from.z };
  });
}

// Where the door stands on a map: a step or two from the place where he came in, on ground he could stand on (no tree and no rock in it),
// as far from the middle of the camps as that leaves, so that no way to a picture runs through it.
export function doorPlace(world, camps) {
  const s = world.start, mid = (k) => camps.reduce((t, q) => t + q[k], 0) / camps.length, far = (p) => Math.hypot(p.x - mid('x'), p.z - mid('z'));
  for (const d of CARRY.door) { const free = Array.from({ length: 16 }, (_, k) => ({ x: s.x + Math.sin(k * Math.PI / 8) * d, z: s.z + Math.cos(k * Math.PI / 8) * d })).filter((p) => isWalkable(world, p.x, p.z)); if (free.length) return free.reduce((a, b) => (far(b) > far(a) ? b : a)); }
  return { x: s.x, z: s.z };
}

export function makeCarry(maps = 3) {
  const c = { held: [], out: Array.from({ length: maps }, () => []), n: 0, gone: false,      // `held`: the pictures of this map in his hands; `out`: those behind the door, map by map; `gone`: he is out of this map's door, its master is beaten
    enter(n) { c.n = n; c.held = []; c.gone = false; },
    // a picture is taken; answers whether it is a new one
    take(k) { if (c.held.includes(k)) return false; c.held.push(k); return true; },
    // `hidden`: he wears the mustache
    awake: (hidden = false) => c.held.length > (hidden ? CARRY.late : 0),
    // how many are still to be found; is the door open
    left: () => SHOTS - c.held.length, full: () => c.held.length >= SHOTS,
    // the master behind the door is beaten: what he holds counts from now on; answers how many
    leave() { const n = c.held.length; if (!c.full()) return 0; c.out[c.n].push(...c.held.sort()); c.held = []; c.gone = true; return n; },
    // the time is out: what he held is lost, what is behind the door is not
    drop() { c.held = []; },
    // the page is read anew in the middle of a run (walk.js resume): `shots` is the run's record of the pictures taken, map by map; those of the maps before `n` are behind their doors, and he stands at the door of map `n` with nothing.
    // `where`: 'master', he was in the fight behind this map's door and has all three; 'last', he had left this map too (the third one, before the last fight)
    restore(shots, n, where = '') { const gone = where === 'last'; c.out = c.out.map((_, m) => (m < n + (gone ? 1 : 0) ? (shots[m] || []).flatMap((on, k) => (on ? [k] : [])) : [])); c.enter(n); c.gone = gone; if (where === 'master') c.held = Array.from({ length: SHOTS }, (_, k) => k); },
    count: () => c.out.reduce((a, l) => a + l.length, 0),
    // the map wakes: every post takes the nearest foe who is free, and he runs there by a way round the trees (core/sim.js `hurry`, `way`). Whoever is after the sleuth already stays after him.
    // `hear`: how near a foe notices him, where the Fake Mustache had made them blind to him
    wake(state, world, T, hear = 0) {
      if (hear) T.enemies.aggroRadius = hear;
      const free = state.enemies.filter((e) => !e.chasing); Object.assign(T.enemies, { wanderRadius: CARRY.roam, chaseSpeed: CARRY.chase });
      for (const p of posts(world, c.held)) {
        const e = free.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)).shift(); if (!e) return; const way = findPath(world, e, p)?.points || [p];
        Object.assign(e, { home: p, post: true, tired: false, hurry: CARRY.run, to: way[0], way: way.slice(1), heard: null, lost: false });      // `heard`, `lost`: whatever was thrown for him before (senses.js) is forgotten
      }
    },
    atGate: (hero, world) => Math.hypot(hero.x - world.start.x, hero.z - world.start.z) <= CARRY.gate,
  };
  return c;
}
