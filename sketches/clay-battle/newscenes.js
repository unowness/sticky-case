// The nine foes of sheet 1043 on the stage. They are IN THE GAME since 2026-12-23 (the owner: «да, ставь в пулы по картам из nine.md»): who holds which camp of a map is foes.js
// (holders); this file gives each of them his scene, and the map what it needs to show him (the end of the file). Their rules are in foes.js; what a trick does on the page, in foeplay.js.
// The switches: ?foes=0 leaves them out and reads nothing of theirs, as the game was; ?foes=1 reads all nine at once, as a lab page wants; ?foe=<one of them> opens the fight on him.
// A foe is read LATE: a run meets four or five of the nine, so his sheets and faces are read when he is first met (stage.js api.ready, tv.js tv.ready), not when the page opens.
// A foe STANDS IN with the sketch the owner picked on that sheet (art/new, cut_new.py) for every drawing he lacks: the one sketch waits, is hit and, where no blow was sketched, strikes, and one
// face is on the television whatever happens to him. `sketch` marks such a foe, and foeplay.js types «Sketch» at his feet. A foe drawn WHOLE (cut_whole.py) has what the four have: his own
// drawings of waiting, of being hit and of his blow, his faces, a table of paints for every colouring; he is listed in WHOLE, and nothing of his is read from art/new.
import { SCENES, framed } from './scenes.js';
import { FAR } from './frames.js';
import { BOSSES, NEW, NEW_IDS, SAYS, holders } from './foes.js';
import { askData } from './ask.js';
import { addFoe, relift } from './dye.js';
import { addPaints, mix } from './gamma.js';
import { behind, lend as lendTheme } from './music.js';
import { lend as lendVoice } from './voice.js';
import { stream } from '../../core/rng.js';

