// The game's state and its fixed step. Input arrives as commands, read on the step they arrive (kit feel.md);
// drawing reads this state and never writes it (AGENTS.md, Architecture 1).

import { TUNING } from './tuning.js';
import { findPath, clearLine } from './path.js';
import { standHeight, isWalkable, nearestOpen } from './world.js';
import { stream } from './rng.js';
import { startBattle, heroAct, battleStep, endBattle, say } from './battle.js';

export const STEP = 1 / 60;

export function makeState(world, saved = null, T = TUNING) {
  let x = world.start.x, z = world.start.z;
  if (saved && saved.seed === world.seed && isWalkable(world, saved.hero.x, saved.hero.z)) ({ x, z } = saved.hero);
  const y = standHeight(world, x, z);
  return {
    seed: world.seed,
    tick: 0,
    t: 0,                 // world time, s: pauses while a window is open
    mode: 'map',          // map | poi | battle
    hero: {
      x, z, y, px: x, pz: z, py: y,
      facing: Math.PI * 0.25, path: [], walked: 0, moving: false,
      hp: saved ? saved.hero.hp : T.hero.maxHp, maxHp: T.hero.maxHp,
    },
    goal: null,           // { kind: 'poi' | 'enemy', id } while walking to something
    marker: null,         // the finger's mark on the ground: { x, z, at, ok }
    poi: null,            // the open picture: { id, at }
    seen: new Set(saved ? saved.seen : []),
    defeated: new Set(saved ? saved.defeated : []),
    items: { ...T.items, ...(saved ? saved.items : {}) },
    darts: saved && saved.darts !== undefined ? saved.darts : T.fight.cylinder,
    enemies: spawnEnemies(world, saved ? saved.defeated : [], T),
    battle: null,
    battleCount: 0,
    wander: stream(world.seed, 'enemies.wander'),
    events: [],           // what happened this step, for sound and windows; cleared every step
    dirty: false,         // the save should be written
  };
}

// The parties of every camp not yet cleared, each standing at its camp.
function spawnEnemies(world, defeated, T) {
  const out = [];
  const r = stream(world.seed, 'enemies.spawn');
  for (const camp of world.camps) {
    if (defeated.includes(camp.id)) continue;
    // One figure on the map per party: its first foe. The rest are met in the fight, and seen there as shadows.
    const party = camp.group.slice(0, T.enemies.maxParty), spot = nearestOpen(world, camp.x, camp.z);
    out.push({ id: `${camp.id}-0`, camp: camp.id, kind: party[0], party, x: spot.x, z: spot.z, px: spot.x, pz: spot.z,
      home: { x: camp.x, z: camp.z }, to: null, wait: r.range(0.5, 2.5), facing: r.range(0, 6.28) });
  }
  return out;
}

// What a foe sees: whoever is nearer than `aggroRadius`, all round him, or, with `sight`, so many radians to either side of where he looks. `lost`: something else holds him, and he sees nothing.
export function inSight(e, who, E) {
  const dx = who.x - e.x, dz = who.z - e.z, d = Math.hypot(dx, dz);
  return !e.lost && d < E.aggroRadius && (!E.sight || dx * Math.sin(e.facing) + dz * Math.cos(e.facing) >= d * Math.cos(E.sight));
}

