// The fight's rules and numbers, with nothing drawn: battle.js plays what they answer, duel.mjs lets bots play whole runs by the thousand.
// The trinkets he wears (trinkets.js) bend them: every function that a trinket touches takes `worn`, the list of their ids, and nothing else changes.
import { rulesOf } from './trinkets.js';
import { FIRST_GUN, GUNS } from './guns.js';
// A turn is one move of the sleuth: a shot, a throw, a flask drunk, or a turned drum. Each move brings the foe's blow one step nearer. Coffee is quick: it costs no move.
export const FULL = 19, CHAMBERS = GUNS[FIRST_GUN].holds, LOAD = Math.ceil(CHAMBERS / 2);      // his health; darts in the drum of the toy revolver; how many of them go in on one move: half, as in every other weapon (guns.js)
// hp; `every`: moves between two blows; `blow`: what it takes; `hates`: the thing that works twice on him; `leaves`: what he always has on him
export const FOES = {
  garden: { hp: 18, every: 3, blow: 5, hates: 'flask', leaves: 'flask' },        // his ivy burns
  gate: { hp: 22, every: 4, blow: 7, hates: 'stone', leaves: 'skull' },          // glasses, a candle, a hat: all of it breaks
  clocks: { hp: 14, every: 2, blow: 3, hates: 'clock', leaves: 'clock' },        // she lives in one
  hollow: { hp: 17, every: 3, blow: 5, hates: 'skull', leaves: 'coffee' },       // she is afraid of growing old
  set: { hp: 60, every: 3, blow: 6, hates: 'stone', fury: 2, last: true },       // the last one: glass; `fury`: from half his health on he strikes sooner. 56 till 2026-12-19, before the trinkets
};
// The same four are harder on every map of a run: health times, blow plus. Maps 2 and 3 were 1.3/+1 and 1.6/+3 till 2026-12-19: with four trinkets picked at random the average bot won 89 % of runs, so the rooms get heavier faster than the picks make him strong. Now, with four random picks: average 62 %, late 1 %, sharp 99 %; with none the average one wins 28 % (duel.mjs). With the second batch in the offer (2026-12-20) the average one wins 57 %.
// The master of a map waits behind its door when all three pictures are found (../cel-walk/carry.js; the owner, 2026-12-24: «потом идешь в дверь, там босс уровня»): whose country the map is, map by map with so much
// health, a stair up to the last foe's 60, and his blow so much harder than a foe's of that map. guess: the numbers, by the bots (docs/concept/crawler/players.mjs)
export const MASTER = [{ hp: 30, blow: 1 }, { hp: 40, blow: 0 }, { hp: 45, blow: 0 }];
// WHO BEGINS (the owner, sheet 1087: «Подошёл к врагу сзади: бой начинается с твоего удара. Подошёл в лоб: начинает он»; who it is, ../cel-walk/senses.js says). `mine`: what the sleuth's blow from behind takes, before the fight's first move; the Cardboard Box
// has a number of its own for it, and the greater counts. `his`: the foe's blow that opens the fight is that share of his blow; a duck answers it as any other. Neither for a boss or the last one. guess: the numbers, by the bots
export const OPEN = { mine: 3, his: 0.5 };
export const HARDER = [{ hp: 1, blow: 0 }, { hp: 1.6, blow: 2 }, { hp: 1.9, blow: 2 }];
// A tap is a sure shot, and now and then there is a MOMENT, a glint over the drum (sign.js), in which a tap is a critical one; holding does nothing. The owner, 2026-12-20: «максимум, что можно
// позволить, там в центре барабана светяшку какую-нибудь или блик по барабану … нет смысла переусложнять»; the glint is his pick of sheet 1049. `gap`: after so many ms of his own free time it comes,
// at random between the two (while he is busy it waits, so whoever hammers on the drum never meets it); `lasts`: how long it stays; `grace`: a press so soon after its end still counts. The monocle makes
// it last longer and come sooner, for a longer one alone is worth nothing: a second is enough for nearly every hand (duel.mjs); with the holster, which allows no critical shot, it never comes.
// ?sign=off, as it was till then, for the bots' comparison: a held shot is aimed, the ring closes on him in `close` ms; let go within `sharp` of that moment and it is a critical hit, within `fair` a
// common one; later the hand begins to shake and the dart only grazes him.
export const SHOT = { sure: 2, hit: 3, crit: 5, graze: 1, hold: 160, close: 760, sharp: 75, fair: 190 };
export const MOMENT = { gap: [700, 2000], lasts: 1000, grace: 90 };
export function makeMoment(rnd, worn = []) {
  const k = rulesOf(worn), lasts = MOMENT.lasts * k.sharp, [a, z] = MOMENT.gap.map((v) => v / (1 + (k.sharp - 1) / 2)), next = () => a + rnd() * (z - a); let left = next(), on = 0, late = 0;
  const close = () => { on = late = 0; left = next(); };
  return { lasts, get left() { return left; }, get on() { return on > 0; }, get gone() { return on > 0 ? 1 - on / lasts : 1; },      // `gone`: how much of it has passed, 0 to 1
    // answers with `came` or `went` when the sign is to be shown or taken away. `free`: he may fire, and no finger is down
    tick(ms, free) { if (on > 0) { if ((on -= ms) > 0) return null; close(); late = MOMENT.grace; return 'went'; } late -= ms; if (!free || k.hip || (left -= ms) > 0) return null; on = lasts; return 'came'; },
    // a press on the drum: was it the moment? Either way it is over, as it is after every other move of his
    press() { const yes = on > 0 || late > 0; if (yes) close(); return yes; }, close() { if (on > 0) close(); } };
}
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
// His blow comes so long after the word, ms, a number for each map; a tap in that time ducks under it. There is no chance in it. guess: the numbers.
// A tap that came before the word does no harm (till 2026-12-22 it was the only one that was heard, and the blow landed), but a finger that hammers is not heard: only a tap after `calm` ms of rest.
export const DUCK = { early: [600, 480, 360], calm: 250 };
// one blow; `tap`: is it heard as a duck; times in ms, from any one clock
export function makeDuck(map) {
  let last = -Infinity, said = false; const d = { ms: DUCK.early[Math.min(map, DUCK.early.length - 1)], safe: false, say() { said = true; }, tap(t) { const calm = t - last >= DUCK.calm; last = t; if (said && calm) d.safe = true; return said && calm; } }; return d;
}

