// The music of the three big ones who wait behind the doors: the Closet, the Judge, the Hired Moon (foes.js BOSSES). The score is written as in music.js, whose notes say how to read a line, a figure and a beat; this file only
// adds to it: three themes, five sounds they need, their places in the kit. It is data and drawings, it plays nothing by itself.
// The owner, 2026-12-24: «Надо написать отдельную музыкальную тему для каждого босса.»
//
// What makes each known with the eyes shut, the body first and the notes last. All of them keep the motif of the night (a rising fifth that comes down by steps) and its family of chords.
//   closet   four sleeves that take whatever he has: they take the last eighth of every bar too, so it is seven to the bar, 364 eighths a minute, and it trips forward. No instrument may finish the tune: each of the four
//            hands has one note of it, from its own side, in its own voice (bones, a reed, a gut string, stopped brass). The skulls on its shelf are the bones that chatter; the hinge creaks; a door slams
//   judge    a court: four slow beats, 111, in the long-short step of an old overture; three knocks of the gavel, and somebody falls silent, for the Judge always forbids one of two hands: first the drums and the bass,
//            then the strings and the tune. Under his longest speech the bass goes down the four steps of a lament
//   moon     a stage moon of boards on two ropes: a cradle of six, a swing every 0.84 s, the slowest and the largest of all; inside it everything runs. The ropes creak at both ends of the swing, he strikes his own hand bell
// A theme here may have, besides what the others have:
//   intro    a section played once, when the snow clears, before the first of `form`: his own sound by itself
//   moods    other forms of the same theme, { form, beat, lift }; `mood(seen, was)` says which one is on. `seen`: { health 0..1, ropes, hp }, the fight as it is now (music.js makeSpace). The music turns at a bar line
//   hauled   he can come down and be hauled up again (the Moon): the tape sags with him, and the theme begins from its intro
// guess: every number was set by theory and by measuring, not by ear.

