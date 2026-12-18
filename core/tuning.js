// TUNING: every number the owner may change, in one object (AGENTS.md, Architecture 3).
// Units: metres, seconds, radians unless a name says otherwise. Every value here is a start value, a guess until SX
// confirms it (DECISIONS.md). Change a number here, never in the code that reads it.

export const TUNING = {
  seed: 7,

  world: {
    size: 56,          // the map is size × size cells of 1 m
    relief: 0.9,       // the highest hill above the lowest hollow, m ("рельеф-то не сильный")
    reliefCell: 11,    // the width of one hill, m
    groundDetail: 2,   // ground facets per cell side
    margin: 2,         // cells at the edge nobody walks
  },

  hero: {
    height: 1.6,       // the body, m
    radius: 0.3,
    speed: 2.4,        // walk, m/s
    turnRate: 10,      // how fast he faces where he walks, rad/s
    maxHp: 24,
  },

  rules: {
    // The owner: a rock taller than half the body blocks; a lower one is walked over.
    stepOverFraction: 0.5,
  },

  forest: {
    trees: 120,
    piles: 44,          // boulder piles
    looseRocks: 120,    // single stones, most of them low enough to walk over
    grass: 1700,
    flowers: 150,
    pathHalfWidth: 0.75,
    treeSpacing: 1.7,
    clearingCut: 0.38,  // forest density below this is a clearing (0..1)
    // The open field of the owner's stage pick: the ground along the paths and round the start stays lit and open, the
    // black masses (trees, boulder piles) frame it at its edges (the conductor, 2026-12-13). guess: every number.
    clearing: 4.2,      // no tree within this of a path, m
    clearingEdge: 2.5,  // over this much further the forest thickens from nothing to full, m
    pileClear: 3.0,     // no boulder pile within this of a path, m
    looseClear: 3.0,    // no loose stone within this of a path, m
    startClear: 8,      // the open field round the start, m
  },

  // The frame governor (the owner, 2026-12-13: «очень сильно тормозит»): the 3D is drawn at up to `maxRatio` pixels per
  // point; when the median frame of the last `window` frames is slower than `slowMs`, it drops by `step`, down to
  // `minRatio`; after three windows faster than `fastMs` it climbs back. The interface stays sharp either way.
  render: {
    maxRatio: 2, minRatio: 1, step: 0.25, slowMs: 21, fastMs: 17.5, window: 45,
    // The look over the 3D (ui/look.js): palette (the dither, the owner's «беру S1·B» on sheet 869), ascii, plain, and
    // acid, which dresses the fight (ui/acid.js); guess: every number below.
    look: 'palette',
    // ASCII (the owner's PRINT, sheet 864): a glyph cell of `cell` points; the scene sampled `samples` times a cell each
    // way; glyphs drawn `glyphPx` tall in the atlas; the ramp from the darkest glyph (a space) to the densest.
    ascii: { cell: 8, samples: 2, glyphPx: 32, ramp: ' .:-=+*#%@' },
    // The dither: a screen pixel of `pixel` points.
    dither: { pixel: 2 },
    // The fight's look ACID (sheet 901, over cel, obra and boil); guess: every number. `pixel`: points a pixel of the
    // small picture; the vertices snap to a grid of `snap` points, the texture warps `warp` of the way to affine (PS1);
    // `disc` the radius of the ground the two stand on.
    acid: { pixel: 3, snap: 6, warp: 0.6, disc: 3.6,
      // the palette (palette ACID.sets); a figure's texture is read from `ramp[0]` (its dark) to `ramp[1]` (its light)
      // of brightness, bent by `ramp[2]`, onto its three inks.
      inks: 'hue', ramp: [0.05, 0.6, 0.8],
      // the two inks behind make a pattern, one per foe kind, [kind, cell in the picture's pixels] (`?acidback=` pins
      // one): checker («можно и крупнее и мельче»), zigzag, grid (sheet 904). guess: which foe has which, every size.
      // `tilt`: each foe's pattern leans this many degrees, the least and the most, left or right (sheet 904: «добавим
      // разный угол, типа от 20 до 5 градусов в разные стороны»). `drift`: the whole pattern scrolls this many
      // picture pixels a second, each foe's down or right («они едут, типа, сверху вниз или слева направо»).
      patterns: { gardener: ['checker', 20], snake: ['zigzag', 12], giant: ['grid', 40] }, pattern: ['checker', 9],
      tilt: [5, 20], drift: 5,
      // `framing`, per fight camera (the owner on sheet 896, of the cel look before it: «Масштаб крупнее»): numbers that
      // replace the view's own (see battle.views). persona after the conductor's pass-10 frames: the camera low and
      // close behind the hero, a wide lens, so he fills the left of the screen past its middle and the foe stands whole
      // on the right.
      framing: {
        persona: { back: 1.65, side: 0.5, up: 1.0, lookAhead: 3.0, lookSide: -0.26, lookUp: 1.5, fov: 76 },
        behind: { fov: 42, lookAhead: 4.6, lookSide: 0.35 }, side: { fov: 34, lookAhead: 1.5 }, high: { fov: 35, lookAhead: 2.3 },
      },
      leafClear: 3.5, // m: no wind leaf this close to the fight's camera
      moon: { side: -9, up: 48 }, // m across and up: off the foe's head, high between the two
      // The Gardener's shears are lengthened (they came tiny): in the model's own units, below `below` and left of
      // `beyond`, down to `floor`, stretched `by` times.
      shears: { below: -0.2, beyond: -0.155, floor: -0.4, by: 1.7 },
    },
    // The hit's feel in those three looks (Pizza Tower, the owner: «Пицца Тауэр бери тоже»): the picture held
    // `stopFrames` sixtieths on the dart's landing, the foe squashed `squash` and sprung back over `springMs` (a swing of
    // `swingMs`), the camera shaken `shake` m for `shakeMs`, the foe's recoil `recoil` times the usual, `lines` speed
    // lines `lineLength` m long behind the dart. guess: every number.
    // A stuck dart stays `stickMs`.
    feel: { stopFrames: 4, squash: 0.15, springMs: 320, swingMs: 140, shake: 0.06, shakeMs: 180, recoil: 1.8, lines: 5, lineLength: 0.7, stickMs: 700 },
  },
  camera: {
    viewHeight: 17,     // metres of world visible from the top of the screen to the bottom
    followTime: 0.22,   // how far the camera lags the hero, s
    azimuthDeg: 45,
    elevationDeg: 35.264, // true isometric
  },

  // The stage the owner picked (2026-12-13, probe B): a low light from the far side throws long hard shadows toward the
  // camera; the crystal's light spills on the lit field. guess: every number.
  stage: {
    // One low light from the far side, where the picture's crystal stands: every shadow runs long, the same way,
    // toward the camera and a little right, across the open field instead of pooling under its object.
    lightFromDeg: 238,  // where the light comes from, measured like the camera's azimuth (the camera sits at 45)
    lightHeightDeg: 22, // low: a figure's shadow runs about twice its height
    shadow: 0.88,       // how dark a cast shadow is on the lit field, 0..1
    pool: 3.4,          // the crystal's spill of light on the ground, radius in m
    rimEdge: 0.62,      // how turned away from the eye a face must be to take the magenta rim, 0..1
  },

  // The fight's camera, behind the hero's back (owner: «мы видим героя со спины в нижней половине экрана»).
  // Higher than his head, so the foes stand above him on screen instead of behind him.
  // The fight's stage (ui/fight.js). The camera is a setting; `persona` by default (conductor, 2026-12-12, after the
  // owner's «как в персоне»); ?fightcam=persona|behind|side|high or the FIGHT CAM links under the phone switch it.
  // A view is placed from the hero along the fight's line: `back` behind him (negative: ahead), `side` to the right,
  // `up` above; it looks at `lookAhead` along the line, `lookSide` to the right, `lookUp` above the ground. m and degrees.
  battleCamera: {
    view: 'persona',
    views: {
      // Low, off to the side, looking up at the foe with the horizon tilted (owner: «камера должна быть стильная,
      // красивый угол, как в персоне»). guess: every number.
      persona: { fov: 55, back: 4.2, side: 1.8, up: 1.0, lookAhead: 2.6, lookSide: -0.2, lookUp: 1.35, roll: -9 },
      behind: { fov: 60, back: 4.6, side: 0.7, up: 3.5, lookAhead: 4.5, lookSide: 0.28, lookUp: 0.7 },
      side:   { fov: 40, back: -1.8, side: 14, up: 2.8, lookAhead: 1.8, lookSide: 0, lookUp: 1.4 },
      high:   { fov: 45, back: 6.5, side: 3.5, up: 8.5, lookAhead: 2.6, lookSide: 0.3, lookUp: 0 },
      // Past the foe, back at the hero's face; the wall of shadows behind him (`wallGap` for this view), the foe
      // stepping in from the side (`enter`) rather than from behind the lens.
      front:  { fov: 42, back: -6.2, side: 1.6, up: 2.0, lookAhead: 1.0, lookSide: 0.2, lookUp: 1.0, roll: 7, wallGap: 8, enter: 'side' },
    },
    // The owner, 2026-12-13: «Хочу, чтобы она в разных битвах была разная, да, там спереди, сбоку, сзади.» guess: each
    // fight draws one of these from the world's seed, never the last fight's again; ?fightcam= pins one.
    rotation: ['persona', 'front', 'side'],
    // Cut-ins: the camera stays where the view puts it and closes in, tilting further: between the revolver and the
    // foe on every shot (battle.cutMs), on the foe for a critical hit (battle.critMs). `toFoe`: how far along the line
    // from the hero to the foe it looks. guess: every number.
    cuts: {
      shot: { fov: 34, toFoe: 0.45, lookUp: 1.2, roll: 4 },
      crit: { fov: 22, toFoe: 1, lookUp: 1.0, roll: -16 },
    },
    front: 2.8,         // the foe stands this far ahead of the hero: within a punch
    giantRoom: 0.8,     // a giant stands this much farther
    foeRight: 0.6,      // and this much to the camera's right
    wallGap: 3.2,       // the wall of shadows stands this far behind the foe
    wallWidth: 9, wallHeight: 5.2,
    shadowScale: 1.15,  // the waiting foes' shadows, against their size: cast by a light behind the hero, larger
    shadowLift: 0.5,    // the shadows' feet at least this high on the wall
    labelRoom: 1.1,     // and this much above where the current foe's head meets the wall, clear of its label
    shadowFit: 1.7,     // the row of shadows takes at most this much of the screen's width (2 is all of it)
    stepMs: 420,        // the next foe stepping out of the wall
    fallMs: 380,        // a beaten foe tipping over
  },

  input: {
    tapMaxMove: 12,     // a press that travels further than this, px, is not a tap
    tapMaxMs: 500,
    hitRadius: 34,      // a tap this close to a crystal or an enemy picks it, px
  },

  poi: {
    count: 3,
    floatHeight: 1.9,   // the crystal above the ground, m
    reach: 1.4,         // the hero opens the picture from this close, m
    rest: true,         // a crystal's picture restores the hero's health
    bob: 0.12,          // the crystal's float, m
    spin: 0.9,          // rad/s
    // How the picture appears, after Shuttle Blues' house interior (garage-room.js): a black veil, then a diagonal
    // sweep of cells, each flickering a glyph before it shows the picture.
    veilMs: 160,
    sweepMs: 500,
    jitterMs: 140,
    glyphMs: 160,
    glyphStepMs: 50,
    closeSweepMs: 360,
    cell: 14,           // the sweep's cell, px
  },

  // The puppet frame rate: world animation held on stepped frames; the camera and the finger stay smooth.
  // A preset is a bundle of numbers that move together (kit feel.md). `?feel=` picks one, F cycles them.
  feel: {
    smooth: { keysPerSecond: 0,  hold: 0 },     // no stepping: the reference
    soft:   { keysPerSecond: 12, hold: 0.55 },  // 12 keys a second, each held 55 % then eased to the next
    puppet: { keysPerSecond: 12, hold: 1 },     // 12 keys a second, hard steps, stop-motion on twos
  },
  defaultFeel: 'soft',

  wind: {
    strength: 1,        // the whole weather, 0 calms it
    treeSway: 0.12,     // m at the top of a tree
    grassSway: 0.09,
    gustPeriod: 7,      // s between gusts
    leaves: 70,         // drifting leaves at once
    leafSpeed: 1.6,     // m/s
  },

  enemies: {
    maxParty: 4,        // foes in one party; a fight meets them one at a time
    wanderRadius: 2.5,
    wanderSpeed: 0.7,
    reach: 1.5,         // a tapped foe's fight starts this close, m
    // Aggressive foes chase the hero (owner: «агрессивные мобы могут за тобой начать гоняться, типа ты чуть быстрее»).
    aggroRadius: 5,     // a chase starts when the hero comes this close, m
    chaseSpeed: 2.1,    // m/s, a little slower than the hero's 2.4
    leash: 11,          // a chaser gives up this far from its camp, m
    catchRadius: 0.8,   // caught: the fight starts
    // period: ticks between its blows; first: ticks before its first blow (each next foe one tick later).
    kinds: {
      // The Gardener (the owner, 2026-12-13, in place of the skeleton): a cartoon-gloomy maniac of the woods, very long
      // and stooped, ivy on a crooked stovepipe hat, a far too wide grin and one glinting lens, rusty hedge shears.
      gardener: { hp: 14, attack: [4, 6], period: 3, first: 3, aggressive: true, name: 'THE GARDENER', height: 2.4, approach: 1, windupMs: 0 },
      snake:    { hp: 8,  attack: [3, 4], period: 2, first: 2, aggressive: true, name: 'STONE SNAKE', height: 0.7, approach: 1, windupMs: 0 },
      giant:    { hp: 34, attack: [8, 10], period: 3, first: 3, aggressive: false, name: 'LEAF GIANT', height: 3.2, approach: 2, windupMs: 700 },
    },
    // A party per camp, in the order its foes step up; on the map the first one stands for all of them.
    // guess: one to four in a party (conductor, 2026-12-12); the giant comes alone or last.
    groups: [
      ['gardener', 'snake'],
      ['snake', 'snake', 'gardener'],
      ['giant'],
      ['snake', 'gardener', 'snake', 'giant'],
    ],
  },

  // The fight by ticks (core/battle.js). Start values from the conductor's model, then set by checks/battle.mjs on
  // 2026-12-12, 20 seeds a camp, from full health: idle 0 of 80, only punching 40, shooting whenever it can 54,
  // careful (potion, bomb, shot, punch) 80.
  fight: {
    punch: [2, 3],      // the left hand, once the foe is close
    stone: [2, 4],      // the left hand while the foe still walks out of the wall (`approach` ticks a kind)
    punchGain: 1,       // action points a punch earns
    // The shot's target (core/target.js).
    aim: {
      reactMs: 150,       // a human's reaction, for the bots
      critTimes: 2,       // the spectacle lens: this many times the sheet's best number
      mode: 'hand',       // the target's mode by default: 'hand' (the tin by hand) or 'auto' (a roulette)
      // The shooting booth (the owner, sheets 845 and 848): a grid of `cols` x `rows` over the foe's shadow; the tin runs
      // `lanes` lanes, each in `laneMs`, then the dart flies where it is. guess: the lane's speed and count.
      // `worth`: the damage a dart does by zone (the design system's draft, start values, not the owner's).
      grid: {
        cols: 13, rows: 21, laneMs: 1100, lanes: 3,
        knockMs: 450,     // after the shot the booth stays this long with the tin knocked flat, then the fight shows
        worth: { head: 6, throat: 5, heart: 5, neck: 3, chest: 3, belly: 2, coil: 2, limb: 1, hem: 1, tail: 1, hat: 0, tongue: 0 },
      },
      // The roulette (guess): this many hops, held from firstMs to lastMs; how often it brushes past the lens before a
      // landing that is not critical; no miss after this many in a row.
      roulette: { steps: 12, firstMs: 60, lastMs: 260, tease: 0.35, guardAfter: 2 },
    },
    // The second hand's throw (the owner, 2026-12-13). guess: every number. Hold, the aim swings (`swing` Hz); let go
    // where it flies; drag sideways for spin (up to `spinReach`). Bands of the landing from dead on: critical, hit, graze.
    // A tap is still the fist; a foe still walking out of the wall takes a quick stone on a tap (fight.stone).
    throw: {
      holdMs: 180,        // a press held this long is a throw, not a punch
      swing: 0.7, spinReach: 0.35, maxHoldMs: 3000,
      bands: { crit: 0.08, hit: 0.3, graze: 0.6 },
      thingChance: 0.2,   // after each throw, the chance that a random thing lands in the hand instead of a stone
      // Balance (the conductor, 2026-12-13: a skilled throw alone won 80 of 80; bring it in line with the revolver): the
      // throw is free and earns a point like the fist, so it hits like the fist; dead on pays half again, not double.
      critTimes: 1.5,
      // What can be in the hand: damage [min, max]; `delay` ticks the foe's next blow is put off on a hit or better;
      // `wide` widens the bands. «черепок» is read as a small skull (guess), for the dry jokes about death.
      items: {
        stone: { damage: [2, 3] },
        cup: { damage: [2, 3], delay: 1 },         // «кофейная чашка с кофе. Белая»: scalds, the blow comes late
        baseball: { damage: [2, 4], wide: 1.4 },    // «бейсбольный мяч»: ordinary, easy to put where you mean
        skull: { damage: [5, 7] },                 // «черепок»: hits hard
        clock: { damage: [1, 2], delay: 1 },        // an alarm clock (guess, not his): rings in its ear, stuns
      },
      things: ['cup', 'baseball', 'skull', 'clock'],
    },
    shotCost: 2,        // action points a shot spends
    // The simple interface's dart into a part of the foe (look acid): the part's grade and damage. guess.
    parts: {
      lens: { grade: 'crit', damage: [7, 9] }, coat: { grade: 'hit', damage: [3, 4] },
      shears: { grade: 'graze', damage: [1, 2] }, hat: { grade: 'hat', damage: [0, 0] },
    },
    // Ticks the dart's sucker puts off the foe's next blow (the conductor's model). With several foes at once it was 0:
    // a bot that shoots whenever it could then won 77-80 of 80. One on one it is back.
    shotDelay: 1,
    apStart: 0,
    apMax: 4,
    cylinder: 6,        // darts before a reload
    potion: 10,         // health a potion gives
    bomb: [7, 10],      // thrown at the foe
    tickMs: 380,        // the lock after each tick, long enough for a held extreme pose; a tap during it is kept
    // A hero who waits this long loses a tick anyway (owner: «И все это как бы вот в таком реальном времени»).
    // 0 is the pure roguelike: nothing moves until he acts.
    idleTickMs: 1500,
  },
  items: { potion: 2, bomb: 2 },

  // The fight's screen.
  battle: {
    // The simple interface's tap on the foe (ui/fight.js partAt): in the model's own height, -0.5 at the feet to 0.5 at
    // the top, above `hat` is the hat and above `lens` the face with its lens; the steel is the shears; the rest the
    // coat. Read off the Gardener; guess.
    parts: { hat: 0.34, lens: 0.24 },
    // The simple interface (ui/simplehud.js): the TV gloats after `combo` clean darts in a row for `gloatMs`, shows a hit
    // for `hitMs`; a refusal stays `noteMs`; the health counter rolls over `rollMs` in `rollSteps` steps; the TV's
    // picture moves `tvFps` frames a second; the strip (B SCORE, sheet 920) shows `stripRows` rows and moves in steps of
    // `stripFps` a second, the film's twos. guess.
    simple: { combo: 2, gloatMs: 1400, hitMs: 700, noteMs: 1400, rollMs: 360, rollSteps: 4, tvFps: 6, stripFps: 24, stripRows: 2 },
    // The fight's motion, from the conductor's research on cartoon emotion (Research/50 Visual references/Stone Forest/
    // 05 Cartoon emotion.md), every number a guess: models pose in steps, `poseKeys` a second ("on threes" at 24);
    // an attack is a wind-up, a smear and a held extreme; a take is a squash, a held extreme and a return (in keys).
    poseKeys: 8,
    attack: { windup: 1, smear: 1, hold: 2 },
    take: { hold: 2 },
    chainCard: 3,       // clean shots in a row (hit or critical) that earn the finishing card
    cardMs: 900,
    numberMs: 900,      // how long a damage number shows
    gradeMs: 650,       // how long the target stays after the shot, with its word (CRITICAL!, HIT, GRAZE, MISS)
    shakeMs: 260,       // the camera shakes when the hero is hit; a heavy blow twice as long
    critMs: 700,        // the cut-in on a critical hit
    cutMs: 380,         // the cut-in along the revolver on any shot
    enterMs: 320,       // the fade from black into a fight and out of it
    blowMs: 180,        // a punch's or a shot's swing on screen
  },
};
