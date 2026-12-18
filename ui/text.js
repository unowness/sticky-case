// Every string the player reads, in one table (kit SKILL.md, section 4). English; capitals as in Shuttle Blues.

export const TEXT = {
  hintWalk: 'TAP THE GROUND TO WALK',
  hintCrystal: 'TAP A CRYSTAL TO LOOK',
  close: 'CLOSE',
  grade: { crit: 'CRITICAL!', hit: 'HIT', graze: 'GRAZE', hat: 'THE HAT', miss: 'MISS' },   // a shot in the booth
  aimHint: 'ONE ROUND. TAP WHEN THE TIN IS ON A BIG NUMBER.',
  rounds: 'ROUNDS',
  rouletteHint: 'THE ROULETTE PICKS',
  aimMode: { hand: 'BY HAND', auto: 'AUTO' },   // the target's toggle, top left
  rouletteOdds: (o, n) => `CRIT ${o.crit}%  HIT ${o.hit}%  GRAZE ${o.graze}%  MISS ${o.miss}%  · NO MISS AFTER ${n} IN A ROW`,
  things: { stone: 'STONE', cup: 'COFFEE CUP', baseball: 'BASEBALL', skull: 'LITTLE SKULL', clock: 'ALARM CLOCK' },
  throwHint: 'LET GO OVER THE FOE · DRAG FOR SPIN',
  // The fight's things (labels beside the gloves, the card, the foe's ticket).
  hud: { hold: 'HOLD', tap: 'TAP · FIST', revolver: 'TAP · REVOLVER', blow: 'BLOWS IN', wall: 'IN THE WALL' },   // the tapes print them lowercase
  card: { clean: (n) => `${n} CLEAN SHOTS`, finish: 'FINISHED.' },   // the finishing card
  potion: 'POTION',
  bomb: 'BOMB',
  continue: 'CONTINUE',
  // The simple interface of the look acid (ui/simplehud.js), A ON THE FOE (sheet 909). The tapes print
  // their words lowercase; `throws(n)` is how many landed throws a dart still needs.
  simple: {
    open: (foe) => `${foe} STEPS OUT OF THE WALL. HOLD ANYWHERE TO THROW.`,
    tapFoe: 'TAP THE FOE ITSELF: HAT, LENS, SHEARS OR COAT.',
    hold: (thing) => `LET GO OVER HIM. DRAG SIDEWAYS TO SPIN THE ${thing}.`,
    refused: {
      points: (n) => `NO AIM YET: LAND ${n} THROW${n === 1 ? '' : 'S'}, THEN SHOOT.`,
      empty: 'NO DARTS: TAP THE DRUM TO RELOAD.', full: 'THE DRUM IS FULL.',
    },
    hp: 'HP', blow: 'BLOW IN', wall: 'STEPS OUT IN', hits: ([a, b]) => `HITS ${a}–${b}`,
    tapeHold: (thing) => `hold · ${thing}`,
    tapeDart: 'tap him · dart', tapeEmpty: 'no darts · reload', tapeThrows: (n) => `land ${n} throw${n === 1 ? '' : 's'} first`,
    hand: { stone: 'stone', cup: 'cup', baseball: 'ball', skull: 'skull', clock: 'clock' },
    keys: { reload: 'RELOAD THE DRUM', potion: 'DRINK A FLASK', bomb: 'THROW A BOMB' },   // read aloud, not printed
  },
  fightOpen: 'TAP LEFT TO PUNCH, RIGHT TO SHOOT.',
  refused: {
    points: 'THE REVOLVER NEEDS POINTS: PUNCH FIRST.',
    empty: 'NO DARTS: RELOAD.',
    full: 'THE CYLINDER IS FULL.',
    none: 'NONE LEFT.',
    healthy: 'YOU ARE NOT HURT.',
  },
  hintEnemy: 'TAP A FOE TO FIGHT',
  poiTitle: {
    'poi-tower': 'THE STACKED STONES',
    'poi-grove': 'THE RING OF PINES',
    'poi-gate': 'THE STONE GATE',
  },
  poiNote: {
    'poi-tower': 'Boulders piled higher than any hand could. Something keeps them up.',
    'poi-grove': 'Nine pines in a circle, and flowers where no light should reach.',
    'poi-gate': 'Two pillars and a lintel. Nobody remembers who walked through first.',
  },
};
