// THE TELEVISION TELLS OF HIS HEALTH (the owner, 2026-12-24: «когда бой идет, если в тебя попали, тоже можно сначала показывать картинку, какую-то особенную нарисовать, где конкретно этот персонаж какое-то
// увечье главному герою нанес, а следом показывать типа короткую анимацию, сколько отнялось от здоровья»). In a fight, when a blow has landed: the picture of what this very foe did to him, then his heart running out
// round the number that was taken, then what the set was asked for meanwhile. What is LEFT is never said here, the leaves under the set say it (the owner, 2026-12-25: «убирай повтор здоровья на телевизоре»).
// IN DEVELOPMENT, behind a switch: ?harm=1, on the map's page or the fight's. Without it nothing of this is made or read.
// It has no clock and no list of its own: channels are turned by the page's `show`, and the heart moves by the page's frame. The list of the gags: docs/rounds/2026-12-24/telly.md.
import * as THREE from '../../vendor/three/three.module.js';
import { CEL, here, load } from './cel.js';
import { askPicture } from './ask.js';
import { heartShape } from './clay.js';
import { asks } from './frames.js';
import { GAMMA, mix } from './gamma.js';
import { FULL } from './rules.js';
import { lift } from './dye.js';

export const HARM = asks('harm').some((v) => v !== '0');
// ms. The picture; then the heart with the number that was taken: `says`, it stands; `drains`, the heart runs out behind it, a point at a time; `stays`, it is empty as far as it goes. Together 1.5 s;
// he may press again after 0.32 s all the same (battle.js FREE.struck), the set goes on by itself. guess: the numbers, till the owner has played it
export const TIME = { picture: 640, says: 340, drains: 380, stays: 140 };
const HEART = 'heart', DAZED = 'me-dizzy';      // DAZED: the face of a foe who has no picture yet
// A foe's picture, 420 by 310, painted (docs/rounds/2026-12-24/telly/prompts.py) and sorted into a few stand-in paints far from each other (telly/paint.py); here is the role each plays in a colouring (gamma.js).
// `tool`: what he did it with; `second`: another thing of his, where there is one
export const painted = (tool, second = tool) => [['#0b0a0a', (g) => g.ink], ['#ffffff', () => '#ffffff'], ['#fb1808', (g) => g.bg[1]], ['#c08a30', (g) => g.me.coat], ['#6a2878', (g) => g.me.coatShade], ['#28a8e8', tool], ['#0f5a78', (g) => mix(tool(g), g.ink, 0.45)], ['#38c848', second], ['#0c5a18', (g) => mix(second(g), g.ink, 0.45)]];
// Picked by the owner on sheets 1118 and 1121 (2026-12-26). Whoever comes next and has none here is told with the dizzy face
const his = (who, n) => (g) => g.foes[who][n];
export const PICTURES = {
  garden: painted(his('garden', 'tool')), gate: painted(his('gate', 'metal')), clocks: painted(his('clocks', 'feather')), hollow: painted(his('hollow', 'cap')),
  movers: painted(his('movers', 'cream')), sleepwalker: painted(his('sleepwalker', 'pad')), toads: painted(his('toads', 'blue2'), his('toads', 'yellow2')), angler: painted(his('angler', 'grey')), nurse: painted(his('nurse', 'grey4')),
  dentist: painted(his('dentist', 'grey2')), closet: painted(his('closet', 'brown2')), moon: painted(his('moon', 'yellow')), judge: painted(his('judge', 'brown2')), set: painted((g) => g.me.steel),
};
// The last fight: the set is the foe and its glass is its face. The picture comes on it whole, the number does not (the star over him and the leaves under his heart say it), and the grin comes back at once
const ITSELF = 'set', GRIN = 900;

