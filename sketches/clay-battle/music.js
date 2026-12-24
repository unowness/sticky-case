// The music of the game: one world, the last lantern at the edge of the wood. The map has an ambient in which a bass without frets sings and a vibraphone answers; every foe has a fast theme of
// its own, made of the same motif (a rising fifth that comes down by steps) and the same family of chords; and the place he stands in is a space the small sounds ring in.
// It is made as a 16-bit machine made it: short instruments drawn here in arithmetic while the page loads (32 kHz, mono, looped), then played from a score, a few voices at a time, live, so the score follows the game.
//   ?music=        nothing, or any other word: the lantern plays. This is the one place where that is decided: NAMES, below
//   ?music=space   no music, only the space round the sounds
//   ?music=off     neither: the sounds as they are by themselves
//
// How the game calls it.
//   the map (walk.js):      music = window.music = makeMusic(Q.get('music')), sounds = makeSounds(muted, music)      it takes the sounds' own audio clock, their waking and their sleep, and hears every name they play
//                           music?.now({ scene: mode, found, map: run.n, place, left: run.left, foe })               every frame, or a few times a second. Of the scenes it knows 'menu', 'gallery', 'walk', 'photo', 'fight', 'album' and passes over the rest;
//                                                                                                                    `foe` is the id of a theme in FIGHTS, or 'master', who waits behind the door of the map (`behind`); not told, or not known, it is the television's
//   the fight (battle.js):  space = makeSpace(HOST?.music, Q.get('music')), sounds = makeSounds(muted, space)         a page inside the map's page with an audio clock of its own: the place round its sounds is made there. Opened alone, it has the space and no music.
//                                                                                                                    With every name it tells how the fight stands (`look`): a theme may turn with it (bossthemes.js, foethemes.js)
//                           (space || voice).cry(who, seconds)                                                       so that the cry rings too
// The rest is learned from the names: tick (the last seconds), foe, photo, cry, spin, pose (a win), fall, over (the time is out), done, and static, the television's snow. Snow cuts the music; in the middle of a fight it is another
// channel, the theme goes on from its next section; ('static', 'crit') swallows the music for a moment and the same theme comes back where it would have been.
// ('word', 'again'): the last screen waits for a finger for as long as he likes, and the calm section waits with him. A photograph looked at once more, with no `photo` played, leaves the music as it is.
// guess: every number was set by theory and by measuring, not by ear.
import { cryInto } from './voice.js';
import { BOSS_KIT, BOSS_THEMES, bossInstruments } from './bossthemes.js';
import { FOE_KIT, FOE_THEMES, foeInstruments } from './foethemes.js';

const RATE = 32000, TAU = Math.PI * 2, AHEAD = 0.3, TURN = 80, LOUD = 1;      // samples a second in an instrument; s of score laid ahead of the clock; ms between two looks at it; the music against the sounds
const HURRY = 15, GULP = 0.9;                                                 // the last seconds, as in run.js; s the snow of a critical hit on the set holds the music down, at the least: it comes back on a beat
const NAMES = { off: null, space: 'space' }, HOME = 'lamp', named = (name) => (Object.hasOwn(NAMES, name || '') ? NAMES[name] : HOME);      // what ?music= may say; anything else, and nothing, is HOME
// How far the music steps back for a sound, dB, and for how long, s. Only for what is rare and large: it must not breathe with the steps.
const YIELD = { foe: [3, 0.4], stuck: [1.5, 0.15], land: [2.5, 0.3], crit: [3, 0.35], blow: [3, 0.35], hurt: [3, 0.35], fall: [2, 0.4], time: [2, 0.3], burn: [2, 0.4], done: [1, 0.4], cry: [5, 2.4], duck: [3, 0.3] };
// For every sound, the smallest step as well, the music makes way only in the two bands where the little speaker speaks, for as long as the knock of it lasts: the loudness stays, so nothing pumps.
const WAY = { bands: [[520, 0.9], [1900, 0.7]], deep: -6, hold: 0.09, back: 0.06 };
// How much of a sound goes into the space: what is heard often stays near and dry, what is rare rings.
const SEND = { step: 0.17, go: 0.12, tick: 0.12, load: 0.12, grab: 0.16, dry: 0.2, glint: 0.3, static: 0.08, pick: 0.32, drink: 0.25, photo: 0.28, card: 0.3, foe: 0.34, over: 0.4, done: 0.4, time: 0.34, shot: 0.3, stuck: 0.28, throw: 0.3, land: 0.34, miss: 0.3, crit: 0.34, burn: 0.26, blow: 0.36, hurt: 0.32, dodge: 0.3, fall: 0.42, spin: 0.26, pose: 0.46, flip: 0.08, sip: 0.25, shove: 0.3, gleam: 0.35, loot: 0.3, take: 0.3, menu: 0.3, page: 0.2, light: 0.42, word: 0.42, cold: 0.25, duck: 0.2 }, CRY = 0.16;
const RING = 0.7;                                                             // all of it at once, 3 dB down (the owner, 2026-12-17: «Может, ревера чуть поменьше надо»)

// ---------- the spaces ----------
// long: s until it is gone; top: the low-pass of its haze, Hz, at the start and at the end; haze: how much of it against the first answers; rise: s the haze takes to gather;
// first: the nearest walls and trunks [s, loudness, side]; ring: what the iron and glass round him sing [Hz, loudness, s]
const SPACES = {
  garden: { long: 1.7, top: [5200, 900], haze: 0.75, rise: 0.05, first: [[0.023, 0.5, -0.7], [0.041, 0.45, 0.8], [0.079, 0.4, -0.4], [0.121, 0.34, 0.6], [0.187, 0.26, -0.9], [0.266, 0.2, 0.7], [0.391, 0.13, -0.5]] },      // trunks, one after another
  gate: { long: 2.4, top: [3600, 700], haze: 0.85, rise: 0.02, first: [[0.017, 0.5, 0.3], [0.061, 0.5, -0.9], [0.118, 0.4, 0.9], [0.179, 0.31, -0.9], [0.241, 0.24, 0.9], [0.302, 0.18, -0.9]] },      // two stone walls throw it to and fro
  clocks: { long: 2, top: [6500, 1800], haze: 0.7, rise: 0.015, first: [[0.013, 0.5, -0.5], [0.029, 0.45, 0.5], [0.053, 0.3, -0.8], [0.083, 0.25, 0.8]], ring: [[494, 0.5, 1.4], [784, 0.45, 1.2], [1175, 0.3, 1], [1661, 0.2, 0.8]] },
  hollow: { long: 1.3, top: [2400, 420], haze: 0.95, rise: 0.03, first: [[0.009, 0.5, 0.4], [0.019, 0.42, -0.6], [0.034, 0.36, 0.7], [0.052, 0.28, -0.3]] },      // under the mushrooms: close and damp
  arena: { long: 2.6, top: [4600, 800], haze: 0.9, rise: 0.035, first: [[0.027, 0.5, -0.8], [0.049, 0.48, 0.8], [0.088, 0.4, -0.5], [0.142, 0.34, 0.5], [0.213, 0.24, -0.9], [0.318, 0.16, 0.9]] },
};

// ---------- the score ----------
// The mood of all three maps is a warm, weightless, wistful calm. What makes it: a slow pulse, chords of a natural minor with a seventh and a ninth on nearly each, two bars and more on a chord while its colour keeps moving,
// a tune that comes late, goes by steps and holds its notes, everything dull-edged, an echo that grows duller. Voices come and go by the bar, nothing runs all the time.
// A line: 'E5:1.5 B5:2.5 | A5:4', a bar between two strokes, the length in beats; '-' is silence. A figure: the same with half steps over the bass of the chord instead of names.
// An arpeggio: places in the chord's notes from below, a token for a step, '-' is silence; `free` lets it run on over the bar lines, so that its length fights with the bar. A beat: X loud, x common, . a ghost; as many steps as the bar is cut into.
// `from`: how many landscapes of the map must be found before this voice joins. Chords: the bass, then the notes over it.
const CHORDS = {
  Am9: 'A1 G3 C4 E4 B4', Bm7: 'B1 A3 D4 F#4 A4', Cmaj9: 'C2 G3 D4 E4 B4', D13: 'D2 C4 E4 F#4 B4', D9s: 'D2 A3 C4 E4 G4', 'D/F#': 'F#2 A3 D4 E4 A4', Em9: 'E2 G3 B3 F#4 B4', Em11: 'E2 G3 B3 D4 A4', A13: 'A1 G3 C#4 F#4 B4', 'F#o': 'F#2 A3 C4 E4 A4', Gmaj9: 'G2 B3 D4 F#4 A4',
  Cwin: 'C2 G3 D4 E4 B4', Dwin: 'D2 A3 D4 F#4 E5', Gwin: 'G2 B3 D4 A4 E5',      // the cadence the three landscapes of a map make, a chord each
};
const CLIMB = 'Em11*2 D/F#*2 Gmaj9*2 Am9*2 Bm7*2 Cmaj9*2 D13*3';      // the last seconds go up the same scale, a bar a second
// The menu waits on the rest, the two chords that can rock for any length; the walk opens out of it into the first section of the tune. The gallery hears all the voices, as if every landscape were found.
const REST = 'III', VOICES = { menu: 0, gallery: 3 };

