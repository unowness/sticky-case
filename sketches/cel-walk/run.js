// A run against the clock (the owner, 2026-12-16): three maps, three landscapes on each. The clock goes only while he walks; a fight
// stops it. Seconds are added in one way: a clock found in the grass and thrown at a foe. Rules and numbers, nothing drawn.
import { findPath } from '../../core/path.js';
import { isWalkable } from '../../core/world.js';

export const MAPS = ['garden', 'gate', 'hollow'], SHOTS = 3, HURRY = 15, QUICK = { s: 25, by: 1.45 };      // whose country each map is; landscapes on a map; the last seconds, when the clock is red; what a cup of coffee does on the map: so many seconds, so much faster
// The time of a map is the shortest way through its three landscapes at his pace, so many times over. guess: to be set by playing.
export const EASE = [4.6, 3.9, 3.3], SEEDS = [30, 8, 34, 6, 15, 60, 3, 10, 4];
// what lies in the grass of a map, in the order in which places are found for it: the same on every map, so that a run can be reckoned (../clay-battle/duel.mjs)
export const LYING = ['stone', 'coffee', 'stone', 'skull', 'clock', 'flask', 'stone', 'coffee', 'stone', 'clock', 'skull', 'stone', 'flask', 'coffee', 'clock', 'stone'];

// What he picks up is gone from the grass, and lies in the same place again after so many seconds of the map's clock (the owner, 2026-12-24: «Пусть они пропадают и появляются с кулдауном каким-то, да, чтобы они
// возобновлялись»). guess: the number. `things`: what lies on the map now; it stays one list, with what is away taken out of it.
export const RETURN = 20;
// What he has flung out of his own pocket (`flung`, flingTo) lies there too till he takes it again, and does not come back by itself, or one stone would make many.
export function makeGrass(things) {
  const away = [];
  return {
    take(t) { const k = things.indexOf(t); if (k < 0) return false; things.splice(k, 1); if (!t.flung) away.push({ t, left: RETURN }); return true; },
    // one more lies there; answers with the oldest of the flung ones if there are too many of them: it is gone, and must leave the screen
    drop(t) { things.push(t); const own = things.filter((q) => q.flung); return own.length > FLING.most ? things.splice(things.indexOf(own[0]), 1)[0] : null; },
    // answers with those that lie there again
    tick(dt) { const back = []; for (const a of [...away]) if ((a.left -= dt) <= 0) { away.splice(away.indexOf(a), 1); things.push(a.t); back.push(a.t); } return back; },
  };
}

// A thing tapped in its pocket on the map flies out of it (the owner, 2026-12-24: «когда по камням или черепкам на карте нажимаешь, то надо, чтобы ты их выкидывал»). It harms nobody; what it does to a foe who is near: senses.js. guess: the numbers
export const FLING = { far: 2.2, lead: 0.4, apart: 0.9, hop: 0.55, most: 12 };      // m ahead of him; the seconds it is in the air, for he may be walking; how far from whatever else lies there, m; how far it still hops from where it came down, m; so many of them lie on a map at once
// Where it comes to rest and where it first comes down (`first`): ahead of him, else as near to that way as there is free ground he can walk to, else at his feet. `hero`: x, z, facing, `pace` (0 when he stands); `taken`: what lies or stands there already
export function flingTo(world, hero, taken) {
  const far = FLING.far + (hero.pace || 0) * FLING.lead, free = (p) => isWalkable(world, p.x, p.z) && taken.every((q) => Math.hypot(q.x - p.x, q.z - p.z) >= FLING.apart) && findPath(world, hero, p);
  for (const d of [far, far * 0.7, far * 0.45]) for (const a of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.9, -1.9, 2.5, -2.5, Math.PI]) {
    const x = Math.sin(hero.facing + a), z = Math.cos(hero.facing + a), p = { x: hero.x + x * d, z: hero.z + z * d }; if (free(p)) return { ...p, first: { x: p.x - x * FLING.hop, z: p.z - z * FLING.hop } };
  }
  return { x: hero.x, z: hero.z, first: { x: hero.x, z: hero.z } };
}

// the shortest way through the three: its length, m, and the corners of it
export function tour(world) {
  const c = world.crystals.map((q) => q.stand), way = (a, b) => { const r = findPath(world, a, b), points = [a, ...(r ? r.points : [b])]; let d = 0; points.forEach((p, k) => { if (k) d += Math.hypot(p.x - points[k - 1].x, p.z - points[k - 1].z); }); return { d, points }; };
  return [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(([i, j, k]) => [way(world.start, c[i]), way(c[i], c[j]), way(c[j], c[k])]).map((l) => ({ d: l.reduce((t, w) => t + w.d, 0), points: l.flatMap((w) => w.points) })).reduce((a, b) => (b.d < a.d ? b : a));
}
export const shortest = (world, speed) => tour(world).d / speed;
// what is on the nine pictures (cut_evidence.py); each plays with a famous scene: a shower, a hole in a door, a bicycle before the moon, a game of chess with
// Death, the unmasking of a ghost, a shadow on the stairs, birds behind a bench, a twist contest, and the sofa of those who watch
export const HEADLINES = { garden: ['Spring Shower', 'Hedge Row', 'Home Video'], gate: ['Stale Mate', 'Cover Story', 'Night Shift'], hollow: ['Bird Watch', 'Twist Ending', 'Prime Time'] };
// Which of the nine lands a new run begins with. `seen`: those the last runs began with, the latest last. All nine come before one comes twice, and never one twice in a row
// (until 2026-12-24 every launch of the game began with the first: the same map and the same three trinkets). `rnd`: a number from 0 to 1.
export function nextStart(seen, rnd) {
  const fresh = SEEDS.filter((s) => !seen.includes(s)), from = fresh.length ? fresh : SEEDS.filter((s) => s !== seen.at(-1)), seed = from[Math.floor(rnd() * from.length)];
  return { seed, seen: fresh.length ? [...seen, seed] : [seed] };
}
export const clockFace = (s) => { const n = Math.max(0, Math.ceil(s)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };

// `luck`: the run's own number beside the land's, so that the same land does not always offer the same trinkets and weapons; 0 for a run asked for by its number (`?seed=`), which is always the same
export function makeRun(seed, luck = 0) {
  const at = Math.max(0, SEEDS.indexOf(seed)), r = { seed, luck, n: 0, spent: 0, left: 0, entry: 0, going: false, shots: MAPS.map(() => Array(SHOTS).fill(false)) };
  return Object.assign(r, {
    seedOf: (n) => (SEEDS.includes(seed) ? SEEDS[(at + n) % SEEDS.length] : seed + n), base: () => MAPS[r.n % MAPS.length],
    // a map begins: what was left of the last one is carried over
    open(world, speed) { r.entry = r.left + Math.round(shortest(world, speed) * EASE[r.n]); r.left = r.entry; r.going = false; },
    again() { r.left = r.entry; r.going = false; r.shots[r.n].fill(false); },
    tick(dt) { if (!r.going) return null; r.spent += dt; const was = Math.ceil(r.left); r.left = Math.max(0, r.left - dt); return r.left <= 0 ? 'over' : Math.ceil(r.left) !== was ? 'second' : null; },
    shot(k) { const first = !r.shots[r.n][k]; r.shots[r.n][k] = true; return first; },
    full: () => r.shots[r.n].every(Boolean), last: () => r.n === MAPS.length - 1, next() { r.n++; },
  });
}
