// Colours: inks first, then roles that name what each colour is for (AGENTS.md, Architecture 3).
// Drawing code reads roles only, never a hex. A new look changes this file, not the scene.
// The map follows the owner's pick of 2026-12-13 (sheet 823, probe B, docs/concept/chain/pass-2/s1b-stage-lime.png): a
// deep violet night, the ground one flat acid-lime field of light, black cut-out trees and rocks with a thin magenta rim,
// long hard black shadows, a pale moon, one warm lantern. The inks were sampled from that picture; still placeholders.

const INK = {
  // the stage (the owner's pick, probe B)
  lime: '#b0c836', limePath: '#c8dc42', limePool: '#f4f470', blade: '#4c5a1a', cast: '#0f100f',
  night: '#2c2347', nightDeep: '#1d1630',
  rockFace: '#282429', rockTop: '#3a3536', treeInk: '#0d0d0d', rim: '#b85a8c', lantern: '#f0a040',
  // the detective: a black noir silhouette wearing a grey coat (owner: «черный силуэт», «скорее серый плащ»)
  silhouette: '#121116', coat: '#8e9196', coatDeep: '#5e6167', hat: '#26252b', shoe: '#1d1c22',
  // on the map the detective is the darkest clear shape on the lit field (the conductor, 2026-12-13): a black figure,
  // the coat a shade off black so it still reads as a coat; the fight keeps the grey coat
  mapCoat: '#1e1f23', mapCoatDeep: '#33353a',
  crystal: '#ffffff', crystalCore: '#dfe9ff',
  glove: '#f4f1e6', gun: '#141318', dartStick: '#e8b23a', dartCup: '#d8433a',
  wall: '#a7a296', wallDeep: '#7d786f',
  bend: '#c4262e',   // the flat field a critical hit swaps the arena for, one beat
  // the fight after the accepted concept (docs/concept/concept-v2.md): «black draws, colour lights»
  fieldAmber: '#e9a23b', fieldPale: '#f2dcaa', figure: '#0d0c10',
  // the range sheet, after the owner's reference (2026-12-13): grey-green paper, one green-black ink, a teal misprint
  rangePaper: '#7d8974', rangeInk: '#1b1f17', rangeFringe: '#4a9e96',
  // the fight's interface by the owner's picks on sheet 832 (Hylics, Pizza Tower), values from docs/design-system: a
  // dark navy strip in a thin pale lavender frame; acid lime only on what can be pressed now; pale gloves and eyes; a
  // battered set; the dart's red
  navy: '#1c1e3e', lavender: '#c8bde6', acid: '#e4ea58', pale: '#ece7da', bezel: '#b8b3a6', set: '#2c2a33',
  screen: '#4b4662', dart: '#c43d26',
  // ACID's figures' steel (the Gardener's shears) and their flat shadows on the ground, first the cel look's (removed
  // after sheet 901)
  steel: '#857f8c', acidShadow: '#3b3349',
  // Three looks of the fight on the conductor's round after sheet 898 (the owner: «Да, три вида»); guess: every ink.
  // ACID's first four inks (sheet 901); no longer used since the interface of sheet 909.
  acidDeep: '#24114a', acidRose: '#d6337f', acidYellow: '#e8e05a', acidTeal: '#2fb3a6', acidDisc: '#3a2466',
  // the shooting booth (the design system's drawing, sketches/ds-d2-target/grid.html?v=3): the awning's red and cream
  // stripes, the chalk of the zones and numbers, an empty chamber
  awning: '#7d1d16', awningPale: '#e9e1cf', chalk: '#fff8e1', chamber: '#4a4752',
  bone: '#ece4cf', boneShade: '#b9ae94', snakeStone: '#8a8d98', snakeMoss: '#6e8a42',
  giantLeaf: '#3d6b35', giantLeafLit: '#6a9a45', giantBark: '#4a3226',
  // evening (lights only reach art models; the placeholder world is flat colour)
  sunWarm: '#ffbe85', skyFill: '#a3aef0', groundFill: '#40352a', moon: '#efdcb4',
  // interface (Shuttle Blues values, docs/third-party.md has none: these are numbers, not code)
  black: '#000000', frameGrey: '#585c62', ruleGrey: '#2e3135', text: '#d6dce3', label: '#929ca8',
  keyBlue: '#4980af', hurt: '#e2603a', heal: '#79a78f', gold: '#ffe7a3',
  // the simple interface's pixel things (ui/simplesprites.js): the flask's cork, the stone in the hand; the cel look's
  // inks, kept for them when that look was removed
  thingCork: '#85764a', thingStoneTop: '#958d9a', thingStoneMid: '#736b7d', thingStoneSide: '#3d3448',
};