const LAMP = {
  beat: 10 / 11, beats: 4, echo: { time: 15 / 44, back: 0.38, top: 2000, low: 320, cross: 0.9 }, room: 0.85,      // 66 to the minute and 132
  map: {
    loud: 0.185, form: ['I', 'II', 'III'],
    parts: {
      air: { play: 'hold', inst: 'haze', loud: 0.085, wide: 6, open: 1.4, close: 2, room: 0.4, dip: [340, 0.7, -6] },
      low: { play: 'line', inst: 'sub', loud: 0.15, open: 0.06, close: 0.6, room: 0.05 },
      vibes: { play: 'stab', inst: 'vibes', loud: 0.16, strum: 0.07, spread: 0.5, room: 0.4, echo: 0.25 },
      lead: { play: 'line', inst: 'fret', loud: 0.12, open: 0.03, close: 0.3, room: 0.3, echo: 0.2, flees: true },
      answer: { play: 'line', inst: 'vibes', loud: 0.17, side: -0.3, room: 0.5, echo: 0.5, flees: true, from: 1 },
      pearls: { play: 'arp', inst: 'pearl', loud: 0.1, step: 0.25, over: 12, free: true, spread: 1, room: 0.6, echo: 0.7, flees: true, from: 2 },
      drum: { play: 'beat', loud: 0.3, room: 0.3 },
    },
    sections: {
      I: { bars: 8, chords: 'Am9*2 D13*2 Gmaj9*2 Cmaj9*2', low: 'A1:3 -:1 | -:2 E2:2 | D2:3 -:1 | -:2 A1:2 | G2:3 -:1 | -:2 D2:2 | C2:3 -:1 | -:2 G2:2', vibes: ['--X-------------', '------x---------', '----------------', '--X-------x-----', '--X-------------', '----------------', 'X---------------', '----------x-----'],
        lead: '-:4 | -:2.5 A3:.5 E4:1 | F#4:2.5 E4:.5 D4:1 | A3:4 | -:2.5 A3:.5 D4:1 | F#4:1.5 E4:.5 D4:2 | -:1.5 E4:.5 G4:.5 B4:1.5 | A4:1 G4:1 E4:2', answer: 'B5:4 | -:4 | -:4 | -:1 F#5:1 A5:2 | D6:4 | -:4 | -:4 | -:2 D5:1 B5:1',
        pearls: '- - - - 5 - - - - - 3 - - - - - - - 4 - - - -', drum: { thud: ['X-------x-------', 'X---------------'], brush: ['----------------', '----------------', '----x--.----x--.', '----x--.----x-..', '----x--.----x--.', '----x--.----x-..', '----x--.----x--.', '----x--.----x-..'] } },
      II: { bars: 8, lift: 1.06, chords: 'F#o*2 Bm7*2 Em11*4', low: 'F#2:3 -:1 | -:2 C2:2 | B1:3 -:1 | -:2 F#2:2 | E2:3 -:1 | -:2 B1:2 | E2:3 -:1 | -:2 G2:2', vibes: ['----X-----------', '--------x-------', '----------------', '--X-------------', '----------------', '----X-----------', '--X-----------x-', '------x---------'],
        lead: 'E4:3 C4:1 | A3:4 | D4:1.5 E4:.5 F#4:2 | A4:4 | G4:1.5 F#4:.5 E4:2 | B3:4 | -:4 | -:2 E4:1 F#4:1', answer: '-:4 | -:1 E5:1 A5:2 | -:4 | -:2 D5:1 F#5:1 | B5:4 | -:2 A5:1 G5:1 | D5:4 | -:4',
        pearls: '- - 4 - - - - - 6 - - - - 5 - - -', drum: { thud: ['X---------------', 'X-----x---------'], brush: ['----------------', '----------------', '----------------', '----------------', '----x--.----x--.', '----x--.----x-..', '----x--.----x--.', '----x--.----x-..'] } },
      III: { bars: 8, chords: 'Em9*2 A13*2 Em9*2 A13*2', low: 'E2:6 | -:4 | A1:6 | -:2 E2:2 | E2:6 | -:4 | A1:6 | -:2 B1:2', vibes: ['--X-------------', '----------x-----'],
        lead: '-:4 | -:2 B3:1 D4:1 | E4:3 C#4:1 | -:4 | -:4 | -:2 F#4:1 A4:1 | B4:3 A4:1 | F#4:4', answer: '-:2 F#5:2 | B5:4 | -:4 | -:1 E5:1 F#5:2 | -:4 | -:4 | -:4 | -:2 C#6:1 B5:1',
        pearls: '- 5 - - - - 4 - - - - - 7 - - - - - -', drum: { thud: ['X---------------'], brush: ['----.-------.---'] } },
    },
  },
  cues: {
    found1: { beat: 0.55, bars: 1, beats: 10, chords: 'Cwin', air: 1, low: 'C2:10', vibes: 'X', lead: 'E4:.5 B4:1.5 A4:1 G4:7', answer: '-:4 D5:1 B5:5' },
    found2: { beat: 0.55, bars: 1, beats: 10, chords: 'Dwin', air: 1, low: 'D2:10', vibes: 'X', lead: 'F#4:.5 C#5:1.5 B4:1 A4:7', answer: '-:4 E5:1 A5:5', pearls: '- - - - 3 - 4 - 5 - 6 - 7 - - 6 - - 5 -' },
    found3: { beat: 0.55, bars: 1, beats: 10, chords: 'Gwin', air: 1, low: 'G2:10', vibes: 'X', lead: 'G4:.5 D5:1.5 B4:1 D5:7', answer: '-:4 A5:1 D6:5', pearls: '- - 3 - 4 - 5 - 6 - 7 - 6 - 7 - - 5 - -' },
    won: { beat: 0.42, bars: 1, beats: 9, chords: 'Dwin:1 Gwin:8', air: 1, low: 'D2:1 G2:8', vibes: '--X------', lead: 'A4:.5 B4:.5 D5:1.5 B4:.5 A4:.5 D5:5.5', answer: '-:3.5 D5:.5 A5:.5 B5:4.5', drum: { crash: ['X'], kick: ['x---X'] } },
    lost: { beat: 0.6, bars: 1, beats: 8, chords: 'Cmaj9:2 Em9:6', air: 1, low: 'C2:2 E2:6', lead: 'D4:1 B3:1 A3:1 F#3:5' },
    done: { beat: 0.5, bars: 1, beats: 9, chords: 'Cwin:2 Dwin:2 Gwin:5', air: 1, low: 'C2:2 D2:2 G2:5', lead: 'E4:.5 B4:1.5 F#4:.5 A4:1.5 B4:1 D5:4', answer: '-:2 A5:2 B5:1 D6:4' },
    roll: { beat: 0.13, bars: 1, beats: 10, chords: 'D9s', drum: { conga: ['x-x-xxxxxx'], snare: ['......xxxX'] } },
    hit: { beat: 0.42, bars: 1, beats: 2, chords: 'Em9', vibes: ['X'], low: ['0:2'], drum: { crash: ['X'], kick: ['X'] } },
    climb: { beat: 0.5, bars: 15, beats: 2, chords: CLIMB, swell: [0.75, 1.5], low: ['0:.5 -:.25 0:.25 12:.5 10:.25 7:.25'], vibes: ['X-----x-'], air: ['x--x--x-'], drum: { thud: ['X---x---'], hat: ['x-xxx-xx'], conga: ['--x--x-x'] } },
  },
};

