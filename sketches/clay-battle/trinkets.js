// The roguelike's first step (2026-12-19, the owner: «придумай механику как это превратить в рогалик на базе текущей игры»): TRINKETS, small things the sleuth
// carries for the whole run, each of which bends one rule. He picks one of three four times a run: at the gate of every map and before the last fight. Rules and
// numbers only, nothing drawn: rules.js reads them in a fight, walk.js on the map, duel.mjs lets bots play runs with them; kit.js draws them.
// Four kinds, as the run has four kinds of moment: the drum (the shot), the pockets (what is thrown and drunk), the coat (the blows he takes), the
// shoes (the map). An offer is three trinkets of three different kinds, so that a pick is always between two ways of playing, never between two numbers.
export const TRINKETS = {
  monocle: { kind: 'drum', sharp: 1.5 },          // the moment of a critical shot is so many times as wide (rules.js SHOT.sharp; the plain window SHOT.fair grows only past 2x); 2 made it the pick of every run (duel.mjs)
  horseshoe: { kind: 'drum', last: true },        // the last dart in the drum always lands critical
  gum: { kind: 'drum', stick: 1 },                // the first critical hit of a fight sticks him: his blow comes so many moves later (on every crit he never struck; once a blow was still the pick of every run)
  loader: { kind: 'drum', load: 6 },              // the die, «Lucky Six» (the Speed Loader till sheet 1044): one move fills so many chambers (rules.js LOAD: 3)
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
  // the second batch, fifteen of the twenty-seven (sheet 1044, 2026-12-20; the twelve others: docs/concept/rogue/next.mjs); tuned by duel.mjs, what was tried is in docs/concept/rogue/second-batch.md
  holster: { kind: 'drum', hip: 2 },              // a quick shot strikes so much harder, and no aimed one is critical (the horseshoe's last dart still is)
  silver: { kind: 'drum', silver: 3 },            // one chamber of the drum, another in every fight, holds a dart that strikes so much harder: he may turn the drum to it
  metro: { kind: 'drum', row: 1 },                // critical shots in a row: each adds so much to the next, three times at most
  trap: { kind: 'drum', snap: 2, slack: -1 },     // while his blow is one move away a shot strikes so much harder, at any other time lighter (never less than 1)
  boom: { kind: 'pockets', back: 1 },             // so many first throws of a fight come back to his hand, whether they land or not
  jack: { kind: 'pockets', scare: 2 },            // from a skull till the foe's next blow every shot strikes so much harder
  mill: { kind: 'pockets', grind: 6 },            // a coffee, drunk or thrown, loads so many darts
  knuckle: { kind: 'coat', counter: 4 },          // a duck in time strikes back so hard
  bag: { kind: 'coat', mend: 4 },                 // a won fight heals so much
  cape: { kind: 'coat', duck: 5, pain: 1 },       // a price: a duck heals much, every blow on him is harder
  skates: { kind: 'shoes', pace: 1.5, wind: -10 },      // faster by half, for seconds less on every map
  alarm: { kind: 'shoes', wind: 30, loud: 1.5 },  // many more seconds on every map, and it wakes them: foes notice him from so many times as far
  camera: { kind: 'shoes', dazzle: 1 },           // its flash blinds a foe as the fight begins: the blow he begins with does not come; when the sleuth begins, his first one comes so many moves later (both at once were worth 25 points since foes begin, 2026-12-25, more than any but the badge; 2 gave the average bot 27 points, more than any other: duel.mjs; it healed 3 a photograph till 2026-12-22, the owner: «какой-то бред», «камере вспышку»)
  socks: { kind: 'shoes', stroll: 5 },            // so many seconds of walking heal 1
  box: { kind: 'shoes', sneak: 6 },               // a foe who has not seen him begins the fight so much weaker
};
export const IDS = Object.keys(TRINKETS), KIT_KINDS = ['drum', 'pockets', 'coat', 'shoes'];
// When he picks: before the clock of each of the three maps starts, and when the nine photographs have made the portrait, before the last fight.
export const PICKS = 4, OFFER = 3, LAST = ['drum', 'pockets', 'coat'];      // LAST: the kinds offered before the last fight

// Taken by the owner and waiting for the fight or the map to show or do their part (docs/concept/rogue/second-batch.md, Step 2): the offer passes over them. `?kit=` can wear them.
// When a hook is in, its name leaves this line; nothing else has to change.
export const NOT_YET = [];

