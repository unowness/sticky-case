// The fight's rules and numbers, with nothing drawn: battle.js plays what they answer, duel.mjs lets bots play whole runs by the thousand.
// A turn is one move of the sleuth: a shot, a throw, a flask drunk, or a turned drum. Each move brings the foe's blow one step nearer. Coffee is quick: it costs no move.
export const FULL = 19, CHAMBERS = 6, LOAD = 3;      // his health; darts in the drum; how many of them go in on one move
// hp; `every`: moves between two blows; `blow`: what it takes; `hates`: the thing that works twice on him; `leaves`: what he always has on him
export const FOES = {
  garden: { hp: 18, every: 3, blow: 5, hates: 'flask', leaves: 'flask' },        // his ivy burns
  gate: { hp: 22, every: 4, blow: 7, hates: 'stone', leaves: 'skull' },          // glasses, a candle, a hat: all of it breaks
  clocks: { hp: 14, every: 2, blow: 3, hates: 'clock', leaves: 'clock' },        // she lives in one
  hollow: { hp: 17, every: 3, blow: 5, hates: 'skull', leaves: 'coffee' },       // she is afraid of growing old
  set: { hp: 56, every: 3, blow: 6, hates: 'stone', fury: 2, last: true },       // the last one: glass; `fury`: from half his health on he strikes sooner
};
// The same four are harder on every map of a run: health times, blow plus.
export const HARDER = [{ hp: 1, blow: 0 }, { hp: 1.3, blow: 1 }, { hp: 1.6, blow: 3 }];
// A quick tap is a sure shot. A held one is aimed: the ring closes on him in `close` ms; let go within `sharp` of that moment and
// it is a critical hit, within `fair` a common one; later the hand begins to shake and the dart only grazes him.
export const SHOT = { sure: 2, hit: 3, crit: 5, graze: 1, hold: 160, close: 760, sharp: 75, fair: 190 };
// A thing strikes as hard as it is flung; then it does what only it can do. What can be drunk is an answer too: flung or drunk, never both.
export const THINGS = {
  stone: { soft: 3, hard: 5 },                                  // nothing but weight
  skull: { soft: 1, hard: 2, fear: 2 },                         // he is frightened: his blow is so many moves further off
  flask: { soft: 1, hard: 2, burn: 3, drink: 8 },               // it burns: one point a move, for so many moves. Drunk: a third of his health, for a move
  clock: { soft: 1, hard: 2, time: 12 },                        // seconds for the run
  coffee: { soft: 2, hard: 3, free: true, drink: 4 },           // quick: thrown or drunk, his turn goes on
};
// What goes into one fight: four of his things, drawn at random and in a random order; the rest stay in his pockets till the fight is over (the owner,
// 2026-12-19: «На один бой дается только 4, и они рандомно мешаются», asked where from: «Из карманов, 4 случайных»). Four is what the foot of the fight shows:
// one under the thumb, three waiting. `rnd`: a number from 0 to 1.
export const HAND = 4;
export function deal(bag, rnd) { const rest = [...bag], hand = []; while (hand.length < HAND && rest.length) hand.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]); return { hand, rest }; }
export const KINDS = Object.keys(THINGS), START = ['stone', 'stone', 'coffee'];      // every kind; what he has at the gate of the first map
// A tap just before his blow lands: he ducks. `early`: how long before it the tap still counts, ms. Only the first tap is heard.
export const DUCK = { early: 360 };

export function aimed(ms) { if (ms < SHOT.hold) return 'sure'; const off = Math.abs(ms - SHOT.close); return off <= SHOT.sharp ? 'crit' : off <= SHOT.fair ? 'hit' : 'graze'; }

// `map`: which map of the run it is, 0 to 2
export function makeFight(id, hp = FULL, map = 0) {
  const w = FOES[id], h = w.last ? HARDER[0] : HARDER[Math.min(map, HARDER.length - 1)], f = { ...w, hp: Math.round(w.hp * h.hp), blow: w.blow + h.blow };
  const st = { id, hp, full0: f.hp, foe: f.hp, blow: f.every, burn: 0, time: 0, full: Array(CHAMBERS).fill(true), top: 0, loading: 0, moves: 0, crits: 0, banes: 0, struck: 0 };
  const hit = (v) => { st.foe = Math.max(0, st.foe - v); return v; }, twice = (kind) => (f.hates === kind ? 2 : 1);
  return Object.assign(st, {
    get hates() { return f.hates; }, get next() { return f.blow; },
    shoot(how) { if (!st.full[st.top]) return null; st.full[st.top] = false; st.top = (st.top + 1) % CHAMBERS; if (how === 'crit') st.crits++; return { how, hurt: hit(SHOT[how]) }; },
    load() { if (st.loading >= LOAD) return false; for (let n = 0; n < CHAMBERS; n++) { const k = (st.top + n) % CHAMBERS; if (!st.full[k]) { st.loading++; return st.full[k] = true; } } return false; },
    toss(kind, hard) {
      const t = THINGS[kind], x = twice(kind); if (x > 1) st.banes++; const out = { kind, twice: x > 1, free: !!t.free, hurt: hit((hard ? t.hard : t.soft) * (t.fear || t.burn || t.time ? 1 : x)) };
      if (t.fear) st.blow += out.fear = t.fear * x; if (t.burn) { st.burn += t.burn * x; out.burn = st.burn; } if (t.time) st.time += out.time = t.time * x; return out;
    },
    // the thing in his hand, used on himself: nothing happens when it cannot be drunk or he is whole
    use(kind) { const t = THINGS[kind]; if (!t?.drink || st.hp >= FULL) return null; const was = st.hp; st.hp = Math.min(FULL, st.hp + t.drink); return { kind, heal: st.hp - was, free: !!t.free }; },
    // the end of a move: the fire first, then his counter. `blow` is what he is about to take; duck() or take() answers it
    turn() { const out = {}; st.moves++; st.loading = 0; if (st.burn) { st.burn--; out.burnt = hit(1); if (!st.foe) return out; } st.blow--; if (st.blow <= 0) { out.blow = f.blow; st.blow = f.fury && st.foe <= f.hp / 2 ? f.fury : f.every; } return out; },
    take(v) { st.struck++; st.hp = Math.max(0, st.hp - v); return st.hp; },
    // How well he won, from 0 (D) to 6 (SSS): whole or beaten, how many of his moves were critical, whether he knew what the foe hates, how soon.
    // With little health left it is a close call, whatever else he did.
    rank() { const all = st.moves + 1, sharp = st.crits / all, v = Math.max(-1, 2 - st.struck) + [0.3, 0.5, 0.75].filter((k) => sharp >= k).length + (st.banes ? 1 : 0) + (all <= Math.ceil(f.hp / 4) ? 1 : 0); return Math.max(0, Math.min(st.hp <= 5 ? 1 : 6, v)); },
  });
}
// What a beaten foe offers: he may take one thing. The better he won the more there is to choose from: one, two or three. The first is always the foe's own;
// to one who is nearly done something to drink is always offered. `rnd`: a number from 0 to 1, from the run's own stream.
export const CHOICE = [1, 1, 2, 2, 3, 3, 3];
export function spoils(id, rank, hp, rnd) {
  const own = FOES[id].leaves, rest = KINDS.filter((k) => k !== own), list = [own]; while (list.length < CHOICE[rank]) list.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]);
  if (hp <= FULL / 2 && !list.some((k) => THINGS[k].drink)) list[list.length - 1] = list.length > 1 || rnd() < 0.5 ? 'flask' : 'coffee'; return list;
}