export const BOSS_THEMES = {
  closet: {
    loud: 0.171, beat: 0.165, beats: 7, pulse: 2, echo: 0.33, form: ['A', 'B', 'A2', 'C'], intro: 'I',
    // half of him is gone, the doors are torn open: faster, and all four hands at once
    moods: { open: { form: ['D', 'B', 'D', 'C'], beat: 0.15, lift: 0.98 } }, mood: (s, was) => (was || s.health <= 0.5 ? 'open' : null),
    parts: {
      low: { play: 'figure', inst: 'slap', loud: 0.27, open: 0.003, close: 0.05, room: 0.03 },
      one: { play: 'line', inst: 'bones', loud: 0.75, side: -0.8, room: 0.3, echo: 0.12 },
      two: { play: 'line', inst: 'reed', loud: 0.52, open: 0.008, close: 0.05, side: -0.3, room: 0.3, echo: 0.12 },
      three: { play: 'line', inst: 'gut', loud: 0.85, close: 0.12, side: 0.35, room: 0.3, echo: 0.12 },
      four: { play: 'line', inst: 'brass', loud: 0.62, open: 0.01, close: 0.05, side: 0.8, room: 0.3, echo: 0.12 },
      bones: { play: 'line', inst: 'bones', loud: 0.17, room: 0.25, echo: 0.1 },
      chatter: { play: 'arp', inst: 'bones', loud: 0.15, step: 0.5, over: 12, spread: 0.7, room: 0.3 },
      lead: { play: 'line', inst: 'brass', loud: 0.34, open: 0.025, close: 0.1, side: 0.1, room: 0.25, echo: 0.1 },
      shout: { play: 'stab', inst: 'brass', loud: 0.1, open: 0.008, close: 0.05, spread: 0.5, room: 0.3 },
      drum: { play: 'beat', loud: 0.52, room: 0.16, more: { hang: 1, brush: 1.6 } },
    },
    sections: {
      // a hinge in the dark; the door slams, and the four hands take a note each
      I: { bars: 2, chords: 'Em9*2', low: ['-:7', '-:4 0:1 0:1 -:1'], one: '-:7 | E4:1 -:6', two: '-:7 | -:2 B4:1 -:4', three: '-:7 | -:4 A4:1 -:2', four: '-:7 | -:6 G4:1',
        drum: { door: ['X-------------', '--------------'], hang: ['--------------', '--x---x---x-xx'], slam: ['------------X-', '--------------'], crash: ['------------x-', '--------------'], kick: ['------------X-', 'X-------X-----'] } },
      // the four sleeves
      A: { bars: 8, chords: 'Em9*4 Am9*2 F#o Bm7', low: ['0:1.5 0:.5 7:1.5 0:.5 10:1 7:1 6:1', '0:1.5 0:.5 7:1.5 0:.5 3:1 5:1 6:1'],
        one: 'E4:1 -:5 E4:.5 E4:.5 | F#4:1 -:6 | E4:1 -:5 E4:.5 E4:.5 | A4:1 -:6 | E4:1 -:5 E4:.5 E4:.5 | G4:1 -:6 | F#4:1 -:5 F#4:.5 F#4:.5 | D5:1 -:6',
        two: '-:2 B4:1 -:4 | -:2 G4:1 -:4 | -:2 B4:1 -:4 | -:2 F#4:1 -:4 | -:2 C5:1 -:4 | -:2 A4:1 -:4 | -:2 A4:1 -:4 | -:2 B4:1 -:4',
        three: '-:1.5 E4:.5 -:2 A4:1 -:2 | -:4 E4:1 -:2 | -:1.5 E4:.5 -:2 D5:1 -:2 | -:4 E4:1 -:2 | -:1.5 A4:.5 -:2 B4:1 -:2 | -:4 E4:1 -:2 | -:1.5 F#4:.5 -:2 C5:1 -:2 | -:4 F#4:1 -:2',
        four: '-:6 G4:1 | -:6 B3:1 | -:6 B4:1 | -:7 | -:6 A4:1 | -:6 C4:1 | -:6 E5:1 | -:7',
        shout: ['-------', '-------', '-------', '------X', '-------', '-------', '-------', '----X-X'],
        drum: { kick: ['X---X---X--x--', 'X---X---X--x--', 'X---X---X--x--', 'X---X---x---X-'], snare: ['------------X-', '--.-------.-X-'], hang: ['x-x.x-x.x-x.xx', 'x-x.x-x.x-x.x-'], hinge: ['x-------------', '--------------', '--------------', '--------------'], slam: ['--------------', '--------------', '--------------', '------------X-'], crash: ['X-------------', '--------------', '--------------', '--------------', '--------------', '--------------', '--------------', '--------------'] } },
      // the skulls on the shelf: they chatter in sixteenths, the doors clap under them
      B: { bars: 8, chords: 'Cmaj9 D13 Em9*2 Cmaj9 D13 Bm7*2', low: ['0:1 -:1 7:1 0:1 12:1 -:1 7:1', '0:1 -:1 7:1 0:1 12:1 10:1 7:1'],
        bones: 'E5:.5 D5:.5 B4:.5 G4:.5 B4:.5 D5:.5 E5:.5 G5:.5 B5:.5 A5:.5 G5:.5 E5:.5 D5:.5 E5:.5 | F#5:.5 E5:.5 D5:.5 A4:.5 F#4:.5 A4:.5 D5:.5 F#5:.5 A5:.5 F#5:.5 E5:.5 D5:.5 B4:.5 A4:.5 | B4:.5 E5:.5 F#5:.5 G5:.5 B5:.5 G5:.5 F#5:.5 E5:.5 B4:.5 G4:.5 E4:.5 G4:.5 B4:.5 E5:.5 | G5:1 F#5:1 E5:1 D5:1 B4:1 -:2 | G5:.5 E5:.5 D5:.5 B4:.5 G4:.5 B4:.5 D5:.5 E5:.5 G5:.5 B5:.5 D6:.5 B5:.5 A5:.5 G5:.5 | A5:.5 F#5:.5 D5:.5 A4:.5 D5:.5 F#5:.5 A5:.5 B5:.5 A5:.5 F#5:.5 E5:.5 F#5:.5 D5:.5 B4:.5 | D5:.5 F#5:.5 A5:.5 F#5:.5 D5:.5 B4:.5 A4:.5 B4:.5 D5:.5 E5:.5 F#5:.5 A5:.5 B5:.5 A5:.5 | F#5:1 D5:1 B4:1 F#4:1 -:3',
        shout: ['X---X--', 'X---X--', 'X---X--', '-----XX', 'X---X--', 'X---X--', 'X---X--', '----XXX'],
        drum: { kick: ['X-----x-X-----', 'X-----x-X---x-'], snare: ['----X-------X-', '----X-----.-Xx'], hang: ['x.x.x.x.x.x.x.'], crash: ['X-------------', '--------------', '--------------', '--------------'], slam: ['--------------', '--------------', '--------------', '----------X-X-', '--------------', '--------------', '--------------', '--------X-X-X-'] } },
      // the sleeves again, and under them the coat itself begins to move: the low brass
      A2: { bars: 8, lift: 1.04, chords: 'Em9*4 Am9*2 F#o Bm7', low: ['0:1.5 0:.5 7:1.5 0:.5 10:1 7:1 6:1', '12:1.5 10:.5 7:1.5 5:.5 3:1 2:1 -1:1'],
        one: 'E4:1 -:5 E4:.5 E4:.5 | F#4:1 -:6 | E4:1 -:5 E4:.5 E4:.5 | A4:1 -:6 | E4:1 -:5 E4:.5 E4:.5 | G4:1 -:6 | F#4:1 -:5 F#4:.5 F#4:.5 | D5:1 -:6',
        two: '-:2 B4:1 -:4 | -:2 G4:1 -:4 | -:2 B4:1 -:4 | -:2 F#4:1 -:4 | -:2 C5:1 -:4 | -:2 A4:1 -:4 | -:2 A4:1 -:4 | -:2 B4:1 -:4',
        three: '-:1.5 E4:.5 -:2 A4:1 -:2 | -:4 E4:1 -:2 | -:1.5 E4:.5 -:2 D5:1 -:2 | -:4 E4:1 -:2 | -:1.5 A4:.5 -:2 B4:1 -:2 | -:4 E4:1 -:2 | -:1.5 F#4:.5 -:2 C5:1 -:2 | -:4 F#4:1 -:2',
        lead: 'E3:4 G3:3 | F#3:4 -:3 | E3:4 B3:3 | A3:2 F#3:2 -:3 | A3:4 C4:3 | B3:4 -:3 | A3:4 E4:3 | D4:2 B3:2 F#3:3',
        drum: { kick: ['X---X---X--x--', 'X---X---X-x-x-'], snare: ['------------X-', '----.-----.-X-'], hang: ['x-x.x-x.x-x.xx'], hinge: ['--------------', '--------------', 'x-------------', '--------------'], slam: ['--------------', '--------------', '--------------', '------------X-'], brush: ['----X---X-----'] } },
      // the whole wardrobe walks: the tune in long notes at the bottom, the shelf rattling over it
      C: { bars: 8, chords: 'Em9*2 Am9*2 Cmaj9*2 F#o Bm7', low: ['0:2 0:2 0:1 7:1 10:1', '12:2 7:2 3:1 5:1 7:1'], chatter: '3 5 4 - 3 5 4 - 6 5 4 3 - -',
        lead: 'E3:4 B3:3 | A3:2 G3:2 F#3:3 | A3:4 E4:3 | D4:2 C4:2 A3:3 | G3:4 E4:3 | D4:2 B3:2 G3:3 | F#3:2 A3:2 C4:3 | B3:4 -:3', two: '-:7 | -:4 B4:1 A4:1 F#4:1 | -:7 | -:4 E5:1 D5:1 C5:1 | -:7 | -:4 D5:1 B4:1 A4:1 | -:7 | -:4 F#4:1 A4:1 B4:1',
        drum: { kick: ['X---X---X-----', 'X---X---X--xx-'], thud: ['X-------------'], snare: ['----x-------X-'], hang: ['x-x-x-x-x-x-xx'], hinge: ['--------------', 'x-------------'], crash: ['X-------------', '--------------', '--------------', '--------------'] } },
      // the doors are torn open: every hand takes two notes at a time
      D: { bars: 8, chords: 'Em9*2 Cmaj9 D13 Em9*2 F#o Bm7', low: ['0:.5 0:.5 -:.5 0:.5 7:.5 0:.5 -:.5 0:.5 10:1 7:1 6:1', '0:.5 0:.5 -:.5 0:.5 7:.5 0:.5 -:.5 0:.5 12:1 10:1 7:1'],
        one: 'E5:.5 G5:.5 -:6 | F#5:.5 E5:.5 -:6 | E5:.5 G5:.5 -:6 | A5:.5 F#5:.5 -:6 | E5:.5 G5:.5 -:6 | B5:.5 A5:.5 -:6 | A5:.5 C6:.5 -:6 | B5:.5 F#5:.5 -:6', two: '-:2 B4:.5 E5:.5 -:4 | -:2 B4:.5 G4:.5 -:4 | -:2 D5:.5 B4:.5 -:4 | -:2 D5:.5 F#5:.5 -:4 | -:2 B4:.5 E5:.5 -:4 | -:2 G5:.5 E5:.5 -:4 | -:2 E5:.5 C5:.5 -:4 | -:2 D5:.5 B4:.5 -:4',
        three: '-:4 A4:.5 B4:.5 -:2 | -:4 A4:.5 F#4:.5 -:2 | -:4 G4:.5 B4:.5 -:2 | -:4 A4:.5 E4:.5 -:2 | -:4 A4:.5 B4:.5 -:2 | -:4 D5:.5 B4:.5 -:2 | -:4 A4:.5 F#4:.5 -:2 | -:4 A4:.5 F#4:.5 -:2', four: '-:6 G4:.5 F#4:.5 | -:6 E4:1 | -:6 E4:.5 G4:.5 | -:6 D4:1 | -:6 G4:.5 F#4:.5 | -:6 E4:1 | -:6 E4:.5 A4:.5 | -:7',
        lead: 'E3:1 -:1 E3:1 -:1 E3:1 D3:1 -:1 | E3:1 -:1 G3:1 -:1 F#3:1 D3:1 -:1 | C3:1 -:1 C3:1 -:1 E3:1 G3:1 -:1 | D3:1 -:1 F#3:1 -:1 A3:1 F#3:1 -:1 | E3:1 -:1 E3:1 -:1 E3:1 D3:1 -:1 | E3:1 -:1 G3:1 -:1 B3:1 A3:1 -:1 | F#3:1 -:1 A3:1 -:1 C4:1 A3:1 -:1 | B3:1 -:1 B3:1 -:1 -:3',
        drum: { kick: ['X-x-X-x-X-----', 'X-x-X-x-X-x---'], snare: ['------------X.', '----.---.---Xx'], hang: ['xxx.xxx.xxx.xx'], hinge: ['x-------------', '--------------'], crash: ['X-------------', '--------------', '--------------', '--------------'], slam: ['--------------', '--------------', '--------------', '------------X-', '--------------', '--------------', '--------------', '--------X-X-X-'] } },
    },
    cues: {
      won: { beat: 0.165, beats: 21, chords: 'Dwin:4 Gwin:17', low: 'D2:4 G2:17', lead: 'A4:1 B4:1 D5:4 B4:1 A4:2 D5:12', answer: '-:9 D5:1 A5:1 B5:10', drum: { crash: ['X'], kick: ['x---X'], slam: ['----------------------X'], hinge: ['--------------x'] } },
      roll: { beat: 0.15, beats: 9, drum: { conga: ['x-xxx-xxx'], hang: ['xxxxxxxxx'], slam: ['--------X'] } }, lost: { beat: 0.6 },
    },
  },

  judge: {
    loud: 0.178, beat: 0.54, beats: 4, echo: 0.42, form: ['A', 'B', 'C'], intro: 'I',
    // half of him is gone: he hammers for order, on every beat, and hurries
    moods: { order: { form: ['D', 'C', 'B'], beat: 0.5, lift: 0.98 } }, mood: (s, was) => (was || s.health <= 0.5 ? 'order' : null),
    parts: {
      air: { play: 'hold', inst: 'haze', loud: 0.045, wide: 7, open: 0.3, close: 0.5, room: 0.4, dip: [340, 0.7, -6] },
      low: { play: 'figure', inst: 'slap', loud: 0.27, open: 0.003, close: 0.08, room: 0.04 },
      foot: { play: 'line', inst: 'brass', loud: 0.24, open: 0.02, close: 0.1, side: -0.15, room: 0.25 },
      lead: { play: 'line', inst: 'brass', loud: 0.4, open: 0.018, close: 0.07, side: 0.12, room: 0.3, echo: 0.1 },
      quill: { play: 'line', inst: 'gut', loud: 0.34, close: 0.2, side: 0.3, room: 0.3, echo: 0.1 },
      under: { play: 'line', inst: 'reed', loud: 0.27, open: 0.02, close: 0.08, side: -0.35, room: 0.3, echo: 0.1 },
      drum: { play: 'beat', loud: 0.56, room: 0.2, more: { hat: 1.4, brush: 1.6 } },
    },
    sections: {
      // three knocks in an empty hall, and a run up to the first word
      I: { bars: 1, chords: 'Em9', low: ['0:3 -:1'], quill: '-:3 B3:.125 C4:.125 D4:.125 E4:.125 F#4:.125 G4:.125 A4:.125 B4:.125', drum: { gavel: ['X---X---X-------'], thud: ['X---------------'], crash: ['------------.---'] } },
      // all rise: the long-short step, the chords going round by fifths, a run into every second bar
      A: { bars: 8, chords: 'Em9*2 Am9 D13 Gmaj9 Cmaj9 F#o Bm7', low: ['0:1.75 0:.25 7:.75 7:.25 12:.75 7:.25', '0:.75 0:.25 7:.75 5:.25 3:.75 2:.25 0:1'],
        lead: 'E4:1.75 E4:.25 B4:1.75 A4:.25 | G4:.75 F#4:.25 E4:.75 F#4:.25 E4:1 -:1 | C5:1.75 B4:.25 A4:.75 G4:.25 E4:1 | F#4:.75 G4:.25 A4:.75 B4:.25 F#4:1 -:1 | B4:1.75 A4:.25 G4:.75 F#4:.25 D4:1 | E4:.75 F#4:.25 G4:.75 A4:.25 B4:1 -:1 | A4:.75 G4:.25 F#4:.75 E4:.25 C5:1.75 B4:.25 | B4:.75 A4:.25 F#4:1 -:2',
        quill: '-:.25 B4:.25 E5:.25 B4:.25 G5:.25 E5:.25 B4:.25 E5:.25 -:.25 B4:.25 E5:.25 B4:.25 G5:.25 E5:.25 D5:.25 B4:.25 | -:.25 G4:.25 B4:.25 E5:.25 G5:.25 E5:.25 B4:.25 G4:.25 -:1 E4:.125 F#4:.125 G4:.125 A4:.125 B4:.125 C5:.125 D5:.125 E5:.125 | -:.25 C5:.25 E5:.25 C5:.25 A5:.25 E5:.25 C5:.25 E5:.25 -:.25 C5:.25 E5:.25 C5:.25 G5:.25 E5:.25 C5:.25 A4:.25 | -:.25 A4:.25 D5:.25 F#5:.25 A5:.25 F#5:.25 D5:.25 A4:.25 -:1 G4:.125 A4:.125 B4:.125 C5:.125 D5:.125 E5:.125 F#5:.125 G5:.125 | -:.25 D5:.25 G5:.25 D5:.25 B5:.25 G5:.25 D5:.25 B4:.25 -:.25 D5:.25 G5:.25 D5:.25 F#5:.25 D5:.25 B4:.25 G4:.25 | -:.25 G4:.25 C5:.25 E5:.25 G5:.25 E5:.25 C5:.25 G4:.25 -:1 E4:.125 F#4:.125 G4:.125 A4:.125 B4:.125 C5:.125 D5:.125 E5:.125 | -:.25 A4:.25 C5:.25 E5:.25 F#5:.25 E5:.25 C5:.25 A4:.25 -:.25 A4:.25 C5:.25 E5:.25 A5:.25 E5:.25 C5:.25 A4:.25 | B4:.25 D5:.25 F#5:.25 A5:.25 F#5:1 -:2',
        drum: { thud: ['X--------------x', 'X-------X-------'], kick: ['X------xX------x', 'X--xX--xX-------', 'X------xX------x', 'X--xX--xX-------', 'X------xX------x', 'X--xX--xX-------', 'X------xX------x', 'X---X-----------'], snare: ['----X--x----X--x', '----X--x----X.xx', '----X--x----X--x', '----X--x----X.xx', '----X--x----X--x', '----X--x----X.xx', '----X--x----X--x', '----X-----------'], hat: ['x--xx--xx--xx--x', 'x--xx--xx--xx--x', 'x--xx--xx--xx--x', 'x--xx--xx--xx--x', 'x--xx--xx--xx--x', 'x--xx--xx--xx--x', 'x--xx--xx--xx--x', 'x--xx-----------'], gavel: ['----------------', '----------------', '----------------', '----------------', '----------------', '----------------', '----------------', '--------X---X---'], crash: ['X---------------', '----------------', '----------------', '----------------'] } },
      // the ban: three bars without the drums and the bass, two strings arguing; three knocks; three bars without the strings and the tune, the bottom of the band by itself; three knocks
      B: { bars: 8, chords: 'Em9 Am9 Em9 Bm7 Em9 D13 Cmaj9 Bm7', low: ['-:4', '-:4', '-:4', '0:1 -:3', '0:.5 0:.25 0:.25 -:.25 0:.25 0:.5 7:.5 5:.5 3:.5 2:.5', '0:.5 0:.25 0:.25 -:.25 0:.25 0:.5 7:.5 5:.5 4:.5 2:.5', '0:.5 0:.25 0:.25 -:.25 0:.25 0:.5 7:.5 9:.5 7:.5 4:.5', '0:.5 0:.5 -:3'],
        quill: 'E4:.5 B4:.5 A4:.25 G4:.25 F#4:.25 E4:.25 G4:.25 F#4:.25 E4:.25 D4:.25 B3:.5 D4:.5 | C5:.25 D5:.25 E5:.25 C5:.25 A4:.5 E5:.5 D5:.25 C5:.25 B4:.25 A4:.25 G4:.5 A4:.5 | B4:.25 E5:.25 F#5:.25 G5:.25 B5:.25 A5:.25 G5:.25 F#5:.25 E5:.25 D5:.25 B4:.25 G4:.25 E4:.25 F#4:.25 G4:.25 A4:.25 | F#4:.5 B4:.5 -:3 | -:4 | -:4 | -:4 | -:3 F#4:.125 G4:.125 A4:.125 B4:.125 C5:.125 D5:.125 E5:.125 F#5:.125',
        under: '-:4 | A3:.5 E4:.5 D4:.25 C4:.25 B3:.25 A3:.25 C4:.25 B3:.25 A3:.25 G3:.25 E3:.5 G3:.5 | E4:.5 B4:.5 A4:.25 G4:.25 F#4:.25 E4:.25 G4:.5 F#4:.25 E4:.25 G3:.5 B3:.5 | D4:.5 B3:.5 -:3 | -:4 | -:4 | -:4 | -:4', foot: '-:4 | -:4 | -:4 | -:4 | E3:1.75 E3:.25 D3:.75 E3:.25 B2:1 | D3:1.75 D3:.25 C3:.75 D3:.25 A2:1 | C3:1.75 C3:.25 B2:.75 C3:.25 G2:1 | B2:.5 B2:.5 -:3',
        drum: { gavel: ['X---------------', '----------------', '----------------', '----X---X---X---', 'X---------------', '----------------', '----------------', '----X---X---X---'], brush: ['----x-------x---', '----x-------x---', '----x-------x-x-', '----------------', '----------------', '----------------', '----------------', '----------------'], thud: ['----------------', '----------------', '----------------', 'X---------------', 'X-------X-------', 'X-------X-------', 'X-------X-------', 'X---------------'],
          kick: ['----------------', '----------------', '----------------', '----------------', 'X-xx-xX-X--xX---', 'X-xx-xX-X--xX---', 'X-xx-xX-X-xxX-x-', 'X-X-------------'], snare: ['----------------', '----------------', '----------------', '----------------', '----X--x----X--x', '----X--x----X.xx', '----X--x-x--Xxxx', '----------------'], conga: ['----------------', '----------------', '----------------', '----------------', '--x--x-xx-x--x-x', '--x--x-xx-x--xxx', '--x--x-xx-x--x-x', '----------------'], crash: ['----------------', '----------------', '----------------', '----------------', 'X---------------', '----------------', '----------------', '----------------'] } },
      // his longest speech: the bass goes down the four steps of a lament, the strings run, the brass has the motif at full length
      C: { bars: 8, chords: 'Em9 D13 Cmaj9 Bm7 Em9 D13 Cmaj9 Bm7', low: ['0:.75 0:.25 12:.5 0:.5 7:.75 0:.25 12:.5 7:.5'],
        lead: 'E4:1 B4:2 A4:.5 G4:.5 | F#4:1 A4:2 B4:1 | G4:1 E4:1 G4:1 B4:1 | F#4:2 D4:1 B3:1 | E4:1 B4:2 D5:1 | A4:1 D5:2 B4:1 | B4:1 A4:1 G4:1 E4:1 | F#4:3 -:1',
        quill: 'E5:.25 B4:.25 G4:.25 B4:.25 E5:.25 G5:.25 F#5:.25 E5:.25 B4:.25 E5:.25 G4:.25 B4:.25 E5:.25 D5:.25 B4:.25 G4:.25 | D5:.25 A4:.25 F#4:.25 A4:.25 D5:.25 F#5:.25 E5:.25 D5:.25 A4:.25 D5:.25 F#4:.25 A4:.25 D5:.25 B4:.25 A4:.25 F#4:.25 | E5:.25 B4:.25 G4:.25 B4:.25 E5:.25 G5:.25 F#5:.25 E5:.25 D5:.25 E5:.25 B4:.25 D5:.25 G4:.25 B4:.25 D5:.25 E5:.25 | F#5:.25 D5:.25 B4:.25 D5:.25 F#5:.25 A5:.25 F#5:.25 D5:.25 B4:.25 D5:.25 F#4:.25 B4:.25 A4:.25 B4:.25 D5:.25 F#5:.25 | G5:.25 E5:.25 B4:.25 E5:.25 G5:.25 B5:.25 A5:.25 G5:.25 E5:.25 G5:.25 B4:.25 E5:.25 G5:.25 F#5:.25 E5:.25 B4:.25 | F#5:.25 D5:.25 A4:.25 D5:.25 F#5:.25 A5:.25 G5:.25 F#5:.25 D5:.25 F#5:.25 A4:.25 D5:.25 F#5:.25 E5:.25 D5:.25 A4:.25 | G5:.25 E5:.25 B4:.25 E5:.25 G5:.25 B5:.25 A5:.25 G5:.25 E5:.25 D5:.25 B4:.25 G4:.25 B4:.25 D5:.25 E5:.25 G5:.25 | F#5:.25 D5:.25 B4:.25 D5:.25 F#5:.25 A5:.25 B5:.25 A5:.25 F#5:1 -:1',
        foot: 'E3:3.5 -:.5 | D3:3.5 -:.5 | C3:3.5 -:.5 | B2:3.5 -:.5 | E3:3.5 -:.5 | D3:3.5 -:.5 | C3:3.5 -:.5 | B2:2.5 -:1.5',
        drum: { kick: ['X--x--X-X--x--X-'], snare: ['----X--.-.--X--x'], hat: ['X-xxX-xxX-xxX-xx'], thud: ['X---------------'], gavel: ['----------------', '----------------', '----------------', '------------X---', '----------------', '----------------', '----------------', '--------X---X---'], conga: ['--x--x----x--x--'], crash: ['X---------------', '----------------', '----------------', '----------------'] } },
      // order, order: the gavel on every beat, the brass and the reed one behind the other in the long-short step
      D: { bars: 8, chords: 'Em9 D13 Cmaj9 Bm7 Am9 D13 F#o Bm7', low: ['0:.75 0:.25 0:.75 0:.25 7:.75 7:.25 12:.5 7:.5'],
        lead: 'E4:.75 B4:.25 B4:1 A4:.75 G4:.25 F#4:1 | F#4:.75 A4:.25 A4:1 G4:.75 F#4:.25 D4:1 | E4:.75 B4:.25 B4:1 A4:.75 G4:.25 E4:1 | F#4:.75 E4:.25 D4:1 B3:1 -:1 | A4:.75 E5:.25 E5:1 D5:.75 C5:.25 B4:1 | A4:.75 D5:.25 D5:1 B4:.75 A4:.25 F#4:1 | C5:.75 B4:.25 A4:1 F#4:.75 E4:.25 C5:1 | B4:2 -:2',
        under: '-:2 E4:.75 B4:.25 B4:1 | A4:.75 G4:.25 F#4:1 D4:.75 A4:.25 A4:1 | G4:.75 F#4:.25 E4:1 E4:.75 B4:.25 B4:1 | A4:.75 G4:.25 F#4:1 D4:1 -:1 | -:2 A4:.75 C5:.25 C5:1 | B4:.75 A4:.25 F#4:1 D4:.75 A4:.25 A4:1 | A4:.75 G4:.25 F#4:1 A4:.75 G4:.25 E4:1 | D4:2 -:2',
        quill: '-:.25 E5:.25 G5:.25 E5:.25 -:.25 E5:.25 B4:.25 E5:.25 -:.25 E5:.25 G5:.25 E5:.25 -:.25 F#5:.25 E5:.25 B4:.25 | -:.25 D5:.25 F#5:.25 D5:.25 -:.25 D5:.25 A4:.25 D5:.25 -:.25 D5:.25 F#5:.25 D5:.25 -:.25 E5:.25 D5:.25 A4:.25 | -:.25 E5:.25 G5:.25 E5:.25 -:.25 E5:.25 B4:.25 E5:.25 -:.25 E5:.25 G5:.25 E5:.25 -:.25 D5:.25 B4:.25 G4:.25 | -:.25 D5:.25 F#5:.25 D5:.25 -:.25 D5:.25 B4:.25 D5:.25 F#4:.125 G4:.125 A4:.125 B4:.125 C5:.125 D5:.125 E5:.125 F#5:.125 -:1 | -:.25 E5:.25 A5:.25 E5:.25 -:.25 E5:.25 C5:.25 E5:.25 -:.25 E5:.25 A5:.25 E5:.25 -:.25 G5:.25 E5:.25 C5:.25 | -:.25 D5:.25 F#5:.25 D5:.25 -:.25 D5:.25 A4:.25 D5:.25 -:.25 F#5:.25 A5:.25 F#5:.25 -:.25 E5:.25 D5:.25 A4:.25 | -:.25 E5:.25 A5:.25 E5:.25 -:.25 E5:.25 C5:.25 E5:.25 -:.25 E5:.25 F#5:.25 E5:.25 -:.25 E5:.25 C5:.25 A4:.25 | B4:.25 D5:.25 F#5:.25 A5:.25 B5:1 -:2',
        drum: { gavel: ['X---x---X---x---', 'X---x---X---x---', 'X---x---X---x---', 'X---x---X---X---', 'X---x---X---x---', 'X---x---X---x---', 'X---x---X---x---', 'X---X---X---X---'], kick: ['X--xX--xX--xX--x', 'X--xX--xX--xX-xx'], snare: ['--.---x---.---x-', '--.---x---.-.-xx'], hat: ['--X---X---X---X-'], thud: ['X-------X-------'], crash: ['X---------------', '----------------', '----------------', '----------------'] } },
    },
    cues: {
      won: { beat: 0.28, beats: 14, chords: 'Dwin:2 Gwin:12', low: 'D2:2 G2:12', lead: 'A4:.75 B4:.25 D5:3 B4:.75 A4:.25 D5:9', answer: '-:5 D5:.75 A5:.25 B5:8', drum: { crash: ['X'], kick: ['x---X'], gavel: ['--------------------X-X-X'] } },
      roll: { beat: 0.14, beats: 10, drum: { conga: ['x-xxx-xxxx'], gavel: ['----X---XX'], snare: ['.....xxxxX'] } }, lost: { beat: 0.62 },
    },
  },

  moon: {
    loud: 0.14, beat: 0.28, beats: 6, pulse: 3, echo: 0.45, form: ['A', 'B', 'C'], intro: 'I', hauled: true,
    // a rope is cut: the swing back is an eighth too short, one end of it is silent, and the tune slips
    moods: { askew: { form: ['X'], lift: 1.1 } }, mood: (s) => (s.ropes === 1 ? 'askew' : null),
    parts: {
      air: { play: 'hold', inst: 'haze', loud: 0.075, wide: 7, open: 0.5, close: 0.5, room: 0.4, dip: [340, 0.7, -6] },
      low: { play: 'figure', inst: 'slap', loud: 0.3, open: 0.003, close: 0.1, room: 0.05 },
      foot: { play: 'line', inst: 'brass', loud: 0.22, open: 0.05, close: 0.15, side: -0.15, room: 0.3 },
      lead: { play: 'line', inst: 'brass', loud: 0.42, open: 0.05, close: 0.14, side: 0.1, room: 0.35, echo: 0.15 },
      answer: { play: 'line', inst: 'fret', loud: 0.3, open: 0.03, close: 0.15, side: -0.25, room: 0.3, echo: 0.2 },
      bell: { play: 'line', inst: 'bell', loud: 0.3, close: 0.5, side: 0.3, room: 0.5, echo: 0.25 },
      inner: { play: 'arp', inst: 'gut', loud: 0.27, step: 0.5, close: 0.22, over: 12, spread: 0.6, room: 0.25, echo: 0.1 },
      drum: { play: 'beat', loud: 0.55, room: 0.2, more: { hat: 1.4, brush: 2, left: 1, right: 1 } },
    },
    sections: {
      // the winch lets him down out of the flies, his bell strikes, he begins to swing
      I: { bars: 2, chords: 'Em11*2', low: ['0:3 -:3', '0:2 7:1 12:2 7:1'], bell: 'E5:6 | B5:3 E5:3', drum: { cog: ['x-x-xx-xxxxx', '------------'], thud: ['X-----------', 'X-----X-----'], left: ['------------', 'X-----------'], right: ['------------', '------X-----'], crash: ['.-----------', '------------'] } },
      // the cradle: two notes to and fro over a tread that shakes the stage
      A: { bars: 8, chords: 'Em11*2 Cmaj9*2 Am9*2 Bm7*2', low: ['0:2 7:1 12:2 7:1', '0:2 7:1 12:1 7:1 5:1'], inner: '2 4 5 4 6 4 3 4 5 4 6 5',
        lead: 'B4:2 G4:1 B4:2 G4:1 | A4:2 F#4:1 E4:3 | B4:2 G4:1 D5:3 | B4:2 A4:1 G4:3 | C5:2 A4:1 C5:2 B4:1 | A4:2 G4:1 E4:3 | F#4:2 A4:1 D5:2 B4:1 | F#4:4 -:2', bell: 'E5:3 B5:3 | -:6 | E5:3 B5:3 | -:6 | E5:3 A5:3 | -:6 | F#5:3 B5:3 | -:4 D6:2',
        drum: { left: ['X-----------'], right: ['------X-----'], thud: ['X-----x-----'], kick: ['X----xX-----', 'X----xX--x--'], snare: ['------X-----', '------X---.x'], hat: ['x-xxxxx-xxxx'], brush: ['----x-----x-'], crash: ['X-----------', '------------', '------------', '------------', '------------', '------------', '------------', '------------'] } },
      // the lamp of the night, at full height: the motif, the whole stage under it
      B: { bars: 8, lift: 1.05, chords: 'Am9 D13 Gmaj9 Cmaj9 Am9 D13 Bm7*2', low: ['0:2 7:1 12:2 7:1', '0:2 7:1 12:2 10:1'], inner: '3 5 6 5 7 5 4 5 6 5 7 6',
        lead: 'E4:3 C5:3 | B4:2 A4:1 F#4:3 | D4:3 B4:3 | A4:2 G4:1 E4:3 | E4:3 E5:3 | D5:2 B4:1 A4:3 | F#4:3 D5:2 B4:1 | A4:2 F#4:1 B4:3', answer: '-:6 | -:3 D5:2 A4:1 | -:6 | -:3 G4:2 B4:1 | -:6 | -:3 F#5:2 D5:1 | -:6 | D5:3 F#5:3', bell: 'A5:6 | F#5:6 | G5:6 | E5:6 | A5:6 | D6:6 | B5:3 F#5:3 | B5:6', foot: 'A2:5 -:1 | D3:5 -:1 | G2:5 -:1 | C3:5 -:1 | A2:5 -:1 | D3:5 -:1 | B2:5 -:1 | B2:5 -:1',
        drum: { left: ['X-----------'], right: ['------X-----'], thud: ['X-----------'], kick: ['X---x-X---x-', 'X---x-X--xx-'], snare: ['------X----.', '------X--.xx'], hat: ['X-xxxxX-xxxx'], conga: ['--x-xx--x-xx'], crash: ['X-----------', '------------', '------------', '------------'] } },
      // the hired hand by himself: the bass without frets, who sings on the map, tired, the hammer under him
      C: { bars: 8, chords: 'Em11*2 A13*2 Em11 D13 Cmaj9 Bm7', low: ['0:3 0:2 7:1', '0:3 -2:2 0:1', '0:3 0:2 7:1', '0:3 7:2 5:1', '0:3 0:2 7:1', '0:3 0:2 7:1', '0:3 0:2 7:1', '0:3 7:2 3:1'], inner: '2 4 5 3 6 4 2 5 4 3 5 4',
        answer: 'E4:3 B4:3 | A4:2 G4:1 F#4:3 | E4:2 F#4:1 C#5:3 | B4:2 A4:1 F#4:3 | E4:3 B4:3 | A4:2 D5:1 F#5:3 | E5:2 D5:1 B4:3 | F#4:5 -:1', foot: 'E3:6 | -:6 | A2:6 | -:6 | E3:6 | D3:6 | C3:6 | B2:5 -:1', bell: '-:6 | -:3 B5:3 | -:6 | -:3 C#6:3 | -:6 | -:3 D6:3 | -:6 | B5:2 A5:2 F#5:2',
        drum: { left: ['X-----------'], right: ['------X-----'], thud: ['X-----X-----'], kick: ['X-----x--x--'], hammer: ['------X-----', '------X--x--'], hat: ['x-xxx-x-xxx-'], brush: ['--x-x---x-x-'] } },
      // on one rope
      X: { bars: 8, beats: 5, chords: 'Em11*2 Cmaj9*2 F#o*2 Bm7*2', low: ['0:2 7:1 0:2', '0:2 7:1 5:2'], inner: '2 4 5 4 6 5 4 3 5 4',
        lead: 'B4:2 G4:1 B4:2 | A#4:.5 A4:1.5 F#4:1 E4:2 | B4:2 G4:1 D5:2 | C#5:.5 B4:1.5 A4:1 G4:2 | C5:2 A4:1 C5:2 | B4:.5 A4:1.5 F#4:1 E4:2 | F#4:2 A4:1 D5:2 | C5:.5 B4:1.5 F#4:3', bell: 'B5:5 | -:5 | B5:5 | -:5 | A5:5 | -:5 | F#5:5 | -:3 B5:2', foot: 'E3:2 -:3 | E3:2 -:3 | C3:2 -:3 | C3:2 -:3 | F#3:2 -:3 | F#3:2 -:3 | B2:2 -:3 | B2:2 -:3',
        drum: { left: ['X---------'], thud: ['X---------'], kick: ['X----xX---', 'X----xX-x-'], snare: ['------X---', '------X-xx'], hat: ['x-xxxxx-xx'], brush: ['----x---x-'], crash: ['X---------', '----------', '----------', '----------', '----------', '----------', '----------', '----------'] } },
    },
    cues: {
      won: { beat: 0.3, beats: 15, chords: 'Dwin:3 Gwin:12', low: 'D2:3 G2:12', lead: 'A4:.5 B4:.5 D5:2 B4:.5 A4:.5 D5:11', answer: '-:4 D5:1 A5:1 B5:9', drum: { crash: ['X'], kick: ['x-----X'], cog: ['------------x-x-xx-xxxx'] } },
      roll: { beat: 0.15, beats: 9, drum: { conga: ['x-xx-xxxx'], cog: ['xxxxxxxxx'], snare: ['......xxX'] } }, lost: { beat: 0.65 },
    },
  },
};

