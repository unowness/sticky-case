// The weapons he finds (docs/concept/rogue/weapons.md; the owner, 2026-12-23, of the four models of sheet 1058: «все четыре хорошо, клади на карту»). He has one at a time and begins every run with the
// toy revolver; on every map another one lies off the road, and when he takes it the old one stays in its place. A weapon is another drum: how many chambers it has and what one tap does. Rules, numbers
// and words, nothing drawn: rules.js reads them in a fight, ../cel-walk/walk.js lays them on the map, duel.mjs holds each within 5 points of the revolver's chance of a run.
// `holds`: chambers; a move loads half of them, rounded up. `hits`: what a dart takes by a plain tap and by a critical one (rules.js SHOT where nothing is said; `hit` and `graze` are of the shot aimed by
// holding, ?sign=off). `lost`: a dart that would take nothing is a miss, not 1. `but`: the trinkets that would decide a run with it or do nothing for it: the offer passes them over while he has it, and the map does not lay it for who wears one.
export const GUNS = {
  revolver: { holds: 6 },
  roulette: { holds: 6, hits: { sure: 3 }, wheel: true, but: ['monocle', 'horseshoe', 'holster', 'loader', 'mill', 'metro'] },      // one of its darts is red, always one, and the red one is critical: before every shot the drum runs by itself and chance stops it on one of them. No glint comes with it and turning only loads, so nothing is left for the monocle; the last dart is always the red one, so nothing for the horseshoe either; a full drum makes the red one rarer, so nothing for the Lucky Six and the Coffee Mill; its critical ones seldom come in a row, so nothing for the Metronome; the holster won twice as many runs with it as without. Chance hits it 2.5 times a full drum, less than a hand that waits for the glint, so its black darts take 3: with 2 the big ones behind the doors (2026-12-24) left it 9 to 18 points behind the revolver, and a red one of 6 beside black ones of 3 won 8 more
  lighter: { holds: 4, hits: { sure: 1, hit: 2, crit: 4 }, burns: 2 },           // every hit sets him alight for so many moves more
  pipe: { holds: 5, hits: { sure: 1, hit: 2, crit: 4, graze: 0 }, lost: true, pops: 3, but: ['holster'] },      // a plain hit leaves a bubble on him, a critical one bursts them all, each for so much
  cork: { holds: 1, hits: { sure: 0, hit: 5, crit: 7, graze: 0 }, lost: true, but: ['horseshoe', 'silver', 'holster', 'loader', 'metro'] },      // nothing but the moment counts, and whoever waits for it hits nearly every time: 9 for it won 57 points more runs than the revolver, and with the Metronome, whose row never breaks, 7 still win 26 more
};
export const GUN_IDS = Object.keys(GUNS), FIRST_GUN = 'revolver', FOUND = GUN_IDS.filter((id) => id !== FIRST_GUN);      // FOUND: what may lie on a map
// The name painted and the rule typed, as the trinkets' (trinkets.js SAYS): 13 signs, 33 signs and six words at most.
export const GUN_SAYS = {
  revolver: ['Toy Revolver', 'Six darts, one a tap'], roulette: ['Roulette', 'Chance picks, the red dart crits'], lighter: ['Lighter', 'Every hit burns for 2 moves'],
  pipe: ['Bubble Pipe', 'Crits pop every bubble on him'], cork: ['Cork Rifle', 'Quick shots miss, crits hit hard'],
};
// Which one lies on the next map: none that he has, none that quarrels with what he wears, and none that lay on a map before while there is a new one. `order`: the four of them as this run shuffled them.
export function lies(order, has, worn, laid = []) {
  const free = order.filter((id) => id !== has && !(GUNS[id].but || []).some((t) => worn.includes(t))); return free.find((id) => !laid.includes(id)) || free[0] || 'roulette';      // when all of them quarrel, the wheel: with it a trinket does nothing at worst, and it never decides a run
}
// the four in the order of this run; `rnd`: a number from 0 to 1, from the run's own stream
export function shuffled(rnd) { const rest = [...FOUND], list = []; while (rest.length) list.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]); return list; }
