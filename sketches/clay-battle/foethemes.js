// The music of the six common ones met on the way (foes.js NEW): the Movers, the Sleepwalker, the Impostor (three toads in a coat), the Angler, the Night Nurse, the Dentist. The score is written as in music.js, whose notes say
// how to read a line, a figure and a beat; moods are those of bossthemes.js. Data and drawings, it plays nothing by itself.
// The owner, 2026-12-24, of these six, after the three behind the doors: «Да, напиши темы остальным шестерым так же»; and of all nine, from the recordings of sheet 1095: «Беру все девять тем».
//
// What makes each known with the eyes shut. All of them keep the motif of the night (a rising fifth that comes down by steps) and its family of chords.
//   movers       six boots that never fall together under a heavy box: four slow beats, 97, and every step is three. The foreman calls, low, the others answer. Nobody plays the piano, it is only knocked: its strings ring.
//                His blow is the next: they heave it up
//   sleepwalker  a lullaby from a music box, a bass on tiptoe, and he snores in time, in and out, a breath to half a bar. A skull has woken him: the same lullaby twice as fast, on brass
//   toads        whoever copies is a canon: one tune, the small toad has it first, the middle one an octave lower a bar later, the low one after him. The bar hops, 3 and 3 and 2, on three croaks.
//                Half of them is gone: they talk across each other
//   angler       a swamp with an echo in it: the bass is far forward, the chords come off the beat, the drum falls on the third, much of the bar is empty; he waits. A reel, a float that plops. He has hooked a thing: he winds it in
//   nurse        what was danced against a bite: twelve quick ones to the bar, 500 a minute, plucked gut and a tambourine; a gnat goes by, now left, now right; drops fall in the flask. She has drunk: heavier, lower, unsteady
//   dentist      he hits twice, so everything here is struck twice, each drum and each note, 164. A drill at the end of a phrase, a tap on a tooth. Half of him is gone: he hurries, and the drill does not wait for the phrase
// `mood` sees also: blow (moves until his blow), awake, held (things he has hooked), drawn (what she drank last).
// guess: every number was set by theory and by measuring, not by ear.