// The fights. One bar of any of them is enough to know whose it is: the metre, what drives it and what sings are its own.
//   set      the television: four to the bar, 132, a struck bass in sixteenths, muted brass
//   garden   the Gardener, long, polite and quick, with shears: four to the bar, 200, swung; the bass walks, a clarinet runs about, and where it stops the shears answer
//   gate     the Undertaker, a mole leaning on a spade: twelve to the bar, 125; the whole band lumbers through one riff, the low brass on top, the spade on two and four
//   hollow   Madame Toadstool, smoke and a crystal: three to the bar, 184; the bass leans two against three, a vibraphone turns, the clarinet is her smoke
//   clocks   the Cuckoo has no map of her own yet: Madame's waltz wound up to 207, from the section that spins
// beat, beats, pulse: s to a beat, beats to a bar, beats to a stroke. swing: how late every other `grain` of a beat comes. echo: s. turns: each next meeting with this foe begins from the next section. cues: what differs in the cues played after it.
const FIGHTS = {
  set: {
    loud: 0.26, beat: 5 / 11, swing: 0.07, form: ['A', 'B', 'C'],
    parts: {
      air: { play: 'stab', inst: 'haze', loud: 0.07, wide: 8, open: 0.01, close: 0.14, room: 0.2 },
      vibes: { play: 'stab', inst: 'vibes', loud: 0.15, close: 0.18, spread: 0.5, room: 0.2, echo: 0.2 },
      low: { play: 'figure', inst: 'slap', loud: 0.25, open: 0.003, close: 0.05, room: 0.03 },
      lead: { play: 'line', inst: 'brass', loud: 0.21, open: 0.02, close: 0.1, side: 0.1, room: 0.25, echo: 0.2 },
      answer: { play: 'line', inst: 'fret', loud: 0.14, open: 0.01, close: 0.08, side: -0.2, room: 0.2 },
      drum: { play: 'beat', loud: 0.5, room: 0.12 },
    },
    sections: {
      A: { bars: 8, chords: 'Em9 A13 Em9 A13 Em9 A13 Cmaj9 D13', low: ['0:.5 -:.25 0:.25 12:.5 10:.25 12:.25 -:.5 7:.25 10:.25 12:.5 10:.25 7:.25', '0:.5 -:.25 0:.25 12:.5 10:.25 7:.25 -:.5 7:.25 9:.25 10:.5 7:.5'], vibes: ['--x---x---x--x--', '--x---X-------x-'],
        lead: '-:1 B4:.5 E5:.5 F#5:1 E5:.5 D5:.5 | E5:1.5 C#5:.5 B4:2 | -:1 B4:.5 E5:.5 F#5:1 A5:.5 F#5:.5 | B5:1.5 A5:.5 F#5:2 | -:1 B5:.5 A5:.5 F#5:1 E5:.5 D5:.5 | E5:1 F#5:.5 E5:.5 C#5:2 | D5:1 E5:.5 G5:.5 B5:2 | A5:1 F#5:1 E5:1 D5:1',
        drum: { kick: ['X--x------X--x--', 'X-x-------Xx----'], snare: ['----X--.-.--X--.', '----X--.-.--X.-x'], hat: ['X-x-X-x-X-x-X-xx'], conga: ['--x--x-x--x--x--', '--x--x--x-x--xx-'] } },
      B: { bars: 8, lift: 1.06, chords: 'Am9 D13 Gmaj9 Cmaj9 Am9 D13 Bm7 Bm7', low: ['0:.75 0:.25 12:.5 -:.25 7:.25 10:.5 12:.25 10:.25 7:.5 5:.5'], air: ['X---------x-----'], vibes: ['------x-----x---'],
        lead: 'E5:1.5 G5:.5 B5:2 | A5:1.5 F#5:.5 E5:2 | D5:1.5 F#5:.5 A5:2 | G5:1 E5:1 D5:2 | E5:1.5 G5:.5 B5:1 D6:1 | E6:1.5 D6:.5 B5:2 | A5:4 | F#5:1 A5:1 D6:2', answer: '-:4 | -:2 B4:.5 A4:.5 F#4:1 | -:4 | -:2 B4:.5 G4:.5 E4:1 | -:4 | -:2 A4:.5 B4:.5 D5:1 | F#4:1 A4:1 B4:2 | A4:1 F#4:1 E4:2',
        drum: { kick: ['X-----x-X-----x-', 'X-----x-X--x----'], snare: ['----X-------X--.', '----X-------X-xx'], hat: ['X-xxX-x-X-xxX-x-'], crash: ['X---------------', '----------------', '----------------', '----------------'], conga: ['x--x--x---x-x---'] } },
      C: { bars: 8, chords: 'Em9 A13 Em9 A13 Am9 Am9 Bm7 Bm7', low: ['0:.25 -:.25 0:.25 12:.25 -:.25 10:.25 12:.5 0:.25 -:.25 7:.25 10:.25 12:.5 -:.5'],
        answer: 'E4:.5 B4:.5 A4:.5 F#4:.5 E4:1 -:1 | -:2 C#4:.5 E4:.5 F#4:1 | B4:.5 A4:.5 F#4:.5 A4:.5 B4:1 -:1 | -:2 F#4:.5 E4:.5 C#4:1 | E4:.5 G4:.5 B4:1 A4:.5 G4:.5 E4:1 | -:1 D4:.5 E4:.5 G4:1 B4:1 | D5:1 B4:.5 A4:.5 F#4:2 | A4:.5 B4:.5 D5:1 B4:1 A4:1', vibes: ['x-------------x-', '------x---------'],
        drum: { kick: ['X-----X---X-----', 'X--X------X-X---'], snare: ['----X--.-.--X--.', '----X--.-.--X-xx'], hat: ['x.x.x.x.x.x.x.x.'], conga: ['x-xx-x-xx-x-xx-x'] } },
    },
  },
  garden: {
    loud: 0.26, beat: 0.3, swing: 0.1, grain: 0.5, echo: 0.3, turns: true, form: ['A', 'B', 'C'],
    parts: {
      vibes: { play: 'stab', inst: 'vibes', loud: 0.12, close: 0.12, spread: 0.5, room: 0.2 },
      low: { play: 'figure', inst: 'slap', loud: 0.27, open: 0.003, close: 0.06, room: 0.03 },
      lead: { play: 'line', inst: 'reed', loud: 0.24, open: 0.012, close: 0.07, side: 0.1, room: 0.25, echo: 0.16 },
      bells: { play: 'line', inst: 'vibes', loud: 0.26, close: 0.2, side: -0.15, room: 0.25, echo: 0.2 },
      under: { play: 'line', inst: 'reed', loud: 0.13, open: 0.05, close: 0.15, side: 0.3, room: 0.3 },
      shout: { play: 'stab', inst: 'brass', loud: 0.085, open: 0.012, close: 0.07, spread: 0.4, room: 0.25 },
      drum: { play: 'beat', loud: 0.62, room: 0.12, more: { kick: 0.6, hat: 1.5, brush: 2.4, conga: 0.9 } },
    },
    sections: {
      // he walks, the clarinet runs about; in every second bar it stops and the shears speak
      A: { bars: 8, chords: 'Em9*4 Am9*2 F#o Bm7', low: ['0:1 3:1 7:.5 7:.5 10:1', '12:1 10:1 7:1 5:1', '3:1 5:1 6:.5 6:.5 7:1', '3:1 2:1 0:1 -5:1', '0:1 3:1 7:.5 7:.5 12:1', '10:1 12:1 10:1 8:1', '0:1 3:1 6:1 5:1', '0:1 3:1 7:.5 7:.5 4:1'], vibes: ['---x--x-', 'x--x----'],
        lead: 'E4:.5 B4:1 A4:.5 F#4:.5 A4:.5 B4:.5 D5:.5 | E5:.5 D5:1 B4:.5 -:2 | E4:.5 B4:1 A#4:.5 A4:.5 F#4:.5 G4:.5 F#4:.5 | E4:1.5 G4:.5 -:2 | C5:.5 E5:1 D5:.5 C5:.5 B4:.5 A4:1 | G4:.5 A4:.5 C5:.5 E5:.5 -:2 | G5:1 F#5:.5 E5:.5 C5:1 A4:1 | B4:.5 D5:.5 F#5:.5 E5:.5 D5:.5 B4:.5 -:1',
        drum: { hat: ['X-xxX-xx'], brush: ['.-X-.-X-', '.-X-.xX-'], kick: ['X---x-x-', 'X--xx---'], snip: ['--------', '----X-X-', '--------', '----X-XX'], conga: ['-x-x-x-x', '-x-x-xxx'] } },
      // the band stops dead and leaves the clarinet to run alone
      B: { bars: 8, lift: 1.05, chords: 'Em9*2 Cmaj9*2 Am9*2 F#o Bm7', low: ['0:.5 -:1 0:.5 -:2', '-:2 7:.5 5:.5 3:.5 0:.5', '0:.5 -:1 0:.5 -:2', '-:2 7:.5 9:.5 11:.5 12:.5', '0:.5 -:1 0:.5 -:2', '-:2 12:.5 10:.5 7:.5 3:.5', '0:1 3:1 6:1 5:1', '0:1 -:.5 7:.5 -:1 4:1'], shout: ['X--X----', '--------', 'X--X----', '--------', 'X--X----', '--------', 'X-------', 'x--X----'],
        lead: '-:2 B4:.5 D5:.5 E5:.5 F#5:.5 | G5:.5 F#5:.5 E5:.5 D5:.5 B4:.5 A4:.5 F#4:.5 G4:.5 | -:2 E5:.5 D5:.5 B4:.5 G4:.5 | A4:.5 B4:.5 D5:.5 E5:.5 G5:.5 E5:.5 D5:.5 B4:.5 | -:2 C5:.5 E5:.5 G5:.5 A5:.5 | B5:.5 A5:.5 G5:.5 E5:.5 D5:.5 C5:.5 A4:.5 B4:.5 | C5:.5 E5:.5 F#5:.5 A5:.5 G5:.5 F#5:.5 E5:.5 C5:.5 | B4:1 F#5:1 B4:.5 A4:.5 F#4:1',
        drum: { kick: ['X--X----', '----x-x-'], hat: ['X-x-X-x-', 'X-xxX-xx'], brush: ['--x---x-'], snip: ['-------X', '--------', '-------X', '--------', '-------X', '--------', '--------', '----X-XX'], conga: ['-x-xx-xx', '-x-x-xxx'], crash: ['X-------', '--------', '--------', '--------', '--------', '--------', '--------', '--------'] } },
      // the vibraphone takes the tune, the clarinet lies low under it
      C: { bars: 8, chords: 'Cmaj9 D13 Em9*2 Cmaj9 D13 Gmaj9 Bm7', low: ['0:1 4:1 7:.5 7:.5 9:1', '0:1 2:1 4:1 1:1', '0:1 3:1 5:.5 5:.5 6:1', '7:1 5:1 3:1 -2:1', '0:1 4:1 7:.5 7:.5 9:1', '0:1 4:1 7:1 9:1', '0:1 -1:1 -3:1 -6:1', '0:1 3:1 7:.5 7:.5 4:1'],
        bells: 'E5:.5 B5:1 A5:.5 G5:.5 A5:.5 B5:1 | A5:.5 F#5:1.5 -:1 E5:.5 F#5:.5 | G5:.5 B5:1 A5:.5 F#5:.5 E5:.5 D5:1 | E5:1 B4:.5 E5:.5 -:2 | E5:.5 B5:1 A5:.5 G5:.5 A5:.5 B5:.5 D6:.5 | A5:1.5 F#5:.5 A5:1 C6:1 | B5:1 A5:.5 F#5:.5 D5:1 F#5:1 | E5:.5 D5:.5 B4:.5 A4:.5 F#4:1 -:1',
        under: 'E4:4 | F#4:4 | G4:4 | B4:2 -:2 | E4:4 | A4:4 | B4:4 | F#4:2 D4:2', shout: ['--------', '--------', '--------', '----X--X', '--------', '--------', '--------', '----x--X'],
        drum: { hat: ['X-xxX-xx'], snare: ['--x---x-', '--x---xx'], kick: ['X---X--x', 'X--xX---'], conga: ['-x-xxx-x', 'xx-xxx-x'], snip: ['--------', '--------', '--------', '----X--X'] } },
    },
    cues: {
      won: { beat: 0.3, beats: 13, chords: 'Dwin:2 Gwin:11', low: 'D2:2 G2:11', lead: 'A4:.6 B4:.4 D5:2.6 B4:.4 A4:1 D5:8', answer: '-:5 D5:.6 A5:.4 B5:7', drum: { crash: ['X'], kick: ['x---X'], snip: ['----------------X-X'] } },
      roll: { beat: 0.15, beats: 9, drum: { conga: ['x-xxx-xxx'], snip: ['------X-X'], snare: ['.....xxxX'] } }, lost: { beat: 0.6 },
    },
  },
  gate: {
    loud: 0.2, beat: 0.16, echo: 0.32, beats: 12, pulse: 3, turns: true, form: ['A', 'B', 'C'],
    parts: {
      vibes: { play: 'stab', inst: 'vibes', loud: 0.1, strum: 0.1, spread: 0.5, room: 0.4 },
      low: { play: 'figure', inst: 'slap', loud: 0.27, open: 0.003, close: 0.05, room: 0.03 },
      lead: { play: 'line', inst: 'brass', loud: 0.38, open: 0.02, close: 0.08, side: 0.1, room: 0.25, echo: 0.1 },
      answer: { play: 'line', inst: 'fret', loud: 0.17, open: 0.01, close: 0.1, side: -0.2, room: 0.25, echo: 0.15 },
      under: { play: 'line', inst: 'reed', loud: 0.27, open: 0.012, close: 0.08, side: -0.1, room: 0.25, echo: 0.12 },
      drum: { play: 'beat', loud: 0.5, room: 0.14, more: { hat: 1.5 } },
    },
    sections: {
      // everybody in one riff, two bars long, that climbs out of the ground and falls back; a bell over it
      A: { bars: 8, chords: 'Em9*2 Am9*2 Em9*2 F#o Bm7', low: ['0:2 0:1 3:3 5:2 6:1 7:3', '12:2 10:1 7:3 5:2 3:1 0:3', '0:2 0:1 3:3 5:2 6:1 7:3', '12:2 10:1 7:3 5:2 3:1 0:3', '0:2 0:1 3:3 5:2 6:1 7:3', '12:2 10:1 7:3 5:2 3:1 0:3', '0:3 3:3 6:3 5:3', '0:2 0:1 -:3 -:3 -2:3'], vibes: ['X-----------', '---------x--', 'X-----------', '---------x--', 'X-----------', '---------x--', 'X-----X-----', 'X-----------'],
        lead: 'E3:2 E3:1 G3:3 A3:2 A#3:1 B3:3 | E4:2 D4:1 B3:3 A3:2 G3:1 E3:3 | A2:2 A2:1 C3:3 D3:2 D#3:1 E3:3 | A3:2 G3:1 E3:3 D3:2 C3:1 A2:3 | E3:2 E3:1 G3:3 A3:2 A#3:1 B3:3 | E4:2 D4:1 B3:3 A3:2 G3:1 E3:3 | F#3:3 A3:3 C4:3 B3:3 | B3:2 B3:1 -:9', answer: '-:12 | -:12 | -:12 | -:12 | -:12 | -:12 | -:12 | -:3 F#4:2 A4:1 B4:2 A4:1 F#4:3',
        drum: { kick: ['X----xX----x', 'X----xX--x-x'], thud: ['X-----------'], dig: ['---X-----X--', '---X-----X--', '---X-----X--', '---X-----X-X', '---X-----X--', '---X-----X--', '---X-----X--', '---X--X--X--'], snare: ['---x-----x--'], hat: ['x.xx.xx.xx.x'], conga: ['-x--xx-x--xx', '-x--xx-x-xxx'] } },
      // the tune of the same steps, at full height
      B: { bars: 8, lift: 1.05, chords: 'Cmaj9 D13 Em9*2 Cmaj9 D13 Bm7*2', low: ['0:2 0:1 7:2 0:1 12:2 7:1 9:2 7:1', '0:2 0:1 7:2 0:1 12:2 7:1 9:2 7:1', '0:2 0:1 7:2 0:1 12:2 7:1 10:2 7:1', '12:2 10:1 7:2 5:1 3:2 2:1 0:2 -2:1', '0:2 0:1 7:2 0:1 12:2 7:1 9:2 7:1', '0:2 0:1 7:2 0:1 12:2 7:1 9:2 7:1', '0:2 0:1 7:2 0:1 12:2 7:1 10:2 7:1', '0:2 0:1 3:2 5:1 7:2 5:1 3:3'], vibes: ['------x----x', 'x-----------'],
        lead: 'E3:3 B3:5 A3:1 G3:3 | A3:3 F#3:3 D3:3 -:3 | E3:3 B3:5 D4:1 B3:3 | A3:2 G3:1 E3:6 -:3 | G3:3 E4:5 D4:1 B3:3 | C4:3 A3:3 F#3:5 A3:1 | B3:2 A3:1 F#3:3 D3:3 F#3:3 | B2:6 -:6', answer: '-:12 | -:6 A4:2 B4:1 D5:3 | -:12 | -:3 -:3 E5:2 D5:1 B4:3 | -:12 | -:12 | -:12 | D4:2 F#4:1 A4:3 B4:2 A4:1 F#4:3',
        drum: { kick: ['X----xX----x'], dig: ['---X-----X--'], snare: ['---x-----x--', '---x-----x-x'], hat: ['X.xx.xX.xx.x'], crash: ['X-----------', '------------', '------------', '------------'], conga: ['-xx-xx-xx-xx'] } },
      // he digs: the bass stands on one note, the clarinet creeps along the bottom, hands and spade
      C: { bars: 8, lift: 1.08, chords: 'Em9*4 Am9*2 Bm7*2', low: ['0:3 -:2 0:1 -:3 -2:3', '0:3 -:2 0:1 -:3 3:2 2:1'], vibes: ['------------', '------------', '------------', '---------X--'],
        under: 'E4:1 F#4:1 G4:1 F#4:2 E4:1 B3:3 -:3 | -:3 E4:1 G4:1 A4:1 A#4:2 A4:1 G4:3 | E4:1 F#4:1 G4:1 F#4:2 E4:1 B3:3 -:3 | -:3 G4:1 A4:1 B4:1 D5:2 B4:1 A4:3 | C4:1 E4:1 G4:1 E4:2 C4:1 A3:3 -:3 | -:3 A3:1 C4:1 E4:1 G4:2 E4:1 C4:3 | D4:1 F#4:1 A4:1 F#4:2 D4:1 B3:3 -:3 | B3:1 D4:1 F#4:1 A4:1 F#4:1 A4:1 B4:3 -:3', lead: '-:9 E3:2 D3:1 | E3:3 -:9 | -:9 E3:2 D3:1 | E3:3 -:9 | -:9 A2:2 G2:1 | A2:3 -:9 | -:9 B2:2 A2:1 | B2:3 -:6 D3:2 D#3:1',
        drum: { thud: ['X-----X-----'], kick: ['X----xx----x'], snare: ['---.-----.--', '---.-----.-.'], dig: ['---X--x--X--', '---X-----X-x'], conga: ['x.xx.xx.xx.x', 'x.xx.xx.xxxx'], hat: ['x.-x.-x.-x.-'], brush: ['--x--x--x--x'] } },
    },
    cues: {
      won: { beat: 0.16, beats: 24, chords: 'Dwin:3 Gwin:21', low: 'D2:3 G2:21', lead: 'A4:2 B4:1 D5:5 B4:1 A4:3 D5:12', answer: '-:9 D5:2 A5:1 B5:12', drum: { crash: ['X'], kick: ['x--X'], dig: ['---------------X--X'] } },
      roll: { beat: 0.16, beats: 9, drum: { conga: ['x-xx-xxxx'], dig: ['------X--'], snare: ['...xx.xxX'] } }, lost: { beat: 0.48 },
    },
  },
  hollow: {
    loud: 0.195, beat: 15 / 46, beats: 3, swing: 0.08, grain: 0.5, echo: 15 / 46, turns: true, form: ['A', 'B', 'C'],
    parts: {
      air: { play: 'hold', inst: 'haze', loud: 0.05, wide: 7, open: 0.25, close: 0.4, room: 0.4, dip: [340, 0.7, -6] },
      vibes: { play: 'stab', inst: 'vibes', loud: 0.1, close: 0.15, spread: 0.5, room: 0.25 },
      low: { play: 'figure', inst: 'slap', loud: 0.27, open: 0.003, close: 0.08, room: 0.03 },
      lead: { play: 'line', inst: 'vibes', loud: 0.22, close: 0.3, side: -0.1, room: 0.3, echo: 0.25 },
      under: { play: 'line', inst: 'reed', loud: 0.24, open: 0.03, close: 0.1, side: 0.2, room: 0.3, echo: 0.15 },
      pearls: { play: 'arp', inst: 'pearl', loud: 0.085, step: 0.5, over: 12, free: true, spread: 0.9, room: 0.4, echo: 0.3 },
      shout: { play: 'stab', inst: 'brass', loud: 0.07, open: 0.02, close: 0.1, spread: 0.4, room: 0.25 },
      drum: { play: 'beat', loud: 0.66, room: 0.14, more: { kick: 0.8, hat: 1.5, brush: 2.6 } },
    },
    sections: {
      // the vibraphone turns, the smoke creeps into its pauses
      A: { bars: 16, chords: 'Em9*2 Cmaj9*2 Am9*2 Bm7*2 Em9*2 Cmaj9*2 F#o*2 Bm7*2', low: ['0:1.5 7:1.5', '12:1 7:1 5:1'],
        lead: 'E5:1.5 B5:1.5 | A5:.5 G5:.5 F#5:1 E5:1 | G5:1.5 D6:1.5 | B5:.5 A5:.5 G5:1 E5:1 | A5:1.5 E6:1.5 | D6:.5 B5:.5 A5:1 G5:1 | F#5:1.5 A5:1.5 | B5:1 -:2 | E5:1.5 B5:1.5 | A#5:.5 A5:.5 G5:1 F#5:1 | G5:1 B5:1 D6:1 | E6:1.5 D6:.5 B5:1 | C6:1 A5:1 F#5:1 | E5:1 G5:.5 F#5:.5 E5:1 | D5:1.5 F#5:1.5 | B4:2 -:1',
        under: '-:3 | -:3 | -:3 | -:3 | -:3 | -:3 | -:2 F#4:.5 G4:.5 | G#4:.5 A4:.5 B4:2 | -:3 | -:3 | -:3 | -:3 | -:3 | -:3 | -:1 B4:.5 A#4:.5 A4:.5 G4:.5 | F#4:3',
        drum: { kick: ['X-----', 'X--x--'], brush: ['--X-X-', '--X-Xx'], hat: ['X-xxx-', 'X-xxxx'], conga: ['--x-x--x-xx-', '--xx--x-xx-x'] } },
      // the smoke sings, low, and the crystal glitters over it
      B: { bars: 16, chords: 'Am9*2 Bm7*2 Cmaj9*2 D13*2 Am9*2 Bm7*2 F#o*2 Bm7*2', air: 0, low: ['0:1.5 7:1.5', '12:1.5 7:.5 3:1'], pearls: '3 6 7 6 3 2 6',
        under: 'E4:3 | G4:1 F#4:.5 F4:.5 E4:1 | F#4:2 A4:1 | B4:3 | B4:1.5 A#4:.5 A4:.5 G4:.5 | E4:3 | F#4:1 A4:1 B4:1 | D5:2 B4:1 | E5:1.5 D5:.5 B4:1 | G4:1 E4:2 | F#4:1 A4:1 D5:1 | F#5:1.5 E5:.5 D5:1 | C5:1 B4:.5 A#4:.5 A4:1 | F#4:1 E4:2 | D4:1 E4:1 F#4:1 | B4:2 -:1', vibes: ['------', '--x--x', '------', '--x-x-'],
        drum: { kick: ['X----x', 'X-----'], snare: ['--.-x-', '--.-.x'], hat: ['x-x-x-', 'x-xxx-'], conga: ['x--xx--x--x-', '-xx-x--xx-xx'] } },
      // the hat spins: down the same steps from E to B, and the brass leans across the bar
      C: { bars: 16, lift: 1.05, chords: 'Em9*2 D13*2 Cmaj9*2 Bm7*2 Em9*2 D13*2 Cmaj9*2 Bm7*2', low: ['0:1 12:1 7:1', '12:1 0:1 7:1'], shout: ['X---x-', '--X---'],
        lead: 'B5:.5 A5:.5 G5:.5 F#5:.5 E5:.5 B4:.5 | E5:1 G5:1 B5:1 | A5:.5 G5:.5 F#5:.5 E5:.5 D5:.5 A4:.5 | D5:1 F#5:1 A5:1 | G5:.5 F#5:.5 E5:.5 D5:.5 B4:.5 G4:.5 | B4:1 E5:1 G5:1 | F#5:.5 E5:.5 D5:.5 B4:.5 A4:.5 F#4:.5 | A4:1 B4:1 D5:1 | E5:.5 G5:.5 B5:.5 E6:.5 D6:.5 B5:.5 | A5:1 B5:1 G5:1 | F#5:.5 A5:.5 B5:.5 D6:.5 B5:.5 A5:.5 | F#5:1 A5:1 F#5:1 | E5:.5 G5:.5 B5:.5 D6:.5 B5:.5 G5:.5 | E5:1 G5:1 E5:1 | D5:.5 F#5:.5 A5:.5 B5:.5 A5:.5 F#5:.5 | E5:1 D5:1 B4:1',
        under: '-:3 | -:3 | -:3 | -:3 | -:3 | -:3 | -:3 | -:3 | E4:3 | B4:3 | A4:3 | F#4:3 | G4:3 | E4:3 | F#4:3 | A4:1 G4:1 F#4:1', pearls: '7 6 3 2 3 6',
        drum: { kick: ['X---x-', '--X---'], snare: ['----x-', '--x--x'], hat: ['X-xxx-', 'X-x-xx'], conga: ['x-xx--xx-xx-', '-xx-xxx-xx-x'], crash: ['X-----', '------', '------', '------', '------', '------', '------', '------'] } },
    },
    cues: {
      won: { beat: 15 / 46, beats: 12, chords: 'Dwin:3 Gwin:9', low: 'D2:3 G2:9', lead: 'A4:.5 B4:.5 D5:2 B4:.5 A4:.5 D5:8', answer: '-:4 D5:.5 A5:.5 B5:7', drum: { crash: ['X'], kick: ['x-----X'], brush: ['--x-x---x-x'] } },
      roll: { beat: 15 / 92, beats: 9, drum: { conga: ['x-xx-xxxx'], snare: ['......xxX'] } }, lost: { beat: 15 / 23 },
    },
  },
};
Object.assign(FIGHTS, BOSS_THEMES, FOE_THEMES);      // the three big ones behind the doors: bossthemes.js; the six common ones met on the way: foethemes.js
for (const P of [LAMP.map, ...Object.values(FIGHTS)]) for (const p of Object.values(P.parts)) { p.loud *= P.loud; p.late = P.echo; }      // each theme as a whole against the sounds
FIGHTS.clocks = { ...FIGHTS.hollow, beat: 0.29, form: ['C', 'A', 'B'] };

