// The fight, by ticks, as in old roguelikes: nothing moves until the hero acts, and every action is one tick. After
// the hero's action the world takes its tick: the foe's counter runs down, and at zero it strikes, then starts again.
// The counter is shown before it lands, so the player can see the next blow coming.
//
// Always one on one (owner: «мы всегда теперь 1 на 1 в обновленной концепции деремся»): a party's foes step up one at a
// time in a fixed order; the ones still to come wait, their counters still, and are shown as shadows on the wall behind
// the current foe, so the player can plan for the next one. When a foe falls, the tick is spent by the next stepping up.
//
// The hero's actions (owner: «когда мы на левую часть экрана, это удар рукой, когда на правую, это выстрел»):
//   hand    the left: a punch when the foe is close; a thrown stone while it is still walking out of the wall (owner:
//           «иногда вместо удара кулаком будет бросание камня»). Each earns an action point.
//   aim     the right: costs action points and a dart; opens the shooting booth over the foe's shadow (the owner,
//           sheets 845 and 848): a tin rides one lane of the grid at a time, the lane random, and `fire` shoots the
//           cell under it, its number the damage. One shot per opening; the last lane run fires it on its own. The lens
//           (or an eye): a critical hit; 3 and more: a hit that puts the foe's blow off; 1-2: a graze; the hat (0): no
//           harm; off the shadow: a miss.
//   dart    the simple interface of the look acid (the owner: «Интерфейс должен быть иммерсивным и
//           игровым, но простым»): a tap on a part of the foe sends a dart into that part, no booth; costs what a shot
//           costs. The part sets the grade (TUNING.fight.parts): the lens a critical hit, the coat a hit that puts the
//           blow off, the shears a graze, the hat no harm.
//   reload  six darts back in the cylinder, one tick
//   potion  heals the hero, one tick
//   bomb    thrown at the foe, one tick
// Action points and darts carry from one foe to the next within a fight: what to save for the next shadow is the choice.
// A short lock after each tick keeps the blows readable; a tap during it is kept and played when it ends. A hero who
// waits longer than TUNING.fight.idleTickMs loses a tick: the brawl does not wait forever.
// Every number is in TUNING.fight and TUNING.enemies.kinds. Chance comes from the fight's own seeded stream.

import { TUNING } from './tuning.js';
import { stream } from './rng.js';
import { gridOf, shotAt, laneRun, tinAt, aimWindowMs, rollRoulette, throwLanding, throwGrade } from './target.js';

export function startBattle(state, camp, T = TUNING) {
  const lead = state.enemies.find((e) => e.camp === camp);
  const party = (lead && (lead.party || [lead.kind])) || [];
  state.battleCount = (state.battleCount || 0) + 1;
  const F = T.fight;
  state.battle = {
    camp,
    number: state.battleCount,
    rng: stream(state.seed, 'battle.' + state.battleCount),
    // In the order they step up; only the first is fighting, the rest wait with their counters still.
    foes: party.map((name, k) => {
      const kind = T.enemies.kinds[name];
      return { id: `${camp}-${k}`, kind: name, name: kind.name, hp: kind.hp, maxHp: kind.hp, period: kind.period, counter: kind.first,
        far: kind.approach || 0 }; // ticks it takes to walk out of the wall: it cannot strike yet, a stone can reach it
    }),
    phase: 'fight',    // fight | won | lost
    ap: F.apStart, apMax: F.apMax,
    darts: Math.min(F.cylinder, state.darts ?? F.cylinder),
    tick: 0,
    lock: 0,           // seconds until the next action may resolve
    pending: null,     // the one action kept while locked
    aim: null,         // { t, mode, roll } while the target is open: seconds since it opened, 'hand' or 'auto', the roulette
    misses: 0,         // shots missed in a row (the roulette's guard)
    hand: 'stone',     // what the second hand holds to throw
    throwing: null,    // { t } while the hand is held: seconds since
    release: null,     // where a let-go throw flies, kept while it waits for the lock
    windup: null,      // { foe, left } while a heavy blow is held before it lands
    idle: 0,           // seconds since the hero last acted
    line: '',
  };
  state.mode = 'battle';
  state.goal = null;
  state.hero.path = [];
  state.events.push({ type: 'battleStart', camp });
  return state.battle;
}

