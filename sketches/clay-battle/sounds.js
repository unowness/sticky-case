// The game's small sounds, one short reaction for each thing that happens. The map and the fight only name what happened:
// sounds.play('land', 'flask'). A name with no recipe is silence, so the game never waits for a sound. ?mute=1 turns them all off.
// This list is the agreement between the game and its sounds; the second word is what the name may carry.
export const EVENTS = {
  // the map
  step: null, go: null, pick: ['stone', 'flask', 'skull', 'clock', 'coffee'], drink: null, photo: null, card: null, foe: null, static: null, tick: null, over: null, done: null, cold: null,
  // the fight
  shot: null, stuck: null, dry: null, load: null, grab: null, throw: null, land: ['stone', 'flask', 'skull', 'clock', 'coffee'], miss: null, crit: null, time: null, burn: null,
  blow: ['garden', 'gate', 'clocks', 'hollow'], hurt: null, dodge: null, fall: null, spin: null, pose: null, glint: null, sip: null, shove: null, loot: null, take: null, duck: null,
  // the one moment (sign.js): the glint has come over the drum
  sign: null,
  // the roulette: a chamber passes the hammer as the drum runs
  wheel: null,
  // what is read, the first screen and the gallery, the end of a run
  flip: null, gleam: null, menu: null, page: null, light: null, word: ['game', 'over', 'again'],
};

// Made by the Web Audio API in the hand of the cry (voice.js), with three rules that make one family of them:
// 1. all of them come out of one loudspeaker, the old set's: no lows, no air, a little grit, no echo;
// 2. whatever has a note takes it from the same five (E G A B D), so any two sounds that meet agree; only glass, iron and springs ring false;
// 3. a sound of several beats puts them on the picture's own clock, twelve drawings a second, or on halves and quarters of it.
// guess: every number below was set by measuring, not by ear.
const SPEAKER = { low: 320, high: 3600, grit: 1.7, loud: 0.13 };       // Hz, Hz, how hard it is driven, the loudness of the cry
const DRAWING = 1 / 12, ATTACK = 0.002, FADE = 0.008;                  // seconds: one drawing; how fast a sound opens; how fast one is taken away
const VOICES = 8, LATE = 200;                                          // sounds at once, the oldest leaves first; ms a sound may wait for the browser to wake
const EVEN = 0.24;                                                     // narrow air is made as loud as wide air, and as loud as a tone, whatever the sample rate
const MOUTHS = { a: [[760, 1, 7], [1180, 0.62, 8], [2650, 0.3, 10]], o: [[480, 1, 6], [860, 0.6, 7], [2500, 0.2, 9]] };      // resonances: Hz, loudness, narrowness