// ---------- the instruments, drawn ----------
const table = (amps) => { const t = new Float32Array(2049); let top = 0; for (let k = 0; k <= 2048; k++) { let v = 0; amps.forEach((a, n) => { if (a) v += a * Math.sin(TAU * (n + 1) * (k % 2048) / 2048 + n * n * 0.7); }); t[k] = v; top = Math.max(top, Math.abs(v)); } return t.map((v) => v / top); };
const at = (t, p) => { const x = (p - Math.floor(p)) * 2048, i = x | 0; return t[i] + (t[i + 1] - t[i]) * (x - i); }, below = (hz, top, f) => Array.from({ length: Math.max(1, Math.min(40, Math.floor(top / hz))) }, (_, k) => f(k + 1, (k + 1) * hz));
let dice = 7; const rnd = () => (dice = (dice * 16807) % 2147483647) / 2147483647, noise = () => rnd() * 2 - 1;
// A sound that can be held: `start` s of beginning, then a loop of `loop` s in which every head turns a whole number of times, so the seam is not heard.
// heads: [cents, loudness, vibrato a second, its depth in cents]; tables: two waves and how the first gives way to the second, s
function held(hz, { start = 0.3, loop = 2, heads, tables, settle = 0.12, breath = 0, wake = 0.3, scoop = 0 }) {
  const n = Math.round((start + loop) * RATE), from = Math.round(start * RATE), d = new Float32Array(n), [a, b] = tables;
  for (const [cents, loud, rate = 5, deep = 0] of heads) {
    const f = Math.round(hz * 2 ** (cents / 1200) * loop) / loop, turns = Math.round(rate * loop) / loop, p0 = rnd(), q0 = rnd(), far = f * deep * 0.000578 / (TAU * turns);
    for (let k = 0; k < n; k++) { const t = k / RATE, p = p0 + f * (t - scoop * 0.000578 * 0.05 * (1 - Math.exp(-t / 0.05))) + far * Math.min(1, t / wake) * Math.sin(TAU * (q0 + turns * t)), m = Math.exp(-t / settle); d[k] += loud * (at(b, p) * (1 - m) + at(a, p) * m); }
  }
  if (breath) { const c = 2 * Math.cos(TAU * hz * 2 / RATE) * 0.985, e = -0.985 * 0.985; let x = 0, y = 0; const w = new Float32Array(n - from).map(noise); for (let pass = 0; pass < 2; pass++) for (let k = 0; k < w.length; k++) { const v = w[k] + c * x + e * y; y = x; x = v; if (pass) d[from + k] += v * breath * 0.05; } for (let k = 0; k < from; k++) d[k] += d[from + k] * 0 + noise() * breath * 0.12 * Math.exp(-k / RATE / 0.05); }
  return { d, loop: [from / RATE, (start + loop)] };
}
// Small waves chained in time, each melting into the next while the note stands still. All the notes of a chord turn together: each is drawn at its own pitch, not stretched from a neighbour.
function chained(hz, step, T) {
  const rate = RATE / 2, many = T.length, loop = step * many, n = Math.round(loop * rate), d = new Float32Array(n), f = Math.round(hz * loop) / loop;
  for (let k = 0; k < n; k++) { const t = k / rate, i = Math.min(many - 1, Math.floor(t / step)), u = t / step - i, m = u < 0.5 ? 0 : 0.5 - 0.5 * Math.cos(Math.PI * (u - 0.5) * 2); d[k] = at(T[i], f * t) * (1 - m) + at(T[(i + 1) % many], f * t) * m; } return { d, loop: [0, loop], rate };
}
const few = (hz, ...l) => l.map((a) => table(a.slice(0, Math.max(1, Math.floor(5200 / hz)))));
// Operators into each other, as in the other machine of those years. An operator: [times the pitch, strength, s it falls in, what is left, where it goes: the place of another or -1 for out]
function fm(hz, sec, ops) {
  const d = new Float32Array(Math.round(sec * RATE)), into = new Float64Array(ops.length);
  for (let k = 0; k < d.length; k++) { const t = k / RATE; into.fill(0); ops.forEach(([r, deep, fall, left, to], i) => { const v = Math.sin(TAU * r * hz * t + into[i]) * deep * (left + (1 - left) * Math.exp(-t / fall)); if (to < 0) d[k] += v; else into[to] += v; }); } return { d, loop: null };
}
const modes = (hz, sec, list, knock = 0, glide = 0) => { const d = new Float32Array(Math.round(sec * RATE)); for (const [r, loud, fall] of list) { let p = 0; for (let k = 0; k < d.length; k++) { const t = k / RATE; p += hz * r * (1 + glide * Math.exp(-t / 0.03)) / RATE; d[k] += loud * Math.exp(-t / fall) * Math.sin(TAU * p); } } let low = 0; if (knock) for (let k = 0; k < RATE * 0.06; k++) { low += (noise() - low) * 0.25; d[k] += knock * low * Math.exp(-k / RATE / 0.009); } return { d, loop: null }; };
// noise between two edges, falling
const puff = (sec, low, high, fall, rise = 0) => { const d = new Float32Array(Math.round(sec * RATE)), a = 1 - Math.exp(-TAU * high / RATE), b = 1 - Math.exp(-TAU * low / RATE); let x = 0, x2 = 0, y = 0; for (let k = 0; k < d.length; k++) { const t = k / RATE; x += (noise() - x) * a; x2 += (x - x2) * a; y += (x2 - y) * b; d[k] = (x2 - y) * (rise ? Math.min(1, t / rise) : 1) * Math.exp(-t / fall); } return d; };
const sum = (...l) => { const d = new Float32Array(Math.max(...l.map(([a]) => a.length))); for (const [a, v] of l) a.forEach((x, k) => { d[k] += x * v; }); return { d, loop: null }; };
const metal = (sec, base, fall) => { const d = new Float32Array(Math.round(sec * RATE)); for (const r of [1, 1.342, 1.523, 1.94, 2.51, 2.87]) for (let k = 0; k < d.length; k++) d[k] += (((k * base * r / RATE) % 1) < 0.5 ? 1 : -1) / 6; let x = 0; for (let k = 0; k < d.length; k++) { const v = d[k]; d[k] = (v - x) * Math.exp(-k / RATE / fall); x += (v - x) * 0.75; } return d; };
const body = (hz, top, peaks, tilt) => table(below(hz, top, (n, f) => (0.12 + peaks.reduce((s, [c, w, l]) => s + l * Math.exp(-(((f - c) / w) ** 2)), 0)) / n ** tilt));
const OCT = (a, b, by = 4) => { const l = []; for (let m = a; m <= b; m += by) l.push(440 * 2 ** ((m - 69) / 12)); return l; };      // a drawing for every four half steps; a `lazy` one is drawn when its note is first wanted, one for `later` after all the others and at leisure

