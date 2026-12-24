// CARRY IT OUT, the rule of a map since 2026-12-24 (the owner: «да, сделай дверь основной»); `?carry=0` (walk.js) is the game before it. Rules and numbers, nothing drawn.
// The owner, 2026-12-23, of what he wants from the map: «интересные бои, короткие пробежки по карте, какая-то цель». The research he asked for
// (vault, Research/30 Game systems/Dungeon Crawlers Map And Fight.md) found that this game lacks greed: to leave now or to risk more.
// So: the first picture wakes the map; he may turn back to the gate at any moment; only a picture carried out through the gate counts; each one carried out is a weak spot
// of the last foe, the television. Until 2026-12-24 all the woken foes ran at him from anywhere: «не, подойдет лучше расставить их чуть по точкам, а то ты не успеваешь собрать
// боеприпасы полечиться». Since then they run to their posts and stand there: one at the door, one at each picture he has not taken. Between the posts nobody is after him.
import { isWalkable } from '../../core/world.js';
import { findPath } from '../../core/path.js';

// EVERY NUMBER of the loop, each a guess until he plays (the bots that set them: docs/concept/crawler/players.mjs; the tables: docs/decisions/2026-12.md)
export const CARRY = {
  run: 5.5,                   // m/s, how fast a woken foe runs to his post, not at him: so fast that the way out is manned before he is back at it. At 3.2 whoever took one picture and turned round was out before anybody stood there
  chase: 3.2,                 // m/s, how fast he runs after him who comes near his post (4.2 m; he gives up 9 m from it: land.js). He walks 3.67
  roam: 1.2,                  // m, how far from his post he strolls (2.5 at his own camp)
  before: 2.2,                // m, how far before a picture he stands, on the way to it
  gate: 1.2,                  // m, so near the gate he is out, once he has pressed it
  tough: 26,                  // the last foe has so much more health than without the door (60), where all nine pictures are a must: 86
  crack: 6,                   // and each picture carried out takes so much of it before the fight begins: three leave him 68, six 50, nine 32
  late: 1,                    // the Fake Mustache («Nobody chases you»): so many pictures are free before the map wakes for him all the same
  door: [1.6, 1.25, 2],       // m, how far from the place where he came in the door stands: the first of these that finds free ground
};

// The posts of a woken map, in the order in which they are manned: the way out, then every picture that is not in his hands, the nearest to the door first. A picture's keeper
// stands before it, on the side he comes from. Whoever is left over stays at his camp.
export function posts(world, held) {
  const s = world.start, far = (q) => Math.hypot(q.x - s.x, q.z - s.z);
  return [{ x: s.x, z: s.z }, ...world.crystals.filter((q, k) => !held.includes(k)).sort((a, b) => far(a) - far(b)).map((q) => {
    const way = findPath(world, q.stand, s)?.points || [s]; let from = q.stand, left = CARRY.before;      // back along the way to the door, so far
    for (const p of way) { const d = Math.hypot(p.x - from.x, p.z - from.z); if (d >= left) return { x: from.x + (p.x - from.x) * left / d, z: from.z + (p.z - from.z) * left / d }; left -= d; from = p; } return { x: from.x, z: from.z };
  })];
}

// Where the door stands on a map: a step or two from the place where he came in, on ground he could stand on (no tree and no rock in it),
// as far from the middle of the camps as that leaves, so that no way to a picture runs through it.
export function doorPlace(world, camps) {
  const s = world.start, mid = (k) => camps.reduce((t, q) => t + q[k], 0) / camps.length, far = (p) => Math.hypot(p.x - mid('x'), p.z - mid('z'));
  for (const d of CARRY.door) { const free = Array.from({ length: 16 }, (_, k) => ({ x: s.x + Math.sin(k * Math.PI / 8) * d, z: s.z + Math.cos(k * Math.PI / 8) * d })).filter((p) => isWalkable(world, p.x, p.z)); if (free.length) return free.reduce((a, b) => (far(b) > far(a) ? b : a)); }
  return { x: s.x, z: s.z };
}

export function makeCarry(maps = 3) {
  const c = { held: [], out: Array.from({ length: maps }, () => []), n: 0, gone: false,      // `held`: the pictures of this map in his hands; `out`: those behind the gate, map by map; `gone`: he is out of this map's door
    enter(n) { c.n = n; c.held = []; c.gone = false; },
    // a picture is taken; answers whether it is a new one
    take(k) { if (c.held.includes(k)) return false; c.held.push(k); return true; },
    // `hidden`: he wears the mustache
    awake: (hidden = false) => c.held.length > (hidden ? CARRY.late : 0),
    // through the gate: what he holds counts from now on; answers how many
    leave() { const n = c.held.length; if (!n) return 0; c.out[c.n].push(...c.held.sort()); c.held = []; c.gone = true; return n; },
    // the time is out: what he held is lost, what is behind the gate is not
    drop() { c.held = []; },
    // the page is read anew in the middle of a run (walk.js resume): `shots` is the run's record of the pictures taken, map by map; those of the maps before `n` are behind the gate, and he stands at the gate of map `n` with nothing; `gone`: he had left map `n` too (the last one, before the last fight)
    restore(shots, n, gone = false) { c.out = c.out.map((_, m) => (m < n + (gone ? 1 : 0) ? (shots[m] || []).flatMap((on, k) => (on ? [k] : [])) : [])); c.enter(n); c.gone = gone; },
    count: () => c.out.reduce((a, l) => a + l.length, 0),
    // what the last fight is told (../clay-battle/rules.js makeFight): how much tougher he is in this draft, and what the evidence took of him
    last: () => ({ tough: CARRY.tough, weak: c.count() * CARRY.crack }),
    // the map wakes: every post takes the nearest foe who is free, and he runs there by a way round the trees (core/sim.js `hurry`, `way`). Whoever is after the sleuth already stays after him.
    // `hear`: how near a foe notices him, where the Fake Mustache had made them blind to him
    wake(state, world, T, hear = 0) {
      if (hear) T.enemies.aggroRadius = hear;
      const free = state.enemies.filter((e) => !e.chasing); Object.assign(T.enemies, { wanderRadius: CARRY.roam, chaseSpeed: CARRY.chase });
      for (const p of posts(world, c.held)) {
        const e = free.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)).shift(); if (!e) return; const way = findPath(world, e, p)?.points || [p];
        Object.assign(e, { home: p, post: true, tired: false, hurry: CARRY.run, to: way[0], way: way.slice(1) });
      }
    },
    atGate: (hero, world) => Math.hypot(hero.x - world.start.x, hero.z - world.start.z) <= CARRY.gate,
  };
  return c;
}
