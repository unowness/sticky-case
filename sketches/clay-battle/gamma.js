// The four colourings of the whole game, chosen in Settings (choice.js); ?gamma=peach|deco|night|hell pins one (docs/concept/colour/README.md holds the colour script and the audit).
// A direction is a law and a box of paints. A place is written down once, as roles; the map, the fight, the album and the photographs of that place all read the same roles.
// `title`: the two tones of the name, one hue, its side, its line and, if not white, the light that crosses it; `print`: how every other word is filled (letters.js). Nothing here knows a picture: dye.js tells which painted colour plays which role. It is read once, when the page is: another choice reads the page anew.
import { chosen } from './choice.js';

const params = new URLSearchParams(globalThis.location?.search || ''), hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
export const mix = (a, b, t) => { const [p, q] = [hex(a), hex(b)]; return `#${p.map((v, k) => Math.round(Math.sqrt(v * v + (q[k] * q[k] - v * v) * t)).toString(16).padStart(2, '0')).join('')}`; };

// What a place needs, and what follows from the rest of it when it is not said. `rock`: deep, dark, middle, light; `floor` and `path`: ink, dark, middle, light (places.js).
const place = (p) => {
  const [deep, dark, middle, light] = p.rock, q = { far: mix(p.cloud, p.sky, 0.12), farLight: mix(p.cloud, p.sky, 0.5), grass: middle, edge: p.lit, fog: p.cloud, floor: p.rock, sign: p.lit, window: p.lit, ...p };
  return { tree: [mix(q.cloud, deep, 0.5), middle], stone: [dark, middle, light], path: [mix(dark, p.lit, 0.25), mix(dark, p.lit, 0.6), mix(middle, p.lit, 0.88), p.lit], ...q };
};
const GAMMAS = {
  // Television cartoons of the early sixties, at night (the owner, 2026-12-17: «прикольная гамма, но сделай ночь»). Law: ONE BASE COAT. The whole sheet is rolled with a dusky plum first; every sky is that coat showing
  // through, a place is one coloured mass standing on it, and one peach light lies on the moon, the paths and the edges. Chalky grounds, the figures flat, full paints.
  peach: { name: 'PEACH MOON', ink: '#1a1026', light: '#ffe6d2', fill: '#7a5ac0', shade: '#2a1846', bg: ['#e58a66', '#e2452f', '#2f8486', '#7a5a96', '#ffb48e'], paper: ['#ffe9d6', '#e58a66'],
    me: { coat: '#cf8248', coatShade: '#5c2c34', hat: '#8a5238', lining: '#ef4a36', liningShade: '#6a1830', glove: '#fff0dc', fold: '#5f4a8a', boot: '#8a4a34', bootDark: '#2e1822', sole: '#eaa86a', steel: '#f4f1f4', steelDark: '#9a92be' },
    ui: { tv: '#938c9a', tvDark: '#2a2036', knob: '#f6e2cf', drum: '#6f9aa4', hub: '#40305e', cup: '#ea4a34', card: '#e58a66', digit: '#1e142a', hp: '#ffeedd', stone: '#bfb0ca', hollow: '#35274e', leaf: ['#1a1026', '#3f2f5a', '#ffeedd', '#ff8a64'] },
    foes: { garden: { body: '#86b44a', bodyShade: '#3c6a3e', black: '#1a1430', ivy: '#2f7a5a', tool: '#cfd4e4' }, gate: { cloak: '#3aa09a', dark: '#32264e', black: '#1a1230', bone: '#ffeedd', nose: '#f58a90', wood: '#a8603a', metal: '#928fb4' },
      clocks: { case: '#5f8fd0', caseShade: '#2a3468', feather: '#f0543a', featherShade: '#8e2638', beak: '#f0a05a', black: '#1a1230', face: '#ffe9d6', metal: '#c8cce0' }, hollow: { cap: '#ee4f86', dress: '#a482e6', black: '#2a1c50', skin: '#fff0dc', skinShade: '#f2cfb4', lip: '#b8243a', gold: '#f0a05a' } },
    word: { face: '#ff9a80', low: '#e0604e', rim: '#221232' },
    places: {
      garden: { sky: '#67457e', cloud: '#3c2758', far: '#2b5258', farLight: '#3f6c6a', moon: '#ffd2b0', rock: ['#10262c', '#1b3c40', '#2c5a54', '#4f8878'], lit: '#f2b892', grass: '#2a7258', floor: ['#17403f', '#1f5450', '#27645c', '#317267'], tree: ['#143238', '#2c6660'], sign: '#86b44a', window: '#ff9d5c' },
      gate: { sky: '#67457e', cloud: '#382454', far: '#46346a', farLight: '#584480', moon: '#ffd2b0', rock: ['#1c1430', '#2e2148', '#4a3768', '#7a6299'], lit: '#f2b892', grass: '#6a4a72', floor: ['#2c2046', '#3e2e60', '#4a3870', '#58457f'], tree: ['#231839', '#4c3972'], sign: '#a487cf', window: '#ff9d5c' },
      clocks: { sky: '#67457e', cloud: '#3a2658', far: '#2c4468', farLight: '#3f5c84', moon: '#ffd2b0', rock: ['#141f3a', '#22345a', '#37517c', '#6584aa'], lit: '#f2b892', grass: '#b25a44', floor: ['#1f3052', '#2b4268', '#355078', '#425f88'], tree: ['#182848', '#365480'], sign: '#e07a54', window: '#ff9d5c' },
      hollow: { sky: '#67457e', cloud: '#3a2558', far: '#175262', farLight: '#2c7680', moon: '#ffd2b0', rock: ['#0c2a36', '#143e4c', '#1f5f6c', '#458f96'], lit: '#f2b892', grass: '#1f8a7a', floor: ['#103f4c', '#175462', '#1d6472', '#287584'], tree: ['#113a48', '#1f6a76'], sign: '#ee4f86', window: '#ff9d5c' } },
    stands: { hedge: '#4a9a52', hedgeDark: '#17403f', rust: '#d0603a', rustDark: '#6a2836', cap: '#d93a76', root: '#8a5a58' },
    fallen: { floor: ['#8e2c44', '#a63a4e'], word: { face: '#fff0e2', low: '#f0a08a', rim: '#1e0e26' } },
    channels: [['#1c4a54', '#245c62'], ['#46326a', '#563f7c'], ['#8a3a34', '#a04a3c'], ['#2a4a7a', '#34588c']], bossWord: { face: '#ff9a80', low: '#e0604e', rim: '#221232' },
    closed: { sky: ['#67457e', '#341f50'], moon: '#ffd2b0', halo: '#e58a66', word: { face: '#ff9a80', low: '#e0604e', rim: '#221232' } },
    cover: { sky: ['#b0688e', '#8a5490', '#694684', '#523874', '#3e2a60', '#271846'], glow: '#c27088', moon: ['#ffcfa8', '#eda184', '#ffe6cc', '#b8646a'], far: ['#1c4048', '#24525a', '#2f666a'], near: ['#142c38', '#1d4048'], edge: ['#140c20', '#4a2c5a'], hill: '#142c38', word: { face: '#ffc4ac', low: '#e0604e', rim: '#221232' } },
    title: { one: '#ff8468', two: '#e24f3e', side: '#5c1640', line: '#180c24' }, print: 1 },

  // The dark television series of the early nineties, painted on black paper. Law: BLACK FIRST, light is added to it. The earth is black everywhere and cold light lies on it as a hard shape; the sky is the
  // mood and grows hotter as the case goes on; one lamp, the windows; the words are of the cold light that lies on the paths (no yellow: the owner, 2026-12-17).
  deco: { name: 'BLACK PAPER', ink: '#0a0810', light: '#ffe6c0', fill: '#4a4aa8', shade: '#1a1244', bg: ['#e0762a', '#c22a34', '#4b3fa6', '#7c3590', '#ff9d4a'], paper: ['#f6ecdc', '#e0762a'],
    me: { coat: '#d2a468', coatShade: '#402837', hat: '#8a6750', lining: '#ff5a3c', liningShade: '#3a0a1c', glove: '#fbf0d8', fold: '#4a4380', boot: '#5e3838', bootDark: '#1d1119', sole: '#d69a4e', steel: '#eef0fa', steelDark: '#8490c4' },
    ui: { tv: '#83828c', tvDark: '#1d1b28', knob: '#ece0c8', drum: '#6b76ac', hub: '#2c2848', cup: '#d8302c', heart: '#ff8068', card: '#e0762a', digit: '#120e18', hp: '#f6e9cf', stone: '#aaa7be', hollow: '#1e1b34', leaf: ['#100d17', '#332d48', '#f6ecdc', '#ff6a3a'] },
    foes: { garden: { body: '#76ab46', bodyShade: '#2d5a3a', black: '#100d20', ivy: '#2a7a5a', tool: '#b7c0ea' }, gate: { cloak: '#3a8c96', dark: '#241c3c', black: '#120e1e', bone: '#f6e9cf', nose: '#f0707a', wood: '#8a4a30', metal: '#7f88b0' },
      clocks: { case: '#5a63b8', caseShade: '#262150', feather: '#c62a3c', featherShade: '#6e1630', beak: '#e8b04a', black: '#140c18', face: '#ffe6b4', metal: '#b7c0ea' }, hollow: { cap: '#cf74ea', dress: '#9a84ec', black: '#30245e', skin: '#fbeed6', skinShade: '#e6c9a0', lip: '#b01c34', gold: '#ff9d4a' } },
    word: { face: '#dfe3ff', low: '#8088e0', rim: '#0c0a18' },
    places: {
      garden: { sky: '#4c40a8', cloud: '#1e1848', moon: '#ffe3c6', rock: ['#0a0912', '#15152c', '#282a52', '#4a5490'], lit: '#b7c0ea', grass: '#23503c', floor: ['#100f20', '#191938', '#212248', '#2c2f60'], sign: '#5a63b8', window: '#ff9d4a' },
      gate: { sky: '#7e368e', cloud: '#180d22', moon: '#ffe3c6', rock: ['#0c0812', '#1d1429', '#38274e', '#624e86'], lit: '#b7c0ea', grass: '#5a3a5e', floor: ['#140d1e', '#241833', '#302042', '#402c58'], sign: '#8a48a0', window: '#ff9d4a' },
      clocks: { sky: '#e0742a', cloud: '#1c0e14', moon: '#fff0dc', rock: ['#0e080a', '#22161f', '#40293a', '#70495a'], lit: '#b7c0ea', grass: '#8a3c22', floor: ['#1a1014', '#2e1b20', '#3e2428', '#523033'], sign: '#e0742a', window: '#ff9d4a' },
      hollow: { sky: '#a81e2a', cloud: '#2a0a14', moon: '#ffe3c6', rock: ['#07090f', '#0f1a28', '#1c3246', '#366078'], lit: '#b7c0ea', grass: '#1f5a5a', floor: ['#0a1018', '#102030', '#16304a', '#1f4058'], sign: '#c02832', window: '#ff9d4a' } },
    stands: { hedge: '#3a7a44', hedgeDark: '#15302e', rust: '#c4552a', rustDark: '#5e2220', cap: '#9a3fb4', root: '#6a5070' },
    fallen: { floor: ['#981520', '#b41e27'], word: { face: '#dfe3ff', low: '#8088e0', rim: '#0c0a18' } },
    channels: [['#5e1220', '#7a1828'], ['#2a2060', '#392c7c'], ['#4a1c58', '#602670'], ['#7a3210', '#964216']], bossWord: { face: '#dfe3ff', low: '#8088e0', rim: '#0c0a18' },
    closed: { sky: ['#a81e2a', '#1c0a18'], moon: '#ffe3c6', halo: '#e0562c', word: { face: '#dfe3ff', low: '#8088e0', rim: '#0c0a18' } },
    cover: { sky: ['#ffb45a', '#f0783a', '#d2452e', '#9a2432', '#5a1632', '#1c0c1e'], glow: '#e0562c', moon: ['#ffe0c4', '#eeb08c', '#fff2e4', '#b0664a'], far: ['#1a1030', '#281844', '#3a245c'], near: ['#0e0a1c', '#1d1534'], edge: ['#07060c', '#2c2648'], hill: '#0e0a1c', word: { face: '#bac4ff', low: '#8088e0', rim: '#0c0a18' } },
    title: { one: '#b8c2ff', two: '#8390ec', side: '#2c2088' }, print: 2 },

  // The spooky mystery cartoon of 1969. Law: ONE NIGHT in three steps of one cold colour, from ultramarine to sea green, one pale moon over all four places and its light on every path. Colour belongs to the figures;
  // the one warm thing that is not a figure is a word.
  night: { name: 'ONE NIGHT', ink: '#080c1a', light: '#f4fbd8', fill: '#4a5ac0', shade: '#06402e', bg: ['#e9f2a0', '#ff8f1f', '#1c57a8', '#7a4ab8', '#1f9a8c'], paper: ['#f6f0d6', '#cfe08a'],
    me: { coat: '#e0ac68', coatShade: '#5e3a40', hat: '#a67a58', lining: '#e2383a', liningShade: '#4a0c26', glove: '#fbf4de', fold: '#4c4a90', boot: '#74443a', bootDark: '#281824', sole: '#e8b058', steel: '#f2f7f8', steelDark: '#8ea6c6' },
    ui: { tv: '#8d9097', tvDark: '#262a38', knob: '#ece8d2', drum: '#6f93b4', hub: '#33406e', cup: '#ea4630', card: '#e07a4a', digit: '#141a2c', hp: '#f6f0d6', stone: '#a9b5ca', hollow: '#22305a', leaf: ['#11162a', '#2e3c62', '#fbf6de', '#ff7a4a'] },
    foes: { garden: { body: '#58b44a', bodyShade: '#2c6a3c', black: '#101a3c', ivy: '#166a4a', tool: '#cfdde2' }, gate: { cloak: '#b46ade', dark: '#2e2458', black: '#141434', bone: '#f8efd6', nose: '#ff86a0', wood: '#b4683c', metal: '#8a9ab8' },
      clocks: { case: '#9a82e8', caseShade: '#3a3080', feather: '#f25a30', featherShade: '#9a2e38', beak: '#f2b23e', black: '#141230', face: '#f4ecc0', metal: '#bed0dc' }, hollow: { cap: '#ff6a9e', dress: '#64429a', black: '#0c2038', skin: '#fbf0da', skinShade: '#f2dabc', lip: '#c0243a', gold: '#f4c43c' } },
    word: { face: '#c79aff', low: '#8048d8', rim: '#170a34' },
    places: {
      garden: { sky: '#1d58aa', cloud: '#0a1836', moon: '#eaf2a4', rock: ['#0a1022', '#1c2450', '#34408a', '#5867b8'], lit: '#d8e884', grass: '#1f7a62', floor: ['#0e2148', '#173a76', '#1d4a8c', '#2459a0'], tree: ['#0a1836', '#1c448c'], sign: '#9cca30', window: '#ffb52e' },
      gate: { sky: '#3c479e', cloud: '#141640', moon: '#eaf2a4', rock: ['#0e0c22', '#2a2558', '#4c4590', '#7a72ba'], lit: '#d8e884', grass: '#3f6a78', floor: ['#1a1a4a', '#2c2e70', '#363a82', '#424896'], tree: ['#12143a', '#383a86'], sign: '#9a50c4', window: '#ffb52e' },
      clocks: { sky: '#176e8c', cloud: '#08243a', moon: '#eaf2a4', rock: ['#08141f', '#163a50', '#2a5f7a', '#5490a6'], lit: '#d8e884', grass: '#b0582e', floor: ['#0c2c40', '#12485e', '#17566e', '#1c667e'], tree: ['#0a2438', '#1a5670'], sign: '#f25a30', window: '#ffb52e' },
      hollow: { sky: '#0f8c80', cloud: '#062e30', moon: '#eaf2a4', rock: ['#041518', '#0e3a3c', '#1b6462', '#42988e'], lit: '#d8e884', grass: '#1fa070', floor: ['#06322f', '#0b524c', '#0f645b', '#14766a'], tree: ['#06282c', '#12665e'], sign: '#e63c7c', window: '#ffb52e' } },
    stands: { hedge: '#4a9c3a', hedgeDark: '#123c3a', rust: '#e0602c', rustDark: '#7a2c30', cap: '#e63c7c', root: '#8a6a52' },
    fallen: { floor: ['#a01c38', '#ba2844'], word: { face: '#fbf6ea', low: '#e0a8c0', rim: '#2a0820' } },
    channels: [['#1c3f8a', '#254f9e'], ['#0d5568', '#126a7e'], ['#3e2f8c', '#4c3ca2'], ['#0b5c50', '#117062']], bossWord: { face: '#c79aff', low: '#8048d8', rim: '#170a34' },
    closed: { sky: ['#1d58aa', '#0a1836'], moon: '#eaf2a4', halo: '#8cc85a', word: { face: '#c79aff', low: '#8048d8', rim: '#170a34' } },
    cover: { sky: ['#4ab8e0', '#2a86cc', '#2060b4', '#1c4596', '#17306e', '#0a1434'], glow: '#2f9ac4', moon: ['#e8f296', '#b8cc56', '#f8fcc4', '#7c9632'], far: ['#123468', '#184684', '#23609c'], near: ['#0c1c44', '#142e62'], edge: ['#060a18', '#1c4a4a'], hill: '#0c1c44', word: { face: '#eaf2a4', low: '#bcd25a', rim: '#142a52' } },
    title: { one: '#b98aff', two: '#8c52ea', side: '#3a1284' }, print: 3 },

  // The late-night series of 1997 about a dead man in a red cape. Law: BLACK TAKES OVER HALF, a figure is what the light has left of it. The dark is blue, as a black suit in the
  // comics is drawn (the owner, 2026-12-17: «темно-синего не хватает, такого как Веном … многовато зеленого»), one steel light lies on every path; red is blood, green is only a foe.
  hell: { name: 'BLACK SUIT', ink: '#050407', light: '#f4f6d8', fill: '#33485e', bg: ['#5f82c8', '#f0202c', '#33485e', '#641327', '#e6dcae'], paper: ['#eceedd', '#8ea3c4'],
    me: { coat: '#b99468', coatShade: '#231318', hat: '#4a3430', lining: '#ff202c', liningShade: '#3a060e', glove: '#f2eedc', fold: '#3c445e', boot: '#4e2a26', bootDark: '#140a0d', sole: '#b98a4c', steel: '#e8eef0', steelDark: '#64788c' },
    ui: { tv: '#7d8186', tvDark: '#17181c', knob: '#dcdcc4', drum: '#566878', hub: '#1c2026', cup: '#e81c28', heart: '#ff4a48', card: '#8ea3c4', digit: '#0a090c', hp: '#eeeed2', stone: '#a2a6ac', hollow: '#2a2f37', leaf: ['#07080e', '#26303f', '#eceedd', '#ff3030'] },
    foes: { garden: { body: '#557a34', bodyShade: '#16261c', black: '#060910', ivy: '#2a5a34', tool: '#c4d0dc' }, gate: { cloak: '#6a8fa0', dark: '#151b26', black: '#07080c', bone: '#eeeed2', nose: '#ff3a34', wood: '#6a3a24', metal: '#7a8c98' },
      clocks: { case: '#627490', caseShade: '#1c2430', feather: '#e81c28', featherShade: '#6c0a16', beak: '#d8c48a', black: '#08070a', face: '#eeeed2', metal: '#a4b4bc' }, hollow: { cap: '#ff2a34', dress: '#8472a6', black: '#2c2040', skin: '#e2e8bc', skinShade: '#b4c67c', lip: '#a00c1e', gold: '#b8c4d4' } },
    word: { face: '#eceedd', low: '#8ea3c4', rim: '#05060c' },
    places: {
      garden: { sky: '#1a3266', cloud: '#04060e', moon: '#e6e2b4', rock: ['#05070d', '#0c1424', '#182640', '#34486c'], lit: '#8ea3c4', grass: '#1d4036', floor: ['#0c1528', '#14213e', '#1a2b50', '#23375f'], sign: '#5a8a2a', window: '#cfe08e' },
      gate: { sky: '#46566a', cloud: '#07090d', moon: '#e6e2b4', rock: ['#060709', '#10141a', '#1f2832', '#3e4e5e'], lit: '#8ea3c4', grass: '#2c3a3a', floor: ['#10161d', '#1c2630', '#25323f', '#304050'], sign: '#5c7486', window: '#cfe08e' },
      clocks: { sky: '#74301a', cloud: '#0c0504', moon: '#e6dcae', rock: ['#080504', '#180e0b', '#302019', '#584032'], lit: '#8ea3c4', grass: '#4a1c10', floor: ['#180e0b', '#2a1812', '#382018', '#482a1e'], sign: '#a8481e', window: '#cfe08e' },
      hollow: { sky: '#8a1830', cloud: '#2c0812', moon: '#e6e2b4', rock: ['#070406', '#170a10', '#2c1420', '#542a3a'], lit: '#8ea3c4', grass: '#4a1024', floor: ['#180a10', '#2c101c', '#3c1626', '#4e1e32'], sign: '#c81830', window: '#cfe08e' } },
    stands: { hedge: '#3f6a1c', hedgeDark: '#0c1a0c', rust: '#9a2c1c', rustDark: '#380c0c', cap: '#d8122c', root: '#4a3a34' },
    fallen: { floor: ['#74080f', '#8e0e18'], word: { face: '#07070c', low: '#1c2b52', rim: '#f2f2e6' }, star: '#f2f2e6' },
    channels: [['#101d3c', '#182a52'], ['#3a0a14', '#4e0e1c'], ['#18222c', '#22303e'], ['#3c180a', '#50220e']], bossWord: { face: '#eceedd', low: '#8ea3c4', rim: '#05060c' },
    closed: { sky: ['#8a1830', '#2c0812'], moon: '#e6e2b4', halo: '#2a4270', word: { face: '#eceedd', low: '#8ea3c4', rim: '#05060c' } },
    cover: { sky: ['#3c5c9c', '#26427c', '#182c5a', '#0f1c3e', '#0a1226', '#04060c'], glow: '#1c3562', moon: ['#e6e2b4', '#a9a380', '#f6f3dc', '#5c5846'], far: ['#070d1a', '#0c1628', '#14223c'], near: ['#04060c', '#09101e'], edge: ['#020306', '#131f38'], hill: '#04060c', word: { face: '#b4c8f0', low: '#6f8cc4', rim: '#05060c' } },
    title: { one: '#0b0d18', two: '#4c0c1c', side: '#8e0e18', line: '#eceedd', light: '#7f97c8' }, print: 4 },
};
for (const g of Object.values(GAMMAS)) for (const n in g.places) g.places[n] = place(g.places[n]);
// a foe of foes.js brings his own paints (newscenes.js): `by` is asked for each colouring and gives his roles and their paints
export function addPaints(who, by) { for (const n in GAMMAS) GAMMAS[n].foes[who] = by(GAMMAS[n], n); }
// what the address asks for, or what was chosen in Settings; LOOKS: the four of them in the order they lie there, and what is typed under each
export const LOOKS = [['peach', 'Twilight'], ['deco', 'Noir'], ['night', 'Spooky'], ['hell', 'Cursed']], GAMMA_NAME = [params.get('gamma'), chosen('gamma'), 'deco'].find((n) => GAMMAS[n]), GAMMA = GAMMAS[GAMMA_NAME];

