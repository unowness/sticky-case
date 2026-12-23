// The weapons he finds (docs/concept/rogue/weapons.md; the owner, 2026-12-23, of the four models of sheet 1058: «все четыре хорошо, клади на карту»). He has one at a time and begins every run with the
// toy revolver; on every map another one lies off the road, and when he takes it the old one stays in its place. A weapon is another drum: how many chambers it has and what one tap does. Rules, numbers
// and words, nothing drawn: rules.js reads them in a fight, ../cel-walk/walk.js lays them on the map, duel.mjs holds each within 5 points of the revolver's chance of a run.
// `holds`: chambers; a move loads half of them, rounded up. `hits`: what a dart takes by a plain tap and by a critical one (rules.js SHOT where nothing is said; `hit` and `graze` are of the shot aimed by
// holding, ?sign=off). `lost`: a dart that would take nothing is a miss, not 1. `but`: the trinkets that would decide a run with it or do nothing for it: the offer passes them over while he has it, and the map does not lay it for who wears one.
export const GUNS = {
  revolver: { holds: 6 },
  roulette: { holds: 6, hits: { graze: 2 }, red: 2, black: -1, reds: 1 / 3 },      // every dart is red or black by chance as it goes in, one of three is red, and he sees which: a red one strikes so much harder, a black one lighter. He may let the drum go on any of them (half of them red was 24 points over the revolver, once he chooses)
  lighter: { holds: 4, hits: { sure: 1, hit: 2, crit: 4 }, burns: 2 },           // every hit sets him alight for so many moves more
  pipe: { holds: 5, hits: { sure: 1, hit: 2, crit: 4, graze: 0 }, lost: true, pops: 3, but: ['holster'] },      // a plain hit leaves a bubble on him, a critical one bursts them all, each for so much
  cork: { holds: 1, hits: { sure: 0, hit: 5, crit: 7, graze: 0 }, lost: true, but: ['horseshoe', 'silver', 'holster', 'loader', 'metro'] },      // nothing but the moment counts, and whoever waits for it hits nearly every time: 9 for it won 57 points more runs than the revolver, and with the Metronome, whose row never breaks, 7 still win 26 more
};
export const GUN_IDS = Object.keys(GUNS), FIRST_GUN = 'revolver', FOUND = GUN_IDS.filter((id) => id !== FIRST_GUN);      // FOUND: what may lie on a map
// The name painted and the rule typed, as the trinkets' (trinkets.js SAYS): 13 signs, 33 signs and six words at most.
export const GUN_SAYS = {
  revolver: ['Toy Revolver', 'Six darts, one a tap'], roulette: ['Roulette', 'Red hits for 4, black 1'], lighter: ['Lighter', 'Every hit burns for 2 moves'],
  pipe: ['Bubble Pipe', 'Crits pop every bubble on him'], cork: ['Cork Rifle', 'Quick shots miss, crits hit hard'],
};
// Which one lies on the next map: none that he has, none that quarrels with what he wears, and none that lay on a map before while there is a new one. `order`: the four of them as this run shuffled them.
export function lies(order, has, worn, laid = []) {
  const free = order.filter((id) => id !== has && !(GUNS[id].but || []).some((t) => worn.includes(t))); return free.find((id) => !laid.includes(id)) || free[0];
}
// the four in the order of this run; `rnd`: a number from 0 to 1, from the run's own stream
export function shuffled(rnd) { const rest = [...FOUND], list = []; while (rest.length) list.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]); return list; }
