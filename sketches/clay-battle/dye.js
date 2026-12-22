// A painted sheet repainted for a gamma (gamma.js) once, when it is read. Every sheet is flat: a handful of paints were measured on it (k-means, docs/concept/colour/README.md), each plays a role;
// a pixel takes the role's paint by how near it lies to each of them, as in the material of cel.js.
// SKY, SLEUTH…: the painted colour, and the role it plays: g, the gamma; p, the place.
import { GAMMA, mix } from './gamma.js';
import { askData } from './ask.js';

const me = (n) => (g) => g.me[n], at = (n, k) => (g, p) => (k === undefined ? p[n] : p[n][k]), ink = (g) => g.ink, foe = (who, n) => (g) => g.foes[who][n], stand = (n) => (g) => g.stands[n], ui = (n) => (g) => g.ui[n], half = (a, b, t = 0.5) => (g, p) => mix(a(g, p), b(g, p), t);
const SLEUTH = [['#0c0a14', ink], ['#d5ad77', me('coat')], ['#9d7e63', me('hat')], ['#5d3a39', me('coatShade')], ['#744a3e', me('boot')], ['#2e1c23', me('bootDark')], ['#f8f1de', me('glove')], ['#f4f8fc', me('steel')], ['#93a1be', me('steelDark')], ['#c6323b', me('lining')], ['#7a1a2a', me('liningShade')], ['#463a5a', me('fold')], ['#61528f', me('fold')], ['#dca23e', me('sole')]];
const GUN = [['#0c0b14', ink], ['#c3cdde', me('steel')], ['#aab7cc', half(me('steel'), me('steelDark'), 0.45)], ['#7a869f', me('steelDark')], ['#4c5262', half(me('steelDark'), ink)], ['#744940', me('boot')], ['#503330', me('bootDark')]];
// each foe twice: as the painter drew him, and as scenes.js lifts him; the same roles in the same order
const FOES = {
  garden: { role: ['body', 'body', 'bodyShade', 'black', 'ivy', 'ivy', 'tool', 'glove', 'lens', 'tooth'], raw: ['#615a42', '#4d4837', '#2f2a1f', '#0b0b0a', '#2a431c', '#1c2a17', '#7a4a32', '#dad7d1', '#b9d8dc', '#efe2bd'], lifted: ['#86a23c', '#86a23c', '#41602f', '#121d3e', '#1f7a5a', '#1f7a5a', '#c8ccd2', '#f6eeda', '#cfeef0', '#f6ecc8'] },
  gate: { role: ['cloak', 'dark', 'black', 'bone', 'nose', 'wood', 'metal', 'flame', 'fire', 'white'], raw: ['#3b4e4c', '#222222', '#090908', '#e2d0ba', '#bc7866', '#775841', '#5b5349', '#f7c331', '#e07a1c', '#ffffff'], lifted: ['#3d8a80', '#332a40', '#1d182a', '#f7ead2', '#ee7f92', '#a5683c', '#8089a0', '#ffd23c', '#f08a24', '#ffffff'] },
  clocks: { role: ['case', 'caseShade', 'feather', 'featherShade', 'beak', 'black', 'face', 'metal', 'white'], raw: ['#595364', '#393237', '#a26c68', '#6b4040', '#755e4d', '#08070a', '#e3d5c4', '#7a787f', '#ffffff'], lifted: ['#5f6ea6', '#2c2744', '#d4525a', '#8c2f42', '#c08a3e', '#20151f', '#e2d29c', '#bcc8d8', '#ffffff'] },
  hollow: { role: ['cap', 'dress', 'black', 'skin', 'skinShade', 'lip', 'gold', 'white'], raw: ['#80183c', '#352e30', '#060605', '#e6dacf', '#dbc8bb', '#7a1218', '#c9982f', '#ffffff'], lifted: ['#c22a64', '#553a6c', '#0c2730', '#f8ecd8', '#f3dcc0', '#b01c30', '#f2bd3c', '#ffffff'] },
};
const SAME = { white: '#fffef8', lens: '#d6f2f0', flame: '#ffd23c', fire: '#f08a24' }, paintOf = (who, n) => (g) => g.foes[who][n] || (n === 'glove' || n === 'tooth' ? g.me.glove : SAME[n]), asIs = (who, how) => FOES[who][how].map((c, k) => [c, paintOf(who, FOES[who].role[k])]);
// scenes.js: how the fight lifts a foe's own paints
export function relift(S) { for (const who in FOES) S[who].foe.lift = FOES[who].raw.map((c, k) => [c, paintOf(who, FOES[who].role[k])(GAMMA)]); }