// Every line the fight says: kept as the last one (`b.line`, which the halves' strip reads) and sent as an event, so two
// lines in one tick (the hero's beat, then the foe's answer, or a fall and the next foe stepping up) both reach the
// interface, in order (sheet 920: the simple interface's strip queues them).
export function say(state, text) {
  state.battle.line = text;
  state.events.push({ type: 'line', text });
}

const roll = (rng, [a, b]) => a + Math.floor(rng.next() * (b - a + 1));
export const aliveFoes = (b) => b.foes.filter((f) => f.hp > 0);
// The foe being fought now; the ones after it are the shadows on the wall.
export const currentFoe = (b) => aliveFoes(b)[0] || null;
export const waitingFoes = (b) => aliveFoes(b).slice(1);

// Can the hero do this now? Returns '' when yes, else why not (for the interface).
export function cannot(state, action, T = TUNING) {
  const b = state.battle, F = T.fight;
  if (!b || b.phase !== 'fight') return 'over';
  if (action === 'fire') return b.aim && b.aim.mode === 'hand' ? '' : 'none';
  if (b.aim) return 'aiming';
  if (action === 'hold' && b.throwing) return 'holding';
  if (action === 'aim' || action === 'dart') {
    if (!b.darts) return 'empty';
    if (b.ap < F.shotCost) return 'points';
  }
  if (action === 'reload' && b.darts >= F.cylinder) return 'full';
  if (action === 'potion' && !state.items.potion) return 'none';
  if (action === 'bomb' && !state.items.bomb) return 'none';
  if (action === 'potion' && state.hero.hp >= state.hero.maxHp) return 'healthy';
  return '';
}

// The hero's action. While the last tick is still playing out, it is kept and played when the lock ends.
// `cmd` carries what an action needs: the target's mode for 'aim' and 'aimMode', the spin for 'throw'.
export function heroAct(state, action, T = TUNING, cmd = {}) {
  const b = state.battle;
  if (!b || b.phase !== 'fight') return false;
  if (action === 'aimMode') { if (b.aim) setAimMode(state, cmd.mode, T); return true; }
  if (action === 'fire') { if (b.aim && b.aim.mode === 'hand') { fire(state, T); return true; } return false; }
  if (b.aim) return false;
  // The throw: holding starts the swing at once, even while the last tick plays; letting go fixes where it flies.
  if (action === 'hold') {
    if (cannot(state, 'hold', T)) return false;
    b.throwing = { t: 0 };
    b.idle = 0;
    state.events.push({ type: 'throwHold', item: b.hand });
    return true;
  }
  if (action === 'throw') {
    if (!b.throwing) return false;
    b.release = throwLanding(b.throwing.t, cmd.spin, T);
    b.throwing = null;
  } else if (b.throwing) return false;
  if (b.lock > 0 || b.windup) { b.pending = action; b.pendingMode = cmd.mode; b.pendingPart = cmd.part; return true; } // kept, played when the blow and the lock are over
  return resolve(state, action, T, cmd.mode, cmd.part);
}

const NAMES = { stone: 'STONE', cup: 'COFFEE CUP', baseball: 'BASEBALL', skull: 'LITTLE SKULL', clock: 'ALARM CLOCK' };

function setAimMode(state, mode, T) {
  const b = state.battle, aim = b.aim;
  if (!aim || (mode !== 'hand' && mode !== 'auto') || aim.mode === mode) return;
  aim.mode = mode;
  aim.t = 0;
  aim.roll = mode === 'auto' ? rollRoulette(gridOf(currentFoe(b).kind, T), b.rng, b.misses, T) : null;
  state.events.push({ type: 'aimMode', mode });
}