const down = (line, n) => line.replace(/([A-G]#?)(\d)/g, (_, k, o) => k + (o - n));                                                     // the same line so many octaves lower
const after = (line, wait, rest) => { const l = line.split(' | '); return [...Array(wait).fill(rest), ...l.slice(0, l.length - wait)].join(' | '); };      // the same line so many bars later
const twice = (line) => line.split(' | ').map((b) => b.split(' ').map((n) => `${n}:.25 ${n}:.25`).join(' ')).join(' | ');                              // every note struck twice: eight names to a bar of four
const HOP = 'E5:3 B5:3 A5:2 | G5:3 A5:1 G5:2 E5:2 | D5:3 G5:3 A5:2 | B5:3 A5:1 G5:2 -:2', HOPS = `${HOP} | ${HOP}`, RUSH = 'E5:1.5 B5:1.5 A5:1 G5:1.5 A5:.5 G5:1 E5:1 | D5:1.5 G5:1.5 A5:1 B5:1.5 A5:.5 G5:1 -:1', RUSHES = Array(4).fill(RUSH).join(' | ');
const half = (s, was) => was || s.health <= 0.5;

export const FOE_THEMES = {
  movers: {
    loud: 0.18, beat: 0.62, beats: 4, echo: 0.33, turns: true, form: ['A', 'B', 'C'],
    moods: { up: { form: ['L'], beat: 0.57, lift: 0.95 } }, mood: (s) => (s.blow === 1 ? 'up' : null),
    parts: {
      low: { play: 'figure', inst: 'slap', loud: 0.3, open: 0.003, close: 0.08, room: 0.03 },
      lead: { play: 'line', inst: 'brass', loud: 0.42, open: 0.025, close: 0.1, side: -0.25, room: 0.25, echo: 0.08 },
      crew: { play: 'line', inst: 'reed', loud: 0.32, open: 0.015, close: 0.07, side: 0.35, room: 0.3, echo: 0.1 },
      shout: { play: 'stab', inst: 'brass', loud: 0.12, open: 0.01, close: 0.06, spread: 0.5, room: 0.3 },
      mutter: { play: 'line', inst: 'fret', loud: 0.36, open: 0.02, close: 0.12, side: -0.2, room: 0.25, echo: 0.1 },
      inner: { play: 'arp', inst: 'gut', loud: 0.2, step: 0.25, close: 0.2, over: 0, spread: 0.6, room: 0.35, echo: 0.15 },
      drum: { play: 'beat', loud: 0.85, room: 0.16, more: { hat: 1.3, brush: 1.6 } },
    },
    sections: {
      // the foreman calls, the box is knocked, they answer
      A: { bars: 8, chords: 'Em9*2 Am9*2 Em9*2 Cmaj9 Bm7', low: ['0:.75 0:.25 -:.5 0:.5 7:.75 7:.25 5:.5 3:.5', '0:.75 0:.25 -:.5 0:.5 -5:.75 -5:.25 -:.5 -2:.5'],
        lead: 'E3:1 B3:1.5 A3:.5 G3:1 | F#3:1 E3:1 -:2 | A3:1 E4:1.5 D4:.5 C4:1 | B3:1 A3:1 -:2 | E3:1 B3:1.5 D4:.5 B3:1 | A3:1 G3:1 -:2 | E4:1 D4:.5 C4:.5 B3:1 G3:1 | F#3:2 -:2',
        crew: '-:4 | -:2 B4:.5 B4:.5 G4:1 | -:4 | -:2 C5:.5 C5:.5 A4:1 | -:4 | -:2 B4:.5 D5:.5 B4:1 | -:4 | -:2 D5:.5 B4:.5 F#4:1', shout: ['--------', '----X-X-'],
        drum: { kick: ['X-------X-------'], boota: ['--X-------X-----'], bootb: ['---x-------x----'], hat: ['x-xxx-xxx-xxx-xx'], snare: ['----x--.----x--.', '----x--.----x-xx'], jolt: ['X---------------', '------------X---', '----------------', '------------X---'], conga: ['-----xx------x-x'] } },
      // all of them sing, and it goes nearly straight
      B: { bars: 8, lift: 1.03, chords: 'Cmaj9 D13 Em9*2 Cmaj9 D13 Bm7*2', low: ['0:.75 0:.25 7:.5 0:.5 12:.75 7:.25 9:.5 7:.5'],
        lead: 'G3:1.5 B3:.5 E4:2 | D4:1 B3:1 A3:2 | B3:1.5 D4:.5 E4:1.5 F#4:.5 | G4:1 F#4:1 E4:2 | E4:1.5 D4:.5 B3:2 | A3:1 D4:1 F#4:2 | F#4:1.5 E4:.5 D4:1 B3:1 | A3:1 F#3:1 -:2',
        crew: 'E4:2 G4:2 | F#4:2 D4:2 | G4:2 B4:2 | B4:2 -:1 B4:.5 D5:.5 | G4:2 E4:2 | F#4:2 A4:2 | D5:2 B4:2 | F#4:2 -:1 F#4:.5 A4:.5',
        drum: { kick: ['X-----x-X-------'], boota: ['--X-------X-----'], bootb: ['---x-------x----'], hat: ['x-xxx-xxx-xxx-xx'], snare: ['----X--.----X--.', '----X--.-x--X.xx'], jolt: ['X---------------', '----------------', '----------------', '--------------X-'], conga: ['-----xx--x---x-x'], crash: ['X---------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------'] } },
      // on the landing: they lean on it and mutter, and the strings inside go on by themselves
      C: { bars: 8, chords: 'Em9*2 Am9 Em9 Em9*2 F#o Bm7', low: ['0:.75 0:.25 -:1 7:.75 7:.25 -:1', '0:.75 0:.25 -:1 5:.5 3:.5 2:.5 -2:.5'], inner: '4 - 5 6 - 5 4 - 1 - 5 4 - 6 5 4',
        mutter: 'E3:1.5 F#3:.5 G3:1 B3:1 | A3:3 -:1 | C4:1.5 B3:.5 A3:1 E3:1 | G3:3 -:1 | E3:1 G3:1 B3:1 D4:1 | E4:2 B3:2 | C4:1 A3:1 F#3:1 A3:1 | B3:3 -:1',
        drum: { kick: ['X-------X-------'], boota: ['--X-------X-----'], bootb: ['---x-------x----'], brush: ['x-x-x-x-x-x-x-xx'], conga: ['x-.x-.x-x-.x-.xx'], jolt: ['X---------------', '----------------'] } },
      // up it goes: the whole band on the steps, the ropes strain
      L: { bars: 4, chords: 'Em9 F#o Gmaj9 Am9', low: ['0:.5 0:.25 0:.25 0:.5 0:.5 1:.5 1:.25 1:.25 1:.5 1:.5'], lead: 'E3:1 F#3:1 G3:1 A3:1 | A3:1 B3:1 C4:1 D4:1 | B3:1 C4:1 D4:1 E4:1 | C4:1 D4:1 E4:1 -:1', crew: '-:.5 B4:.5 -:.5 B4:.5 -:.5 D5:.5 -:.5 D5:.5 | -:.5 C5:.5 -:.5 C5:.5 -:.5 E5:.5 -:.5 E5:.5 | -:.5 D5:.5 -:.5 D5:.5 -:.5 F#5:.5 -:.5 F#5:.5 | -:.5 E5:.5 -:.5 E5:.5 -:.5 G5:.5 -:.5 G5:.5',
        drum: { kick: ['X---X---X---X---'], snare: ['x.x.x.xxx.x.xxxx'], hat: ['x-x-x-x-x-x-x-x-'], strain: ['X---------------', '--------X-------'], jolt: ['----------------', '----------------', '----------------', '------------X---'] } },
    },
    cues: {
      won: { beat: 0.5, beats: 9, chords: 'Dwin:1 Gwin:8', low: 'D2:1 G2:8', lead: 'A3:.5 B3:.5 D4:1.5 B3:.5 A3:.5 D4:5.5', crew: '-:3.5 D5:.5 A5:.5 B5:4.5', drum: { crash: ['X'], kick: ['x---X'], jolt: ['--------------X'] } },
      roll: { beat: 0.16, beats: 9, drum: { conga: ['x-xx-xxxx'], boota: ['--x-x-x-x'], snare: ['.....xxxX'] } }, lost: { beat: 0.66 },
    },
  },

  sleepwalker: {
    loud: 0.199, beat: 0.225, beats: 12, pulse: 3, echo: 0.38, turns: true, form: ['A', 'B', 'C'],
    moods: { awake: { form: ['N'], beat: 0.118, lift: 0.82 } }, mood: (s) => (s.awake ? 'awake' : null),
    parts: {
      air: { play: 'hold', inst: 'haze', loud: 0.05, wide: 7, open: 0.4, close: 0.5, room: 0.4, dip: [340, 0.7, -6] },
      low: { play: 'figure', inst: 'slap', loud: 0.3, open: 0.003, close: 0.07, room: 0.03 },
      box: { play: 'line', inst: 'pearl', loud: 0.3, close: 0.6, side: 0.2, room: 0.4, echo: 0.25 },
      murmur: { play: 'line', inst: 'fret', loud: 0.32, open: 0.03, close: 0.15, side: -0.2, room: 0.25, echo: 0.12 },
      reed: { play: 'line', inst: 'reed', loud: 0.3, open: 0.04, close: 0.12, side: -0.1, room: 0.3, echo: 0.12 },
      inner: { play: 'arp', inst: 'pearl', loud: 0.18, step: 1, close: 0.4, over: 12, spread: 0.7, room: 0.4, echo: 0.2 },
      lead: { play: 'line', inst: 'brass', loud: 0.42, open: 0.012, close: 0.06, side: 0.1, room: 0.25, echo: 0.1 },
      shout: { play: 'stab', inst: 'brass', loud: 0.09, open: 0.008, close: 0.05, spread: 0.5, room: 0.3 },
      drum: { play: 'beat', loud: 0.9, room: 0.16, more: { hat: 1.4, brush: 2 } },
    },
    sections: {
      // the music box, the paws on tiptoe, the snore
      A: { bars: 8, chords: 'Em11*2 Cmaj9*2 Am9*2 F#o Bm7', low: ['0:1 -:2 7:1 -:1 6:1 5:1 -:2 3:1 -:1 2:1', '0:1 -:2 3:1 -:1 5:1 6:1 -:2 7:1 -:1 -1:1'],
        box: 'E5:3 B5:3 A5:2 G5:1 F#5:3 | E5:3 G5:3 B4:6 | E5:3 B5:3 D6:2 B5:1 A5:3 | G5:6 E5:6 | C5:3 A5:3 G5:2 E5:1 D5:3 | E5:3 G5:3 A5:6 | F#5:3 A5:3 C6:2 A5:1 F#5:3 | B5:6 -:6', murmur: '-:12 | -:6 E4:2 D4:1 B3:3 | -:12 | -:3 B3:2 D4:1 G4:3 E4:3 | -:12 | -:6 C4:2 B3:1 A3:3 | -:12 | -:3 F#4:2 E4:1 D4:3 B3:3',
        drum: { snore: ['X-----------'], sigh: ['------X-----'], kick: ['X-----x-----', 'X-----x--x--'], hat: ['x.x-x.x.x-x.x.x-x.x.x-xx'], brush: ['---x-----x--', '---x-----x-x'], conga: ['--x-xx--x-x-'] } },
      // he walks, paws out: the bass without frets has the tune, the box remembers a piece of it
      B: { bars: 8, chords: 'Am9*2 D13*2 Gmaj9 Cmaj9 Bm7*2', low: ['0:2 0:1 7:2 0:1 12:2 7:1 5:2 3:1', '0:2 0:1 7:2 0:1 3:2 5:1 6:2 7:1'],
        murmur: 'E3:3 C4:3 B3:2 A3:1 G3:3 | A3:6 -:6 | F#3:3 D4:3 C4:2 B3:1 A3:3 | D4:6 -:3 E4:3 | D4:3 B4:3 A4:2 G4:1 F#4:3 | E4:6 D4:3 B3:3 | D4:3 F#4:3 E4:2 D4:1 B3:3 | B3:6 -:6', box: '-:12 | -:6 E5:2 A5:1 C6:3 | -:12 | -:6 D5:2 F#5:1 A5:3 | -:12 | G5:6 B5:6 | -:12 | -:6 F#5:2 A5:1 B5:3',
        drum: { snore: ['X-----------'], sigh: ['------X-----'], kick: ['X----xX-----', 'X----xX--x--'], hat: ['x.x-x.x.x-x.x.x-x.x.x-xx'], snare: ['---x-----x--', '---x-----x.x'], conga: ['--x-xx--x-xx'] } },
      // deep asleep: he mends. The reed over a box that runs by itself
      C: { bars: 8, chords: 'Cmaj9*2 Em11*2 Am9*2 Bm7*2', air: 1, low: ['0:3 -:2 0:1 7:3 -:3', '0:3 -:2 7:1 5:3 -:3'], inner: '3 5 7 5 6 4 3 5 7 6 5 4', reed: 'E4:6 B4:6 | A4:3 G4:3 E4:6 | G4:6 B4:6 | D5:3 B4:3 A4:6 | C5:6 E5:6 | D5:3 C5:3 A4:6 | B4:6 F#4:6 | A4:9 -:3',
        drum: { snore: ['X-----------'], sigh: ['------X-----'], kick: ['X-----x-----'], brush: ['x-xx-xx-xx-x'], hat: ['-.--.--.--.--.--.--.--.-'], conga: ['--.-x.--.-xx'] } },
      // the nightmare: his own lullaby, twice as fast, on brass
      N: { bars: 8, air: 0, chords: 'Em9*2 F#o*2 Cmaj9*2 F#o Bm7', low: ['0:1 0:1 0:1 7:1 0:1 0:1 6:1 0:1 0:1 5:1 3:1 2:1', '0:1 0:1 0:1 7:1 0:1 0:1 10:1 0:1 0:1 7:1 6:1 5:1'], lead: 'E4:3 B4:3 A#4:2 A4:1 F#4:3 | E4:3 G4:3 B3:3 -:3 | F#4:3 C5:3 B4:2 A4:1 E4:3 | F#4:3 A4:3 C5:3 -:3 | E4:3 B4:3 D5:2 B4:1 A4:3 | G4:3 E4:3 B4:3 -:3 | F#4:3 A4:3 C5:2 A4:1 F#4:3 | B4:3 A4:3 F#4:3 -:3',
        shout: ['------------', '---------X-X'], box: '-:12 | -:9 B5:1 E6:1 D6:1 | -:12 | -:9 A5:1 C6:1 E6:1 | -:12 | -:9 B5:1 E6:1 D6:1 | -:12 | -:9 F#5:1 A5:1 B5:1', drum: { kick: ['X--x--X--x--', 'X--x--X-xx--'], snare: ['---X-----X--', '---X-----X.x'], hat: ['x-xx-xx-xx-x'], growl: ['X-----------', '------------'], crash: ['X-----------', '------------', '------------', '------------'] } },
    },
    cues: {
      won: { beat: 0.225, beats: 15, chords: 'Dwin:3 Gwin:12', low: 'D2:3 G2:12', box: 'A5:1.5 B5:1.5 D6:3 B5:1 A5:2 D6:6', murmur: '-:6 D4:2 A4:1 B4:6', drum: { crash: ['x'], kick: ['x-----X'], snore: ['--------------X'] } },
      roll: { beat: 0.15, beats: 9, drum: { conga: ['x-xx-xxxx'], snare: ['.....xxxX'] } }, lost: { beat: 0.7 },
    },
  },

  toads: {
    loud: 0.163, beat: 0.17, beats: 8, pulse: 3, echo: 0.34, turns: true, form: ['A', 'B', 'C'],
    moods: { sway: { form: ['S', 'B', 'S', 'C'], beat: 0.155, lift: 1 } }, mood: (s, was) => (half(s, was) ? 'sway' : null),
    parts: {
      low: { play: 'figure', inst: 'slap', loud: 0.27, open: 0.003, close: 0.05, room: 0.03 },
      one: { play: 'line', inst: 'reed', loud: 0.32, open: 0.008, close: 0.05, side: 0.6, room: 0.25, echo: 0.1 },
      two: { play: 'line', inst: 'brass', loud: 0.36, open: 0.01, close: 0.05, side: -0.05, room: 0.25, echo: 0.08 },
      three: { play: 'line', inst: 'fret', loud: 0.42, open: 0.015, close: 0.06, side: -0.6, room: 0.25, echo: 0.08 },
      shout: { play: 'stab', inst: 'vibes', loud: 0.22, close: 0.08, spread: 0.5, room: 0.25 },
      drum: { play: 'beat', loud: 0.62, room: 0.14, more: { hat: 1.4 } },
    },
    sections: {
      // the canon: one says, the next repeats, the last repeats
      A: { bars: 8, chords: 'Em11*4 Cmaj9*2 D13*2', low: ['0:3 0:3 7:2', '0:3 12:3 7:2'], one: HOPS, two: after(down(HOPS, 1), 1, '-:8'), three: after(down(HOPS, 2), 2, '-:8'),
        drum: { small: ['X---------------', '----------------'], middle: ['------X---------', '----------------'], big: ['------------X---', '----------------'], kick: ['X-----X-----X---', 'X-----X---x-X---'], snare: ['------------x---', '------------x-.x'], hat: ['x-x-x-x-x-x-x-xx'], conga: ['---x----x-x---x-', '---x-x--x-x--xxx'] } },
      // a word, and the same word from below
      B: { bars: 8, lift: 1.03, chords: 'Am9 D13 Gmaj9 Cmaj9 Am9 D13 Bm7*2', low: ['0:1 -:2 0:1 -:2 7:1 0:1', '0:1 -:2 0:1 -:2 12:1 10:1'],
        one: 'E5:1 G5:1 A5:1 C6:3 -:2 | -:8 | D5:1 F#5:1 A5:1 B5:3 -:2 | -:8 | A5:1 G5:1 E5:1 C5:3 -:2 | -:8 | B5:1 A5:1 F#5:1 D5:3 -:2 | F#5:1 A5:1 B5:1 -:5', two: '-:8 | E4:1 G4:1 A4:1 C5:3 -:2 | -:8 | D4:1 F#4:1 A4:1 B4:3 -:2 | -:8 | A4:1 G4:1 E4:1 C4:3 -:2 | -:8 | F#4:1 A4:1 B4:1 -:5', three: '-:6 A3:2 | -:6 D4:2 | -:6 G3:2 | -:6 G3:2 | -:6 A3:2 | -:6 A3:2 | -:6 F#3:2 | F#3:1 A3:1 B3:1 -:3 B3:2',
        drum: { small: ['------X---------', '----------------'], middle: ['----------------', '------X---------'], big: ['----------------', '----------------', '----------------', '------------X---'], kick: ['X-----X-----X---'], snare: ['------x-----X---', '------x-----X-xx'], hat: ['x-xxx-x-xxx-x-xx'], conga: ['--x---x-x---x-xx'], crash: ['X---------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------'] } },
      // the lowest one, who carries the others, has it to himself
      C: { bars: 8, chords: 'Em9*2 Am9*2 F#o*2 Bm7*2', low: ['0:3 -:3 7:2', '0:3 -:3 5:1 3:1'], three: 'E3:3 B3:3 A3:2 | G3:3 F#3:3 E3:2 | A3:3 E4:3 D4:2 | C4:3 B3:3 A3:2 | F#3:3 C4:3 B3:2 | A3:3 G3:3 F#3:2 | B3:3 F#4:3 E4:2 | D4:3 B3:3 -:2', shout: ['--x--x-x', '--x--x--'],
        one: '-:8 | -:5 B5:1 G5:1 E5:1 | -:8 | -:5 C6:1 A5:1 E5:1 | -:8 | -:5 C6:1 A5:1 F#5:1 | -:8 | -:5 B5:1 A5:1 F#5:1', drum: { big: ['X-----X-----X---', '----------------'], kick: ['X-----X-----X---'], snare: ['----.-------x---'], hat: ['x-x-x-x-x-x-x-xx'], conga: ['-xx--xx--xx-x-x-', '-xx--xx--xx-xxxx'] } },
      // the coat sways, and nobody waits for the one before him
      S: { bars: 8, chords: 'Em11*4 Cmaj9*2 D13*2', low: ['0:1 0:1 0:1 7:1 0:1 0:1 12:1 7:1'], one: RUSHES, two: after(down(RUSHES, 1), 1, '-:8'), three: after(down(HOPS, 2), 1, '-:8'),
        drum: { small: ['X-------x-----x-', '----X-----x-----'], middle: ['----x-------X---', 'X-------x-----X-'], big: ['--------X-------', '------------X---'], kick: ['X-----X-----X---', 'X--x--X-----X-x-'], snare: ['------x-----X---', '------x-----X-xx'], hat: ['xxx-xxx-xxx-xxxx'], crash: ['X---------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------'] } },
    },
    cues: {
      won: { beat: 0.17, beats: 24, chords: 'Dwin:3 Gwin:21', low: 'D2:3 G2:21', one: 'A5:2 B5:1 D6:5 B5:1 A5:3 D6:12', two: '-:3 A4:2 B4:1 D5:5 B4:1 A4:3 D5:9', drum: { crash: ['X'], kick: ['x--X'], small: ['---------------X'], middle: ['------------------X'], big: ['---------------------X'] } },
      roll: { beat: 0.15, beats: 9, drum: { conga: ['x-xx-xxxx'], small: ['X--X--X--'], snare: ['.....xxxX'] } }, lost: { beat: 0.6 },
    },
  },

  angler: {
    loud: 0.181, beat: 5 / 12, beats: 4, echo: 0.3125, turns: true, form: ['A', 'B', 'C'],
    moods: { bite: { form: ['R'], beat: 0.39, lift: 0.83 } }, mood: (s) => (s.held > 0 ? 'bite' : null),
    parts: {
      low: { play: 'figure', inst: 'slap', loud: 0.3, open: 0.004, close: 0.1, room: 0.04 },
      air: { play: 'stab', inst: 'haze', loud: 0.22, wide: 7, open: 0.006, close: 0.05, room: 0.3, echo: 0.35, dip: [340, 0.7, -6] },
      vibes: { play: 'stab', inst: 'vibes', loud: 0.22, close: 0.08, spread: 0.4, room: 0.3, echo: 0.4 },
      lead: { play: 'line', inst: 'brass', loud: 0.36, open: 0.02, close: 0.1, side: 0.2, room: 0.3, echo: 0.45 },
      reed: { play: 'line', inst: 'reed', loud: 0.26, open: 0.03, close: 0.1, side: -0.25, room: 0.3, echo: 0.35 },
      drum: { play: 'beat', loud: 0.75, room: 0.18, echo: 0.1, more: { hat: 1.5 } },
    },
    sections: {
      // he throws the line, the float plops, he waits
      A: { bars: 8, chords: 'Em9*4 Am9*2 Em9*2', low: ['0:1 -:.5 0:.5 3:.5 5:.5 7:1', '-:1 7:.5 5:.5 3:.5 0:.5 -2:1'], air: ['--x---x-'], vibes: ['--x---x-', '--x---xx'], lead: '-:4 | -:1 E4:.5 B4:1.5 -:1 | -:4 | -:1 A4:.5 G4:.5 E4:1 -:1 | -:4 | -:1 C5:.5 E5:1.5 -:1 | -:4 | -:1 B4:.5 A4:.5 F#4:.5 E4:1 -:.5',
        drum: { reel: ['X---------------', '----------------', '----------------', '----------------'], plop: ['----------X-----', '----------------', '----------------', '--------------x-'], kick: ['--------X-------', '--------X-----x-'], snare: ['--------X-------', '--------X------.'], hat: ['x-x.x-x.x-x.x-xx', 'x-x.x-x.x-xxx-x.'], conga: ['---x--x----x--x-', '---x--x--x-x-xx-'] } },
      // it is getting dark on the water: the tune in full
      B: { bars: 8, lift: 1.03, chords: 'Cmaj9 D13 Em9*2 Am9 D13 Bm7*2', low: ['0:1 0:.5 -:.5 7:.5 -:.5 12:.5 7:.5', '0:1 0:.5 -:.5 7:.5 5:.5 3:.5 2:.5'], air: ['--x---x-'], vibes: ['--x---x-'], reed: 'E4:1 B4:2 A4:1 | F#4:3 -:1 | G4:1 B4:1 D5:2 | B4:3 -:1 | C5:1 E5:2 D5:1 | A4:3 -:1 | F#4:1 A4:1 D5:2 | B4:3 -:1', lead: '-:4 | -:2 D4:.5 F#4:.5 A4:1 | -:4 | -:2 E4:.5 G4:.5 B4:1 | -:4 | -:2 D4:.5 E4:.5 F#4:1 | -:4 | -:2 F#4:.5 A4:.5 B4:1',
        drum: { kick: ['X-------X-------', 'X-------X-----x-'], snare: ['--------X-------', '--------X----.-x'], hat: ['x-xxx-x.x-xxx-xx'], conga: ['---x--x----x--xx'], plop: ['----------------', '----------------', '----------------', '--------------X-'], crash: ['x---------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------'] } },
      // hardly anything: the bass, the drum and what the water gives back
      C: { bars: 8, chords: 'Am9*2 Em9*2 F#o*2 Bm7*2', low: ['0:1 -:.5 0:.5 3:.5 5:.5 7:1', '0:.5 0:.5 -:1 10:.5 7:.5 5:.5 3:.5'], air: ['--x-----', '------x-'], lead: 'E4:.5 -:3.5 | -:3 C4:.5 A3:.5 | B4:.5 -:3.5 | -:3 G4:.5 E4:.5 | A4:.5 -:3.5 | -:3 C5:.5 A4:.5 | F#4:.5 -:3.5 | -:2 B4:.5 A4:.5 F#4:1',
        drum: { kick: ['--------X-------', 'X-------X-----x-'], snare: ['--------X--x----', '--------X-----.x'], hat: ['x-x.x-x.x-x.x-xx'], conga: ['x--x--x---x--x--', 'x--x--x--xx-x-x-'], plop: ['------X---------', '----------------'], reel: ['----------------', '----------------', '----------------', '--------X-------'] } },
      // he has hooked something: he winds
      R: { bars: 8, chords: 'Em9 Am9 Em9 Bm7 Cmaj9 D13 F#o Bm7', low: ['0:.5 0:.5 7:.5 0:.5 12:.5 0:.5 7:.5 5:.5'], air: ['--x---x-'], vibes: ['--x---x-', '--x---xx'], lead: 'E4:.5 E4:.5 F#4:.5 F#4:.5 G4:.5 G4:.5 B4:1 | A4:1 G4:.5 E4:.5 C4:1 -:1 | E4:.5 E4:.5 G4:.5 G4:.5 A4:.5 A4:.5 D5:1 | B4:1 A4:.5 F#4:.5 D4:1 -:1 | G4:.5 G4:.5 A4:.5 A4:.5 B4:.5 B4:.5 E5:1 | D5:1 B4:.5 A4:.5 F#4:1 -:1 | A4:.5 A4:.5 C5:.5 C5:.5 E5:1 C5:1 | B4:1.5 A4:.5 F#4:1 -:1',
        drum: { reel: ['X-------X-------', 'X---------------'], kick: ['X---X---X---X---'], snare: ['--------X-------', '--------X---.-xx'], hat: ['x-xxx-xxx-xxx-xx'], conga: ['--x--x-x--x--x-x'], plop: ['----------------', '------------X---'], crash: ['X---------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------'] } },
    },
    cues: {
      won: { beat: 0.4, beats: 9, chords: 'Dwin:1 Gwin:8', low: 'D2:1 G2:8', lead: 'A4:.5 B4:.5 D5:1.5 B4:.5 A4:.5 D5:5.5', reed: '-:3.5 D5:.5 A5:.5 B5:4.5', drum: { crash: ['X'], kick: ['x---X'], plop: ['------------X'] } },
      roll: { beat: 0.15, beats: 9, drum: { conga: ['x-xx-xxxx'], reel: ['X---X----'], snare: ['......xxX'] } }, lost: { beat: 0.62 },
    },
  },

  nurse: {
    loud: 0.194, beat: 0.12, beats: 12, pulse: 3, echo: 0.36, turns: true, form: ['A', 'B', 'C'],
    moods: { fed: { form: ['F', 'B'], beat: 0.128, lift: 0.98 } }, mood: (s, was) => (was || s.drawn > 0 ? 'fed' : null),
    parts: {
      low: { play: 'figure', inst: 'slap', loud: 0.3, open: 0.003, close: 0.04, room: 0.03 },
      run: { play: 'line', inst: 'gut', loud: 0.36, close: 0.16, side: 0.15, room: 0.25, echo: 0.08 },
      lead: { play: 'line', inst: 'reed', loud: 0.3, open: 0.02, close: 0.07, side: -0.2, room: 0.3, echo: 0.12 },
      thick: { play: 'line', inst: 'brass', loud: 0.42, open: 0.015, close: 0.06, side: -0.1, room: 0.25, echo: 0.08 },
      shout: { play: 'stab', inst: 'vibes', loud: 0.22, close: 0.08, spread: 0.5, room: 0.3 },
      drum: { play: 'beat', loud: 0.72, room: 0.14, more: { hat: 1.3 } },
    },
    sections: {
      // the dance; the gnat goes by
      A: { bars: 8, chords: 'Em9*2 Am9*2 Em9*2 F#o Bm7', low: ['0:1 -:2 7:1 -:2 0:1 -:2 7:1 -:2', '0:1 -:2 7:1 -:2 3:1 -:2 2:1 -:2'],
        run: 'E5:1 B4:1 E5:1 B5:1 A5:1 G5:1 F#5:1 G5:1 A5:1 G5:1 F#5:1 E5:1 | G5:1 F#5:1 E5:1 D5:1 E5:1 F#5:1 E5:3 -:3 | A5:1 E5:1 A5:1 C6:1 B5:1 A5:1 G5:1 A5:1 B5:1 A5:1 G5:1 E5:1 | C5:1 D5:1 E5:1 G5:1 E5:1 D5:1 C5:3 -:3 | E5:1 B4:1 E5:1 B5:1 A5:1 G5:1 F#5:1 G5:1 A5:1 B5:1 A5:1 G5:1 | B5:1 A5:1 G5:1 F#5:1 G5:1 F#5:1 E5:3 -:3 | F#5:1 A5:1 C6:1 B5:1 A5:1 G5:1 F#5:1 E5:1 F#5:1 A5:1 F#5:1 E5:1 | D5:1 E5:1 F#5:1 A5:1 F#5:1 D5:1 B4:3 -:3',
        drum: { gnatl: ['X-----------', '------------', '------------', '------------'], gnatr: ['------------', '------------', '------X-----', '------------'], kick: ['X-----X-----'], snare: ['---x-----x--', '---x-----x.x'], hat: ['X.xx.xX.xx.x'], conga: ['--x--x--x--x', '--x--x--xxxx'], drop: ['------------', '--------X--X'] } },
      // she comes nearer: a long tune over the running
      B: { bars: 8, lift: 1.03, chords: 'Cmaj9 D13 Em9*2 Cmaj9 D13 Bm7*2', low: ['0:1 -:1 0:1 7:1 -:1 7:1 12:1 -:1 7:1 5:1 -:1 3:1'], lead: 'G4:3 E5:6 D5:3 | A4:9 F#4:3 | G4:3 B4:3 D5:6 | B4:9 -:3 | E5:3 G5:6 E5:3 | F#5:6 D5:3 A4:3 | B4:3 D5:3 F#5:6 | B4:9 -:3', run: 'E5:1 G5:1 E5:1 -:9 | D5:1 F#5:1 D5:1 -:9 | E5:1 B5:1 G5:1 -:9 | -:6 E5:1 F#5:1 G5:1 A5:1 B5:1 G5:1 | E5:1 G5:1 E5:1 -:9 | D5:1 A5:1 F#5:1 -:9 | D5:1 F#5:1 D5:1 -:9 | -:6 F#5:1 A5:1 B5:1 A5:1 F#5:1 D5:1', shout: ['---x-----x--'],
        drum: { kick: ['X-----X-----', 'X-----X-x---'], snare: ['---X-----X--', '---X-----X.x'], hat: ['X.xx.xX.xx.x'], conga: ['-xx-xx-xx-xx'], gnatr: ['------------', '------------', '------------', '------X-----'], crash: ['X-----------', '------------', '------------', '------------', '------------', '------------', '------------', '------------'] } },
      // on tiptoe down the ward: heels, drops, and the needle
      C: { bars: 8, chords: 'Em9*2 F#o*2 Am9*2 F#o Bm7', low: ['0:1 -:5 0:1 -:5', '0:1 -:2 1:1 -:2 2:1 -:2 3:1 -:2'], run: 'E5:1 -:2 F#5:1 -:2 G5:1 -:2 F#5:1 -:2 | E5:1 G5:1 B5:1 -:9 | F#5:1 -:2 G5:1 -:2 A5:1 -:2 G5:1 -:2 | F#5:1 A5:1 C6:1 -:9 | A5:1 -:2 B5:1 -:2 C6:1 -:2 B5:1 -:2 | A5:1 C6:1 E6:1 -:9 | F#5:1 A5:1 C6:1 A5:1 C6:1 A5:1 F#5:1 A5:1 F#5:1 E5:1 F#5:1 E5:1 | D5:1 F#5:1 A5:1 B5:3 -:6', shout: ['------------', '---X--------'],
        drum: { gnatl: ['------------', '-----X------', '------------', '------------'], gnatr: ['------------', '------------', '------------', '-----X------'], drop: ['--X-----X---', '------X--X--'], sting: ['------------', '---X--------'], conga: ['x-.x-.x-.x-.', 'x--x-xx-xx-x'], hat: ['x.xx.xx.xx.x'], kick: ['X-----x-----'] } },
      // full of blood: the same dance an octave down, on brass, and it does not walk straight
      F: { bars: 8, chords: 'Em9*2 Am9*2 Em9*2 F#o Bm7', low: ['0:1 0:1 0:1 7:1 -:1 7:1 0:1 0:1 0:1 6:1 -:1 5:1'], thick: 'E4:1 B3:1 E4:1 B4:1 A4:1 G4:1 F#4:1 G4:1 A4:1 G4:1 F#4:1 E4:1 | G4:1 F#4:1 E4:1 D#4:1 E4:1 F#4:1 E4:3 -:3 | A4:1 E4:1 A4:1 C5:1 B4:1 A4:1 G4:1 A4:1 B4:1 A4:1 G4:1 E4:1 | C4:1 D4:1 E4:1 G4:1 F4:1 D4:1 C4:3 -:3 | E4:1 B3:1 E4:1 B4:1 A4:1 G4:1 F#4:1 G4:1 A4:1 B4:1 A4:1 G4:1 | B4:1 A#4:1 A4:1 F#4:1 G4:1 F#4:1 E4:3 -:3 | F#4:1 A4:1 C5:1 B4:1 A4:1 G4:1 F#4:1 E4:1 F#4:1 A4:1 F#4:1 E4:1 | D4:1 E4:1 F#4:1 A4:1 F#4:1 D4:1 B3:3 -:3', run: '-:12 | -:9 B5:1 E6:1 B5:1 | -:12 | -:9 A5:1 C6:1 E6:1 | -:12 | -:9 E5:1 G5:1 B5:1 | -:12 | -:9 F#5:1 A5:1 B5:1',
        drum: { gnatd: ['X-----------', '------------', '------------', '------------'], drop: ['--x--x--x--x', '--x--x--X-X-'], kick: ['X--x--X-----', 'X--x--X--x--'], snare: ['---X-----X--', '---X-----Xxx'], hat: ['X.xx.xX.xx.x'], conga: ['x-xx-xx-xx-x'], crash: ['X-----------', '------------', '------------', '------------', '------------', '------------', '------------', '------------'] } },
    },
    cues: {
      won: { beat: 0.13, beats: 30, chords: 'Dwin:6 Gwin:24', low: 'D2:6 G2:24', run: 'A5:3 B5:3 D6:6 B5:2 A5:4 D6:12', lead: '-:15 D5:3 A5:2 B5:10', drum: { crash: ['X'], kick: ['x-----X'], gnatr: ['----------------------X'], drop: ['------------------X--X'] } },
      roll: { beat: 0.14, beats: 9, drum: { conga: ['x-xx-xxxx'], drop: ['x--x--x-x'], snare: ['.....xxxX'] } }, lost: { beat: 0.58 },
    },
  },

  dentist: {
    loud: 0.198, beat: 15 / 41, beats: 4, echo: 0.27, turns: true, form: ['A', 'B', 'C'],
    moods: { haste: { form: ['D', 'B', 'D', 'C'], beat: 0.335, lift: 0.94 } }, mood: (s, was) => (half(s, was) ? 'haste' : null),
    parts: {
      low: { play: 'figure', inst: 'slap', loud: 0.3, open: 0.003, close: 0.04, room: 0.03 },
      chisel: { play: 'line', inst: 'vibes', loud: 0.27, close: 0.05, side: 0.2, room: 0.22, echo: 0.08 },
      lead: { play: 'line', inst: 'brass', loud: 0.32, open: 0.008, close: 0.05, side: -0.1, room: 0.25, echo: 0.08 },
      reed: { play: 'line', inst: 'reed', loud: 0.33, open: 0.01, close: 0.05, side: -0.35, room: 0.25, echo: 0.1 },
      shout: { play: 'stab', inst: 'brass', loud: 0.09, open: 0.006, close: 0.04, spread: 0.5, room: 0.25 },
      drum: { play: 'beat', loud: 0.55, room: 0.13, more: { hat: 1.3 } },
    },
    sections: {
      // twice, twice, twice
      A: { bars: 8, chords: 'Em9*2 Cmaj9*2 Am9*2 F#o Bm7', low: ['0:.25 0:.25 -:.5 7:.25 7:.25 -:.5 0:.25 0:.25 -:.5 5:.25 5:.25 3:.25 3:.25'],
        chisel: twice('E5 B5 A5 G5 F#5 G5 E5 B4 | E5 G5 F#5 E5 D5 E5 B4 G4 | E5 B5 A5 G5 E5 G5 D5 B4 | G4 B4 D5 E5 G5 E5 D5 B4 | A4 E5 D5 C5 B4 C5 A4 E4 | A4 C5 E5 G5 A5 G5 E5 C5 | F#5 C6 B5 A5 G5 A5 F#5 E5 | D5 F#5 A5 F#5 B5 A5 F#5 D5'), shout: ['--------', '------XX'],
        drum: { kick: ['XX------XX------', 'XX------XX--x---'], snare: ['----XX------XX--'], hat: ['x-xxx-xxx-xxx-xx'], tooth: ['X-X-------------', '----------------'], conga: ['--xx--xx--xx--xx'], drill: ['----------------', '----------------', '----------------', '--------X-------'], tail: ['----------------', '----------------', '----------------', '------------XX--'] } },
      // the brass has the tune, in pairs, and leaves holes for the other hand
      B: { bars: 8, lift: 1.03, chords: 'Am9 D13 Gmaj9 Cmaj9 Am9 D13 Bm7*2', low: ['0:.25 0:.25 0:.5 -:.5 7:.25 7:.25 12:.5 7:.25 7:.25 5:.5 3:.5'], lead: 'E4:.5 E4:.5 C5:1 B4:.5 B4:.5 A4:1 | F#4:.5 F#4:.5 A4:1 -:2 | D4:.5 D4:.5 B4:1 A4:.5 A4:.5 G4:1 | E4:.5 E4:.5 G4:1 -:2 | E4:.5 E4:.5 E5:1 D5:.5 D5:.5 C5:1 | A4:.5 A4:.5 F#4:1 -:2 | F#4:.5 F#4:.5 D5:1 B4:.5 B4:.5 A4:1 | F#4:.5 F#4:.5 B4:1 -:2',
        reed: '-:4 | -:2 D5:.25 D5:.25 E5:.25 E5:.25 F#5:.25 F#5:.25 A5:.5 | -:4 | -:2 B4:.25 B4:.25 D5:.25 D5:.25 E5:.25 E5:.25 G5:.5 | -:4 | -:2 A4:.25 A4:.25 B4:.25 B4:.25 D5:.25 D5:.25 F#5:.5 | -:4 | -:2 D5:.25 D5:.25 F#5:.25 F#5:.25 A5:.25 A5:.25 B5:.5',
        drum: { kick: ['XX----x-XX------'], snare: ['----XX------XX--', '----XX------XXxx'], hat: ['x-xxx-xxx-xxx-xx'], conga: ['--xx--xx--xx--xx'], tooth: ['----------------', '--------X-X-----'], crash: ['X---------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------'] } },
      // he pulls: up by half steps, up, and out
      C: { bars: 8, chords: 'Em9*2 F#o*2 Cmaj9*2 F#o Bm7', low: ['0:.25 0:.25 -:1.5 0:.25 0:.25 -:1.5', '0:.25 0:.25 -:1.5 0:.25 0:.25 -:.5 7:.25 7:.25 -:.5'], lead: 'E4:1 F4:1 F#4:1 G4:1 | B4:.25 B4:.25 -:3.5 | F#4:1 G4:1 G#4:1 A4:1 | C5:.25 C5:.25 -:3.5 | G4:1 G#4:1 A4:1 A#4:1 | B4:.25 B4:.25 -:3.5 | A4:1 A#4:1 B4:1 C5:1 | F#5:.25 F#5:.25 -:3.5', chisel: '-:4 | -:1 E5:.25 E5:.25 G5:.25 G5:.25 B5:.25 B5:.25 G5:.25 G5:.25 E5:1 | -:4 | -:1 F#5:.25 F#5:.25 A5:.25 A5:.25 C6:.25 C6:.25 A5:.25 A5:.25 F#5:1 | -:4 | -:1 G5:.25 G5:.25 B5:.25 B5:.25 D6:.25 D6:.25 B5:.25 B5:.25 G5:1 | -:4 | -:1 F#5:.25 F#5:.25 A5:.25 A5:.25 B5:.25 B5:.25 A5:.25 A5:.25 F#5:1',
        drum: { drill: ['X---------------', '----------------', '----------------', '----------------'], strain: ['----------------', '----------------', 'X---------------', '----------------'], pop: ['----------------', 'X---------------'], kick: ['XX------XX------'], snare: ['--------------xx', '----XX------XX--'], hat: ['x-xxx-xxx-xxx-xx'], conga: ['--xx--xx--xx--xx'], tooth: ['----------------', '------------X-X-'] } },
      // in a hurry: pairs of pairs, and the drill whenever it likes
      D: { bars: 8, chords: 'Em9*2 Cmaj9*2 Am9*2 F#o Bm7', low: ['0:.25 0:.25 0:.25 0:.25 7:.25 7:.25 0:.25 0:.25 0:.25 0:.25 0:.25 0:.25 5:.25 5:.25 3:.25 3:.25'], chisel: twice('E5 E5 B5 B5 A5 A5 G5 F#5 | E5 E5 G5 G5 F#5 F#5 E5 D5 | E5 E5 B5 B5 D6 D6 B5 A5 | G5 G5 E5 E5 D5 D5 B4 D5 | A4 A4 E5 E5 D5 D5 C5 B4 | A5 A5 G5 G5 E5 E5 C5 E5 | F#5 F#5 C6 C6 B5 B5 A5 G5 | F#5 F#5 A5 A5 B5 B5 F#5 D5'), lead: 'E3:.5 E3:.5 -:1 E3:.5 E3:.5 -:1 | E3:.5 E3:.5 -:1 G3:.5 G3:.5 -:1 | C4:.5 C4:.5 -:1 B3:.5 B3:.5 -:1 | G3:.5 G3:.5 -:1 E3:.5 E3:.5 -:1 | A3:.5 A3:.5 -:1 A3:.5 A3:.5 -:1 | C4:.5 C4:.5 -:1 E4:.5 E4:.5 -:1 | F#3:.5 F#3:.5 -:1 A3:.5 A3:.5 -:1 | B3:.5 B3:.5 -:1 F#3:.5 F#3:.5 -:1',
        drum: { kick: ['XX--XX--XX--XX--'], snare: ['----XX------XX-x', '----XX--xx--XXxx'], hat: ['xxxxxxxxxxxxxxxx'], tail: ['----------------', '------------XX--'], drill: ['X---------------', '----------------', '--------X-------', '----------------'], tooth: ['--------X-X-----', '----------------'], crash: ['X---------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------'] } },
    },
    cues: {
      won: { beat: 0.366, beats: 11, chords: 'Dwin:2 Gwin:9', low: 'D2:2 G2:9', lead: 'A4:.5 A4:.5 B4:.5 B4:.5 D5:2 B4:.5 A4:.5 D5:6', chisel: '-:5 D5:.5 D5:.5 A5:.5 A5:.5 B5:4', drum: { crash: ['XX'], kick: ['xx--XX'], tooth: ['----------------X-X'] } },
      roll: { beat: 0.14, beats: 9, drum: { conga: ['xx-xx-xxx'], tooth: ['X-X---X-X'], snare: ['.....xxxX'] } }, lost: { beat: 0.6 },
    },
  },
};

// Eight sounds that are the foes themselves, drawn with the pens of music.js. `later`: drawn after all the rest, at leisure.
export const foeInstruments = ({ RATE, TAU, modes, puff, sum, rnd }) => {
  const made = (sec, f) => { const n = Math.round(sec * RATE), d = new Float32Array(n), draw = f(n); for (let k = 0; k < n; k++) d[k] = draw(k / n, k / RATE); return d; };
  // little knocks, `rate(u)` of them a second, each ringing some hollows [Hz, how long it rings, loudness]
  const knocks = (sec, rate, hollows, shape, loose = 0.12) => { const r = hollows.map(([hz, k, l]) => [2 * k * Math.cos(TAU * hz / RATE), -k * k, l, 0, 0]); let turn = 1; return made(sec, () => (u) => { turn += rate(u) / RATE; let hit = 0, s = 0; if (turn >= 1) { turn -= 1 + (rnd() - 0.5) * loose; hit = 0.75 + 0.25 * rnd(); } for (const h of r) { const y = hit + h[0] * h[3] + h[1] * h[4]; h[4] = h[3]; h[3] = y; s += y * h[2]; } return s * shape(u); }); };
  const bow = (rise, fall) => (u) => Math.min(1, u / rise, (1 - u) / fall), one = (d) => ({ d, loop: null });
  return {
    // a big box is knocked, and every string in it answers, softly and out of tune
    jolt: { later: true, draw: () => sum([modes(82, 0.95, [[1, 1, 0.1], [1.72, 0.5, 0.06], [2.9, 0.25, 0.03]], 0.9, 0.2).d, 1], [modes(110, 0.95, [1, 1.06, 1.335, 1.5, 1.79, 2.02, 2.38, 2.7, 3.02, 3.6].map((r, k) => [r, 0.1 - k * 0.006, 0.42 - k * 0.025]), 0).d, 1]) },
    // a breath that flutters
    snore: { later: true, draw: () => { const air = puff(1.15, 180, 900, 99); let turn = 0; return one(made(1.15, () => (u, t) => { turn += (21 + 8 * u) / RATE; return air[Math.round(t * RATE)] * (0.18 + Math.max(0, Math.sin(TAU * turn)) ** 2) * Math.sin(Math.PI * u ** 0.8) ** 1.2; })); } },
    croak: { later: true, draw: () => one(knocks(0.17, (u) => 96 - 34 * u, [[470, 0.988, 1], [930, 0.984, 0.7], [1650, 0.975, 0.3]], bow(0.12, 0.35))) },
    // the ratchet of a reel, faster and slower
    reel: { later: true, draw: () => one(knocks(0.55, (u) => 24 + 40 * Math.sin(Math.PI * u), [[1350, 0.95, 1], [2500, 0.93, 0.5]], bow(0.08, 0.3), 0.05)) },
    // a drop, a float, a tooth that is out
    plop: { later: true, draw: () => { let turn = 0; return one(made(0.13, () => (u, t) => { turn += (360 + 900 * u ** 1.6) / RATE; return Math.sin(TAU * turn) * Math.exp(-t / 0.04) * Math.min(1, t / 0.002); })); } },
    // a gnat goes by: higher as it comes, lower as it goes
    gnat: { later: true, draw: () => { let turn = 0; return one(made(0.75, () => (u, t) => { turn += (640 - 110 / (1 + Math.exp(-(u - 0.5) * 12)) + 9 * Math.sin(TAU * 13 * t)) / RATE; const a = TAU * turn; return (Math.sin(a) + 0.45 * Math.sin(2 * a) + 0.22 * Math.sin(3 * a)) * Math.sin(Math.PI * u) ** 2.4; })); } },
    drill: { later: true, draw: () => { let turn = 0; return one(made(0.65, () => (u, t) => { turn += (230 + 330 * Math.min(1, u * 2.2) ** 0.7 - (u > 0.7 ? 420 * (u - 0.7) : 0)) / RATE; const a = TAU * turn; return (Math.sin(a) + 0.5 * Math.sin(2 * a) + 0.4 * Math.sin(3 * a) + 0.18 * Math.sin(5 * a)) * (0.72 + 0.28 * Math.sin(TAU * 47 * t)) * bow(0.15, 0.22)(u); })); } },
    tooth: { later: true, draw: () => modes(1980, 0.07, [[1, 1, 0.013], [1.62, 0.5, 0.009], [0.51, 0.4, 0.01]], 0.5) },
  };
};
// Their places in the kit: loudness, side, the instrument, how fast it is played
export const FOE_KIT = {
  boota: [0.7, -0.45, 'kick', 1.32], bootb: [0.6, 0.45, 'kick', 1.62], jolt: [0.6, 0.1, 'jolt', 1], strain: [0.32, 0.2, 'creak', 0.7],
  snore: [0.34, -0.3, 'snore', 1], sigh: [0.24, 0.3, 'snore', 0.74], growl: [0.5, 0, 'snore', 1.5],
  small: [0.36, 0.6, 'croak', 1.42], middle: [0.42, -0.05, 'croak', 1.08], big: [0.52, -0.6, 'croak', 0.8],
  reel: [0.26, 0.45, 'reel', 1], plop: [0.42, -0.3, 'plop', 0.8],
  gnatl: [0.15, -0.8, 'gnat', 1], gnatr: [0.15, 0.8, 'gnat', 1.06], gnatd: [0.19, -0.2, 'gnat', 0.7], drop: [0.22, 0.4, 'plop', 1.55], sting: [0.3, 0.1, 'steel', 2.9],
  drill: [0.19, 0.35, 'drill', 1], tooth: [0.36, 0.3, 'tooth', 1], tail: [0.5, -0.4, 'knock', 0.86], pop: [0.6, 0, 'plop', 1.1],
};
