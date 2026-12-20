// The fight's rules and numbers, with nothing drawn: battle.js plays what they answer, duel.mjs lets bots play whole runs by the thousand.
// The trinkets he wears (trinkets.js) bend them: every function that a trinket touches takes `worn`, the list of their ids, and nothing else changes.
import { rulesOf } from './trinkets.js';
// A turn is one move of the sleuth: a shot, a throw, a flask drunk, or a turned drum. Each move brings the foe's blow one step nearer. Coffee is quick: it costs no move.
export const FULL = 19, CHAMBERS = 6, LOAD = 3;      // his health; darts in the drum; how many of them go in on one move
// hp; `every`: moves between two blows; `blow`: what it takes; `hates`: the thing that works twice on him; `leaves`: what he always has on him
export const FOES = {
  garden: { hp: 18, every: 3, blow: 5, hates: 'flask', leaves: 'flask' },        // his ivy burns
  gate: { hp: 22, every: 4, blow: 7, hates: 'stone', leaves: 'skull' },          // glasses, a candle, a hat: all of it breaks
  clocks: { hp: 14, every: 2, blow: 3, hates: 'clock', leaves: 'clock' },        // she lives in one
  hollow: { hp: 17, every: 3, blow: 5, hates: 'skull', leaves: 'coffee' },       // she is afraid of growing old
  set: { hp: 60, every: 3, blow: 6, hates: 'stone', fury: 2, last: true },       // the last one: glass; `fury`: from half his health on he strikes sooner. 56 till 2026-12-19, before the trinkets
};
// The same four are harder on every map of a run: health times, blow plus. Maps 2 and 3 were 1.3/+1 and 1.6/+3 till 2026-12-19: with four trinkets picked at random the average bot won 89 % of runs, so the rooms get heavier faster than the picks make him strong. Now, with four random picks: average 62 %, late 1 %, sharp 99 %; with none the average one wins 28 % (duel.mjs).
export const HARDER = [{ hp: 1, blow: 0 }, { hp: 1.6, blow: 2 }, { hp: 2.1, blow: 3 }];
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

// the monocle widens the critical moment; the common one is never narrower than 40 ms round it
export function aimed(ms, worn = []) { if (ms < SHOT.hold) return 'sure'; const sharp = SHOT.sharp * rulesOf(worn).sharp, off = Math.abs(ms - SHOT.close); return off <= sharp ? 'crit' : off <= Math.max(SHOT.fair, sharp + 40) ? 'hit' : 'graze'; }

// `map`: which map of the run it is, 0 to 2. `worn`: his trinkets; `spent`: those of them that work once a run and have worked already (trinkets.js ONCE).
// What a trinket did is said in the answer, so that the page can show which one (`lucky`, `stuck`, `lit`, `hot`; take()'s `saved` and `eased`, dodged()); used() at the end.
export function makeFight(id, hp = FULL, map = 0, worn = [], spent = []) {
  const w = FOES[id], h = w.last ? HARDER[0] : HARDER[Math.min(map, HARDER.length - 1)], k = rulesOf(worn), f = { ...w, hp: Math.round(w.hp * h.hp), blow: w.blow + h.blow + k.pain };
  const st = { id, hp, full0: f.hp, foe: f.hp, blow: f.every, burn: 0, time: 0, full: Array(CHAMBERS).fill(true), top: 0, loading: 0, moves: 0, crits: 0, banes: 0, struck: 0, coined: spent.includes('coin'), gummed: false, eased: 0, saved: false, worn: [...worn], rules: k };
  const hit = (v) => { st.foe = Math.max(0, st.foe - v); return v; }, twice = (kind) => (f.hates === kind ? k.hates : 1);
  return Object.assign(st, {
    get hates() { return f.hates; }, get next() { return f.blow; }, get most() { return k.load || LOAD; },
    // what of the once-a-run trinkets is spent now (a function: Object.assign would read a getter once, at the start)
    used: () => (st.coined && k.coin ? ['coin'] : []),
    // the horseshoe: when this dart leaves the drum empty it lands critical, however it was fired; the gum: the first critical hit of a fight puts his blow off
    shoot(how) {
      if (!st.full[st.top]) return null; st.full[st.top] = false; st.top = (st.top + 1) % CHAMBERS; const lucky = k.last && how !== 'crit' && !st.full.some(Boolean); if (lucky) how = 'crit';
      if (how === 'crit') st.crits++; const out = { how, hurt: hit(SHOT[how] + k.plus) }; if (lucky) out.lucky = true; if (how === 'crit' && k.stick && st.foe && !st.gummed) { st.blow += k.stick; st.gummed = true; out.stuck = k.stick; } return out;
    },
    load() { if (st.loading >= (k.load || LOAD)) return false; for (let n = 0; n < CHAMBERS; n++) { const q = (st.top + n) % CHAMBERS; if (!st.full[q]) { st.loading++; return st.full[q] = true; } } return false; },
    // the sling makes a stone heavier; the matches light whatever was thrown
    toss(kind, hard) {
      const t = THINGS[kind], x = twice(kind); if (x > 1) st.banes++; const out = { kind, twice: x > 1, free: !!t.free, hurt: hit((hard ? t.hard : t.soft) * (t.fear || t.burn || t.time ? 1 : x) + (kind === 'stone' ? k.stone : 0) + k.plus) };
      if (t.fear) st.blow += out.fear = t.fear * x; if (t.burn) { st.burn += t.burn * x; out.burn = st.burn; } if (t.time) st.time += out.time = t.time * x;
      if (k.light && st.foe) { st.burn += k.light; out.burn = st.burn; out.lit = k.light; } return out;
    },
    // the thing in his hand, used on himself: nothing happens when it cannot be drunk or he is whole. The thermos doubles a coffee.
    use(kind) { const t = THINGS[kind]; if (!t?.drink || st.hp >= FULL) return null; const was = st.hp, hot = kind === 'coffee' && k.coffee > 1; st.hp = Math.min(FULL, st.hp + t.drink * (hot ? k.coffee : 1)); return { kind, heal: st.hp - was, free: !!t.free, hot }; },
    // the rubber duck: a duck in time heals him
    dodged() { if (!k.duck || st.hp >= FULL) return 0; const was = st.hp; st.hp = Math.min(FULL, st.hp + k.duck); return st.hp - was; },
    // the end of a move: the fire first, then his counter. `blow` is what he is about to take; duck() or take() answers it
    turn() { const out = {}; st.moves++; st.loading = 0; if (st.burn) { st.burn--; out.burnt = hit(1); if (!st.foe) return out; } st.blow--; if (st.blow <= 0) { out.blow = f.blow; st.blow = f.fury && st.foe <= f.hp / 2 ? f.fury : f.every; } return out; },
    // the badge: every blow is lighter, never nothing (`eased`); the coin: once a run, a blow that would floor him leaves him on 1 (`saved`)
    take(v) { st.struck++; st.saved = false; st.eased = Math.max(0, Math.min(k.armour, v - 1)); v -= st.eased; if (k.coin && !st.coined && st.hp > 1 && st.hp - v <= 0) { st.coined = st.saved = true; st.hp = 1; return st.hp; } st.hp = Math.max(0, st.hp - v); return st.hp; },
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
