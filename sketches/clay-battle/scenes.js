// Four fights: a foe and his place; his numbers are in rules.js. Points of the screen; `at` is the mound under his feet, the same in every place.
// `strike`: his own drawing of the blow, over the sleuth: its box on the screen (cut_blows.py) and the point it lands on.
// What he does when the foe is gone: his board on the screen, and the revolver's on his finger (cut_cool.py).
import { FAR, FARS, FRAME, LEFT, byFoe, byHim, withHero } from './frames.js';
import { relift } from './dye.js';

export const COOL = { cels: { turn: 'art/sleuth-turn.webp', pull: 'art/sleuth-pull.webp', cool: 'art/sleuth-cool.webp' }, box: [-40, 195, 461.5], gun: 'art/sleuth-gun.webp', hand: [262, 156, 203],
  // where the eye finds his middle on each sheet (between the middle of the mass and the middle of the outline), points from the sheet's corner; the gun's own
  heart: { turn: [240, 361], pull: [230, 354], cool: [224.5, 338] }, gunAt: [403.5, 62.5], foot: [230.75, 670.8],
  // that middle goes from where he fought to the middle of the screen, and he grows with it, to the middle of the screen since no word stands over him (the owner struck Take One out, 2026-12-17); `told`: how far he is when the hand comes out
  from: [...byHim([236, 532]), 0.838 * FAR.him], to: [197, 440, 1], told: 0.78, pace: 0.44, rest: 0.64 };      // of the way a second; seconds the slowing down takes