function resolve(state, action, T, mode, part) {
  const b = state.battle, F = T.fight, hero = state.hero;
  const why = cannot(state, action, T);
  if (why) { state.events.push({ type: 'refused', action, why }); return false; }
  const foe = currentFoe(b);
  if (action === 'hand') action = foe.far > 0 ? 'stone' : 'punch';
  if (action === 'aim') {
    // The target opens; the tick is taken when the dart flies.
    b.ap -= F.shotCost;
    b.darts--;
    const grid = gridOf(foe.kind, T), auto = mode === 'auto';
    b.aim = { t: 0, mode: auto ? 'auto' : 'hand', run: laneRun(grid, b.rng, T), roll: auto ? rollRoulette(grid, b.rng, b.misses, T) : null };
    b.idle = 0;
    state.events.push({ type: 'aimOpen' });
    return true;
  }
  if (action === 'throw') return throwIt(state, foe, T);
  if (action === 'dart') return dartAt(state, foe, part, T);
  if (action === 'stone') {
    const dmg = roll(b.rng, F.stone);
    foe.hp = Math.max(0, foe.hp - dmg);
    b.ap = Math.min(b.apMax, b.ap + F.punchGain);
    say(state, `A STONE: ${foe.name} −${dmg}.`);
    state.events.push({ type: 'hit', who: foe.id, amount: dmg, by: 'stone' });
  } else if (action === 'punch') {
    const dmg = roll(b.rng, F.punch);
    foe.hp = Math.max(0, foe.hp - dmg);
    b.ap = Math.min(b.apMax, b.ap + F.punchGain);
    say(state, `LEFT HAND: ${foe.name} −${dmg}.`);
    state.events.push({ type: 'hit', who: foe.id, amount: dmg, by: 'punch' });
  } else if (action === 'reload') {
    b.darts = F.cylinder;
    say(state, 'SIX DARTS IN THE CYLINDER.');
    state.events.push({ type: 'reload' });
  } else if (action === 'potion') {
    state.items.potion--;
    const before = hero.hp;
    hero.hp = Math.min(hero.maxHp, hero.hp + F.potion);
    say(state, `A POTION: +${hero.hp - before}.`);
    state.events.push({ type: 'heal', who: 'hero', amount: hero.hp - before });
  } else if (action === 'bomb') {
    state.items.bomb--;
    const dmg = roll(b.rng, F.bomb);
    foe.hp = Math.max(0, foe.hp - dmg);
    state.events.push({ type: 'hit', who: foe.id, amount: dmg, by: 'bomb' });
    say(state, `THE BOMB BURSTS ON ${foe.name}: −${dmg}.`);
  } else return false;
  return afterAction(state, foe, T);
}

// The dart flies into the cell under the tin (by hand), or where the roulette landed (auto); the last lane run out fires
// it too. The number printed on the cell is the damage.
function fire(state, T) {
  const b = state.battle, F = T.fight, foe = currentFoe(b), grid = gridOf(foe.kind, T);
  const cell = b.aim.mode === 'auto' ? b.aim.roll.land : tinAt(b.aim.run, b.aim.t, grid, T);
  const { damage, grade, zone } = shotAt(grid, cell.i, cell.row);
  const at = { x: grid.x0 + (cell.i + 0.5) * grid.cell, y: grid.y0 + (cell.row + 0.5) * grid.cell };
  const where = { x: at.x, y: at.y, cell: { i: cell.i, row: cell.row }, zone };
  b.aim = null;
  b.misses = grade === 'miss' ? b.misses + 1 : 0;
  if (grade === 'miss') {
    say(state, 'THE DART FLIES WIDE.');
    state.events.push({ type: 'miss', who: foe.id, by: 'shot', ...where });
  } else {
    foe.hp = Math.max(0, foe.hp - damage);
    if (grade === 'crit' || grade === 'hit') foe.counter += F.shotDelay;
    say(state, grade === 'crit' ? `CRITICAL! ${foe.name} −${damage}.` : grade === 'hat' ? `THE DART KNOCKS ${foe.name}'S HAT. NO HARM.`
      : grade === 'graze' ? `A GRAZE: ${foe.name} −${damage}.` : `A DART PINS ${foe.name}: −${damage}, ITS BLOW PUT OFF.`);
    state.events.push({ type: 'hit', who: foe.id, amount: damage, by: 'shot', grade, ...where });
  }
  afterAction(state, foe, T);
}