const WHERE = { night: 'garden', gate: 'gate', alley: 'clocks', teal: 'hollow' };
// palettes.js as this gamma has it
export function intoPalettes(P) {
  const g = GAMMA, foe = g.foes.garden, all = { ...g.me, trouser: g.ink, soleDark: g.me.bootDark, gun: g.ink, dart: g.ui.cup, ink: g.ink, paper: g.paper, ui: { ...g.ui }, bg: g.bg, light: g.light, fill: g.fill, word: g.word, foe: foe.body, foeShade: foe.bodyShade, ivy: foe.ivy, shears: foe.tool };
  for (const [k, n] of Object.entries(WHERE)) { const p = g.places[n]; Object.assign(P[k], all, { sky: [p.sky, mix(p.sky, p.cloud, 0.35), mix(p.sky, p.cloud, 0.7)], cloud: p.cloud, far: p.far, moon: p.moon, rock: [p.rock[3], p.rock[2], p.rock[1], p.rock[0]], rim: p.lit, word: p.word || g.word }); }
  Object.assign(P.channel, all, { sky: [g.channels[0][1], g.channels[0][0], g.ink], cloud: g.ink, moon: g.ui.hp, rock: [g.channels[0][1], g.channels[0][0], g.ink, g.ink], word: g.bossWord, channels: P.channel.channels.map((c, k) => [...g.channels[k], ...c.slice(2)]) });
  Object.assign(P.cover, all, { word: g.cover.word, glow: g.cover.glow, hill: g.cover.hill }); Object.assign(P.fallen, { floor: g.fallen.floor, ink: g.ink, word: g.fallen.word, star: g.fallen.star || g.fallen.word.face });
  Object.assign(P.closed, { ink: g.ink, paper: g.paper, word: g.closed.word, skies: Object.fromEntries(Object.keys(P.closed.skies).map((k) => [k, { paints: g.closed.sky, moon: g.closed.moon, halo: g.closed.halo }])) });
}
// the shadow a thing throws on the map (hero.js), red, green, blue for a shader
export const CASTS = GAMMA.shade ? hex(GAMMA.shade).map((v) => (v / 255).toFixed(3)).join(', ') : '.02, .065, .08';
export function intoPlaces(P) { for (const n in P) { const { floor, path, grass, fog, sign } = GAMMA.places[n]; Object.assign(P[n], { floor, path, grass, fog, sign }); } }