function wanderEnemies(state, world, dt, T) {
  const r = state.wander;
  const hero = state.hero, E = T.enemies;
  for (const e of state.enemies) {
    e.px = e.x; e.pz = e.z;
    // The chase: an aggressive foe that sees the hero close runs at him, a little slower than he walks, and gives up
    // past its leash. Caught means a fight with its whole party.
    const kind = E.kinds[e.kind], toHero = Math.hypot(hero.x - e.x, hero.z - e.z), fromHome = Math.hypot(e.x - e.home.x, e.z - e.home.z);
    if (e.tired && fromHome < E.leash * 0.5) e.tired = false;      // he gave up: he goes half of the way home before he looks round again, else he would tremble at the end of his leash
    if (kind.aggressive && !e.chasing && !e.tired && fromHome < E.leash && inSight(e, hero, E)) { e.chasing = true; e.way = null; e.hurry = 0; state.events.push({ type: 'chase', id: e.id }); }
    if (e.chasing) {
      if (fromHome > E.leash) { e.chasing = false; e.tired = true; e.to = { x: e.home.x, z: e.home.z }; continue; }
      if (toHero < E.catchRadius) { startBattle(state, e.camp, T); return; }
      let goal = hero;
      if (!clearLine(world, e, hero, 0.15)) {
        const route = findPath(world, e, hero);
        goal = route && route.points.length ? route.points[0] : null;
      }
      if (!goal) continue;
      const dx = goal.x - e.x, dz = goal.z - e.z, d = Math.hypot(dx, dz), stepLen = E.chaseSpeed * dt;
      if (d < 1e-6) continue;
      e.facing = Math.atan2(dx, dz);
      e.x += (dx / d) * Math.min(d, stepLen); e.z += (dz / d) * Math.min(d, stepLen);
      continue;
    }
    if (!e.to) {
      e.wait -= dt;
      if (e.wait > 0) continue;
      const a = r.range(0, Math.PI * 2), d = r.range(0.5, T.enemies.wanderRadius);
      const to = { x: e.home.x + Math.cos(a) * d, z: e.home.z + Math.sin(a) * d };
      if (isWalkable(world, to.x, to.z) && clearLine(world, e, to, 0.2)) e.to = to;
      else e.wait = 0.3;
      continue;
    }
    const dx = e.to.x - e.x, dz = e.to.z - e.z, dist = Math.hypot(dx, dz), stepLen = (e.hurry || T.enemies.wanderSpeed) * dt;      // `hurry`, `way`: sent to a post (sketches/cel-walk/carry.js), at a run and by the corners of a way
    e.facing = Math.atan2(dx, dz);
    if (dist <= stepLen) { e.x = e.to.x; e.z = e.to.z; e.to = e.way?.shift() || null; if (!e.to) { e.hurry = 0; e.wait = r.range(1, 3.5); } }
    else { e.x += (dx / dist) * stepLen; e.z += (dz / dist) * stepLen; }
  }
}

function walkTo(state, world, x, z) {
  const hero = state.hero;
  const route = findPath(world, hero, { x, z });
  state.marker = { x: route ? route.end.x : x, z: route ? route.end.z : z, at: state.t, ok: !!route };
  hero.path = route ? route.points : [];
  return !!route;
}

const commands = {
  tapGround(state, world, cmd) {
    if (state.mode !== 'map') return;
    state.goal = null;
    walkTo(state, world, cmd.x, cmd.z);
  },
  tapCrystal(state, world, cmd) {
    if (state.mode !== 'map') return;
    const crystal = world.crystals.find((c) => c.id === cmd.id);
    if (!crystal) return;
    state.goal = { kind: 'poi', id: crystal.id };
    walkTo(state, world, crystal.stand.x, crystal.stand.z);
  },
  tapEnemy(state, world, cmd) {
    if (state.mode !== 'map') return;
    const e = state.enemies.find((k) => k.id === cmd.id);
    if (!e) return;
    state.goal = { kind: 'enemy', id: e.id, replan: 0.5 };
    walkTo(state, world, e.x, e.z);
  },
  battle(state, world, cmd, T) {
    if (state.mode === 'battle') heroAct(state, cmd.action, T, cmd);
  },
  battleEnd(state, world, cmd, T) {
    if (state.mode === 'battle') endBattle(state, world, T);
  },
  // ?at=battle / ?at=lose: a fight with the first camp at once, or its loss screen (debug switches, kit check.md);
  // `full`: with the action points full, for ?at=aim and ?at=throw.
  openBattle(state, world, cmd, T) {
    const e = state.enemies[0];
    if (!e) return;
    startBattle(state, e.camp, T);
    if (cmd.full) state.battle.ap = state.battle.apMax;
    if (cmd.lose) { state.hero.hp = 0; state.battle.phase = 'lost'; say(state, 'YOU FALL. YOU WAKE WHERE THE PATHS MEET.'); }
  },
  // ?at=poi: open a picture at once, as if the hero had walked there (a debug switch, kit check.md).
  openPoi(state, world, cmd) {
    const c = world.crystals.find((k) => k.id === cmd.id) || world.crystals[0];
    state.goal = { kind: 'poi', id: c.id };
    state.hero.x = state.hero.px = c.stand.x;
    state.hero.z = state.hero.pz = c.stand.z;
    state.hero.path = [];
  },
  close(state) {
    if (state.mode === 'poi') {
      state.mode = 'map';
      state.events.push({ type: 'poiClose', id: state.poi.id });
      state.poi = null;
    }
  },
};