// A recipe: `loud` how hard it drives the speaker, so that what is heard often is the quietest; `loose` how far pitch and loudness wander each time; `turns`
// pitches taken in turn (left heel, right heel); `rests` ms in which it is not said again; `rows` its layers, or `kinds`, a small recipe for each kind.
// A row: wave ('air' is noise), start in drawings, length in ms, pitch from, pitch to, loudness, and if needed
//   rise: ms to open; hold: the share of the length kept at full; stairs: the pitch goes in so many steps; shake: [times a second, how far] of the pitch;
//   flick: [times a second, how deep] of the loudness; q: how narrow the air is; mouth: [vowel, size], the layer is said and not struck.
const E4 = 330, G4 = 392, A4 = 440, B4 = 494, D5 = 587, E5 = 659, G5 = 784, A5 = 880, B5 = 988, D6 = 1175, E6 = 1319, G6 = 1568, A6 = 1760, B6 = 1976, D7 = 2349, E7 = 2637, G7 = 3136;
const POCKET = ['triangle', 1, 70, A5, A5, 0.5];      // every find ends on this note: it is in the pocket
const RECIPES = {
  // ---------- the map ----------
  step: { loud: 0.26, loose: [0.07, 0.25], turns: [1, 0.92], rows: [['air', 0, 14, 1900, 1500, 0.8, { q: 1.5 }], ['sine', 0, 34, A6, A6, 0.35], ['sine', 0, 42, B4, E4, 0.8]] },
  go: { loud: 0.4, rows: [['sine', 0, 55, E5, A4, 1], ['air', 0, 12, 1200, 900, 0.6]] },
  pick: { loose: [0.03, 0.1], kinds: {
    stone: { loud: 0.79, rows: [['sine', 0, 55, D5, E4, 1], ['air', 0, 14, 1100, 800, 1.1], POCKET] },
    flask: { loud: 0.7, rows: [['sine', 0, 110, A6, A6, 0.5], ['sine', 0, 70, 2710, 2710, 0.3], ['sine', 0.5, 45, D5, B5, 0.5], POCKET] },
    skull: { loud: 1.3, rows: [['air', 0, 18, 1300, 1150, 0.7, { q: 4 }], ['square', 0, 16, G5, E5, 0.4], ['air', 0.5, 16, 1050, 950, 0.6, { q: 4 }], POCKET] },
    clock: { loud: 0.86, rows: [['air', 0, 9, 2600, 2400, 1.2, { q: 3 }], ['sine', 0, 120, B6, B6, 0.4, { flick: [24, 0.8] }], POCKET] },
    coffee: { loud: 0.8, rows: [['air', 0, 10, 2000, 1700, 1, { q: 3 }], ['sine', 0, 60, 1480, 1480, 0.6], ['sine', 0.5, 40, 1640, 1640, 0.35], POCKET] } } },      // the cup on its saucer
  drink: { loud: 0.42, loose: [0.03, 0], rows: [['sine', 0, 70, E4, D5, 1, { rise: 12 }], ['sine', 1.5, 70, G4, E5, 1, { rise: 12 }], ['sine', 3, 80, A4, G5, 1, { rise: 12 }], ['air', 4.5, 220, 900, 700, 3.6, { rise: 50, mouth: ['a', 0.9] }]] },      // three gulps and a breath
  photo: { loud: 1.8, rows: [      // the shutter opens and shuts, the motor takes the picture through its rollers, the picture stops
    ['air', 0, 16, 2600, 2000, 0.8], ['square', 0, 16, A5, E4, 0.5], ['air', 0.75, 20, 1700, 1300, 0.8], ['square', 0.75, 18, D5, E4, 0.5],
    ['sawtooth', 2, 620, E4 / 2, G4 / 2, 0.22, { rise: 25, hold: 0.85, stairs: 7, flick: [24, 0.5] }], ['air', 2, 620, 1500, 2100, 0.11, { q: 2, rise: 40, hold: 0.85, flick: [24, 0.7] }],
    ['air', 10, 16, 1500, 1200, 0.6, { q: 1.5 }], ['sine', 10, 45, G4, E4, 0.6]] },
  card: { loud: 0.78, rows: [['air', 0, 50, 1500, 2300, 0.5, { q: 1.2, rise: 25 }], ['sine', 0.75, 60, D5, E4, 1], ['air', 0.75, 14, 1600, 1200, 1.2]] },
  foe: { loud: 1.5, rests: 2500, rows: [['sawtooth', 0, 70, A4 / 2, A4 / 2, 2.2, { rise: 8, hold: 0.5, mouth: ['o', 1.1] }], ['sawtooth', 1, 170, E4, E4, 2.6, { rise: 8, hold: 0.4, mouth: ['a', 1.1], shake: [9, 0.03] }]] },      // hm. HM!
  static: { loud: 0.29, rows: [['air', 0, 340, 1300, 1700, 0.8, { q: 0.5, rise: 20, hold: 0.8, stairs: 6, flick: [18, 0.45] }], ['sine', 0, 60, A5, E4, 1.2]] },
  tick: { loud: 1.6, turns: [1, 0.84], rows: [['air', 0, 10, 2500, 2100, 1.2, { q: 2.5 }], ['sine', 0, 32, E6, D6, 0.6]] },
  over: { loud: 1.3, rows: [      // the alarm rings three times and its spring runs down
    ...[[0, 1], [1, 0.9], [2, 0.8]].flatMap(([at, l]) => [['square', at, 75, A5, A5, 0.45 * l, { hold: 0.4 }], ['sine', at, 80, D7, D7, 0.7 * l]]),
    ...[[3.5, A5], [4.25, G5], [5.25, E5], [6.5, D5]].map(([at, hz]) => ['triangle', at, 110, hz, hz, 0.8]), ['triangle', 8, 260, E4, E4, 1, { shake: [12, 0.02] }]] },
  done: { loud: 1.2, rows: [[0, E5], [1, G5], [2, B5], [4, E6]].flatMap(([at, hz], k) => [['triangle', at, k < 3 ? 130 : 380, hz, hz, 0.8], ['sine', at, k < 3 ? 60 : 160, hz * 2.76, hz * 2.76, 0.3]]) },      // a note for each picture, then the top of the box
  cold: { loud: 0.24, rows: [['air', 0, 10, 1800, 1500, 2.2, { q: 3 }], ['sine', 0, 60, 1480, 1480, 1.2], ['triangle', 0.75, 420, A5, E4, 0.75, { hold: 0.5, stairs: 4 }], ['air', 3.5, 260, 800, 600, 3, { rise: 70, mouth: ['a', 0.95] }]] },      // the empty cup goes down, the legs slow down by four steps, a breath

  // ---------- the fight ----------
  shot: { loud: 0.97, loose: [0.02, 0], rows: [['sine', 0, 42, G4, G6, 1, { hold: 0.6 }], ['air', 0, 60, 1000, 600, 0.8, { q: 0.9 }], ['triangle', 0.25, 60, D5, E4, 0.6]] },      // a cork, not a gun
  stuck: { loud: 1.5, rows: [['sine', 0, 50, B5, E4, 1], ['air', 0, 22, 800, 600, 1.1, { q: 1.2 }], ['triangle', 0.5, 190, B4, B4, 0.45, { shake: [24, 0.14], flick: [24, 0.6] }]] },      // the cup, and the dart trembling on it
  dry: { loud: 1.2, rows: [['air', 0, 9, 2300, 2000, 0.7, { q: 3 }], ['square', 0, 11, G5, E5, 0.35], ['air', 0.75, 8, 1700, 1500, 0.5, { q: 3 }]] },
  load: { loud: 0.56, loose: [0.04, 0.1], rows: [['air', 0, 10, 1900, 1600, 0.9, { q: 3 }], ['sine', 0, 36, D6, D6, 0.5], ['sine', 0, 26, D5, A4, 0.6]] },
  grab: { loud: 0.34, rows: [['air', 0, 45, 700, 1000, 0.8, { q: 1.4, rise: 14 }], ['sine', 0, 50, A4, D5, 0.8, { rise: 10 }]] },
  throw: { loud: 0.69, rows: [['air', 0, 210, 560, 1900, 0.75, { q: 1.6, rise: 90, stairs: 5 }]] },
  land: { loose: [0.02, 0], kinds: {
    stone: { loud: 1.6, rows: [['sine', 0, 70, G5, E4, 1], ['triangle', 0, 90, G4, E4, 0.6], ['air', 0, 18, 1400, 1000, 1.3]] },
    flask: { loud: 1.1, rows: [['air', 0, 50, 2900, 2300, 0.9, { q: 0.8 }], ['sine', 0, 90, A6, A6, 0.6], ['sine', 0.25, 110, 2710, 2710, 0.5], ['sine', 0.75, 90, 3350, 3350, 0.5], ['air', 0.75, 190, 1200, 650, 0.25, { q: 0.9, rise: 30 }], ['sine', 1.5, 50, B4, B5, 0.5, { rise: 8 }], ['sine', 2.25, 40, D5, D6, 0.45, { rise: 8 }]] },
    skull: { loud: 2.9, rows: [[0, 1], [1, 0.8], [1.5, 0.65], [2, 0.5]].flatMap(([at, l]) => [['air', at, 20, 1250, 1050, 0.8 * l, { q: 4 }], ['square', at, 18, E5, D5, 0.5 * l]]) },
    clock: { loud: 0.48, rows: [['air', 0, 18, 2000, 1500, 2, { q: 1.2 }], ['triangle', 0, 300, G4, B5, 0.8, { hold: 0.2, stairs: 9, shake: [26, 0.18] }], ['sine', 1, 420, B6, B6, 0.5, { hold: 0.3, flick: [20, 0.9] }], ['sine', 1, 420, 2490, 2490, 0.3, { hold: 0.3, flick: [20, 0.9] }]] },
    coffee: { loud: 1.2, rows: [['air', 0, 26, 2100, 1400, 1.5, { q: 1.1 }], ['sine', 0, 55, 1480, 1480, 0.7], ['sine', 0, 45, 2090, 2090, 0.4], ['air', 0.25, 230, 1150, 560, 0.7, { q: 0.8, rise: 18, flick: [22, 0.5] }],
      ['sine', 1, 30, 1640, 1640, 0.35], ['sine', 1.75, 26, 1860, 1860, 0.25], ['air', 1.5, 380, 2500, 3000, 0.35, { q: 1, rise: 90 }]] } } },      // china, not glass: it breaks dull; then the splash, and the steam off it
  miss: { loud: 0.28, rows: [['air', 0, 130, 1700, 650, 1.1, { q: 1.8, rise: 25 }], ...[[1, D5], [2, B4], [3, G4]].map(([at, hz]) => ['triangle', at, 95, hz, hz, 0.8, { hold: 0.4 }])] },
  crit: { loud: 2.1, rows: [['air', 0, 12, 2400, 1800, 1.6], ['square', 0, 60, B5, B5, 0.3], ['sine', 0, 60, B6, B6, 0.4], ['square', 0.75, 170, E6, E6, 0.3], ['sine', 0.75, 220, E7, E7, 0.45]] },
  time: { loud: 1.1, rows: [[0, E5], [0.75, A5], [1.5, D6]].flatMap(([at, hz]) => [['air', at, 9, 2500, 2200, 1.1, { q: 2.5 }], ['triangle', at, 85, hz, hz, 0.9]]) },      // the clock wound three clicks on
  burn: { loud: 0.35, loose: [0.1, 0.1], rows: [['air', 0, 260, 700, 900, 0.25, { rise: 60, hold: 0.4, flick: [11, 0.7] }], ...[[0.25, 2200], [0.75, 2800], [1.75, 1900], [2.5, 2500]].map(([at, hz]) => ['air', at, 9, hz, hz * 0.8, 1, { q: 2.5 }])] },
  blow: { kinds: {
    garden: { loud: 3.4, rows: [['air', 0, 45, 1700, 3000, 0.35, { q: 2.2, rise: 20 }], ['air', 0.5, 16, 2600, 2000, 1.9], ['sine', 0.5, 120, D7, D7, 0.5], ['sine', 0.5, 90, 3010, 3010, 0.4], ['sine', 0.5, 60, E5, E4, 0.9]] },       // two blades slide, and shut
    gate: { loud: 0.97, rows: [['air', 0, 18, 1500, 1000, 1.6], ['sine', 0, 90, B4, E4, 1], ['sine', 0, 230, 628, 628, 0.5], ['sine', 0, 200, 1090, 1090, 0.4], ['sine', 0, 130, 1710, 1710, 0.35], ['air', 1, 150, 800, 600, 0.45, { rise: 20 }]] },       // the spade rings dully, earth falls off it
    clocks: { loud: 1.1, rows: [['air', 0, 24, 1700, 1400, 3, { q: 2.5 }], ['square', 0, 22, B5, E5, 1.4], ['triangle', 1, 85, G5, G5, 0.8, { rise: 6, hold: 0.4 }], ['triangle', 2.25, 110, E5, E5, 0.8, { rise: 6, hold: 0.4 }]] },       // snap! cuckoo
    hollow: { loud: 1.6, rows: [['air', 0, 300, 900, 500, 0.35, { q: 0.8, rise: 25 }], ['air', 0, 320, 900, 800, 5, { rise: 70, hold: 0.2, mouth: ['a', 1.16] }], ['sine', 0, 70, D5, E4, 0.8]] } } },       // a puff, and her breath in it
  hurt: { loud: 1.7, loose: [0.03, 0], rows: [['sine', 0, 70, D5, E4, 1], ['air', 0, 30, 900, 600, 1.3], ['sawtooth', 0.25, 190, 175, 98, 2.6, { rise: 10, hold: 0.25, mouth: ['o', 1] }]] },      // the knock, and a short "oh" out of him
  dodge: { loud: 0.62, rows: [['air', 0, 120, 800, 2100, 0.6, { q: 1.6, rise: 45, stairs: 3 }], ['sine', 1.5, 34, A6, A6, 0.6], ['sine', 1.5, 45, B4, E4, 0.9]] },
  fall: { loud: 1.3, rows: [['sine', 0, 100, B4, E4, 1], ['air', 0, 50, 800, 500, 0.9, { q: 0.9 }], ['sine', 1.5, 70, G4, E4, 0.7], ...[[2.5, 1], [3, 0.7]].flatMap(([at, l]) => [['air', at, 12, 1900, 1500, 1.5 * l, { q: 1.5 }], ['sine', at, 70, A6, A6, 0.5 * l]])] },      // the back, the shoulders, then one iron heel and the other
  spin: { loud: 0.42, rows: [0, 1, 2, 3, 4, 5].flatMap((k) => [['air', k * 0.9, 60, 800 + k * 60, 1700 + k * 90, 0.42 + k * 0.02, { q: 2, rise: 25 }], ['sine', k * 0.9, 24, D6, D6, 0.5]]) },      // a turn of the gun is one drawing of battle.js, 75 ms
  pose: { loud: 0.81, rows: [['air', 0, 18, 1900, 1400, 1.4], ['sine', 0, 80, D5, E4, 0.9], ...[[E4, 0.5], [B4, 0.4], [D5, 0.4], [G5, 0.4]].map(([hz, l]) => ['triangle', 0, 420, hz, hz, l]), ['sine', 0, 110, A6, A6, 0.25]] },      // the heel comes down on a short dark chord
  glint: { loud: 0.15, rows: [['sine', 0, 60, E7, E7, 0.8], ['sine', 0.75, 140, G7, G7, 0.8]] },
  sip: { loud: 0.6, loose: [0.03, 0], rows: [['air', 0, 190, 900, 1500, 3, { rise: 120, hold: 0.7, mouth: ['o', 1.25], flick: [28, 0.7] }], ['sine', 2.5, 75, E4, D5, 1, { rise: 12 }], ['air', 3.75, 200, 900, 700, 3.2, { rise: 45, mouth: ['a', 0.9] }]] },      // too hot: a slurp, one gulp, a breath
  shove: { loud: 1.2, rows: [['sine', 0, 95, G4, E4, 1.1], ['air', 0, 45, 700, 480, 1.2, { q: 0.9 }], ['air', 0.5, 18, 1300, 1100, 0.6, { q: 4 }], ['square', 0.5, 16, E5, D5, 0.2], ['sine', 0.75, 190, D6, D6, 0.16, { shake: [22, 0.05], flick: [22, 0.7] }]] },      // a shoulder into the old set, its aerial trembles
  loot: { loud: 0.62, rows: [[0, G4], [2, B4], [4, D5]].flatMap(([at, hz]) => [['air', at, 120, 1000, 1500, 0.45, { q: 2.2, rise: 30, hold: 0.6, flick: [30, 0.8] }], ['sine', at + 1.5, 60, hz, hz, 1], ['air', at + 1.5, 11, 1500, 1200, 0.7]]) },      // three things roll up and stop, each a step higher
  take: { loud: 0.6, rows: [['air', 0, 14, 1700, 1300, 0.9], ['sine', 0, 55, B4, E5, 0.8, { rise: 8 }], ['triangle', 0.75, 70, E5, E5, 0.7], ['triangle', 1.5, 150, B5, B5, 0.7], ['sine', 1.5, 90, E7, E7, 0.15]] },
  duck: { loud: 1.1, loose: [0.03, 0], rows: [[0, 1], [1.25, 1.12]].flatMap(([at, up]) => [['sawtooth', at, 80, 300 * up, 235 * up, 3, { rise: 5, hold: 0.45, mouth: ['a', 1.3], shake: [38, 0.05] }], ['air', at, 9, 1700, 1500, 0.7, { q: 2 }]]) },      // the word is a bird as well: two quacks, one for each mark; over before the blow, which comes after 360 ms

  // ---------- the moment (sign.js): heard every few seconds, so each is short and quiet ----------
  sign: { loud: 0.27, rows: [['sine', 0, 60, E7, E7, 0.8], ['sine', 0.75, 170, G7, G7, 0.8], ['air', 0, 180, 2200, 2900, 0.2, { q: 2, rise: 60 }]] },      // a small high bell, and air drawn past it: -38 LUFS like the lamp and the # it was heard beside (in git, d514cea)

  wheel: { loud: 0.26, loose: [0.03, 0.15], turns: [1, 0.95], rows: [['air', 0, 9, 1900, 1600, 0.9, { q: 3 }], ['sine', 0, 16, D5, A4, 0.5]] },      // the dart going in, `load`, without its ring and half as loud: a dozen of them come in half a second. guess: not by ear

  // ---------- what is read, the first screen, the gallery, the end of a run ----------
  flip: { loud: 0.44, loose: [0.05, 0.2], turns: [1, 0.94, 1.05], rows: [['air', 0, 12, 1900, 2500, 0.5, { q: 2, rise: 6 }], ['air', 0.2, 13, 1500, 1150, 1.1, { q: 1.3 }], ['sine', 0.2, 22, B4, E4, 0.6]] },      // a leaf lets go, and slaps down
  gleam: { loud: 0.045, turns: [1, 2 / 3, 3 / 4], rows: [['sine', 0, 320, E7, E7, 0.8, { rise: 110 }], ['sine', 1, 260, E7, E7, 0.3, { rise: 60, flick: [14, 0.8] }]] },      // heard every few seconds: hardly there, another note each time
  menu: { loud: 0.75, rows: [['air', 0, 16, 1800, 1300, 1.2], ['sine', 0, 65, B4, E4, 1], ['triangle', 1, 80, E5, E5, 0.7], ['triangle', 2, 190, B5, B5, 0.6], ['air', 2, 160, 1300, 1700, 0.12, { q: 0.6, rise: 20, flick: [18, 0.5] }]] },      // the knob of the set, then the tube warms up
  page: { loud: 0.54, turns: [1, 0.95], rows: [['air', 0, 11, 1700, 1400, 0.9, { q: 1.5 }], ['air', 0.25, 95, 1200, 1900, 0.5, { q: 1.4, rise: 40 }], ['sine', 1.5, 48, D5, E4, 1], ['air', 1.5, 13, 1500, 1100, 1.1]] },      // a slide in its projector: out, across, in
  light: { loud: 0.77, rows: [['air', 0, 14, 2200, 1600, 1.4], ['square', 0, 18, D5, E4, 0.5], ['sine', 0.25, 110, B4, E4, 1.1], ['air', 1, 10, 1500, 1200, 0.6, { q: 2 }], ['sawtooth', 1, 520, E4 / 2, E4 / 2, 0.3, { rise: 25, hold: 0.25, flick: [24, 0.3] }]] },      // a heavy switch, its iron swings back, the lamp hums and settles
  word: { kinds: {      // GAME, OVER go a step down and shut; PLAY AGAIN goes up and stops short of its last note, which is the first of `menu`, the answer to it
    game: { loud: 0.88, rows: [['air', 0, 24, 1300, 800, 1.3], ['sine', 0, 80, D5, E4, 1], ['triangle', 0, 240, G4, G4, 0.8, { hold: 0.3 }]] },
    over: { loud: 0.51, rows: [['air', 0, 30, 1100, 700, 1.4], ['sine', 0, 110, B4, E4, 1.1], ['triangle', 0, 620, E4, E4, 0.95, { hold: 0.3, shake: [9, 0.018] }]] },
    again: { loud: 0.8, rows: [['air', 0, 12, 1700, 1300, 0.9], ...[[0, G4], [1, B4], [2, D5]].map(([at, hz], k) => ['triangle', at, k < 2 ? 75 : 210, hz, hz, 0.8]), ['sine', 2, 110, D7, D7, 0.12]] } } },
};