const Q = new URLSearchParams(location.search);
export const NEW_ON = Q.get('foes') !== '0', AT_ONCE = Q.get('foes') === '1';
// Where each of them stands, in the country of his home (foes.js NEW: none of them has a place of his own; the two new maps of sheet 1043 are not built). `h`: how tall, in the points the four are
// given in; `step`: right and down; `feet`, `face`, `chest`: where they lie on his sheet, shares of it; `hit`: how far his struck drawing steps aside; `lunge`: his size, his way to the sleuth and
// his lean as he strikes. `blow`: the box of his blow over the sleuth, left, top and height, and `at`, the point it lands on, both of the owner's layout (frames.js, withHero).
// An elite is no taller than the stage allows: the television and the name have the top 170 points (the trial of sheet 1043).
const STAND = {
  movers: { h: 262, step: [-6, 4], feet: [0.5, 0.99], face: [0.3, 0.25], chest: [0.46, 0.52], hit: -14, lunge: [1.22, -30, 58, -6], blow: [20, 60, 520], at: [146, 338] },
  sleepwalker: { h: 255, step: [-8, 0], feet: [0.5, 0.99], face: [0.36, 0.2], chest: [0.46, 0.46], hit: -14, lunge: [1.2, -36, 60, -10], blow: [0, 150, 366], at: [140, 338] },
  toads: { h: 276, step: [-4, 6], feet: [0.52, 0.99], face: [0.5, 0.12], chest: [0.5, 0.42], hit: -12, lunge: [1.2, -26, 56, -8], blow: [30, 80, 470], at: [146, 336] },
  angler: { h: 268, step: [4, 0], feet: [0.62, 0.99], face: [0.44, 0.3], chest: [0.6, 0.5], hit: -10, lunge: [1.2, -30, 56, -6], blow: [40, 84, 460], at: [146, 336] },
  nurse: { h: 282, step: [-4, 0], feet: [0.5, 0.99], face: [0.4, 0.2], chest: [0.5, 0.42], hit: -12, lunge: [1.2, -30, 56, -8], blow: [30, 76, 480], at: [146, 336] },
  dentist: { h: 262, step: [-14, 6], feet: [0.5, 0.99], face: [0.26, 0.34], chest: [0.44, 0.52], hit: -10, lunge: [1.22, -26, 56, -6], blow: [10, 90, 460], at: [146, 338] },
  closet: { h: 318, step: [-40, 14], feet: [0.5, 0.99], face: [0.5, 0.26], chest: [0.5, 0.5], hit: -8, lunge: [1.14, -20, 40, -4], blow: [-20, 70, 500], at: [150, 338] },
  moon: { h: 300, step: [-16, -8], feet: [0.47, 0.99], face: [0.42, 0.46], chest: [0.44, 0.5], hit: -10, lunge: [1.16, -26, 50, -8], blow: [0, 70, 500], at: [150, 338] },
  judge: { h: 286, step: [-30, 10], feet: [0.5, 0.99], face: [0.42, 0.24], chest: [0.46, 0.46], hit: -8, lunge: [1.14, -20, 44, -4], blow: [-30, 96, 470], at: [150, 340] },
};
// The foes that are drawn whole. `cels`: waiting and hit, on one board; `size`: that board's; `stand`: what of STAND the board changes (it is larger than the sketch: the struck drawing throws its
// arms wide), as cut_whole.py prints it; `strike`: his blow and its size; `faces`: the name his faces are filed under (art/tv-<name>-…): the five every foe has, and `more`, those only he has;
// `dye`: his paints as drawn and the role each plays (dye.js FOES); `paints`: the roles' paints in each of the four colourings (gamma.js); `grounds`: the roles a colouring has paints for already.
const drawn = (rows) => ({ role: rows.flatMap(([r, l]) => l.split(' ').map(() => r)), raw: rows.flatMap(([, l]) => l.split(' ')) });
// THE SLEEPWALKER (pass-35). Black, one ruling colour (the cold blue of his stripes) and one small accent (the pink of his pads), as every foe of the game. His paints are measured on each of
// his drawings apart (the struck one was painted a little lighter than the two sketches), so a role has a paint of each; the muzzle and the cord are one tan. The pillow has a paint of its own (cut_whole.py PILLOW), a rose: painted, it had the cream of his claws, which is the cream of the sleuth's glove, and the hand with the gun was lost on it. The second half of the table is
// what only his faces have: the flat grounds, which take the colouring's own loud paints (the yellow one its first, as the four's do in dye.js), the dart, the red liquid, the flames, the smoke.
// the flat grounds of a whole foe's faces take the colouring's own loud paints (the yellow one its first, as the four's do in dye.js)
const grounds = (g) => ({ ground: g.bg[0], hot: g.bg[1], hotShade: mix(g.bg[1], g.ink, 0.5), sour: g.foes.garden.body, cold: g.bg[2], dusk: g.bg[3] });
export const WHOLE = {
  sleepwalker: { cels: ['art/sleepwalker-wait.webp', 'art/sleepwalker-hit.webp'], size: [988, 1250], stand: { h: 258, feet: [0.533, 0.984], face: [0.416, 0.204], chest: [0.499, 0.461] }, strike: { cel: 'art/sleepwalker-blow.webp', size: [1250, 1159] },
    faces: 'sleepwalker', more: ['snore'],
    dye: drawn([['black', '#020202'], ['fur', '#1c1616 #241c1a'], ['furLight', '#403734 #463d38 #4c3c34'], ['stripe', '#515868 #5b6578 #687384'], ['stripeMid', '#6b6c76 #79797f'], ['stripeLight', '#969396 #858389 #a6a7ad #90939b #878d96'],
      ['claw', '#d5c4b3 #e9d7bf #ecd8c0'], ['clawShade', '#b0a295'], ['pillow', '#c4a7d7 #d6b7e5 #d9b8e6'], ['pillowShade', '#a28ab3'], ['tan', '#b28d75 #99785d #c1997c #c89576 #b5896f'], ['pad', '#b77b71 #c8918a #c18279 #b36c60 #a86255'], ['white', '#f5edde'],
      ['ground', '#fdbd15'], ['hot', '#fb2008'], ['hotShade', '#a21f15 #7e1a11'], ['sour', '#98d721'], ['cold', '#3275eb'], ['dusk', '#804db6'], ['flame', '#f9a422'], ['fire', '#fe7310'], ['stripeMid', '#957f71']]),
    paints: {
      peach: { black: '#1a1230', fur: '#4a2c44', furLight: '#8a5238', stripe: '#6c7fd8', stripeMid: '#b0b3e6', stripeLight: '#e6dcf2', claw: '#fff0dc', clawShade: '#f2cfb4', pillow: '#f2a2b4', pillowShade: '#d27c9a', tan: '#dba878', pad: '#f58a90' },
      deco: { black: '#120e1e', fur: '#362644', furLight: '#74483e', stripe: '#5a6fc4', stripeMid: '#a0aee0', stripeLight: '#d7dcf4', claw: '#f6e9cf', clawShade: '#e6c9a0', pillow: '#e89ab0', pillowShade: '#c27692', tan: '#cf9c58', pad: '#f0707a' },
      night: { black: '#0e1634', fur: '#2a2450', furLight: '#7a4e44', stripe: '#6a62cc', stripeMid: '#a9a9ce', stripeLight: '#d9e2d0', claw: '#f8efd6', clawShade: '#e4d4a8', pillow: '#ea98b8', pillowShade: '#c072a0', tan: '#d6a45c', pad: '#ff86a0' },
      hell: { black: '#07080c', fur: '#2a1e2e', furLight: '#583630', stripe: '#6a7c9a', stripeMid: '#9eabb0', stripeLight: '#c9d0c0', claw: '#eeeed2', clawShade: '#c4c69a', pillow: '#c98a96', pillowShade: '#a0626e', tan: '#b0905c', pad: '#ff3a34' } },
    grounds },
};