function moveHero(state, world, dt, T) {
  const hero = state.hero;
  let budget = T.hero.speed * dt;
  hero.moving = hero.path.length > 0;
  while (budget > 0 && hero.path.length) {
    const p = hero.path[0];
    const dx = p.x - hero.x, dz = p.z - hero.z, d = Math.hypot(dx, dz);
    if (d > 1e-4) {
      const want = Math.atan2(dx, dz);
      let turn = Math.atan2(Math.sin(want - hero.facing), Math.cos(want - hero.facing));
      const most = T.hero.turnRate * dt;
      hero.facing += Math.max(-most, Math.min(most, turn));
    }
    if (d <= budget) {
      hero.x = p.x; hero.z = p.z; budget -= d; hero.walked += d;
      hero.path.shift();
    } else {
      hero.x += (dx / d) * budget; hero.z += (dz / d) * budget; hero.walked += budget;
      budget = 0;
    }
  }
  hero.y = standHeight(world, hero.x, hero.z);
  if (hero.moving && !hero.path.length) state.dirty = true;
}

function reachGoal(state, world, T) {
  const goal = state.goal, hero = state.hero;
  if (!goal) return;
  if (goal.kind === 'poi') {
    const c = world.crystals.find((k) => k.id === goal.id);
    const near = Math.hypot(c.x - hero.x, c.z - hero.z) <= T.poi.reach || Math.hypot(c.stand.x - hero.x, c.stand.z - hero.z) < 0.05;
    if (near) {
      hero.path = [];
      state.goal = null;
      state.mode = 'poi';
      state.poi = { id: c.id, at: state.t };
      const first = !state.seen.has(c.id);
      if (T.poi.rest) hero.hp = hero.maxHp; // guess: a crystal is a place to rest
      state.seen.add(c.id);
      state.dirty = true;
      state.events.push({ type: 'poiOpen', id: c.id, first });
    } else if (!hero.path.length) {
      state.goal = null; // the walk ended without reaching it
    }
  }
  if (goal.kind === 'enemy') {
    const e = state.enemies.find((k) => k.id === goal.id);
    if (!e) { state.goal = null; return; }
    if (Math.hypot(e.x - hero.x, e.z - hero.z) <= T.enemies.reach) {
      startBattle(state, e.camp, T);
      return;
    }
    goal.replan -= STEP;
    if (goal.replan <= 0 || !hero.path.length) {
      goal.replan = 0.5;
      const route = findPath(world, hero, { x: e.x, z: e.z });
      hero.path = route ? route.points : [];
      if (!route) state.goal = null;
    }
  }
}

export function step(state, world, cmds, dt = STEP, T = TUNING) {
  state.events.length = 0;
  state.tick++;
  const hero = state.hero;
  hero.px = hero.x; hero.pz = hero.z; hero.py = hero.y;
  for (const cmd of cmds) commands[cmd.type]?.(state, world, cmd, T);
  if (state.mode === 'map') {
    state.t += dt;
    moveHero(state, world, dt, T);
    wanderEnemies(state, world, dt, T);
    reachGoal(state, world, T);
  } else if (state.mode === 'battle') {
    state.t += dt; // the world breathes during a fight: the wind, the foes' idle
    hero.px = hero.x; hero.pz = hero.z;
    for (const e of state.enemies) { e.px = e.x; e.pz = e.z; }
    battleStep(state, dt, T);
  }
}
