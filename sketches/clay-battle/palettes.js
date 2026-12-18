// Four palettes for the fight, each measured (k-means, 11 colours) in a picture the owner took himself on an earlier sheet,
// then given a role. `from` names the picture. `word`: the one paint of whatever is written there (letters.js), chosen
// against its sky: the face of a letter and its foot in the shade; the rim is one pale paint for all. A role, never a hex, is what the drawing code asks for.
// The interface keeps its colours wherever the fight is: the set grey, the drum and the stone as in ALLEY (sheet 995).
import { GAMMA, intoPalettes } from './gamma.js';

const UI = { tv: '#8d9097', tvDark: '#2b2d33', knob: '#e9e4d2', drum: '#7e93b1', hub: '#454363', cup: '#e2472a', card: '#d9cc55', digit: '#1c1a22', hp: '#f3edd8', stone: '#8a7f86' };
// The sleuth keeps his too: a sand coat with a red lining.
const ME = { coat: '#d2ab76', coatShade: '#5d3a38', hat: '#9c7d66', lining: '#c22f3a', liningShade: '#7a2432', glove: '#f6eeda', gun: '#2a2c48', dart: '#ee4440', trouser: '#3b3350', boot: '#6d4640', bootDark: '#2a1a22', sole: '#d0a05c', soleDark: '#75503a', steel: '#eef4f4', steelDark: '#8c9ab4' };