// A dart sent by hand into a part of the foe (the simple interface): the part is the grade, the grade the damage.
function dartAt(state, foe, part, T) {
  const b = state.battle, F = T.fight, P = F.parts[part] || F.parts.coat, name = part in F.parts ? part : 'coat';
  b.ap -= F.shotCost;
  b.darts--;
  b.misses = 0;
  const damage = roll(b.rng, P.damage);
  foe.hp = Math.max(0, foe.hp - damage);
  if (P.grade === 'crit' || P.grade === 'hit') foe.counter += F.shotDelay;
  say(state, P.grade === 'crit' ? `IN THE LENS! ${foe.name} −${damage}.` : P.grade === 'hat' ? `THE DART KNOCKS ${foe.name}'S HAT. NO HARM.`
    : P.grade === 'graze' ? `THE DART RINGS OFF THE SHEARS: −${damage}.` : `A DART PINS ${foe.name}: −${damage}, ITS BLOW PUT OFF.`);
  state.events.push({ type: 'hit', who: foe.id, amount: damage, by: 'shot', grade: P.grade, part: name });
  return afterAction(state, foe, T);
}

// The second hand lets go: what it held flies where the swing and the spin sent it; a new thing lands in the hand.
function throwIt(state, foe, T) {
  const b = state.battle, W = T.fight.throw, item = b.hand, I = W.items[item] || W.items.stone;
  const grade = throwGrade(b.release ?? 1, item, T), name = NAMES[item] || item.toUpperCase();
  b.release = null;
  if (grade === 'miss') {
    say(state, `THE ${name} SAILS PAST ${foe.name}.`);
    state.events.push({ type: 'miss', who: foe.id, by: 'throw', item });
  } else {
    const base = roll(b.rng, I.damage), dmg = grade === 'crit' ? Math.round(base * W.critTimes) : grade === 'graze' ? Math.ceil(base / 2) : base;
    foe.hp = Math.max(0, foe.hp - dmg);
    if (grade !== 'graze' && I.delay) foe.counter += I.delay;
    b.ap = Math.min(b.apMax, b.ap + T.fight.punchGain);
    say(state, grade === 'crit' ? `DEAD ON! THE ${name}: ${foe.name} −${dmg}.` : grade === 'graze' ? `THE ${name} CLIPS ${foe.name}: −${dmg}.`
      : `THE ${name} HITS ${foe.name}: −${dmg}${I.delay && grade !== 'graze' ? ', ITS BLOW PUT OFF' : ''}.`);
    state.events.push({ type: 'hit', who: foe.id, amount: dmg, by: 'throw', grade, item });
  }
  b.hand = b.rng.chance(W.thingChance) ? b.rng.pick(W.things) : 'stone';
  if (b.hand !== 'stone') state.events.push({ type: 'inHand', item: b.hand });
  return afterAction(state, foe, T);
}

function afterAction(state, foe, T) {
  const b = state.battle;
  state.dirty = true;
  b.tick++;
  b.idle = 0;
  if (!aliveFoes(b).length) return finish(state, 'won');
  if (foe.hp <= 0) {
    // The tick goes to the next foe stepping up from the wall.
    const next = currentFoe(b);
    say(state, `${foe.name} FALLS. ${next.name} STEPS UP.`);
    state.events.push({ type: 'fall', who: foe.id }, { type: 'stepUp', who: next.id });
  } else worldTick(state, T);
  if (b.phase === 'fight' && !b.windup) b.lock = T.fight.tickMs / 1000;
  return true;
}

// The world's tick: the current foe's counter runs down; at zero it strikes and starts again. The waiting ones keep still.
// While a foe walks out of the wall, the tick brings it closer instead. A heavy foe holds its blow for a beat first
// (TUNING.enemies.kinds[].windupMs): the hero cannot act until it lands.
function worldTick(state, T) {
  const b = state.battle, foe = currentFoe(b);
  if (!foe) return;
  if (foe.far > 0) {
    foe.far--;
    state.events.push({ type: 'approach', who: foe.id, far: foe.far });
    return;
  }
  foe.counter--;
  if (foe.counter > 0) return;
  const hold = T.enemies.kinds[foe.kind].windupMs || 0;
  if (hold > 0) {
    b.windup = { foe: foe.id, left: hold / 1000 };
    say(state, `${foe.name} WINDS UP.`);
    state.events.push({ type: 'windup', who: foe.id });
    return;
  }
  strike(state, foe, T);
}

