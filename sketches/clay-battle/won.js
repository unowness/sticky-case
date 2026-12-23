// The run is won (the owner, 2026-12-17: «должно быть крутое настроение, как кей-арт, только еще круче … за ним куча врагов разбитых. И в руке, которую
// он протягивает, веер из фотографий. И некоторые из них сыпятся на пол»). Two painted layers (cut_final.py) before a torn sky with a great moon: the
// heap of everybody he beat, and he on the television, the nine pictures of the run in his hand. Some slip out of the fan and flutter to the ground.
import * as THREE from '../../vendor/three/three.module.js';
import { load, paintable } from './cel.js';
import { skyOf } from './fallen.js';
import { dyeWords, makeWord } from './letters.js';
import { HEAD, SIZE, along } from './sizes.js';
import { PALETTES } from './palettes.js';
import { CARD, SEEN } from '../cel-walk/photo.js';

const PAL = PALETTES.closed, NIGHT = new URLSearchParams(location.search).get('sky'), SKY = PAL.skies[NIGHT] || PAL.skies.torn;
export const posters = ['sky', PAL.skies[NIGHT] ? NIGHT : 'torn', [['torn', 'POSTER: NIGHT'], ['rays', 'POSTER: RAYS'], ['hot', 'POSTER: HOT']]];
const HIM = [30.6, 848, 704], HEAP = [-108, 884, 612], MOON = [214, 236, 152];      // the left side, the foot and the height (the heap: the width) of a layer; the middle of the moon and its radius; points
const HAND = [44, 372, 250, 404], FLOOR = [[-4, 800], [24, 842], [392, 792], [372, 840], [6, 838], [396, 838], [120, 864], [286, 866], [204, 870]];      // where pictures slip out of the fan; where they come to lie: beside the television, never on its face
const UNDER = [178, 171, 381, 156], AGAIN = [110, 565, 310, 551];      // the row under the title, as under a name in a fight; the line to press lies on him, as on the cover
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), back = (u, k = 1.9) => 1 + (k + 1) * (u - 1) ** 3 + k * (u - 1) ** 2;

