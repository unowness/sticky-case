// The roguelike's first step (2026-12-19, the owner: «придумай механику как это превратить в рогалик на базе текущей игры»): TRINKETS, small things the sleuth
// carries for the whole run, each of which bends one rule. He picks one of three four times a run: at the gate of every map and before the last fight. Rules and
// numbers only, nothing drawn: rules.js reads them in a fight, walk.js on the map, duel.mjs lets bots play runs with them; kit.js draws them.
// Four kinds of four, as the run has four kinds of moment: the drum (the shot), the pockets (what is thrown and drunk), the coat (the blows he takes), the
// shoes (the map). An offer is three trinkets of three different kinds, so that a pick is always between two ways of playing, never between two numbers.
export const TRINKETS = {
  monocle: { kind: 'drum', sharp: 1.5 },          // the moment of a critical shot is so many times as wide (rules.js SHOT.sharp; the plain window SHOT.fair grows only past 2x); 2 made it the pick of every run (duel.mjs)
  horseshoe: { kind: 'drum', last: true },        // the last dart in the drum always lands critical
  gum: { kind: 'drum', stick: 1 },                // the first critical hit of a fight sticks him: his blow comes so many moves later (on every crit he never struck; once a blow was still the pick of every run)
  loader: { kind: 'drum', load: 6 },              // one move fills so many chambers (rules.js LOAD: 3)
  sling: { kind: 'pockets', stone: 2 },           // a stone strikes so much harder
  thermos: { kind: 'pockets', coffee: 2 },        // coffee heals so many times as much, on the map and in a fight
  matches: { kind: 'pockets', light: 2 },         // whatever he throws sets the foe alight for so many moves
  lens: { kind: 'pockets', hates: 3 },            // what the foe hates works so many times, not twice
  star: { kind: 'coat', armour: 1 },              // every blow on him is so much lighter (a blow turned aside once a fight, then once a map, was still worth a third of all runs: duel.mjs)
  duck: { kind: 'coat', duck: 2 },                // a duck in time heals so much
  coin: { kind: 'coat', coin: 1 },                // once a run, a blow that would floor him leaves him on 1 (once a fight, then once a map, it was the pick of every run)
  sauce: { kind: 'coat', plus: 1, pain: 2 },      // a price: every hit of his is so much harder, every blow on him harder still (1 and 1 was no price at all)
  gumshoes: { kind: 'shoes', pace: 1.25 },        // he walks so many times as fast on the map; the time of a map is reckoned at his plain pace, before the shoes
  key: { kind: 'shoes', wind: 15 },               // seconds more on every map
  tache: { kind: 'shoes', hidden: true },         // foes do not know him: nobody gives chase (a fight only where he walks into one)
  lunch: { kind: 'shoes', lunch: 'coffee' },      // every map begins with this in his pocket
};
export const IDS = Object.keys(TRINKETS), KIT_KINDS = ['drum', 'pockets', 'coat', 'shoes'];
// When he picks: before the clock of each of the three maps starts, and when the nine photographs have made the portrait, before the last fight.
export const PICKS = 4, OFFER = 3, LAST = ['drum', 'pockets', 'coat'];      // LAST: the kinds offered before the last fight

// Three trinkets of three different kinds, none of them worn (a kind he wears already may come again); when the pool runs short, whatever is left. `rnd`: a number from 0 to 1, from the run's own stream. `kinds`: what may be
// offered; before the last fight the shoes are not, for no map is left to walk.
export function offer(worn, rnd, kinds = KIT_KINDS) {
  const free = IDS.filter((id) => !worn.includes(id) && kinds.includes(TRINKETS[id].kind)), open = kinds.filter((k) => free.some((id) => TRINKETS[id].kind === k)), list = [];
  while (list.length < OFFER && open.length) { const k = open.splice(Math.floor(rnd() * open.length), 1)[0], of = free.filter((id) => TRINKETS[id].kind === k); list.push(of[Math.floor(rnd() * of.length)]); }
  const rest = free.filter((id) => !list.includes(id)); while (list.length < OFFER && rest.length) list.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]);
  return list;
}

// One works once a RUN, not once a fight: the coin. The map remembers that it is spent and tells every fight after (rules.js `spent`).
export const ONCE = ['coin'];
// What the trinkets he wears make of the rules: one flat record, every field at its plain value when nothing bends it.
export const PLAIN = { sharp: 1, last: false, stick: 0, load: 0, stone: 0, coffee: 1, light: 0, hates: 2, armour: 0, duck: 0, coin: 0, plus: 0, pain: 0, pace: 1, wind: 0, hidden: false, lunch: null };
export function rulesOf(worn = []) {
  const k = { ...PLAIN }; for (const id of worn) { const t = TRINKETS[id]; if (!t) continue; for (const [f, v] of Object.entries(t)) if (f !== 'kind') k[f] = v; } return k;
}
// who did it: the trinket worn that sets a field, for the flash on the screen
export const by = (worn, field) => worn.find((id) => TRINKETS[id] && field in TRINKETS[id]) || null;

// What stands under each when it is offered: its name, painted, and its rule, typed (narrative-designer's pass, docs/concept/rogue/words.md, 2026-12-19; the gum's and the coin's
// lines are its plainer second readings, «Fake Mustache» its own fallback, because the stick alone did not say «fake»). A name has 13 signs at most, a line 33.
export const SAYS = {
  monocle: ['Monocle', 'Crit window 50% wider'], horseshoe: ['Horseshoe', "The drum's last dart crits"], gum: ['Bubble Gum', 'First crit a fight delays him'], loader: ['Speed Loader', 'Reload fills all 6, not 3'],
  sling: ['Slingshot', 'Stones hit +2'], thermos: ['Thermos', 'Coffee heals 2x as much'], matches: ['Matchbook', 'Throws burn for 2 moves'], lens: ['Magnifier', 'Hated things work 3x, not 2x'],
  star: ['Tin Star', 'Blows hit you 1 less'], duck: ['Rubber Duck', 'Ducking a blow heals 2'], coin: ['Lucky Coin', 'Once a run, a KO leaves you on 1'], sauce: ['Hot Sauce', 'You hit +1, foes hit +2'],
  gumshoes: ['Gumshoes', 'Walk 25% faster'], key: ['Wind-Up Key', '+15 seconds on every map'], tache: ['Fake Mustache', 'Nobody chases you'], lunch: ['Lunchbox', 'Start each map with a coffee'],
};