const SKY = { garden: ['#1c4d98', '#0c142a', '#eaefa6'], gate: ['#5b527b', '#1b1724', '#f0cd8d'], clocks: ['#c7b03f', '#211018', '#f4eeca'], hollow: ['#148790', '#033139', '#f2e4c3'] }, sky = (n) => SKY[n].map((c, k) => [c, at(['sky', 'cloud', 'moon'][k])]);
const FAR = {
  garden: [['#0b152b', at('far')], ['#101e3c', at('far')], ['#1a3261', at('farLight')], ['#204886', half(at('farLight'), at('sky'))]],
  gate: [['#1b1725', at('far')], ['#2b253c', half(at('far'), at('farLight'), 0.4)], ['#403a58', at('farLight')], ['#585076', at('sky')]],
  clocks: [['#130e18', half(at('far'), ink)], ['#241c2d', at('far')], ['#312a3d', half(at('far'), at('farLight'), 0.4)], ['#c7b03f', at('window')], ['#968762', half(at('far'), at('window'), 0.6)], ['#cfc4a8', at('moon')]],
  hollow: [['#042f37', at('far')], ['#04404a', half(at('far'), at('farLight'), 0.35)], ['#075661', at('farLight')], ['#15828c', at('sky')], ['#e8e2c8', at('moon')], ['#d8a840', at('window')]],
};
const GROUND = {
  garden: [['#04060c', ink], ['#101321', at('rock', 0)], ['#242846', at('rock', 1)], ['#373a5e', at('rock', 2)], ['#515076', at('rock', 3)], ['#bdcc6a', at('lit')], ['#97a26d', half(at('lit'), at('grass'))], ['#374731', at('grass')], ['#55702e', at('grass')]],
  gate: [['#080201', ink], ['#1a1210', at('rock', 0)], ['#322726', at('rock', 1)], ['#524234', at('rock', 2)], ['#6d574c', half(at('rock', 2), at('rock', 3))], ['#745e51', at('rock', 3)], ['#ecc278', at('lit')], ['#ac8f62', half(at('lit'), at('rock', 3))]],
  clocks: [['#0e0b12', ink], ['#1b1727', at('rock', 0)], ['#2a2740', at('rock', 1)], ['#3a3a5a', at('rock', 2)], ['#47496b', half(at('rock', 2), at('rock', 3), 0.6)], ['#696670', at('rock', 3)], ['#b3c0d3', at('lit')], ['#8a93ab', half(at('lit'), at('rock', 3), 0.35)], ['#5a2c20', stand('rust')], ['#361e19', stand('rustDark')], ['#d8ceb4', ui('hp')]],
  hollow: [['#030c10', ink], ['#0d2024', at('rock', 0)], ['#14282c', at('rock', 1)], ['#1b3e43', at('rock', 2)], ['#2b4c4d', at('rock', 3)], ['#eee0bd', at('lit')], ['#a2a591', half(at('lit'), at('rock', 3), 0.35)], ['#48423b', stand('root')], ['#302a28', half(stand('root'), ink)], ['#b03048', stand('cap')], ['#6f2c3d', half(stand('cap'), ink)]],
};
// the cards of the map: trees, stones, and what stands round each master
const TREE = { garden: ['#09112b', '#0b1f3f', '#1d3e81', '#b6d570', '#10383a', '#29765d'], gate: ['#191224', '#382c4b', '#483a68', '#e3c695', '#39292d', '#7b6546'], clocks: ['#1d1019', '#442b35', '#533646', '#e5e6ed', '#381f23', '#824c3a'], hollow: ['#071a21', '#0c3c41', '#134e58', '#abeae6', '#1b5450', '#29877d'] };
const STONE = { garden: ['#191c47', '#2e347e', '#545fb0', '#b7d561', '#0e3130', '#2a745d'], gate: ['#352828', '#5a453e', '#90775e', '#ecca88', '#2a1d1a', '#786342'], clocks: ['#2a1e37', '#453a5e', '#786b93', '#dee3ed', '#3f201d', '#834c38'], hollow: ['#10323a', '#22515c', '#4d8690', '#a5e7e2', '#114145', '#28867a'] };
const grassy = [half(at('grass'), ink, 0.55), at('grass')], tree = (n) => [['#080a10', ink], ...TREE[n].map((c, k) => [c, [at('tree', 0), half(at('tree', 0), at('tree', 1)), at('tree', 1), at('edge'), ...grassy][k]])], stone = (n) => [['#090b12', ink], ...STONE[n].map((c, k) => [c, [at('stone', 0), at('stone', 1), at('stone', 2), at('edge'), ...grassy][k]])];
const HEDGE = [['#0a0e16', ink], ['#35843d', stand('hedge')], ['#255932', half(stand('hedge'), stand('hedgeDark'))], ['#10352a', stand('hedgeDark')], ['#bad264', at('edge')], ['#86a95d', half(stand('hedge'), at('edge'))], ['#5a63a9', at('stone', 2)], ['#232a5a', at('stone', 0)], ['#f4f0e0', ui('hp')]];
const GRAVE = [['#110a0f', ink], ['#2c1f26', at('stone', 0)], ['#4b3835', at('stone', 1)], ['#816845', at('stone', 2)], ['#65513b', half(at('stone', 1), at('stone', 2))], ['#ebc581', at('edge')], ['#b49767', half(at('stone', 2), at('edge'))], ['#f0962c', () => '#f08a24']];
const CLOCK = [['#120a12', ink], ['#261d30', at('stone', 0)], ['#48416a', at('stone', 1)], ['#efecd4', ui('hp')], ['#b7aaa2', half(ui('hp'), at('stone', 1))], ['#fdc743', at('window')], ['#bc5430', stand('rust')], ['#652b25', stand('rustDark')], ['#8e4532', half(stand('rust'), stand('rustDark'))]];
const ROOT = [['#0b0e14', ink], ['#0b191e', at('stone', 0)], ['#294951', at('stone', 1)], ['#406971', at('stone', 2)], ['#cf2d6a', stand('cap')], ['#742749', half(stand('cap'), ink)], ['#f3ebd4', ui('hp')], ['#e6be65', at('window')], ['#876956', stand('root')], ['#5a463c', half(stand('root'), ink, 0.45)]];
const KIND = { fir: tree, claw: tree, stoop: tree, young: tree, tower: stone, arch: stone, face: stone, boulder: stone, slab: stone, tuft: stone }, STANDS = { knight: ['garden', HEDGE], peacock: ['garden', HEDGE], runner: ['garden', HEDGE], gate: ['gate', GRAVE], grave: ['gate', GRAVE], hand: ['gate', GRAVE], clock: ['clocks', CLOCK], dial: ['clocks', CLOCK], cogs: ['clocks', CLOCK], toadstool: ['hollow', ROOT], gossips: ['hollow', ROOT], root: ['hollow', ROOT] };