const INSTRUMENTS = {
  haze: { at: OCT(43, 88, 1), lazy: true, draw: (hz) => chained(hz, 10 / 11, [...few(hz, [1, 0.2, 0.3, 0, 0.12], [1, 0.5, 0.3, 0.2, 0.1, 0.06], [1, 0, 0.5, 0, 0.3, 0, 0.18, 0, 0.1]), body(hz, 3600, [[600, 400, 1], [1800, 700, 0.5]], 0.9)]) },
  sub: { at: OCT(33, 53), draw: (hz) => held(hz, { start: 0.2, loop: 1, heads: [[0, 1]], tables: [table([1, 0.7, 0.5, 0.34, 0.22, 0.14, 0.08]), table([1, 0.5, 0.26, 0.16, 0.08, 0.04])], settle: 0.25 }) },
  pearl: { at: OCT(52, 100), draw: (hz) => modes(hz, 1.4, [[1, 0.8, 0.42], [2.01, 0.16, 0.22], [3.93, 0.2, 0.07], [9.1, 0.06, 0.02]], 0.35) },
  brass: { at: OCT(52, 92), draw: (hz) => held(hz, { start: 0.3, loop: 1.5, heads: [[-7, 0.45, 5.2, 8], [0, 0.5, 5.6, 8], [8, 0.45, 4.9, 8]], tables: [body(hz, 6000, [[1200, 900, 1], [2400, 900, 0.5]], 0.5), body(hz, 5000, [[1000, 800, 1], [2200, 800, 0.3]], 0.75)], settle: 0.07 }) },
  slap: { at: OCT(33, 61), draw: (hz) => fm(hz, 0.9, [[3, 2.2, 0.025, 0, 2], [1, 1.9, 0.13, 0.2, 2], [1, 1, 0.45, 0.1, -1], [0.5, 0.25, 0.3, 0, -1]]) },
  vibes: { at: OCT(52, 96), draw: (hz) => { const s = modes(hz, 2.6, [[1, 0.9, 0.95], [3.98, 0.3, 0.38], [10.2, 0.09, 0.05]], 0.2); s.d.forEach((v, k) => { s.d[k] = v * (1 - 0.14 * (1 - Math.cos(TAU * 4.6 * k / RATE))); }); return s; } },
  fret: { at: OCT(45, 80), draw: (hz) => held(hz, { start: 0.5, loop: 2, scoop: 70, heads: [[0, 1, 4.8, 16]], tables: [body(hz, 4500, [[260, 220, 1], [700, 350, 0.9], [1600, 600, 0.6]], 0.45), body(hz, 3200, [[240, 220, 1], [700, 350, 0.7], [1500, 500, 0.35]], 0.7)], settle: 0.22, wake: 0.6 }) },
  reed: { at: OCT(48, 88), draw: (hz) => held(hz, { start: 0.4, loop: 2, scoop: 40, heads: [[0, 1, 5.2, 9]], tables: few(hz, [1, 0.04, 0.54, 0.05, 0.28, 0.05, 0.16, 0.03, 0.08], [1, 0.03, 0.37, 0.03, 0.15, 0.03, 0.06]), settle: 0.1, wake: 0.5, breath: 0.03 }) },
  // the kit: a pitch is not asked for
  kick: { draw: () => modes(54, 0.36, [[1, 1, 0.12]], 0.6, 2.4) },
  snare: { draw: () => sum([modes(188, 0.3, [[1, 0.5, 0.07], [1.76, 0.3, 0.05]], 0, 0.3).d, 1], [puff(0.3, 900, 5200, 0.085), 1.5]) },
  hat: { draw: () => sum([metal(0.12, 330, 0.026), 0.6], [puff(0.12, 4500, 9000, 0.022), 0.9]) },
  crash: { draw: () => sum([metal(1.8, 410, 0.45), 0.35], [puff(1.8, 2200, 8000, 0.5), 1.1]) },
  brush: { draw: () => sum([puff(0.26, 1800, 6500, 0.08, 0.045), 1.2]) },
  conga: { draw: () => modes(236, 0.35, [[1, 0.9, 0.09], [2.3, 0.2, 0.03]], 0.5, 0.35) },
  thud: { draw: () => modes(66, 0.9, [[1, 1, 0.26], [2.1, 0.35, 0.12], [3.4, 0.12, 0.06]], 0.25, 0.35) },
  steel: { draw: () => { const a = puff(0.34, 1700, 5200, 0.045, 0.03), b = modes(1130, 0.34, [[1, 0.5, 0.05], [2.76, 0.26, 0.03], [4.07, 0.1, 0.018]]).d, d = new Float32Array(a.length), late = Math.round(0.055 * RATE); for (let k = 0; k < d.length; k++) d[k] = a[k] * 1.6 + (k < late ? 0 : b[k - late]); return { d, loop: null }; } },      // a blade slides and meets something: quick, the shears; slow, the spade
  swell: { draw: () => { const a = puff(0.42, 700, 5200, 9); for (let k = 0; k < a.length; k++) { const u = k / a.length; a[k] *= u ** 3 * Math.min(1, (1 - u) * 24); } return { d: a, loop: null }; } },      // the breath drawn in while the snow lasts
};
{ const pens = { OCT, RATE, TAU, modes, puff, sum, rnd }; Object.assign(INSTRUMENTS, bossInstruments(pens), foeInstruments(pens)); }
const BREATH = { room: 0.2 }, TUNED = { thud: 66 }, KIT = { kick: [1, 0], snare: [0.62, 0.05], hat: [0.17, 0.3], crash: [0.3, -0.3], brush: [0.16, 0.25], conga: [0.42, -0.35], thud: [0.9, 0], snip: [0.45, 0.4, 'steel', 1.35], dig: [0.75, 0.12, 'steel', 0.6], ...BOSS_KIT, ...FOE_KIT };      // loudness, side, and where a stroke is another instrument at another speed, which and how fast; the one in TUNED goes with the bass