// ---------- from a row to a sound ----------
export function makeSpeaker(ctx, to, box = SPEAKER) {      // the one way out for all of them; its soft clipping also keeps a crowd of sounds from growing loud
  const into = ctx.createGain(), grit = ctx.createWaveShaper(), low = ctx.createBiquadFilter(), high = ctx.createBiquadFilter(), out = ctx.createGain(), noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), n = noise.getChannelData(0);
  grit.curve = Float32Array.from({ length: 1025 }, (_, k) => Math.tanh((k / 512 - 1) * 4 * box.grit)); into.gain.value = 1 / 4; low.type = 'highpass'; low.frequency.value = box.low; high.type = 'lowpass'; high.frequency.value = box.high; out.gain.value = box.loud;
  for (let k = 0; k < n.length; k++) n[k] = Math.random() * 2 - 1; into.connect(grit).connect(low).connect(high).connect(out).connect(to); return { into, noise };
}
const own = (o, k) => (Object.hasOwn(o, k) ? o[k] : null);
const recipe = (name, what) => { const r = own(RECIPES, name); if (!r) return null; if (!r.kinds) return { ...r, key: name }; const kind = own(r.kinds, what); return kind && { ...r, ...kind, key: `${name} ${what}` }; };
const glide = (p, from, to, at, long, stairs) => { p.setValueAtTime(from, at); if (stairs) for (let k = 1; k < stairs; k++) p.setValueAtTime(from * (to / from) ** (k / (stairs - 1)), at + long * k / stairs); else if (to !== from) p.exponentialRampToValueAtTime(to, at + long); };