const cover = (n, k) => (g) => g.cover[n][k], COVER = {
  'cover-sky': [['#3397e0', cover('sky', 0)], ['#2668c7', cover('sky', 1)], ['#224eb0', cover('sky', 2)], ['#332f93', cover('sky', 3)], ['#251d64', cover('sky', 4)], ['#0d1231', cover('sky', 5)], ['#f4f1e1', () => '#fffbe8']],
  'cover-moon': [['#dfec71', cover('moon', 0)], ['#b1c13f', cover('moon', 1)], ['#f6fbb0', cover('moon', 2)], ['#768a20', cover('moon', 3)]],
  'cover-far': [['#141b56', cover('far', 0)], ['#1c2471', cover('far', 1)], ['#293594', cover('far', 2)], ['#f4ecd0', ui('hp')], ['#f6b83c', (g) => g.places.garden.window]],
  'cover-near': [['#11133e', cover('near', 0)], ['#1c2262', cover('near', 1)]], 'cover-edge': [['#080813', cover('edge', 0)], ['#2e412c', cover('edge', 1)]],
};
// The photographs and the last picture are scenes put together from all of it. `is`: the place whose roles they take.
const all = (...l) => l.flatMap((w) => asIs(w, 'lifted')), red = ['#a92532', ui('cup')], SCENE = {
  'evidence-garden-0': ['garden', [...SLEUTH, ['#e1f282', at('moon')], ['#c7d772', half(at('moon'), at('grass'), 0.25)], ['#939a60', half(at('moon'), at('grass'), 0.55)], ['#4f513c', at('grass')], ['#393b31', half(at('grass'), ink, 0.5)], ['#e9b34d', ui('card')], ['#d9d1c2', half(ui('hp'), ink, 0.12)], ['#a5a096', half(ui('hp'), ink, 0.4)]]],
  'evidence-garden-1': ['garden', [['#0c1116', ink], ['#123b30', foe('garden', 'bodyShade')], ['#0a1c1c', half(foe('garden', 'bodyShade'), ink, 0.6)], ['#235847', foe('garden', 'ivy')], ['#7d8f3a', foe('garden', 'body')], ['#a92532', ui('cup')], ['#64312c', me('liningShade')], ['#fa6631', at('window')], ['#363e5e', at('stone', 1)], ['#27101c', me('bootDark')], ['#dfcab7', ui('hp')], ['#958b8c', ui('tv')], ['#d49877', half(ui('hp'), stand('rust'), 0.4)], ['#6d6c66', half(ui('tv'), ink, 0.3)]]],
  'evidence-garden-2': ['garden', [['#16469d', at('sky')], ['#0a152e', at('cloud')], ['#21396c', at('farLight')], ['#dce59d', at('moon')], ['#0c0e1d', ink], ['#e6e0c8', ui('hp')], ['#667b41', foe('garden', 'body')], ['#2f5663', half(foe('garden', 'bodyShade'), ink, 0.2)], ['#ac3346', ui('cup')], ['#3b3944', half(ui('tv'), ink, 0.6)], ['#7e8385', ui('tv')], ['#63504a', me('boot')]]],
  'evidence-gate-0': ['gate', [['#534776', at('sky')], ['#171525', at('cloud')], ['#2d2942', at('rock', 1)], ['#3d3753', at('rock', 2)], ['#685f78', at('rock', 3)], ['#f6cf7f', at('moon')], ['#d8ae70', at('lit')], ['#367877', foe('gate', 'cloak')], ['#ead8bb', foe('gate', 'bone')], ['#ccb8a2', half(foe('gate', 'bone'), ink, 0.15)], ['#e07080', foe('gate', 'nose')], ['#7a5a45', foe('gate', 'wood')], ['#100c18', ink], ['#b03040', ui('cup')]]],
  'evidence-gate-1': ['gate', [...SLEUTH, ['#342a55', at('rock', 2)], ['#281b2c', at('rock', 1)], ['#f59942', at('window')], ['#8d7c9e', at('rock', 3)], ['#7a6a88', half(at('rock', 3), ink, 0.2)], ['#354e5c', foe('gate', 'cloak')], ['#fbead6', ui('hp')]]],
  'evidence-gate-2': ['gate', [['#0e1325', ink], ['#141d3a', at('far')], ['#1c284c', at('rock', 1)], ['#2c437d', at('rock', 2)], ['#36508a', half(at('rock', 2), at('rock', 3))], ['#4267a9', at('sky')], ['#5688d8', half(at('sky'), at('lit'), 0.45)], ['#639cf0', at('lit')], ['#8ad0fb', at('lit')], ['#d7cab5', ui('hp')], ['#b4abaf', half(ui('hp'), at('sky'), 0.3)], ['#614445', me('boot')], ['#be8a47', ui('card')]]],
  'evidence-hollow-0': ['clocks', [...SLEUTH, ['#cdbd4b', at('sky')], ['#c6b448', at('sky')], ['#9f8958', half(at('sky'), ink, 0.35)], ['#161218', ink], ['#5b546c', at('rock', 3)], ['#3b333f', at('rock', 1)], ['#b13f46', foe('clocks', 'feather')], ['#4d475d', at('rock', 2)]]],
  'evidence-hollow-1': ['hollow', [['#120d1a', ink], ['#1c0e20', at('cloud')], ['#c21e6b', at('sky')], ['#952058', half(at('sky'), at('cloud'), 0.35)], ['#5c1545', half(at('sky'), at('cloud'), 0.65)], ['#fae9cc', at('moon')], ['#d5bda8', half(at('moon'), ink, 0.2)], ['#3b7c77', foe('gate', 'cloak')], ['#674186', foe('hollow', 'dress')], ['#654353', at('rock', 2)], ['#321831', at('rock', 0)], ['#7f5a64', at('rock', 3)], ['#8a4a30', me('boot')], ['#e02020', ui('cup')]]],
  'evidence-hollow-2': ['hollow', [['#070b13', ink], ['#051725', at('cloud')], ['#0c2233', at('rock', 0)], ['#1f3341', at('rock', 1)], ['#164863', half(at('sky'), at('cloud'), 0.4)], ['#0a5f77', at('sky')], ['#60737e', at('rock', 3)], ['#c8cac5', ui('hp')], ['#96abab', half(ui('hp'), at('sky'), 0.4)], ['#6b8b44', foe('garden', 'body')], ['#a1414f', foe('clocks', 'feather')], ['#1f6a64', foe('gate', 'cloak')], ['#5a3f70', foe('hollow', 'dress')], ['#e8c050', at('window')]]],
  portrait: ['garden', [['#0b0a0d', ink], ['#251c39', (g) => g.channels[0][0]], ['#3e3158', (g) => g.channels[0][1]], ['#64428a', (g) => g.places.gate.sky], ['#6a6276', half(ui('tv'), ink, 0.3)], ['#a8a0ac', ui('tv')], ['#f0e6cf', ui('hp')], ['#e0f19a', at('moon')], ['#439145', (g) => g.foes.garden.ivy], ['#d6d674', ui('card')], ['#ba393e', ui('cup')], ['#bd3d95', foe('hollow', 'cap')], ['#b370ba', half(foe('hollow', 'cap'), ui('tv'), 0.4)], ['#3c9aa8', foe('gate', 'cloak')], ['#3c4f92', (g) => g.places.garden.sky]]],
  'final-heap': ['garden', [...all('garden', 'gate', 'clocks', 'hollow'), ['#0f0e1c', ink], ['#202336', at('rock', 1)], ['#3f4267', at('rock', 2)], ['#5a5767', at('rock', 3)], ['#1a363b', foe('garden', 'bodyShade')], ['#5b772f', foe('garden', 'body')], ['#942746', foe('hollow', 'cap')], ['#1f6561', foe('gate', 'cloak')], ['#322d4a', foe('hollow', 'dress')], ['#f3d676', at('moon')], ['#b08b6d', me('hat')], ['#877a73', ui('tv')]]],
  'final-sleuth': ['garden', [...SLEUTH, ['#98939d', ui('tv')], ['#e6dcc5', ui('hp')], ['#ed777b', foe('gate', 'nose')], ['#24458f', at('sky')], ['#5a6365', half(ui('tv'), ink, 0.4)], ['#c8b848', (g) => g.places.clocks.sky]]],
};
const BARS = [['#0c0a11', ink], ['#f7f4e4', ui('hp')], ['#3c4f92', (g) => g.bg[2]], ['#51994c', foe('garden', 'ivy')], ['#d5c84e', ui('card')], ['#cd3b33', ui('cup')], ['#34a5af', foe('gate', 'cloak')], ['#ae4188', foe('hollow', 'cap')]];

