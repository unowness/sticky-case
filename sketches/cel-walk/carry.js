// CARRY IT OUT, a draft behind `?carry=1` (walk.js); without the switch nothing of it runs. Rules and numbers, nothing drawn.
// The owner, 2026-12-23, of what he wants from the map: «интересные бои, короткие пробежки по карте, какая-то цель». The research he asked for
// (vault, Research/30 Game systems/Dungeon Crawlers Map And Fight.md) found that this game lacks greed: to leave now or to risk more.
// So: the first picture wakes the map and every foe left on it runs at him, however far; he may turn back to the gate at any moment; only a
// picture carried out through the gate counts; each one carried out is a weak spot of the last foe, the television. He has not said yes to it.
import { isWalkable } from '../../core/world.js';

// EVERY NUMBER of the loop, each a guess until he plays (the bots that set them: docs/concept/crawler/players.mjs):
export const CARRY = {
  pace: [2.4, 2.8, 3.2],      // m/s, how fast a woken foe runs while he holds one, two, three pictures. He walks 3.67; 3.2 is a chase as it is today. At 3.2 from the first picture on nearly every foe caught him and there was nothing to choose (docs/concept/crawler/carry.mjs)
  gate: 1.2,                  // m, so near the gate he is out, once he has pressed it
  tough: 30,                  // the last foe has so much more health than in the plain game (60), where all nine pictures are a must: 90
  crack: 5,                   // and each picture carried out takes so much of it before the fight begins: six leave him the 60 of the plain game, nine 45, three 75. With 18 and 4 the cautious way was the best for an average hand (players.mjs)
  late: 1,                    // the Fake Mustache («Nobody chases you»): so many pictures are free before the map wakes for him all the same
  door: [1.6, 1.25, 2],       // m, how far from the place where he came in the door stands: the first of these that finds free ground
};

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
    pace: () => CARRY.pace[Math.min(c.held.length, CARRY.pace.length) - 1],
    // through the gate: what he holds counts from now on; answers how many
    leave() { const n = c.held.length; if (!n) return 0; c.out[c.n].push(...c.held.sort()); c.held = []; c.gone = true; return n; },
    // the time is out: what he held is lost, what is behind the gate is not
    drop() { c.held = []; },
    // the page is read anew in the middle of a run (walk.js resume): `shots` is the run's record of the pictures taken, map by map; those of the maps before `n` are behind the gate, and he stands at the gate of map `n` with nothing; `gone`: he had left map `n` too (the last one, before the last fight)
    restore(shots, n, gone = false) { c.out = c.out.map((_, m) => (m < n + (gone ? 1 : 0) ? (shots[m] || []).flatMap((on, k) => (on ? [k] : [])) : [])); c.enter(n); c.gone = gone; },
    count: () => c.out.reduce((a, l) => a + l.length, 0),
    // what the last fight is told (../clay-battle/rules.js makeFight): how much tougher he is in this draft, and what the evidence took of him
    last: () => ({ tough: CARRY.tough, weak: c.count() * CARRY.crack }),
    // every step of the walk while the map is awake (core/sim.js reads the flags): nobody is tired, nobody has a leash, all of them run at the pace of what he holds
    drive(state, T, hidden = false) { if (!c.awake(hidden)) return; T.enemies.leash = Infinity; T.enemies.chaseSpeed = c.pace(); for (const e of state.enemies) { e.chasing = true; e.tired = false; } },
    atGate: (hero, world) => Math.hypot(hero.x - world.start.x, hero.z - world.start.z) <= CARRY.gate,
  };
  return c;
}