// One sound into a speaker at a moment of the audio clock; `turn` counts its repeats. Returns its end and the way to take it away early.
export function soundInto(ctx, speaker, name, what, at, turn = 0) {
  const r = recipe(name, what); if (!r) return null;
  const { loud: level, rows, key, loose: [far, soft] = [0, 0], turns = [1] } = r, any = (k) => 1 + (Math.random() * 2 - 1) * k, tune = any(far) * turns[turn % turns.length], out = ctx.createGain(), sources = []; let end = at;
  out.gain.value = level * any(soft); out.connect(speaker.into);
  for (const [wave, start, ms, from, to, loud, { rise = ATTACK * 1000, hold = 0, stairs, shake, flick, q = 1, mouth } = {}] of rows) {
    const t = at + start * DRAWING, long = ms / 1000, over = t + long + ATTACK, env = ctx.createGain(), g = env.gain, play = (s) => { s.start(t); s.stop(over); sources.push(s); return s; }; end = Math.max(end, over);
    const swing = (param, rate, deep) => { const lfo = ctx.createOscillator(), d = ctx.createGain(); lfo.frequency.value = rate; d.gain.value = deep; lfo.connect(d).connect(param); play(lfo); };
    let last;
    if (wave === 'air') { const s = ctx.createBufferSource(); s.buffer = speaker.noise; s.loop = true; s.loopStart = 0; s.start(t, Math.random()); s.stop(over); sources.push(s); last = s; if (!mouth) { const f = ctx.createBiquadFilter(), even = ctx.createGain(); f.type = 'bandpass'; f.Q.value = q; even.gain.value = Math.sqrt(EVEN * q * ctx.sampleRate / Math.sqrt(from * to)); glide(f.frequency, from * tune, to * tune, t, long, stairs); last = s.connect(f).connect(even); } }
    else { const o = ctx.createOscillator(); o.type = wave; glide(o.frequency, from * tune, to * tune, t, long, stairs); if (shake) swing(o.frequency, shake[0], from * tune * shake[1]); last = play(o); }
    if (mouth) { const lips = ctx.createGain(); for (const [hz, l, narrow] of MOUTHS[mouth[0]]) { const f = ctx.createBiquadFilter(), v = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = hz * mouth[1]; f.Q.value = narrow; v.gain.value = l; last.connect(f).connect(v).connect(lips); } last = lips; }
    if (flick) { const f = ctx.createGain(); f.gain.value = 1 - flick[1] / 2; swing(f.gain, flick[0], flick[1] / 2); last = last.connect(f); }
    g.setValueAtTime(0, t); g.linearRampToValueAtTime(loud, t + rise / 1000); g.setValueAtTime(loud, Math.max(t + rise / 1000, t + long * hold)); g.exponentialRampToValueAtTime(loud / 1000, t + long); g.linearRampToValueAtTime(0, over); last.connect(env).connect(out);
  }
  let left = sources.length; for (const s of sources) s.onended = () => { if (!--left) out.disconnect(); };
  return { key, end, stop(now) { const g = out.gain; g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0, now + FADE); for (const s of sources) s.stop(now + FADE); } };
}