export const PALETTES = {
  night: { name: 'NIGHT GARDEN', from: 'sheet 995: S1·B, with the drum and the stone of S1·A, the set grey', ...ME,
    sky: ['#2f62b0', '#214c8a', '#17356a'], cloud: '#10172e', far: '#15224a', moon: '#cfe05a', rock: ['#3a3f86', '#2a2c62', '#1a1c42', '#0c0f22'], rim: '#b4d24a',
    foe: '#86a23c', foeShade: '#41602f', ivy: '#1f7a5a', shears: '#c8ccd2', ink: '#0b0c1c', paper: ['#f0ead2', '#cfd68a'], ui: UI,
    bg: ['#cfd65a', '#ee4440', '#3f86e0', '#7a4aa0', '#e0b04c'], light: '#f7fbd6', fill: '#4a5ac0', word: { face: '#ff8a1e', low: '#d8461a' } },
  alley: { name: 'ALLEY', from: 'Batman TAS 49, brick alley (sheet 821)',
    sky: ['#c9bf4a', '#a39a3c', '#6f6836'], cloud: '#26161f', far: '#3d2a37', moon: '#eef0d8',
    rock: ['#5c6387', '#454363', '#2a2036', '#150c12'], rim: '#a9bcd2',
    coat: '#8fa4c2', coatShade: '#454363', lining: '#c4552c', glove: '#efe9d6', gun: '#3d2a37', dart: '#e2472a',
    trouser: '#4a4468', boot: '#594247', bootDark: '#26161f', sole: '#b98a52', soleDark: '#6a4632', steel: '#eaf1f6', steelDark: '#7e93b1',
    foe: '#a3472a', foeShade: '#5e2a26', ivy: '#8f9a3a', shears: '#bcc6d0', ink: '#11090c', paper: ['#ece6cf', '#cfc59c'],
    ui: { tv: '#d0592f', tvDark: '#3d2a37', knob: '#efe9d6', drum: '#7e93b1', hub: '#454363', cup: '#e2472a', card: '#d9cc55', digit: '#26161f', hp: '#f3edd8', stone: '#8a7f86' },
    bg: ['#d9cc55', '#e2472a', '#5c86c4', '#7a4f72', '#a9b23c'], light: '#fff3c8', fill: '#6a6fa8', word: { face: '#7a3ad0', low: '#472090' } },
  room: { name: 'WINDOW', from: 'Looney Tunes, the lime window (set I, sheet 973)',
    sky: ['#2f62b0', '#214c8a', '#17356a'], cloud: '#10172e', far: '#15224a', moon: '#cfe05a',
    rock: ['#3a3f86', '#2a2c62', '#1a1c42', '#0c0f22'], rim: '#b4d24a',
    coat: '#c97a3e', coatShade: '#6b3340', lining: '#c22f3a', glove: '#f4ecd2', gun: '#2a2c62', dart: '#ee4440',
    trouser: '#433060', boot: '#7a3a3c', bootDark: '#2c1628', sole: '#d8a04e', soleDark: '#7a4a34', steel: '#eef4f4', steelDark: '#7f97c0',
    foe: '#86a23c', foeShade: '#41602f', ivy: '#1f7a5a', shears: '#e07a4a', ink: '#0b0c1c', paper: ['#f0ead2', '#cfd68a'],
    ui: { tv: '#cf3f42', tvDark: '#1c1c40', knob: '#cfe05a', drum: '#d98a44', hub: '#6b3340', cup: '#ee4440', card: '#b4d24a', digit: '#12183a', hp: '#f4ecd2', stone: '#8d86b8' },
    bg: ['#b4d24a', '#ee4440', '#3f86e0', '#7a4aa0', '#e0a03c'], light: '#f4ffc0', fill: '#4a5ac0' },
  teal: { name: 'LAGOON', from: 'Scooby-Doo, the teal shore and the magenta cloak (set C, sheet 973)',
    sky: ['#1f9aa2', '#11808a', '#0a616c'], cloud: '#0b2a31', far: '#0a3d45', moon: '#f3ecd6',
    rock: ['#2c5560', '#1f3f49', '#142b33', '#0a171c'], rim: '#6fc4c6',
    coat: '#d9cfae', coatShade: '#6d6a5a', lining: '#b0285a', glove: '#fbf5e4', gun: '#3a2c3a', dart: '#e8543a',
    trouser: '#4d4038', boot: '#8a4739', bootDark: '#2e1f22', sole: '#c9a25c', soleDark: '#6d4a34', steel: '#eef5f2', steelDark: '#7fa6ac',
    foe: '#b0285a', foeShade: '#5f1a3e', ivy: '#8a9a4a', shears: '#d6c27c', ink: '#0a0c0f', paper: ['#f1ead6', '#b9cfc4'],
    ui: { tv: '#c9623f', tvDark: '#1f2c33', knob: '#f3ecd6', drum: '#e3d6ae', hub: '#8a4739', cup: '#e8543a', card: '#e2b64a', digit: '#1c1a20', hp: '#fbf5e4', stone: '#7f9a96' },
    bg: ['#e2b64a', '#e8543a', '#2aa6b4', '#8a2f66', '#9aab4a'], light: '#fff6dc', fill: '#2f8f9c', word: { face: '#e8306a', low: '#921a50' } },
  gate: { name: 'GATE', from: 'Batman TAS 06, the gate under a sand moon (sheet 821)',
    sky: ['#6a5f9c', '#524a7c', '#3c3358'], cloud: '#231a24', far: '#2e2438', moon: '#f6d88c',
    rock: ['#8b725c', '#6a584b', '#43352f', '#1d1410'], rim: '#f0e4d2',
    coat: '#c9a678', coatShade: '#6a4f3e', lining: '#6a5f9c', glove: '#faf2e2', gun: '#3c3358', dart: '#e0522c',
    trouser: '#54453f', boot: '#6a4a3a', bootDark: '#2e2011', sole: '#d8b070', soleDark: '#7a5a3a', steel: '#f2f0f4', steelDark: '#9a96ac',
    foe: '#4f7a6c', foeShade: '#2c4a48', ivy: '#b7a04a', shears: '#c1b3af', ink: '#120c0a', paper: ['#f4ead2', '#d3c3a0'],
    ui: { tv: '#8a76c4', tvDark: '#2a2034', knob: '#f6d88c', drum: '#d2b080', hub: '#6a4f3e', cup: '#e0522c', card: '#f2c658', digit: '#2a1c14', hp: '#faf2e2', stone: '#8f8894' },
    bg: ['#f2c658', '#e0522c', '#5a86b8', '#6a5f9c', '#7ba06a'], light: '#ffeabc', fill: '#6a5fae', word: { face: '#ffb81e', low: '#e0701a' } },
  // the last fight: no place, only patterns; `channels`: two inks, a pattern, its slant in degrees, where it goes
  channel: { name: 'CHANNEL', from: 'the two-ink patterns of ACID (sheets 902, 904); the paints of a test card', ...ME,
    sky: ['#4a2f8a', '#33205f', '#241646'], cloud: '#0c0a12', far: '#241646', moon: '#f8f3e2', rock: ['#4a4654', '#3b3350', '#241646', '#0c0a12'], rim: '#f8f3e2',
    foe: '#86a23c', foeShade: '#41602f', ivy: '#1f7a5a', shears: '#c8ccd2', ink: '#0c0a12', paper: ['#f8f3e2', '#d6c84a'], ui: UI,
    channels: [['#3a2470', '#4f3496', 'checker', -12, [1, 0.35]], ['#0d4f5a', '#14707a', 'zigzag', 9, [0, 1]], ['#6d1a42', '#8f2a5a', 'rings', 0, [0, 1]], ['#6a4c0e', '#8c6a18', 'grid', 14, [0.6, 1]]],
    bg: ['#cfd65a', '#ee4440', '#3f86e0', '#7a4aa0', '#e0b04c'], light: '#ffffff', fill: '#7a5ad0', word: { face: '#ff5f3c', low: '#c22a2a' } },
  // the first page: its lines are lit by the moon the name lies on (the owner, 2026-12-17: «под цвет Луны надо подогнать»)
  cover: { name: 'COVER', from: 'the moon of the night garden', ...ME, ink: '#0b0c1c', word: { face: '#e6f07a', low: '#a9bd3c', rim: '#1b2a4e' } },
  // the end of a run (fallen.js): a floor of two near reds, as behind the title of an old cartoon
  fallen: { name: 'GAME OVER', from: 'the owner, 2026-12-17: «клетка одного цвета, типа темно-красный и обычный красный»',
    floor: ['#a81c28', '#c42a30'], ink: '#12060c', word: { face: '#ffc83a', low: '#f0862a' } },
  // the run is won (won.js): the poster of the game. `skies`: the light and the dark of a torn sky, or two paints of rays; the moon and its rim
  closed: { name: 'CASE CLOSED', from: 'the violet of GATE and the gold that lies on the edges of both layers (pass 27)', ink: '#120a22', paper: ['#fff6dc', '#ffd24a'],
    skies: { torn: { paints: ['#6f43b8', '#1c1038'], moon: '#ffd24a', halo: '#ff9a3c' }, rays: { rays: true, paints: ['#ff8a2a', '#ffb03a'], moon: '#ffe88a', halo: '#ffd04a' }, hot: { paints: ['#f0387c', '#3c0f46'], moon: '#ffd24a', halo: '#ff9a3c' } },
    word: { face: '#ff4f86', low: '#c02060' } },
  // what was turned down on 2026-12-16, kept only to look back at
  old: { name: 'OLD', from: 'pass-17 as painted', old: true,
    sky: ['#e1201c', '#cc1719', '#a5101a'], cloud: '#0f0a0c', far: '#2f2236', moon: '#fab693', rock: ['#483854', '#34293f', '#201924', '#0e0d10'], rim: '#bb5934',
    coat: '#6a5d61', coatShade: '#42383d', lining: '#5d4a78', glove: '#d7c9c2', gun: '#2e4a80', dart: '#d22a24', trouser: '#3a3240', boot: '#4a4048', bootDark: '#141014', sole: '#8a7a6c', soleDark: '#4c4038', steel: '#e8eef2', steelDark: '#8d9aa8',
    foe: '#615a42', foeShade: '#4b4231', ivy: '#2e451d', shears: '#6c4833', ink: '#0c0a0a', paper: ['#e4dccd', '#c9beb0'],
    ui: { tv: '#d9a02c', tvDark: '#2a2428', knob: '#4a4448', drum: '#5a78b4', hub: '#42578a', cup: '#d22a24', card: '#f2b826', digit: '#0c0a0a', hp: '#efe0c8', stone: '#8d8088' },
    bg: ['#ffc40c', '#ff1a0d', '#2a7af5', '#8044cc', '#8fd414'], light: '#ffe9c8', fill: '#6a5a8a' },
};
for (const p of Object.values(PALETTES)) if (!p.old) Object.assign(p, ME, { ui: UI });
// the black leaves of a number (flaps.js): the leaf, its edge, a figure, a figure that warns
export const LEAF = GAMMA.ui.leaf;
intoPalettes(PALETTES);