// ---------- drawn once for the whole page, in small portions ----------
const drawn = {};
function buffer(d, rate = RATE, peak = 0.9) { let top = 1e-9; for (const v of d) top = Math.max(top, Math.abs(v)); const b = new AudioBuffer({ length: d.length, numberOfChannels: 1, sampleRate: rate }), o = b.getChannelData(0); for (let k = 0; k < d.length; k++) o[k] = d[k] / top * peak; return b; }
function zone(inst, hz) { const I = INSTRUMENTS[inst], list = I.at || [1]; let k = 0; if (I.at) for (let n = 1; n < list.length; n++) if (Math.abs(Math.log2(hz / list[n])) < Math.abs(Math.log2(hz / list[k]))) k = n; const key = `${inst} ${k}`; if (!drawn[key]) { dice = 1 + inst.length * 977 + k * 131; const { d, loop, rate } = I.draw(list[k]); drawn[key] = { hz: list[k], buffer: buffer(d, rate), loop }; } return drawn[key]; }

const KEYS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hzOf = (n) => 440 * 2 ** ((KEYS[n[0]] + (n[1] === '#') - (n[1] === 'b') + 12 * (+n.at(-1) + 1) - 69) / 12), db = (v) => 10 ** (v / 20);
const chordOf = Object.fromEntries(Object.entries(CHORDS).map(([k, s]) => { const [low, ...over] = s.split(' ').map(hzOf); return [k, { name: k, low, over, all: [...over, ...over.map((h) => h * 2)] }]; }));
const bars = (s) => s.split('|').map((b) => b.trim().split(/\s+/).map((w) => { const [n, l] = w.split(':'); return [n, +l]; }));

// the space as an impulse: the first answers of the place, then its haze, the top of it going first
function drawSpace({ long, top, haze, rise, first, ring = [] }, rate) {
  const n = Math.round(rate * long * 1.05), out = [new Float32Array(n), new Float32Array(n)]; let power = 0; dice = 4711;
  out.forEach((d, s) => { let x = 0, y = 0, low = 0; for (let k = 0; k < n; k++) { const t = k / rate, a = 1 - Math.exp(-TAU * top[0] * (top[1] / top[0]) ** Math.min(1, t / long) / rate); x += (noise() - x) * a; y += (x - y) * a; low += (y - low) * 0.02; d[k] = (y - low) / Math.sqrt(a) * haze * 0.05 * (1 - Math.exp(-t / rise)) * 10 ** (-3 * t / long); }
    for (const [t, v, side] of first) { const at0 = Math.round((t + s * 0.0004) * rate), g = v * (1 + (s ? side : -side)) / 2; for (let k = 0; k < 14 && at0 + k < n; k++) d[at0 + k] += g * 0.34 * Math.exp(-k / 3.5) * (k ? 0.6 : 1); }
    for (const [hz, v, l] of ring) for (let k = 0; k < n; k++) d[k] += v * 0.004 * Math.sin(TAU * hz * (1 + s * 0.0013) * k / rate + s) * Math.min(1, k / rate / 0.02) * 10 ** (-3 * k / rate / l); for (const v of d) power += v * v; });
  const k = 1 / Math.sqrt(power / 2); out.forEach((d) => d.forEach((v, i) => { d[i] = v * k; })); return out;
}
// A room with a door: what goes in through `in` comes back as the place. Another place: the old one dies away while the new one answers.
function makeRoom(ctx, to) {
  const inn = ctx.createGain(); let now = null, name = null;
  return { in: inn, be(place) { if (place === name || !SPACES[place]) return; name = place; const c = ctx.createConvolver(), g = ctx.createGain(), d = drawSpace(SPACES[place], ctx.sampleRate), b = ctx.createBuffer(2, d[0].length, ctx.sampleRate); d.forEach((x, s) => b.copyToChannel(x, s)); c.normalize = false; c.buffer = b; const t = ctx.currentTime; g.gain.setValueAtTime(now ? 0 : 1, t); if (now) { g.gain.linearRampToValueAtTime(1, t + 0.4); const old = now; old.door.disconnect(); setTimeout(() => old.g.disconnect(), 3500); } const door = ctx.createGain(); inn.connect(door).connect(c).connect(g).connect(to); now = { door, g }; } };
}
// The sounds go out dry as they are; a share of them, another for each name, goes through the door of the room. Their speaker has already taken the lows and the air.
function makeGround(ctx, room) { const g = ctx.createGain(), send = ctx.createGain(); g.connect(ctx.destination); send.gain.value = SEND.step * RING; g.connect(send).connect(room.in); return { in: g, hear(name) { const v = SEND[name]; if (v !== undefined) send.gain.setTargetAtTime(v * RING, ctx.currentTime, 0.002); } }; }

// For the fight's page, which has an audio clock of its own: the arena round its sounds and the cry; what it hears it tells the map's music.
export const lend = (who, from) => { if (FIGHTS[from]) FIGHTS[who] ||= FIGHTS[from]; };      // a foe with no theme of his own is fought to another's (newscenes.js: one of the nine, to his home's master's); a name the music does not know is the television's
let doors = [];
export const behind = (ids) => { doors = ids; };      // who waits behind the door of each map (newscenes.js tells it): the map only says `foe: 'master'`
// the fight as it is now, read on its own page: a theme may turn with it (`mood` in bossthemes.js and foethemes.js). The names are those of rules.js and of the tricks in foes.js
const look = () => { const d = globalThis.fight?.duel; return d ? { health: d.foe / d.full0, hp: d.hp, blow: d.blow, ropes: d.ropes, awake: !!d.awake, held: d.hooked?.length || 0, drawn: d.drawn || 0 } : null; };
export function makeSpace(host, alone) {      // `host`: the map's music, null if it has none; `alone`: the name to go by when the fight's page is open by itself
  if (host === null || !host && !named(alone)) return null; let ctx = null, room, ground;
  return { host, wake(c) { ctx = c; room = makeRoom(ctx, ctx.destination); room.be('arena'); ground = makeGround(ctx, room); return ground.in; }, hear(what, kind) { host?.sees?.(look()); host?.hear?.(what, kind); ground?.hear(what); },
    cry(who, long) { host?.hear?.('cry', who, long); if (!ctx) return; const g = ctx.createGain(), s = ctx.createGain(); s.gain.value = CRY * RING; g.connect(ctx.destination); g.connect(s).connect(room.in); cryInto(ctx, g, who, ctx.currentTime + 0.02, long); setTimeout(() => g.disconnect(), long * 1000 + 500); } };
}