// The heart on a card as large as the glass: how full it is, a pale slice where something was taken, a number in the hand of the painted figures (../cel-battle/art/d0…d9). Drawn anew only when it has changed.
const W = 224, H = 176, MID = [112, 90];
function makeHeart(figures) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), g = GAMMA, map = new THREE.CanvasTexture(c), own = document.createElement('canvas'), y = own.getContext('2d'); c.width = own.width = W; c.height = own.height = H; let was = '';
  const [red, pale, ink, ground] = [g.ui.heart || g.ui.cup, g.ui.hp, g.ink, g.bg[2]], hollow = mix(red, ink, 0.72), slice = mix(red, '#ffffff', 0.6), TOP = -66, FOOT = 72;
  // the clay heart's own outline (clay.js), as wide as the glass allows
  const line = heartShape().getPoints(20), shape = () => { x.beginPath(); for (const [k, q] of line.entries()) x[k ? 'lineTo' : 'moveTo'](q.x * 6.4, 1 - q.y * 5.7); x.closePath(); };
  // a number: the painted figures are black, so the pale face is the same sheet dyed, over the black one laid round it
  const dyed = (img, colour) => { y.globalCompositeOperation = 'copy'; y.drawImage(img, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = colour; y.fillRect(0, 0, W, H); return own; };
  const number = (text) => {
    const h = 88, gap = 7, parts = [...text].map((q) => (q === '-' ? { w: 40 } : { img: figures[q], w: figures[q].width * h / figures[q].height })), wide = parts.reduce((a, q) => a + q.w + gap, -gap); let at = -wide / 2;
    for (const q of parts) { q.x = at; at += q.w + gap; }
    for (const [colour, round] of [[ink, 9], [pale, 0]]) for (const q of parts) for (let k = 0; k < (round ? 16 : 1); k++) {
      const a = k / 16 * Math.PI * 2, dx = q.x + Math.cos(a) * round, dy = -h / 2 - 2 + Math.sin(a) * round; if (q.img) { if (!k) dyed(q.img, colour); x.drawImage(own, 0, 0, q.img.width, q.img.height, dx, dy, q.w, h); } else { x.fillStyle = colour; x.fillRect(dx, -11 + Math.sin(a) * round, q.w, 18); }
    }
  };
  return { map,
    // `full`: how much is in it, `pale`: how much was, the slice between them is pale; `big`: the beat; `lean`: it is shaken
    draw({ text, full, from = full, big = 1, lean = 0 }) {
      const key = [text, full.toFixed(2), from.toFixed(2), big, lean].join(); if (key === was) return; was = key; const level = (v) => FOOT - (FOOT - TOP) * Math.max(0, Math.min(1, v / FULL));
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = ground; x.fillRect(0, 0, W, H); x.translate(...MID); x.rotate(lean); x.scale(big, big);
      x.save(); shape(); x.clip(); x.fillStyle = hollow; x.fillRect(-W, -H, W * 2, H * 2); x.fillStyle = slice; x.fillRect(-W, level(from), W * 2, H * 2); x.fillStyle = red; x.fillRect(-W, level(full), W * 2, H * 2); x.restore();
      // the line is thick below and at the right, as the brush leaves it
      shape(); x.lineJoin = 'round'; x.strokeStyle = ink; x.lineWidth = 11; x.stroke(); x.save(); x.translate(3, 3); shape(); x.lineWidth = 7; x.stroke(); x.restore(); number(text); map.needsUpdate = true;
    } };
}

// `tv`: tv.js. `calm`: whoever asked for less motion sees the picture and what was taken, each standing still.
export async function makeTelly(tv, { calm }) {
  const figures = Object.fromEntries(await Promise.all([...'0123456789'].map(async (d) => [d, (await askPicture(here(`${CEL}d${d}.webp`))).image]))), heart = makeHeart(figures), asked = {}; tv.maps[HEART] = heart.map; tv.own.add(HEART);
  let plain = null, on = false, turn = 0, later = null, owed = 0, now = null;
  const api = {
    get on() { return on; }, get now() { return now; },
    // `show` with this put before it: while a blow is told, whatever else the set is asked for waits, and the last of it is shown after
    guard(show) { plain = show; return (...list) => { if (on) { later = list; return Promise.resolve(); } return plain(...list); }; },
    // a new fight: whatever was being told is over, and this foe's picture is read
    ready(id) { api.cut(); owed = 0; const p = PICTURES[id]; if (p) asked[id] ||= load(`art/tv-harm-${id}.webp`, false, true).then((t) => { tv.maps[`harm-${id}`] = lift(t, p); tv.own.add(`harm-${id}`); }, () => { delete asked[id]; }); return asked[id]; },
    // the blow of `id` has landed: he had `had`, `left` is left. What was cut short before (a second blow at once, `owed`) is told together with this one; a blow that took nothing has its picture and no number
    async blow(id, had, left) {
      const mine = ++turn, name = tv.maps[`harm-${id}`] ? `harm-${id}` : DAZED, self = id === ITSELF; on = true; later = self ? [['foe-grin', GRIN], ['me']] : null; now = { from: Math.min(FULL, had + owed), to: left, t: 0 }; owed = 0; draw();
      await plain([name, TIME.picture], ...(now.from > left && !self ? [[HEART, TIME.says + TIME.drains + TIME.stays]] : [])); if (mine !== turn) return; on = false; const list = later || [['me']]; later = null; plain(...list);
    },
    // the foe draws back again: his warning goes before the story. What nobody could read yet goes into the next number; what stood there long enough does not come twice
    cut() { if (!on) return; turn++; on = false; later = null; if (now.t < TIME.says / 2) owed = now.from - now.to; },
    // once a frame. Answers whether the set tells something now: then its signal does not slip
    frame(dt) { const seen = tv.mat.uniforms.map.value === heart.map; tv.snow.material.uniforms.clear.value = seen || on ? 1 : 0; if (seen) { now.t += dt * 1000; draw(); } return seen || on; },
  };
  function draw() {
    const { from, to, t } = now, lost = from - to, gone = calm || t < TIME.says ? 0 : Math.min(lost, Math.floor((t - TIME.says) / TIME.drains * lost) + 1);
    heart.draw({ text: `-${lost}`, full: to, from: from - gone, big: calm || t > 83 ? 1 : 1.12, lean: gone && gone < lost ? (gone % 2 ? 0.05 : -0.05) : 0 });
  }
  return api;
}