// which table a sheet is repainted by: [roles, place]
function tableOf(path) {
  const n = path.split('/').at(-1).replace('.webp', ''), [a, b] = n.split('-'); if (n === 'sleuth-gun') return [GUN]; if (a === 'sleuth' || n === 'cover-sleuth') return [SLEUTH]; if (COVER[n]) return [COVER[n]]; if (SCENE[n]) return [SCENE[n][1], SCENE[n][0]];
  if (SKY[a] && ['open', 'low', 'sky', 'moon'].includes(b)) return [sky(a), a]; if (SKY[a] && b === 'far') return [FAR[a], a]; if (SKY[a] && b === 'ground') return [GROUND[a], a];
  if (a === 'tv') { const w = { cuckoo: 'clocks', mole: 'gate', madame: 'hollow', foe: 'garden' }[b]; if (b === 'set') return [BARS]; if (w && b !== 'foe') return [[...asIs(w, 'raw'), ['#fdc404', (g) => g.bg[0]]]]; }
  return null;
}

// ---------- one table, made fast: 64 steps a channel, each worked out when it is first asked for ----------
const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)), key = (r, g, b) => { const y = 0.299 * r + 0.587 * g + 0.114 * b; return [y, (r - y) * 1.7, (b - y) * 1.7]; };
function makeLook(roles, where) {
  const p = GAMMA.places[where], from = roles.map(([c]) => key(...rgb(c).map((v) => v / 255))), to = roles.map(([, f]) => rgb(f(GAMMA, p))), lut = new Int32Array(64 ** 3).fill(-1);
  return (r, g, b) => { const n = (r >> 2) << 12 | (g >> 2) << 6 | b >> 2; if (lut[n] >= 0) return lut[n]; const k = key(((r >> 2) + 0.5) / 64, ((g >> 2) + 0.5) / 64, ((b >> 2) + 0.5) / 64), s = [0, 0, 0]; let w = 0;
    for (let i = 0; i < from.length; i++) { const f = from[i], d = (k[0] - f[0]) ** 2 + (k[1] - f[1]) ** 2 + (k[2] - f[2]) ** 2, q = 1 / (d + 2e-4) ** 2.6; w += q; for (let c = 0; c < 3; c++) s[c] += to[i][c] * q; } return lut[n] = Math.round(s[0] / w) << 16 | Math.round(s[1] / w) << 8 | Math.round(s[2] / w); };
}
function repaint(d, W, look, [x, y, w, h]) { for (let j = y; j < y + h; j++) for (let i = x, k = (j * W + x) * 4; i < x + w; i++, k += 4) if (d[k + 3]) { const c = look(d[k], d[k + 1], d[k + 2]); d[k] = c >> 16; d[k + 1] = c >> 8 & 255; d[k + 2] = c & 255; } }
// A foe's sheet lifted into the gamma here, as the material would do it while drawing (cel.js), so that more can be baked over it (glue.js).
// The material swaps the roles after the card has shrunk the sheet to the screen, so a thin light (teeth between dark gaps) snaps to a light role;
// swapped first and shrunk after, it would come out greyer. So the sheet is shrunk to `wide` pixels first, as the screen shows it.
export function lift(t, roles, wide) {
  const img = t.image, W = wide && img.width > wide ? Math.round(wide) : img.width, H = Math.round(img.height * W / img.width), c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, W, H);
  const px = x.getImageData(0, 0, W, H); repaint(px.data, W, makeLook(roles), [0, 0, W, H]); x.putImageData(px, 0, 0); t.image = c; t.needsUpdate = true; return t;
}
let atlas = null;
export async function dye(t, path) {
  const n = path.split('/').at(-1), many = n === 'props.webp' || n === 'foes.webp', one = many ? null : tableOf(path); if (!many && !one) return t;
  const { image } = t, c = document.createElement('canvas'), W = c.width = image.width, H = c.height = image.height, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(image, 0, 0); const px = x.getImageData(0, 0, W, H);
  if (one) repaint(px.data, W, makeLook(...one), [0, 0, W, H]); else {
    atlas ||= await askData(new URL('../cel-walk/atlas.json', import.meta.url).href); const looks = {}, get = (k, f) => looks[k] ||= f();
    if (n === 'foes.webp') for (const [who, box] of Object.entries(atlas.foes.cells)) repaint(px.data, W, makeLook(asIs(who, 'lifted')), box); else for (const [name, box] of Object.entries(atlas.props.cells)) { const [kind, where] = name.split('.'); repaint(px.data, W, where ? get(`${KIND[kind] === tree}${where}`, () => makeLook(KIND[kind](where), where)) : get(STANDS[name][1][1][0] + STANDS[name][0], () => makeLook(STANDS[name][1], STANDS[name][0])), box); }
  }
  x.putImageData(px, 0, 0); t.image = c; t.needsUpdate = true; return t;
}