// the hat that flies off the struck sleuth
// the iron of his near heel: left, bottom, width, height in shares of the sleuth's board; the corner where it flashes, on the screen
export const HEEL = { plate: [0.52, 0.136, 0.25, 0.135], flash: withHero([300, 640]) };
export const HAT = { cel: 'art/sleuth-hat.webp', box: withHero([134, 210, 103, 76]) };
export const MOUND = FRAME.mound, HERO = withHero([-43, 216, 462.3]), MUZZLE = withHero([268, 285]);
// `lunge`: his size, his way towards the sleuth and his lean when he strikes. `up`: a mound that stands higher.
// `hit`: how far his struck drawing steps aside, so that its face stays on the screen.
// `sky` is a raw painting; `ground` [left, width, share of its height where the mound's top lies]. `lift`: the paint of the sheet, the paint on the screen.
export const SCENES = {
  garden: { strike: { cel: 'art/garden-blow.webp', box: [7.3, 92.3, 488.8, 480.0], at: [146, 338] }, name: 'The Gardener', place: 'garden', pal: 'night', ground: [-330, 775, 0.12], up: 10,
    foe: { cels: ['../cel-battle/art/wait.webp', '../cel-battle/art/hit.webp'], h: 276, dx: 0, hit: -16, lunge: [1.3, -44, 70, 0], size: [1168, 1250], feet: [0.502, 0.987], face: [0.443, 0.23], chest: [0.5, 0.46], faces: null } },
  gate: { strike: { cel: 'art/gate-blow.webp', box: [60.0, 62.5, 365.2, 348.8], at: [140, 338] }, name: 'The Undertaker', place: 'gate', pal: 'gate', ground: [-361, 800, 0.2],
    foe: { cels: ['art/mole-wait.webp', 'art/mole-hit.webp'], h: 258, dx: 12, hit: -44, lunge: [1.24, -22, 62, -8], size: [1043, 1250], feet: [0.4344, 0.9946], face: [0.35, 0.3], chest: [0.36, 0.5], faces: 'mole',
      lift: [['#3b4e4c', '#3d8a80'], ['#222222', '#332a40'], ['#090908', '#1d182a'], ['#e2d0ba', '#f7ead2'], ['#bc7866', '#ee7f92'], ['#775841', '#a5683c'], ['#5b5349', '#8089a0'], ['#f7c331', '#ffd23c'], ['#e07a1c', '#f08a24'], ['#ffffff', '#ffffff']] } },
  clocks: { strike: { cel: 'art/clocks-blow.webp', box: [58.3, 187.1, 353.5, 376.9], at: [146, 330] }, name: 'The Cuckoo', place: 'clocks', pal: 'alley', ground: [-250, 685, 0.1],
    foe: { cels: ['art/cuckoo-wait.webp', 'art/cuckoo-hit.webp'], h: 272, dx: 6, hit: 6, lunge: [1.2, 8, 56, 0], size: [980, 1250], feet: [0.6245, 0.9945], face: [0.25, 0.2], chest: [0.36, 0.28], faces: 'cuckoo',
      lift: [['#595364', '#5f6ea6'], ['#393237', '#2c2744'], ['#a26c68', '#d4525a'], ['#6b4040', '#8c2f42'], ['#755e4d', '#c08a3e'], ['#08070a', '#20151f'], ['#e3d5c4', '#e2d29c'], ['#7a787f', '#bcc8d8'], ['#ffffff', '#ffffff']] } },
  hollow: { strike: { cel: 'art/hollow-blow.webp', box: [-4.4, 122.5, 375.4, 349.0], at: [130, 332] }, name: 'Madame Toadstool', place: 'hollow', pal: 'teal', ground: [-250, 685, 0.11],
    foe: { cels: ['art/madame-wait.webp', 'art/madame-hit.webp'], h: 242, dx: -12, hit: -20, lunge: [1.26, -30, 66, 0], size: [894, 1250], feet: [0.465, 0.9946], face: [0.5, 0.25], chest: [0.45, 0.47], faces: 'madame',
      lift: [['#80183c', '#c22a64'], ['#352e30', '#553a6c'], ['#060605', '#0c2730'], ['#e6dacf', '#f8ecd8'], ['#dbc8bb', '#f3dcc0'], ['#7a1218', '#b01c30'], ['#c9982f', '#f2bd3c'], ['#ffffff', '#ffffff']] } },
};
relift(SCENES);
// The last one, when all nine pieces of evidence are in: the television itself. It leaves its corner, and there is no place round it, only patterns (stage.js).
SCENES.set = { ...SCENES.garden, strike: { ...SCENES.garden.strike }, name: 'The Television', pal: 'channel', boss: true, foe: { ...SCENES.garden.foe, lunge: [1.2, -30, 24, 6], faces: 'set' } };
// From further off there is room for both its arms at rest (`both`), so it stands to the left by as much as its right glove needs, and low enough for the dart to lie on its frame, under the teeth (frame-critic, 2026-12-20).
// For a left hand all of it is 14 higher than for a right one, 8 of them from the frame: he steps down to it, and there the drum is (`up`: the other 6; the set's own place counts the boot's 8 twice).
const near = FAR === FARS[0], [setX, setY] = byFoe([LEFT ? 268 : 282, 239]), setW = 182 * FAR.foe, setAt = near ? setX : Math.min(setX, 385 - setW * 0.78), up = LEFT && !near ? 6 : 0, low = near ? 0 : 10 + FAR.boot[1] + (LEFT ? 8 - up : 0);
export const SET = { at: [setAt, setY + low], left: setX - setAt, both: !near, wide: setW, foot: byFoe([0, 334])[1] + low, step: [-9 * FAR.him, 11 * FAR.him - up] };      // where it stands (it is not turned over for a left hand, its knobs stay at the right) and how wide it is; under its boots; how the sleuth steps back
// the frame's own: how large the foe is and where he steps, the ground under him, his blow over the sleuth. A foe who stands in another's place (newscenes.js) is framed the same way and
// takes that place's ground as it is: `own` false
export function framed(id, s, own = true) { const f = s.foe, k = FRAME.size, w = s.ground[1] * FRAME.land; f.h *= k; [f.dx, f.dy] = FRAME.foe[id] || [f.dx, f.dy || 0]; f.hit *= k; f.hit = Math.max(f.hit, -14); f.lunge = [f.lunge[0], f.lunge[1] * FAR.foe, f.lunge[2] * FAR.foe, f.lunge[3]]; if (own) s.ground = [FRAME.mound[0] - (346 - s.ground[0]) * w / s.ground[1], w, s.ground[2]]; s.strike.box = withHero(s.strike.box); s.strike.at = withHero(s.strike.at); return s; }
for (const [id, s] of Object.entries(SCENES)) framed(id, s);