// The five sounds, drawn as music.js draws its own; it hands over its pens. `later`: a big one is minutes away, so they are drawn after all the rest, at leisure.
export const bossInstruments = ({ OCT, RATE, TAU, modes, puff, sum, rnd }) => ({
  // the bones: dry bars of wood, their second voice a twelfth up, as a xylophone's is
  bones: { at: OCT(52, 88), later: true, draw: (hz) => modes(hz, 0.5, [[1, 0.9, 0.12], [3, 0.42, 0.045], [6.1, 0.14, 0.014]], 0.55) },
  // a gut string, plucked near its end by a finger, not by a quill: dull and quick to go
  gut: { at: OCT(48, 88), later: true, draw: (hz) => modes(hz, 0.8, Array.from({ length: Math.min(9, Math.floor(4600 / hz)) }, (_, k) => [(k + 1) * (1 + 0.00012 * (k + 1) ** 2), Math.abs(Math.sin(Math.PI * (k + 1) * 0.19)) / (k + 1) ** 1.1, 0.42 / (1 + 0.55 * k)]), 0.28) },
  // his hand bell: two heads that beat against each other, and the twelfth of a hand bell
  bell: { at: OCT(64, 92, 6), later: true, draw: (hz) => modes(hz, 1.8, [[1, 0.7, 0.85], [1.0035, 0.3, 0.8], [3.01, 0.3, 0.34], [5.9, 0.1, 0.09]], 0.3) },
  // wood on wood: a gavel; slow and low a door that slams, quick and high a cog of the winch
  knock: { later: true, draw: () => { const { d } = modes(286, 0.4, [[1, 1, 0.06], [1.83, 0.6, 0.038], [2.94, 0.34, 0.022], [4.6, 0.16, 0.01], [0.42, 0.7, 0.085]], 1.1, 0.12); return { d, loop: null }; } },
  // what sticks and slips, faster and faster: a hinge, a rope over a hook. Each slip rings three hollows of the wood
  creak: { later: true, draw: () => {
    const n = Math.round(0.62 * RATE), d = new Float32Array(n), hollows = [[640, 0.985, 1], [1180, 0.98, 0.7], [2050, 0.97, 0.35]].map(([hz, r, l]) => [2 * r * Math.cos(TAU * hz / RATE), -r * r, l, 0, 0]); let turn = 0;
    for (let k = 0; k < n; k++) { const u = k / n; turn += (34 + 62 * u * u + 9 * Math.sin(TAU * 2.3 * u)) / RATE; let hit = 0; if (turn >= 1) { turn -= 1 + (rnd() - 0.5) * 0.24; hit = 0.6 + 0.4 * rnd(); } for (const h of hollows) { const y = hit + h[0] * h[3] + h[1] * h[4]; h[4] = h[3]; h[3] = y; d[k] += y * h[2]; } d[k] *= Math.sin(Math.PI * Math.min(1, u * 1.04)) ** 0.6; }
    return { d, loop: null }; } },
});
// Their places in the kit: loudness, side, the instrument, how fast it is played
export const BOSS_KIT = {
  hinge: [0.34, -0.35, 'creak', 1], door: [0.5, -0.2, 'creak', 0.62], slam: [0.95, 0, 'knock', 0.5], hang: [0.12, 0.5, 'steel', 2.3],
  gavel: [0.85, 0, 'knock', 1.12],
  left: [0.3, -0.75, 'creak', 0.78], right: [0.26, 0.75, 'creak', 0.9], hammer: [0.5, 0.3, 'knock', 1.7], cog: [0.26, 0.15, 'knock', 2.6],
};