// `shots`: the pictures of the nine pieces of evidence
export async function makeWon(W, H, shots, calm = false) {
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(0, W, 0, -H, -200, 200), root = new THREE.Group(); scene.add(root); scene.background = new THREE.Color(SKY.paints[0]);
  const flat = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, side: THREE.DoubleSide, ...o }), air = new THREE.Group(); root.add(air); let skin = null, beams = null;
  if (SKY.rays) { beams = new THREE.Group(); beams.position.set(MOON[0], -MOON[1], 0); air.add(beams); const n = 13, s = Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2, b = a + Math.PI / n; return new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(Math.cos(a) * 1000, Math.sin(a) * 1000), new THREE.Vector2(Math.cos(b) * 1000, Math.sin(b) * 1000)]); }), m = new THREE.Mesh(new THREE.ShapeGeometry(s), flat({ color: SKY.paints[1] })); m.renderOrder = 1; beams.add(m); }
  else { const { map, ratio } = await skyOf(...SKY.paints), w = 700, m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * ratio), flat({ map })); skin = map; m.position.set(W / 2, 10 - w * ratio / 2, 0); m.renderOrder = 0; air.add(m); }
  const disc = (r, c, order) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 56), flat({ color: c })); m.position.set(MOON[0], -MOON[1], 0); m.renderOrder = order; root.add(m); return m; }, halo = disc(MOON[2] + 18, SKY.halo, 2), moon = disc(MOON[2], SKY.moon, 3);
  // the two layers: they stand on their feet, the line boils, his coat goes in the wind
  const layer = (map, x, foot, w, order, o) => { const h = w * map.image.height / map.image.width, geo = new THREE.PlaneGeometry(w, h, 10, 13).translate(0, h / 2, 0), mat = paintable(map, [], o), m = new THREE.Mesh(geo, mat); m.renderOrder = order; m.userData = { x: x + w / 2, y: foot }; root.add(m); return m; };
  const [heapMap, himMap] = await Promise.all(['art/final-heap.webp', 'art/final-sleuth.webp'].map((f) => load(f))), heap = layer(heapMap, HEAP[0], HEAP[1], HEAP[2], 10, { boil: 1.6 }), him = layer(himMap, HIM[0], HIM[1], HIM[2] * himMap.image.width / himMap.image.height, 30, { boil: 1.2, flap: 4, coat: 1 }); heap.name = 'heap'; him.name = 'sleuth on the television'; moon.name = 'moon';
  // the photographs that fall: a card with its picture, and its dark back in the same pale border, or nobody reads it as a photograph
  const [cardFace, cardRear] = await Promise.all(['front', 'back'].map((n) => load(`../cel-walk/art/photo-${n}.webp`)));      // the card of photo.js, an ink line round it
  const card = (im) => { const n = document.createElement('canvas'); n.width = 250; n.height = 296; const x = n.getContext('2d'), whole = [10, 10, 230, 276], part = whole[2] / CARD[0], seen = [whole[0] + SEEN[0] * part - 2, whole[1] + SEEN[1] * part - 2, SEEN[2] * part + 4, SEEN[2] * part + 4]; for (let k = 0; k < 12; k++) x.drawImage(cardRear.image, whole[0] + Math.cos(k * 0.524) * 7, whole[1] + Math.sin(k * 0.524) * 7, whole[2], whole[3]); x.globalCompositeOperation = 'source-in'; x.fillStyle = PAL.ink; x.fillRect(0, 0, 250, 296); x.globalCompositeOperation = 'source-over'; x.drawImage(im || cardRear.image, ...seen); x.drawImage(cardFace.image, ...whole); const t = new THREE.CanvasTexture(n); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
  const rear = card(null), faces = shots.map(card), falling = Array.from({ length: 14 }, (_, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.184), flat({ map: faces[k * 4 % 9] })); m.visible = false; m.renderOrder = 34 + k; root.add(m); return { m, map: faces[k * 4 % 9], t: -1, n: 0 }; });
  const drop = (f, k) => { const u = (k * 0.37 + f.n * 0.21) % 1, [x, y] = FLOOR[(k + f.n * 4) % FLOOR.length]; Object.assign(f, { t: 0, from: [HAND[0] + (HAND[2] - HAND[0]) * u, HAND[1] + (HAND[3] - HAND[1]) * u], to: [x, y], size: 46 + (k * 17 % 5) * 6, spin: (k % 2 ? 1 : -1) * (1.2 + k % 3), long: 2.1 + (k % 4) * 0.28, way: k % 2 ? 1 : -1, rest: (k * 47 % 60 - 30) / 40 }); f.n++; };
  // twelve drawings a second, as everything painted goes
  function photographs(s) {
    falling.forEach((f, k) => {
      if (!calm && s < 1.3 + k * 0.85) { f.m.visible = false; return; } if (f.t < 0 || f.t > 11.9) { drop(f, k); if (calm) f.t = f.long; } if (!calm) f.t += 1 / 12; const u = Math.min(1, f.t / f.long), { m } = f; m.visible = true;
      // out of the hand with a little hop, from side to side as paper falls, then it lies; it is taken away only under the next one
      const sway = Math.sin(f.t * 4.2 + k) * 26 * (1 - u) * Math.min(1, u * 5), y = f.from[1] + (f.to[1] - f.from[1]) * (u * u * 0.55 + u * 0.45) - Math.sin(Math.min(1, u * 4) * Math.PI) * 26, turn = Math.cos(f.t * 5.2 * f.way + k), lies = u >= 1; m.material.map = !lies && turn < 0 ? rear : f.map;
      m.position.set(f.from[0] + (f.to[0] - f.from[0]) * u + sway, -y, 0); m.scale.set(f.size * (lies ? 1.05 : 0.25 + 0.75 * Math.abs(turn)), f.size * (lies ? 0.62 : 1), 1); m.rotation.z = lies ? f.rest : f.rest + f.spin * (1 - u);
    });
  }
  const behind = { root }, write = (t, at, step, o) => makeWord(behind, t, { ...along(at), cap: SIZE[step], each: 55, ...o });
  // the title stands before the crown of his hat: behind it the L was read as an I
  const first = write('Case Closed!', HEAD, 'word', { order: 46, burst: 2.4 }), again = write('Play Again', AGAIN, 'line', { order: 60 }), times = {}; let right = null, on = false, t = 0, struck = 0, was = -1;
  for (const m of [heap, him]) m.material.userData.paint(PAL);
  return { scene, camera, PAL, get on() { return on; }, at(v) { t = v; },
    // gives back 'again' when Play Again was pressed; a tap anywhere else leads to the first page
    async show(time, play = () => {}) {
      dyeWords(PAL); t = 0; struck = 0; on = true; for (const f of falling) Object.assign(f, { t: -1, n: 0 }); right = times[time] ||= write(`Time ${time}`, UNDER, 'label', { align: 1, order: 24, each: 70 });
      await wait(420); play('fall', 'set'); await wait(420); play('pose'); struck = 1; await wait(260); first.start(); play('crit'); await wait(850); right.start(); play('done');
      let enough = ''; const tap = (e) => { const r = document.querySelector('.phone').getBoundingClientRect(), y = (e.clientY - r.top) / r.height * H; enough = Math.abs(y - 543) < 40 ? 'again' : 'menu'; }; await wait(900); again.start(); play('word', 'again'); addEventListener('pointerdown', tap, { once: true }); addEventListener('keydown', tap, { once: true }); for (let k = 0; k < 1500 && !enough; k++) await wait(60); removeEventListener('pointerdown', tap); removeEventListener('keydown', tap); play('menu'); return enough;
    },
    hide() { on = false; for (const q of [first, again, right]) q?.hide(); right = null; },
    frame(dt, beat) {
      if (!on) return; t += dt; struck *= Math.exp(-dt * 7); for (const q of [first, again, right]) q?.frame(dt, beat, calm ? 0 : 0.8);
      // the heap is thrown up from below, he lands on it; then everything breathes: the near layer more than the far one
      const a = calm ? 1 : Math.max(0, Math.min(1, (t - 0.12) / 0.42)), b = calm ? 1 : Math.max(0, Math.min(1, (t - 0.52) / 0.34)), sway = calm ? 0 : Math.sin(t * 0.55), shake = calm ? 0 : struck * 7 * Math.sin(t * 190), land = calm ? 0 : Math.sin(Math.min(1, Math.max(0, t - 0.86) / 0.3) * Math.PI) * 0.035;
      heap.position.set(heap.userData.x - sway * 4 + shake * 0.5, -heap.userData.y - (1 - back(a, 1.2)) * 640, 0); him.visible = b > 0; him.position.set(him.userData.x + sway * 3 + shake, -him.userData.y + (1 - b) ** 2 * 260, 0); him.scale.set((1 + (1 - b) * 0.45) * (1 + land), (1 + (1 - b) * 0.45) * (1 - land), 1); him.rotation.z = (1 - b) * 0.09;
      moon.position.x = halo.position.x = MOON[0] - sway * 6; if (beat === was) return; was = beat; photographs(t); if (calm) return; halo.scale.setScalar(beat % 8 < 4 ? 1.015 : 1); if (beams) beams.rotation.z = -beat * 0.014; if (skin) skin.offset.x = beat * 0.0024; heap.material.uniforms.beat.value = him.material.uniforms.beat.value = beat;
    } };
}
