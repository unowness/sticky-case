// The weapons he finds (docs/concept/rogue/weapons.md; the owner, 2026-12-23, of the models of sheet 1058: «все четыре хорошо, клади на карту»; the bubble pipe was the fourth, and is gone since 2026-12-24: «трубка с пузырями вообще надо удалить»). He has one at a time and begins every run with the
// toy revolver; on every map another one lies off the road, and when he takes it the old one stays in its place. A weapon is another drum: how many chambers it has and what one tap does. Rules, numbers
// and words, nothing drawn: rules.js reads them in a fight, ../cel-walk/walk.js lays them on the map, duel.mjs holds each within 5 points of the revolver's chance of a run.
// `holds`: chambers; a move loads half of them, rounded up. `hits`: what a dart takes by a plain tap and by a critical one (rules.js SHOT where nothing is said; `hit` and `graze` are of the shot aimed by
// holding, ?sign=off). `trick`: how a dart lands that has shot a thrown thing down (throws.js), if not critical. `but`: the trinkets that would decide a run with it or do nothing for it: the offer passes them over while he has it, and the map does not lay it for who wears one.
// What the thumb does in the second of the shot is another thing with each (the owner, 2026-12-24: «было бы здорово добавлять им побольше механик именно в момент стрельбы»): with the revolver he catches a glint, with the
// roulette he taps and chance picks (`wheel`: the colours of the darts that are always in the drum), with the lighter he taps while the flame stands high (`flame`), with the cork rifle he holds and lets go in time (`pump`).
// The three are his picks of sheet 1102; the versions he did not take (two red darts, the cork and the lighter with the glint) are in git, 045ddba.
export const GUNS = {
  revolver: { holds: 6 },
  // «1 патрон зеленый, он тебя лечит, а 1 критовый»: one red and one green among the darts, as long as there are black ones to turn; the green one takes what a black one does and heals him
  roulette: { holds: 6, hits: { sure: 2, crit: 5 }, wheel: ['red', 'green'], heals: 2, but: ['monocle', 'horseshoe', 'holster', 'loader', 'mill', 'metro'] },
  lighter: { holds: 4, hits: { sure: 1, hit: 2, crit: 4 }, flame: true, burns: { sure: 1, crit: 2 } },
  cork: { holds: 1, hits: { sure: 3, big: 5, full: 7, crit: 12 }, pump: true, trick: 'full', but: ['monocle', 'horseshoe', 'silver', 'holster', 'loader', 'metro'] },
};
export const GUN_IDS = Object.keys(GUNS), FIRST_GUN = 'revolver', FOUND = GUN_IDS.filter((id) => id !== FIRST_GUN);      // FOUND: what may lie on a map
// The name painted and the rule typed, as the trinkets' (trinkets.js SAYS): 13 signs, 33 signs and six words at most.
export const GUN_SAYS = {
  revolver: ['Toy Revolver', 'Six darts, one a tap'], roulette: ['Roulette', 'Red one crits, green one heals'], lighter: ['Lighter', 'Tap when the flame is high'],
  cork: ['Cork Rifle', 'Hold to pump, not too long'],
};
// Which one lies on the next map: none that he has, none that quarrels with what he wears, and none that lay on a map before while there is a new one. `order`: all of them as this run shuffled them.
export function lies(order, has, worn, laid = []) {
  const free = order.filter((id) => id !== has && !(GUNS[id].but || []).some((t) => worn.includes(t))); return free.find((id) => !laid.includes(id)) || free[0] || 'roulette';      // when every one of them quarrels, the wheel: with it a trinket does nothing at worst, and it never decides a run
}
// all of them in the order of this run; `rnd`: a number from 0 to 1, from the run's own stream
export function shuffled(rnd) { const rest = [...FOUND], list = []; while (rest.length) list.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]); return list; }