// Three trinkets of three different kinds, none of them worn (a kind he wears already may come again); when the pool runs short, whatever is left. `rnd`: a number from 0 to 1, from the run's own stream. `kinds`: what may be
// offered; before the last fight the shoes are not, for no map is left to walk. `but`: what is never offered.
export function offer(worn, rnd, kinds = KIT_KINDS, but = NOT_YET) {
  const free = IDS.filter((id) => !worn.includes(id) && !but.includes(id) && kinds.includes(TRINKETS[id].kind)), open = kinds.filter((k) => free.some((id) => TRINKETS[id].kind === k)), list = [];
  while (list.length < OFFER && open.length) { const k = open.splice(Math.floor(rnd() * open.length), 1)[0], of = free.filter((id) => TRINKETS[id].kind === k); list.push(of[Math.floor(rnd() * of.length)]); }
  const rest = free.filter((id) => !list.includes(id)); while (list.length < OFFER && rest.length) list.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]);
  return list;
}

// One works once a RUN, not once a fight: the coin. The map remembers that it is spent and tells every fight after (rules.js `spent`).
export const ONCE = ['coin'];
// What the trinkets he wears make of the rules: one flat record, every field at its plain value when nothing bends it.
export const PLAIN = { sharp: 1, last: false, stick: 0, load: 0, stone: 0, coffee: 1, light: 0, hates: 2, armour: 0, duck: 0, coin: 0, plus: 0, pain: 0, pace: 1, wind: 0, hidden: false, lunch: null,
  hip: 0, silver: 0, row: 0, snap: 0, slack: 0, back: 0, scare: 0, grind: 0, counter: 0, mend: 0, loud: 1, dazzle: 0, stroll: 0, sneak: 0 };
// Two worn things that bend the same rule work together: what is added adds up, what multiplies multiplies, of two limits the greater holds. Of the first sixteen no two share a field;
// the cape, the skates and the alarm do, and the order in which he took them must not matter.
const sum = (a, b) => a + b, times = (a, b) => a * b;
const JOIN = { sharp: times, coffee: times, pace: times, stick: sum, stone: sum, light: sum, armour: sum, duck: sum, plus: sum, pain: sum, wind: sum, load: Math.max, hates: Math.max };
export function rulesOf(worn = []) {
  const k = { ...PLAIN }; for (const id of worn) { const t = TRINKETS[id]; if (!t) continue; for (const [f, v] of Object.entries(t)) if (f !== 'kind') k[f] = JOIN[f] ? JOIN[f](k[f], v) : v; } return k;
}
// who did it: the trinket worn that sets a field, for the flash on the screen
export const by = (worn, field) => worn.find((id) => TRINKETS[id] && field in TRINKETS[id]) || null;

// What stands under each when it is offered: its name, painted, and its rule, typed (narrative-designer's pass, docs/concept/rogue/words.md, 2026-12-19; the gum's and the coin's
// lines are its plainer second readings, «Fake Mustache» its own fallback, because the stick alone did not say «fake»). A name has 13 signs at most, a line 33.
export const SAYS = {
  monocle: ['Monocle', 'Crit window 50% wider'], horseshoe: ['Horseshoe', "The drum's last dart crits"], gum: ['Bubble Gum', 'First crit a fight delays him'], loader: ['Lucky Six', 'Reload fills the whole drum'],
  sling: ['Slingshot', 'Stones hit +2'], thermos: ['Thermos', 'Coffee heals 2x as much'], matches: ['Matchbook', 'Throws burn for 2 moves'], lens: ['Magnifier', 'Hated things work 3x, not 2x'],
  star: ['Tin Star', 'Blows hit you 1 less'], duck: ['Rubber Duck', 'Ducking a blow heals 2'], coin: ['Lucky Coin', 'Once a run, a KO leaves you on 1'], sauce: ['Hot Sauce', 'You hit +1, foes hit +2'],
  gumshoes: ['Gumshoes', 'Walk 25% faster'], key: ['Wind-Up Key', '+15 seconds on every map'], tache: ['Fake Mustache', 'Nobody chases you'], lunch: ['Lunchbox', 'Start each map with a coffee'],
  holster: ['Hip Holster', 'Quick shots hit +2, no crits'], silver: ['Silver Bullet', 'One silver dart hits +3'], metro: ['Metronome', 'Crits in a row hit +1, +2, +3'], trap: ['Mousetrap', 'Hit in 1: shots +2, else -1'],
  boom: ['Boomerang', 'First throw a fight comes back'], jack: ['Jack in a Box', 'Shots hit a scared foe +2'], mill: ['Coffee Mill', 'Coffee fills the drum too'],
  knuckle: ['Knuckleduster', 'Duck a blow and hit back for 4'], bag: ['Hot Water Bag', 'A won fight heals 4'], cape: ['Red Cape', 'Ducking heals 5, blows hit +1'],
  skates: ['Roller Skates', 'Walk 50% faster, 10 seconds less'], alarm: ['Alarm Clock', '+30 seconds, foes hear you sooner'], camera: ['Press Camera', 'Flash holds off his first blow'], socks: ['Wool Socks', 'Every 5 s on foot heals 1'], box: ['Cardboard Box', 'Sneak up on a foe: he loses 6'],
};