export const WORLD = {
  field: INK.lime, fieldPath: INK.limePath, fieldPool: INK.limePool,   // the lit ground, the paths, the crystal's spill
  blade: INK.blade, cast: INK.cast, beyond: INK.nightDeep,             // grass and flowers, cast shadows, past the map
  rock: INK.rockFace, rockTop: INK.rockTop, tree: INK.treeInk, rim: INK.rim, lantern: INK.lantern,
  heroBody: INK.silhouette, heroCoat: INK.mapCoat, heroCoatDeep: INK.mapCoatDeep, heroHat: INK.silhouette, heroShoe: INK.shoe,
  heroGlove: INK.glove, heroGun: INK.gun, dartStick: INK.dartStick, dartCup: INK.dartCup,
  crystal: INK.crystal, crystalCore: INK.crystalCore,
  leaves: [INK.treeInk, INK.rockFace, INK.cast],
  bone: INK.bone, boneShade: INK.boneShade, snake: INK.snakeStone, snakeMoss: INK.snakeMoss,
  giant: INK.giantLeaf, giantLit: INK.giantLeafLit, giantBark: INK.giantBark,
  wall: INK.wall, wallDeep: INK.wallDeep, shadow: INK.cast, bend: INK.bend,   // the fight's wall and the waiting foes' shadows on it
  marker: INK.figure,  // the finger's ring: black on the lit field
  outline: INK.shoe,   // the cartoon line around sprites
};

// The fight's colours (guess: placeholders on the concept's rule, «black draws, colour lights»): black flat figures,
// a bright flat wall behind them, a pale sky over it; never dark on dark.
export const FIGHT = {
  field: INK.fieldAmber, sky: INK.fieldPale, figure: INK.figure, shadow: INK.figure, bend: INK.bend,
  coat: INK.coat, glove: INK.glove, gun: INK.figure,
};

// The shot's target, the shooting booth (ui/target.js): the field and the shadow are the fight's wall.
export const BOOTH = {
  ground: INK.figure, awning: INK.awning, awningPale: INK.awningPale, field: INK.fieldAmber, shadow: INK.figure,
  rail: INK.figure, ink: INK.figure, chalk: INK.chalk, tin: INK.acid, tinFlat: INK.pale, dart: INK.dart,
  bezel: INK.bezel, empty: INK.chamber,
};

// The fight's look ACID, «Кислотный эфир» (EarthBound's battles, Moon, Lunacid's low PS1 3D; picked on sheet 901 over
// cel, obra and boil). Its simple interface's inks are SIMPLE.acid, below.
// ACID's palette: INDIGO, EarthBound's night (the owner on sheet 902: «Индиго норм, но можно чуть побольше диапазон
// там. Фоны часто из 2 цветов, разные клетки и сетки и так далее»). Two inks behind, a pattern of them (TUNING.render.acid);
// the disc; each figure's ramp from its texture's dark to its light; the leaves, the hit's flash, the waiting shadows.
// The range wider in hue, indigo into plum (sheet 903: «беру S1·C»). guess: every ink.
const INDIGO = {
  disc: '#140e2c', leaf: '#f1d6a2', flash: '#f6e4bb', waiting: '#0f0a22',
  ramp: { hero: ['#121019', '#56628a', '#e9e2c9'], gardener: ['#22091a', '#c22a52', '#f4d6a0'] },
};
export const ACID = {
  steel: INK.steel, shadow: INK.acidShadow,
  sets: {
    hue: { ...INDIGO, back: ['#191454', '#6e2f86'] },
  },
};
export const SIMPLE = {
  // ACID's interface, A ON THE FOE (sheet 909): black plates with grey frames; lime only on what can be pressed now;
  // the dart's red only on danger to the hero (then the plate inverts to pale). The things are drawn in the rest. The
  // television's screen and the hero on it take the look's own background and ramp (ACID.sets), read by the interface.
  acid: {
    ground: INK.black, pale: INK.pale, bezel: INK.bezel, dim: INK.frameGrey, press: INK.acid, danger: INK.dart,
    dart: INK.dart, set: INK.set, steel: INK.steel, warm: INK.lantern, cork: INK.thingCork,
    stone: { top: INK.thingStoneTop, mid: INK.thingStoneMid, side: INK.thingStoneSide },
  },
};

// The looks over the 3D (ui/look.js): the black ink of the ASCII glyphs, and the few inks the palette dither may use (the
// stage's own: night, ground, figures, rim, the fight's amber, moon).
export const LOOK = {
  ink: INK.figure,
  inks: [INK.figure, INK.nightDeep, INK.night, INK.blade, INK.lime, INK.limePool, INK.rim, INK.fieldAmber, INK.pale],
};

export const EVENING = {
  sky: INK.night, fog: INK.night,
  sun: INK.sunWarm, skyFill: INK.skyFill, groundFill: INK.groundFill, moon: INK.moon,
  // The slight warm-blue grade over the whole frame: a multiply tint from the top colour to the bottom one.
  gradeTop: '#b9c4ff', gradeBottom: '#ffd9b8', gradeAmount: 0.4,
};

export const UI = {
  ground: INK.black, frame: INK.frameGrey, rule: INK.ruleGrey,
  ink: INK.text, quiet: INK.label, key: INK.keyBlue,
  hurt: INK.hurt, heal: INK.heal, gold: INK.gold,
  paper: INK.rangePaper, print: INK.rangeInk, fringe: INK.rangeFringe,   // the points card: paper and one ink (the old target's)
  strip: INK.navy, stripFrame: INK.lavender,     // the one strip where the game speaks
  press: INK.acid,                               // only what can be pressed now
  pale: INK.pale, bezel: INK.bezel,              // gloves, eyes, text on black; frames and second-level text
  set: INK.set, screen: INK.screen,              // the hero's battered television
  dart: INK.dart, figure: INK.figure,
};