// `music` (music.js), if there is one: it shares this audio clock, may put something under the speaker, and hears every name played. Without it nothing here changes.
export function makeSounds(muted, music) {
  let ctx = null, speaker = null, late = null; const live = [], turns = {}, said = {};
  const wake = () => {      // a mouse may start the sound by pressing, a finger only by lifting: so both are listened to
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); speaker = makeSpeaker(ctx, music?.wake?.(ctx) || ctx.destination); ctx.onstatechange = () => { if (ctx.state !== 'running' || !late) return; const [name, what, t] = late; late = null; if (performance.now() - t < LATE) play(name, what); }; }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    music?.host?.rouse?.();      // a finger on the fight's page wakes the map's music too
  };
  if (music) music.rouse = wake;
  function play(name, what) {
    const rests = own(RECIPES, name)?.rests, t = performance.now(); if (rests && t - said[name] < rests) return; said[name] = t;
    if (!muted) music?.hear?.(name, what);
    const found = ctx && !muted && recipe(name, what); if (!found) return;
    if (ctx.state !== 'running') { late = [name, what, t]; delete said[name]; return; }
    const now = ctx.currentTime, gone = (v) => v.stop(now); for (let k = live.length; k--;) if (live[k].end <= now) live.splice(k, 1);
    const same = live.findIndex((v) => v.key === found.key); if (same >= 0) live.splice(same, 1).forEach(gone); else if (live.length >= VOICES) gone(live.shift());
    turns[name] = (turns[name] ?? -1) + 1; live.push(soundInto(ctx, speaker, name, what, now + 0.005, turns[name]));
  }
  if (!muted) { for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, wake, { capture: true }); document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); }); }
  return { play };
}