// `timer: false` and `tick()` by hand: the same code over an OfflineAudioContext. `random` for the small unevenness of a hand. `heard(note)` is told of every note.
export function makeMusic(name, { timer = true, random = Math.random, heard = null } = {}) {
  name = named(name); if (!name) return null; const W = name === HOME ? LAMP : null;
  const st = { scene: null, found: 0, map: 0, place: 'garden', left: 99 }; let ctx = null, on = true, clock = null, out, duck, veil, way, room, ground, strips = new Map(), echoes = {}, met = {}, theme = FIGHTS.set, queue = [], soon = [], live = new Set(), cur = null, part = 0, gone = 0, shift = 1, lastTick = -9, shy = -9, seen = null;

  // all the instruments, a drawing at a time, before anybody has touched the screen
  if (W) { const want = new Set(), see = (P) => Object.values(P.parts).forEach((p) => { if (p.inst) want.add(p.inst); }); see(W.map); Object.values(FIGHTS).forEach(see); for (const [k, v] of Object.entries(KIT)) want.add(v[2] || k); want.add('swell'); const todo = [...want].filter((i) => !INSTRUMENTS[i].lazy).sort((a, b) => !!INSTRUMENTS[a].later - !!INSTRUMENTS[b].later).flatMap((i) => (INSTRUMENTS[i].at || [1]).map((hz) => [i, hz])), next = () => { const t = todo.shift(); if (!t) return; zone(...t); setTimeout(next, INSTRUMENTS[todo[0]?.[0]]?.later ? 90 : 4); }; if (timer) setTimeout(next, 300); else todo.forEach((t) => zone(...t)); }

  // ---------- the desk ----------
  function strip(p) {
    if (strips.has(p)) return strips.get(p); const inn = ctx.createGain(), g = ctx.createGain(); let last = inn; if (p.dip) { const f = ctx.createBiquadFilter(); f.type = 'peaking'; [f.frequency.value, f.Q.value, f.gain.value] = p.dip; last = last.connect(f); } last.connect(g); g.connect(out);
    for (const [v, to] of [[p.echo, p.echo && echoOf(p.late || W.echo.time)], [p.room, room.in]]) if (v && to) { const s = ctx.createGain(); s.gain.value = v * (to === room.in ? W.room : 1); g.connect(s).connect(to); }
    const pan = (v) => { if (!v) return inn; const n = ctx.createStereoPanner(); n.pan.value = v; n.connect(inn); return n; }, wide = p.spread || (p.wide ? 0.85 : 0);
    const s = { in: pan(p.side), left: wide && pan(-wide), right: wide && pan(wide), kit: {}, pan, off() { g.disconnect(); } }; strips.set(p, s); return s;
  }
  // The echo unit: to one side, then to the other, through a filter each time round, so that every answer is duller than the last.
  function echoOf(time) {      // one for every length there is
    if (echoes[time]) return echoes[time].in; const { back, top, low, cross } = W.echo;
    const inn = ctx.createGain(), sides = [0, 1].map((s) => { const d = ctx.createDelay(1), f = ctx.createBiquadFilter(), h = ctx.createBiquadFilter(), p = ctx.createStereoPanner(), g = ctx.createGain(); d.delayTime.value = time; f.type = 'lowpass'; f.frequency.value = top; f.Q.value = 0.4; h.type = 'highpass'; h.frequency.value = low; p.pan.value = s ? cross : -cross; g.gain.value = back; d.connect(f).connect(h); h.connect(p).connect(out); h.connect(g); return { d, g, off() { p.disconnect(); g.disconnect(); } }; });
    inn.connect(sides[0].d); sides[0].g.connect(sides[1].d); sides[1].g.connect(sides[0].d); echoes[time] = { in: inn, off() { sides.forEach((s) => s.off()); } }; return inn;
  }
  // what the last foe's theme had on the desk is taken off it when the next one begins
  function tidy() { const here = new Set([BREATH, ...Object.values(W.map.parts), ...Object.values(theme.parts)]); for (const [p, s] of strips) if (!here.has(p)) { s.off(); strips.delete(p); } for (const t of Object.keys(echoes)) if (+t !== W.echo.time && +t !== theme.echo) { echoes[t].off(); delete echoes[t]; } }
  function wake(c) {
    if (ctx) return ground.in; ctx = c; out = ctx.createGain(); duck = ctx.createGain(); veil = ctx.createGain(); out.gain.value = LOUD; way = WAY.bands.map(([hz, q]) => { const f = ctx.createBiquadFilter(); f.type = 'peaking'; f.frequency.value = hz; f.Q.value = q; return f; }); out.connect(way[0]).connect(way[1]).connect(veil).connect(duck).connect(ctx.destination); room = makeRoom(ctx, W ? veil : ctx.destination); room.be(st.place); ground = makeGround(ctx, room); if (W) { run(); if (st.scene) enter(st.scene, null); } return ground.in;
  }

  // ---------- a note ----------
  function sound(p, key, hz, t, long, loud, k = 0) {
    const z = zone(p.inst, hz), s = strip(p), up = z.loop || INSTRUMENTS[p.inst].at ? hz / z.hz : 1, open = p.open ?? 0.002, close = p.close ?? 0.1, when = Math.max(t, ctx.currentTime); heard?.({ part: key, hz, at: when, long, loud, piece: cur?.what });
    const heads = p.wide ? [[s.left, -p.wide, 0], [s.right, p.wide, 0.5]] : [[p.spread ? (k % 2 ? s.right : s.left) : s.in, 0, 0]];
    for (const [to, cents, lag] of heads) {
      const n = ctx.createBufferSource(), e = ctx.createGain(), g = e.gain, v = loud * p.loud; n.buffer = z.buffer; n.playbackRate.value = up * 2 ** (cents / 1200); const own = z.buffer.duration / n.playbackRate.value, stay = z.loop ? Math.max(long, open) : own, end = z.loop ? when + stay + close : when + Math.min(own, p.close ? long + close : own);
      if (z.loop) { n.loop = true; [n.loopStart, n.loopEnd] = z.loop; } g.value = 0; g.setValueAtTime(0, when); g.linearRampToValueAtTime(v, when + open); if (z.loop || p.close && long + close < own) { g.setValueAtTime(v, when + Math.max(long, open)); g.linearRampToValueAtTime(0, end); }
      n.connect(e).connect(to); n.start(when, lag && z.loop ? z.loop[0] + lag * (z.loop[1] - z.loop[0]) : 0); n.stop(end + 0.01); const me = { n, g, when }; live.add(me); n.onended = () => { e.disconnect(); live.delete(me); };
    }
  }
  function hitKit(p, drum, low, t, loud) { loud *= p.more?.[drum] || 1; const s = strip(p), [v, side, inst = drum, fast = 1] = KIT[drum], z = zone(inst), n = ctx.createBufferSource(), e = ctx.createGain(), when = Math.max(t, ctx.currentTime); heard?.({ part: drum, hz: 0, at: when, long: 0.05, loud, piece: cur?.what }); n.buffer = z.buffer; let up = TUNED[drum] ? low / TUNED[drum] : fast * (1 + (random() - 0.5) * 0.02); if (TUNED[drum]) { while (up < 0.75) up *= 2; while (up > 1.5) up /= 2; } n.playbackRate.value = up; e.gain.value = v * loud * p.loud; n.connect(e).connect(s.kit[drum] ||= s.pan(side)); n.start(when); const me = { n, g: e.gain, when, hit: true }; live.add(me); n.onended = () => { e.disconnect(); live.delete(me); }; }
  // everything that sounds dies away in `ms`; what was laid ahead never begins
  function hush(ms = 80) { queue = []; soon = []; cur = null; const t = ctx.currentTime; for (const { n, g, when } of live) { if (when > t) { n.stop(0); continue; } const v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); g.linearRampToValueAtTime(0, t + ms / 1000); n.stop(t + ms / 1000 + 0.01); } }
  // the time is out: the tape stops
  function sink(s) { queue = []; soon = []; cur = null; const t = ctx.currentTime; for (const { n, g, when } of live) { if (when > t) { n.stop(0); continue; } const r = n.playbackRate, v = g.value; r.setValueAtTime(r.value, t); r.exponentialRampToValueAtTime(r.value * 0.3, t + s); g.cancelScheduledValues(t); g.setValueAtTime(v, t); g.linearRampToValueAtTime(0, t + s); n.stop(t + s + 0.01); } }

  // ---------- from the score to the notes ----------
  const accent = (b, { beats, P }) => (b === 0 ? 1.08 : b === beats / 2 ? 1 : b % (P.pulse || 1) ? 0.86 : 0.94), hand = () => 1 + (random() - 0.5) * 0.12;
  // a piece begins: its parts, its sections in their order, and the moment its first bar falls on
  function begin(what, P, form, t, o = {}) { veil.gain.cancelScheduledValues(0); veil.gain.value = 1; cur = { what, P, form, k: 0, b: 0, t, sec: null, ...o }; load(); }
  function load() { const c = cur, S = c.P.sections[c.k < 0 ? c.P.intro : c.form[c.k]]; c.S = S; c.beat = S.beat || c.turn?.beat || c.P.beat || W.beat; c.beats = S.beats || c.P.beats || W.beats; c.chords = []; c.split = null;
    const list = S.chords.split(' '); if (list[0].includes(':')) { c.split = list.map((w) => { const i = w.lastIndexOf(':'); return [chordOf[w.slice(0, i)], +w.slice(i + 1)]; }); c.chords = Array(S.bars).fill(c.split[0][0]); } else for (const w of list) { const [n, m = 1] = w.split('*'); for (let q = 0; q < +m; q++) c.chords.push(chordOf[n]); }
    c.lines = {}; for (const [key, p] of Object.entries(c.P.parts)) if (p.play === 'line' && typeof S[key] === 'string') c.lines[key] = bars(S[key]); }
  // a theme with moods turns with the fight, at a bar line, to the first section of its other form; turned back, it goes on with the section after the one it left
  function turned(c) { if (!seen || !c.P.mood) return; const mood = c.P.mood(seen, c.mood); if (mood === c.mood) return; if (!c.mood) c.home = c.k + 1; c.mood = mood; c.turn = c.P.moods[mood]; c.form = c.turn?.form || c.P.form; c.k = mood ? 0 : c.home % c.form.length; c.b = 0; load(); }
  function lay() {
    if (cur.what === 'fight') turned(cur);
    const c = cur, { S, beat, beats } = c, long = beat * beats, n = c.what === 'climb' ? Math.max(0, Math.min(S.bars - 1, st.left < 99 ? HURRY - Math.ceil(st.left) : c.b)) : c.b, chord = c.chords[n % c.chords.length], lift = (S.lift || 1) * (c.turn?.lift || 1) * (S.swell ? S.swell[0] + (S.swell[1] - S.swell[0]) * n / S.bars : 1), late = (b) => (c.P.swing && Math.abs(b / (c.P.grain || 0.25) % 2 - 1) < 0.01 ? c.P.swing : 0), add = (b, f) => queue.push({ t: c.t + (b + late(b)) * beat, f }), chordAt = (b) => { let ch = chord, from = 0; if (c.split) for (const [x, l] of c.split) { if (b >= from) ch = x; from += l; } return ch; };
    for (const [key, p] of Object.entries(c.P.parts)) {
      const own = S[key]; if (own === 0 || p.from && (VOICES[st.scene] ?? st.found) < p.from && !c.cue) continue; const flee = () => p.flees && shy > ctx.currentTime, put = (b, hz, l, v, k) => { let h = hz * shift; if (key === 'low') while (h < 55) h *= 2; add(b, (t) => { if (!flee()) sound(p, key, h, t, l * beat, v * lift * hand(), k); }); };
      if (p.play === 'hold' || own === 1) {      // a chord is held as long as it lasts; only what changes is played again
        const deep = key === 'low'; if (c.split) { let b = 0; for (const [ch, l] of c.split) { (deep ? [ch.low] : ch.over).forEach((h) => put(b, h, l, 1, 0)); b += l; } } else if (!n || c.chords[n - 1] !== chord) { let l = 1; while (c.chords[n + l] === chord) l++; (deep ? [chord.low] : chord.over).forEach((h, q) => put(deep ? 0 : q * 0.06, h, l * beats, 1, 0)); } continue; }
      if (!own) continue;
      if (c.lines[key]) { let b = 0; for (const [w, l] of c.lines[key][n % c.lines[key].length]) { if (w !== '-') put(b, hzOf(w), l * (beat < 0.45 ? 0.9 : 0.97), accent(b, c), 0); b += l; } continue; }
      const now = Array.isArray(own) ? own[n % own.length] : own;
      if (p.play === 'figure') { let b = 0; for (const [w, l] of bars(now)[0]) { if (w !== '-') { const h = (c.split?.[0][0] || chord).low * 2 ** (+w / 12); put(b, h, l * 0.88, accent(b, c), 0); } b += l; } }
      if (p.play === 'arp') { const list = now.split(' '), step = c.cue ? beats / list.length : p.step, count = Math.round(beats / step), first = p.free && !c.cue ? Math.round(gone / step) : 0; for (let q = 0; q < count; q++) { const w = list[(first + q) % list.length]; if (!w || w === '-') continue; put(q * step, chordAt(q * step).all[+w % 8] * 2 ** (p.over / 12), 1.5, accent(q * step, c) * (0.85 + random() * 0.25), first + q); } }
      if (p.play === 'stab') { const step = beats / now.length; let q = 0; for (const x of now) { if (x !== '-') chordAt(q * step).over.forEach((h, k) => put(q * step + k * (p.strum || 0), h, x === 'X' ? step * 2.2 : step * 1.1, x === 'X' ? 1.1 : 0.8, k)); q++; } }
      if (p.play === 'beat') for (const [drum, list] of Object.entries(own)) { const s = list[n % list.length], step = c.cue && c.what !== 'climb' ? (c.beat > 0.2 ? 0.5 : 1) : beats / Math.max(s.length, 1); [...s].forEach((x, q) => { if (x !== '-') add(q * step, (t) => hitKit(p, drum, chord.low * shift, t, { X: 1, x: 0.7, '.': 0.3 }[x] * lift * hand())); }); }
    }
    gone += beats; c.t += long; c.b++;
    if (c.b >= S.bars && c.what !== 'climb') { c.b = 0; if (c.cue) { cur = null; if (glad(c)) rest(c.t); return; } c.k = (c.k + 1) % c.form.length; if (c.what === 'map') part = c.k = st.scene === 'menu' ? c.form.indexOf(REST) : c.k; load(); }
  }

  // ---------- what the game does to it ----------
  const cue = (id, wait = 0.02) => { const M = W.map.parts, F = theme.parts, own = !['climb', 'done'].includes(id) && theme.cues?.[id], parts = id === 'hit' ? F : id === 'climb' ? { ...M, ...FIGHTS.set.parts } : id === 'won' || id === 'roll' ? { ...M, drum: F.drum } : M; begin(id, { ...W.map, parts, sections: { only: { ...W.cues[id], ...own } } }, ['only'], ctx.currentTime + wait, { cue: id !== 'climb' }); };
  const walk = (t, fresh) => { const F = W.map.form; if (fresh) part = st.scene === 'menu' ? F.indexOf(REST) : (st.map || 0) % F.length; begin('map', W.map, F, t, { k: part }); };
  const glad = (c) => st.scene === 'fight' && ['won', 'done'].includes(c?.what), rest = (t) => begin('rest', W.map, [REST], t);      // he has won and nothing hurries him: the spoils, the last picture
  function enter(to, from) {
    if (!W) return; const t = ctx.currentTime, calm = (s) => s === 'walk' || s in VOICES, was = shift; shift = 2 ** ([0, 5, -5][(st.map || 0) % 3] / 12);
    if (calm(to) && calm(from) && cur?.what === 'map' && shift === was) return;      // between the menu, the gallery and the walk the same theme goes on, only its voices come and go, by the bar
    if (to in VOICES) { if (from) hush(1400); walk(t + (from ? 0.35 : 0.1), true); }
    if (to === 'walk' && from === 'photo' && ['map', 'climb'].includes(cur?.what)) { lastTick = t; return; }      // nothing was found: he looked at an old one, and the clock stood
    if (to === 'walk') { if (st.left <= HURRY && from) return; if (from === 'photo') { hush(1200); part = (part + 1) % W.map.form.length; } else if (from || cur) hush(1400); walk(t + (from ? 0.35 : 0.1), !from || from === 'album' || from in VOICES); }
    if (to === 'fight') { const who = (st.foe === 'master' ? doors[st.map || 0] : st.foe) || '', id = Object.hasOwn(FIGHTS, who) ? who : 'set', F = (theme = FIGHTS[id]).form, n = met[id] = (met[id] ?? -1) + 1; hush(60); tidy(); seen = null; begin('fight', theme, F, t + (theme.intro ? 0.25 : 0.03), { k: theme.intro ? -1 : theme.turns ? n % F.length : 0, mood: null }); }      // the snow is the break before its first beat; an intro waits a moment more, for a page busy with drawing the place drops a stroke that is late, and the Judge's first knock is one
  }
  function hear(what, kind, long) {
    if (!ctx || !on || ctx.state !== 'running') return; const t = ctx.currentTime, y = YIELD[what]; ground.hear(what); if (!W) return; for (const { gain: g } of way) { g.cancelScheduledValues(t); g.setTargetAtTime(WAY.deep, t, 0.003); g.setTargetAtTime(0, t + WAY.hold, WAY.back); }
    if (what === 'photo' && !(st.scene in VOICES)) { soon.push({ t: t + 0.12, f() { hush(350); cue(`found${Math.max(1, Math.min(3, st.found))}`, 0.15); } }); }
    if (what === 'static') {      // the breath drawn in, and then
      const s = strip(BREATH), n = ctx.createBufferSource(), g = ctx.createGain(), mine = cur?.what === 'fight' && st.scene === 'fight', keep = mine && kind === 'crit' || cur?.what === 'rest' || cur?.what === 'map' && st.scene in VOICES, won = glad(cur); let at0 = t;
      if (keep) { const c = cur, back = c.t - Math.floor((c.t - t - GULP) / c.beat) * c.beat, v = veil.gain; at0 = back - 0.42; v.cancelScheduledValues(t); v.setTargetAtTime(0, t, 0.02); v.setTargetAtTime(1, back - 0.03, 0.02); }
      else { const F = mine && cur; hush(260); if (F) begin('fight', F.P, F.form, t + 0.4, { k: (F.k + 1) % F.form.length }); if (won) rest(t + 0.4); }
      n.buffer = zone('swell').buffer; g.gain.value = 0.16; n.connect(g).connect(keep ? duck : s.in); n.start(at0); shy = -9;
    }
    if (what === 'foe') { if (st.scene === 'fight' && cur?.what !== 'fight') enter('fight', 'fight'); shy = t + 4; }      // the television after a defeat: the same fight again
    if (what === 'tick') { lastTick = t; if (st.scene === 'walk' && cur?.what !== 'climb') { hush(250); cue('climb', 0.01); } else if (cur?.what === 'climb') { const off = ((cur.t - t) % 1 + 1) % 1; if (Math.min(off, 1 - off) > 0.05 && !queue.some((q) => q.t > t + 0.2)) cur.t = t + 1; } }
    if (what === 'cry') { hush(70); cue('hit', 0.01); } if (what === 'spin') cue('roll', 0.05); if (what === 'pose') { hush(60); cue('won', 0.01); } if (what === 'fall' && theme.hauled && st.scene === 'fight' && seen?.hp > 0) { sink(0.8); if (seen.health > 0) begin('fight', theme, theme.form, t + 0.95, { k: -1, mood: null }); } else if (what === 'fall' && kind !== 'set') { hush(200); cue('lost', 0.5); } if (what === 'over') { sink(1.7); st.scene = null; } if (what === 'done') { hush(400); cue('done', 0.1); } if (what === 'word' && kind === 'again') { hush(400); rest(t + 0.8); }
    if (y) { const g = duck.gain; g.cancelScheduledValues(t); g.setTargetAtTime(db(-y[0]), t, 0.02); g.setTargetAtTime(1, t + (what === 'cry' ? long || y[1] : y[1]), 0.25); }
  }
  function now(s) { const from = st.scene, was = st.place; const { scene, ...rest } = s; Object.assign(st, rest); if (['walk', 'photo', 'fight', 'album', 'menu', 'gallery'].includes(scene)) st.scene = scene; if (!ctx || !on) return; if (st.place !== was) room.be(st.place); if (st.scene !== from) enter(st.scene, from); }
  function tick() {
    if (!ctx || !on || !W || ctx.state !== 'running') return; const t = ctx.currentTime, until = t + AHEAD; for (const s of soon.filter((q) => q.t <= t)) { soon.splice(soon.indexOf(s), 1); s.f(); }
    if (cur?.what === 'climb' && t - lastTick > 1.8 && st.scene === 'walk') { hush(600); walk(t + 0.3); }
    if (cur && cur.t < t - 0.25) cur.t = t + 0.05;      // the page was asleep: go on from here
    while (cur && cur.t < until) lay(); queue.sort((a, b) => a.t - b.t); while (queue.length && queue[0].t < until) { const q = queue.shift(); if (q.t > t - 0.15) q.f(q.t); }
  }
  const run = () => { if (timer && ctx && on && W && !clock) clock = setInterval(tick, TURN); };
  return { name, wake, hear, now, tick, sees(s) { seen = s; }, start() { on = true; run(); if (ctx && W && st.scene) enter(st.scene, null); }, stop() { if (ctx && on) hush(300); on = false; clearInterval(clock); clock = null; } };
}