function strike(state, foe, T) {
  const b = state.battle, kind = T.enemies.kinds[foe.kind];
  const dmg = roll(b.rng, kind.attack);
  state.hero.hp = Math.max(0, state.hero.hp - dmg);
  foe.counter = foe.period;
  say(state, `${foe.name} HITS YOU: −${dmg}.`);
  state.events.push({ type: 'hit', who: 'hero', from: foe.id, amount: dmg, heavy: !!kind.windupMs });
  if (state.hero.hp <= 0) finish(state, 'lost');
}

// Driven by the fixed step: the lock runs out, then a kept action plays; a hero who waits too long loses a tick.
export function battleStep(state, dt, T = TUNING) {
  const b = state.battle;
  if (!b || b.phase !== 'fight') return;
  if (b.aim) {
    b.aim.t += dt;
    if (b.aim.mode === 'auto' ? b.aim.t >= b.aim.roll.done : b.aim.t * 1000 >= aimWindowMs(T)) fire(state, T);
    return;
  }
  if (b.throwing) {
    b.throwing.t += dt;
    b.idle = 0;
    if (b.throwing.t * 1000 >= T.fight.throw.maxHoldMs) heroAct(state, 'throw', T, { spin: 0 }); // held too long: let go
  }
  if (b.windup) {
    b.windup.left -= dt;
    if (b.windup.left <= 0) {
      const foe = b.foes.find((f) => f.id === b.windup.foe);
      b.windup = null;
      strike(state, foe, T);
      if (b.phase === 'fight') b.lock = T.fight.tickMs / 1000;
    }
    return;
  }
  if (b.lock <= 0) {
    const wait = T.fight.idleTickMs / 1000;
    if (wait > 0 && (b.idle += dt) >= wait) {
      b.idle = 0;
      b.tick++;
      state.events.push({ type: 'hesitate' });
      say(state, 'YOU HESITATE.');
      worldTick(state, T);
      if (b.phase === 'fight') b.lock = T.fight.tickMs / 1000;
    }
    return;
  }
  b.lock -= dt;
  if (b.lock <= 0 && b.pending) {
    const action = b.pending, mode = b.pendingMode, part = b.pendingPart;
    b.pending = b.pendingMode = b.pendingPart = null;
    b.lock = 0;
    resolve(state, action, T, mode, part);
  }
}

function finish(state, result) {
  const b = state.battle;
  b.phase = result;
  b.lock = 0;
  b.pending = null;
  b.aim = b.windup = b.throwing = b.release = null;
  say(state, result === 'won' ? 'THE WAY IS CLEAR.' : 'YOU FALL. YOU WAKE WHERE THE PATHS MEET.');
  state.events.push({ type: result === 'won' ? 'battleWon' : 'battleLost', camp: b.camp });
  state.dirty = true;
  return true;
}

// Leave the fight after its result is read. A win clears the camp for good (a record, Architecture 8); a loss wakes the
// hero at the start with full health, and the whole party is there again. Darts left carry over.
export function endBattle(state, world, T = TUNING) {
  const b = state.battle;
  if (!b || (b.phase !== 'won' && b.phase !== 'lost')) return false;
  state.darts = b.darts;
  if (b.phase === 'won') {
    state.defeated.add(b.camp);
    state.enemies = state.enemies.filter((e) => e.camp !== b.camp);
  } else {
    state.hero.hp = state.hero.maxHp;
    state.hero.x = state.hero.px = world.start.x;
    state.hero.z = state.hero.pz = world.start.z;
    for (const e of state.enemies) if (e.camp === b.camp) { e.x = e.px = e.home.x; e.z = e.pz = e.home.z; e.to = null; e.chasing = false; }
  }
  state.battle = null;
  state.mode = 'map';
  state.dirty = true;
  state.events.push({ type: 'battleEnd' });
  return true;
}