// THE EIGHT AFTER HIM (pass-35, the same two sheets each). cut_whole.py measured them and wrote art/whole.json: the board's `size`; `fit`, which lays a point of the sketch on the board
// (STAND speaks in shares of the sketch), and `tall`, how much higher the board is; the blow's size; the name of his sixth face; his paints as drawn with their roles, and each role's
// paint in the four colourings (lifted by one rule, cut_whole.py lift(); what the eye corrected is written there, in EIGHT). DRAWN: what of STAND his own drawings change.
const DRAWN = {};
if (NEW_ON) {
  const sheets = await askData(new URL('art/new/sheets.json', import.meta.url).href), cut = await askData(new URL('art/whole.json', import.meta.url).href);
  for (const [id, d] of Object.entries(cut)) {
    const w = { ...STAND[id], ...DRAWN[id] }, on = ([x, y]) => [x * d.fit[0] + d.fit[1], y * d.fit[2] + d.fit[3]], [bx, by, bh] = w.blow, up = d.rise || 0;      // `rise`: his blow's picture was made that much taller upwards
    WHOLE[id] = { cels: [`art/${id}-wait.webp`, `art/${id}-hit.webp`], size: d.size, stand: { ...DRAWN[id], blow: [bx, by - bh * up, bh * (1 + up)], h: Math.round(w.h * d.tall), feet: on(w.feet), face: on(w.face), chest: on(w.chest) },
      strike: { cel: d.blow ? `art/${id}-blow.webp` : `art/new/${id}-blow.webp`, size: d.blow || sheets[id].blow }, faces: id, more: [d.more], dye: d.dye, paints: d.paints, grounds };
  }
  for (const id of NEW_IDS) {
    const whole = WHOLE[id], w = { ...STAND[id], ...whole?.stand, place: NEW[id].home }, at = SCENES[w.place], sk = sheets[id], wait = `art/new/${id}.webp`, [bx, by, bh] = w.blow, size = whole?.size || sk.size, bsize = whole?.strike.size || sk.blow || sk.size;
    // `lifted`: his paints as the night has them, which is how cut_whole.py painted his figure for the map (dye.js repaints the map's sheet from them, as it does the four masters')
    if (whole) { const night = whole.paints.night; addFoe(id, { ...whole.dye, lifted: whole.dye.role.map((r, k) => night[r] || (r === 'white' ? '#fffef8' : whole.dye.raw[k])) }, whole.faces); addPaints(id, (g, n) => ({ ...whole.paints[n], ...whole.grounds?.(g) })); }
    lendTheme(id, w.place); lendVoice(id, w.place);      // till he has a theme and a voice of his own, his home's master's (all nine have both since 2026-12-24: bossthemes.js, foethemes.js, cries.js; whoever comes next borrows)
    SCENES[id] = framed(id, { name: SAYS[id][0], place: w.place, pal: at.pal, ground: at.ground, up: at.up,
      strike: { cel: whole?.strike.cel || (sk.blow ? `art/new/${id}-blow.webp` : wait), box: [bx, by, bh * bsize[0] / bsize[1], bh], at: w.at },
      foe: { cels: whole?.cels || [wait, wait], h: w.h, dx: w.step[0] * FAR.foe, dy: w.step[1] * FAR.foe, hit: w.hit, lunge: w.lunge, size, feet: w.feet, face: w.face, chest: w.chest,
        faces: whole?.faces || id, more: whole?.more, oneFace: whole?.faces ? null : `art/new/${id}-face.webp`, lift: whole ? null : sk.lift, sketch: !whole } }, false);
    SCENES[id].late = !AT_ONCE;
  }
  relift(Object.fromEntries(Object.keys(WHOLE).map((id) => [id, SCENES[id]])));
  behind(BOSSES);      // the map says of a big one only that he is the master of its door: the music learns here which
}

// ---------- the map's side (../cel-walk/walk.js) ----------
// How tall each of them stands on the map, m (walk.js FOES has the four masters'): his height in the fight at what a point of it is on the map for the masters. A big one is seen to be one.
export const ON_MAP = NEW_ON ? { movers: 2.8, sleepwalker: 2.75, toads: 2.95, angler: 2.9, nurse: 3.0, dentist: 2.8, closet: 3.4, moon: 3.2, judge: 3.05 } : {};
// Who waits behind the door of a map: its big one, or without the nine the master of its country (`base`)
export const bossOf = (map, base) => (NEW_ON && SCENES[BOSSES[map]] ? BOSSES[map] : base);
// Who holds the four camps of a map (foes.js holders, from the world's own seed: one seed is one world). `cells`: the figures the map has (its atlas): a foe without one holds no camp.
// What must be read before he is seen: his faces, for the map's television (`tv`); and his sheets for the fight are asked for now, so that they lie in the browser's cache when he is met.
export function campsOf(seed, cells, tv, boss) {
  const who = holders(stream(seed, 'cel.foes').next, (id) => NEW_ON && !!SCENES[id] && !!cells[id]);
  for (const id of [...Object.values(who), boss]) if (NEW[id]) { tv.ready(SCENES[id]); for (const f of [...SCENES[id].foe.cels, SCENES[id].strike.cel]) fetch(new URL(f, import.meta.url)).catch(() => {}); }
  return who;
}