// the monocle widens the critical moment; the common one is never narrower than 40 ms round it
export function aimed(ms, worn = []) { if (ms < SHOT.hold) return 'sure'; const sharp = SHOT.sharp * rulesOf(worn).sharp, off = Math.abs(ms - SHOT.close); return off <= sharp ? 'crit' : off <= Math.max(SHOT.fair, sharp + 40) ? 'hit' : 'graze'; }

// `map`: which map of the run it is, 0 to 2. `worn`: his trinkets; `spent`: those of them that work once a run and have worked already (trinkets.js ONCE).
// What a trinket did is said in the answer, so that the page can show which one (`lucky`, `stuck`, `lit`, `hot`; take()'s `saved` and `eased`, dodged()); used() at the end.
// The second batch says it the same way: a shot's `hip`, `silver`, `row`, `snap`, `scare` are what each of them added to `hurt`; a throw's or a drink's `ground` is how many darts the mill
// put in; `back`, of a throw that landed or missed(), means the thing is in his hand again; the state's `countered` is what the last duck struck back, `sneaked` what the foe lost before
// the fight began, `dazzled` how many moves later his first blow comes for the camera's flash, and `silver` the chamber of the silver dart (-1: none). `sneak`: the foe had not seen him, `first`: he had, and begins (the state's `first` is what that blow takes, 0: none; the press camera's flash stops it). `rnd`: a number from 0 to 1, for the silver chamber and the wheel of the roulette.
// `master`: he is the boss of the map and stands behind its door (MASTER; a big one has numbers of his own, foes.js `boss`).
// `gun`: the weapon in his hand (guns.js). It says how many chambers there are (`holds`), what a dart takes, and its own rule: `wheel`, chance stops the drum before every shot (spin()), and `red`, the chamber whose dart is red; `bubbles`, how many sit on the foe; `blind`, a plain tap never hits. A shot answers with what it did: `went`, how many
// chambers the drum has gone on (it passes the empty ones), `lost`, it came to nothing, `red`, `popped`, how many bubbles burst, `burns`.
export function makeFight(id, hp = FULL, map = 0, worn = [], spent = [], { sneak = false, first = false, rnd = Math.random, gun = FIRST_GUN, master = false } = {}) {
  const g = GUNS[gun], N = g.holds, HITS = { ...SHOT, ...g.hits };
  const w = FOES[id], h = w.last ? HARDER[0] : HARDER[Math.min(map, HARDER.length - 1)], k = rulesOf(worn), at = master ? w.boss || MASTER[map] : null, f = { ...w, hp: at ? at.hp : Math.round(w.hp * h.hp), blow: w.blow + h.blow + (at ? at.blow : 0) + k.pain };
  const sneaked = sneak ? Math.min(Math.max(OPEN.mine, k.sneak), f.hp - 1) : 0, st = { first: first && !k.dazzle ? Math.max(1, Math.round(f.blow * OPEN.his)) : 0, id, hp, full0: f.hp, foe: f.hp - sneaked, blow: f.every + k.dazzle, burn: 0, time: 0, gun, holds: N, blind: !!g.lost && HITS.sure <= 0, half: Math.ceil(N / 2), full: Array(N).fill(true), wheel: !!g.wheel, red: Array(N).fill(false), spun: false, bubbles: 0, top: 0, loading: 0, moves: 0, crits: 0, banes: 0, struck: 0, coined: spent.includes('coin'), gummed: false, eased: 0, saved: false, worn: [...worn], rules: k,
    row: 0, threw: 0, scared: false, countered: 0, sneaked, dazzled: k.dazzle, silver: k.silver ? Math.floor(rnd() * N) : -1 };
  // the roulette («всегда одна красная пуля, крит», the owner, 2026-12-24): one dart of those in the drum is red, never none and never two. When it has flown another one turns red, so the fewer are left the likelier it is, and the last one is
  const any = () => { const l = st.full.flatMap((f, q) => (f ? [q] : [])); return l.length ? l[Math.floor(rnd() * l.length)] : -1; }, redden = () => { if (!g.wheel || st.full.some((f, q) => f && st.red[q])) return; st.red.fill(false); const q = any(); if (q >= 0) st.red[q] = true; }, put = (q) => { st.full[q] = true; st.red[q] = false; redden(); }; redden();
  const hit = (v) => { st.foe = Math.max(0, st.foe - v); return v; }, twice = (kind) => (f.hates === kind ? k.hates : 1);
  // the coffee mill: so many empty chambers are full, beside what a move may load; the boomerang: this throw is one of the first of the fight
  const fill = (n) => { let m = 0; for (let c = 0; c < N && m < n; c++) { const q = (st.top + c) % N; if (!st.full[q]) { put(q); m++; } } return m; }, comes = () => st.threw++ < k.back;
  return Object.assign(st, {
    get hates() { return f.hates; }, get next() { return f.blow; }, get most() { return k.load ? N : st.half; },
    // what of the once-a-run trinkets is spent now (a function: Object.assign would read a getter once, at the start)
    used: () => (st.coined && k.coin ? ['coin'] : []),
    // the roulette alone: the drum runs and stops on one of its darts, each as likely as another; answers how many chambers on that one is, and whether it is the red one. It is the one that flies; shoot() runs it by itself for whoever has not
    spin() { const to = g.wheel ? any() : -1; if (to < 0) return null; const went = (to - st.top + N) % N; redden(); st.top = to; st.spun = true; return { went, red: st.red[to] }; },
    // the horseshoe: when this dart leaves the drum empty it lands critical, however it was fired; the gum: the first critical hit of a fight puts his blow off
    // and after them the second batch: the holster (a quick shot harder, an aimed one never critical), the silver dart, the metronome, the mousetrap, the jack in a box. A dart takes 1 at least
    shoot(how) {
      if (g.wheel && !st.spun) st.spin(); st.spun = false; const at = st.top; if (!st.full[at]) return null; st.full[at] = false; const out = { went: 1 }; st.top = (at + 1) % N; while (!st.full[st.top] && st.full.some(Boolean)) { st.top = (st.top + 1) % N; out.went++; }
      if (k.hip && how === 'crit') how = 'hit'; if (g.wheel) { out.red = st.red[at]; how = out.red ? 'crit' : 'sure'; redden(); } const lucky = k.last && how !== 'crit' && !st.full.some(Boolean); if (lucky) how = 'crit'; out.how = how;
      const base = HITS[how]; if (g.lost && base <= 0) { st.row = 0; return Object.assign(out, { hurt: 0, lost: true }); }
      if (k.hip && how === 'sure') out.hip = k.hip; if (at === st.silver) out.silver = k.silver; if (k.row && how === 'crit' && st.row) out.row = Math.min(3, st.row) * k.row; st.row = how === 'crit' ? st.row + 1 : 0; if (k.snap && st.blow === 1) out.snap = k.snap; if (st.scared) out.scare = k.scare;
      const more = (out.hip || 0) + (out.silver || 0) + (out.row || 0) + (k.snap && !out.snap ? k.slack : out.snap || 0) + (out.scare || 0);
      if (how === 'crit') st.crits++; out.hurt = Math.max(1, base + k.plus + more); if (g.pops) { if (how === 'crit') { out.popped = st.bubbles; out.hurt += st.bubbles * g.pops; st.bubbles = 0; } else st.bubbles++; } hit(out.hurt); if (g.burns && st.foe) { st.burn += g.burns; out.burns = g.burns; }
      if (lucky) out.lucky = true; if (how === 'crit' && k.stick && st.foe && !st.gummed) { st.blow += k.stick; st.gummed = true; out.stuck = k.stick; } return out;
    },
    load() { if (st.loading >= st.most) return false; for (let n = 0; n < N; n++) { const q = (st.top + n) % N; if (!st.full[q]) { put(q); st.loading++; return true; } } return false; },
    // The drum has been turned and let go with the chamber `near` before the hammer: it clicks on to the first dart of the row, so that whatever lies in it is fired without a dry click between.
    settle(near) {
      const n = (k) => ((k % N) + N) % N, far = (k) => Math.min(n(k - near), n(near - k)), first = st.full.map((f, k) => (f && !st.full[n(k - 1)] ? k : -1)).filter((k) => k >= 0); st.top = first.length ? first.sort((a, b) => far(a) - far(b))[0] : n(near); return st.top;
    },
    // the sling makes a stone heavier; the matches light whatever was thrown
    toss(kind, hard) {
      const t = THINGS[kind], x = twice(kind); if (x > 1) st.banes++; const out = { kind, twice: x > 1, free: !!t.free, hurt: hit((hard ? t.hard : t.soft) * (t.fear || t.burn || t.time ? 1 : x) + (kind === 'stone' ? k.stone : 0) + k.plus) };
      if (t.fear) { st.blow += out.fear = t.fear * x; st.scared = !!k.scare; } if (t.burn) { st.burn += t.burn * x; out.burn = st.burn; } if (t.time) st.time += out.time = t.time * x;
      if (k.light && st.foe) { st.burn += k.light; out.burn = st.burn; out.lit = k.light; } if (k.grind && kind === 'coffee') out.ground = fill(k.grind); if (k.back) out.back = comes(); return out;
    },
    // a throw that did not land: the boomerang brings that one back too
    missed: () => ({ back: comes() }),
    // the thing in his hand, used on himself: nothing happens when it cannot be drunk or he is whole. The thermos doubles a coffee.
    use(kind) { const t = THINGS[kind]; if (!t?.drink || st.hp >= FULL) return null; const was = st.hp, hot = kind === 'coffee' && k.coffee > 1; st.hp = Math.min(FULL, st.hp + t.drink * (hot ? k.coffee : 1)); return { kind, heal: st.hp - was, free: !!t.free, hot, ...(k.grind && kind === 'coffee' ? { ground: fill(k.grind) } : {}) }; },
    // a duck in time heals him (the rubber duck, the red cape) and strikes back (the knuckleduster: `countered`; the foe may fall by it). Answers with what it healed
    dodged() { st.countered = k.counter && st.foe ? hit(k.counter) : 0; const was = st.hp; st.hp = Math.min(FULL, st.hp + k.duck); return st.hp - was; },
    // the end of a move: the fire first, then his counter. `blow` is what he is about to take; duck() or take() answers it
    turn() { const out = {}; st.moves++; st.loading = 0; if (st.burn) { st.burn--; out.burnt = hit(1); if (!st.foe) return out; } st.blow--; if (st.blow <= 0) { out.blow = f.blow; st.scared = false; st.blow = f.fury && st.foe <= f.hp / 2 ? f.fury : f.every; } return out; },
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
