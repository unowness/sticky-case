// One of three trinkets (../clay-battle/trinkets.js), at the gate of every map and before the last fight: the map steps back under the dark of the place, as
// for a photograph, and three of them come up, each in a round place of clay, as the spoils of a fight lie (loot.js), with its name painted and its rule
// typed, as the headline of a photograph is (photo.js). A tap takes one: it flies to the column under his heart (kit.js), the other two sink. No title: what
// comes up after the gate is read by itself, as the spoils are («Take One» struck out, the owner, 2026-12-17).
// They lie as a stack, three lines, the rule beside the thing («беру S1·A», the owner on sheet 1041, 2026-12-20; three across could not hold the names at the label's size).
import * as THREE from '../../vendor/three/three.module.js';
import { clay } from '../clay-battle/clay.js';
import { HOLLOW, makeDent } from '../clay-battle/things.js';
import { makeWord } from '../clay-battle/letters.js';
import { SIZE } from '../clay-battle/sizes.js';
import { trinket } from '../clay-battle/kit.js';
import { SAYS } from '../clay-battle/trinkets.js';
import { typed } from './photo.js';

// BREATH: from the gate to the first of them; STEP: from one to the next; GROW, FLY: how long one comes up, and how long the taken one flies, seconds. A third of a second, a seventh, a third and a half until the owner
// asked for quicker answers (2026-12-20). None can be taken before it is whole, so that a press meant for the page before takes nothing.
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), BREATH = 120, STEP = 0.07, GROW = 0.26, FLY = 0.34;
// `r`: the radius of a place; `at`: its middle; `name`: the line the name stands on, from, to, how it is aligned (-1 left, 0 middle); `say`: where the typed rule begins, how it is
// aligned, how many signs a line holds, its height in points; `hit`: the box a finger may press, round the place's middle. Everything of an offer lies at one depth, the glass's
// own (Z), so that a point here is a point of the screen: at three depths the clay camera spread the dents 11 % from the middle and the names 4 % (frame-critic, 2026-12-19).
// The stack stands on the axis, clear of the column he wears, every rule but the shortest in two lines.
export const Z = 4;
const L = { r: 44, at: (k) => [123, 340 + k * 122], name: ([x, y]) => [[x + 62, y - 4], [x + 242, y - 20], -1], say: ([x, y]) => [x + 62, y + 20, -1], wide: 18, pt: 16, hit: [-56, -61, 314, 122] };
export const TOP = L.at(0)[1] - L.r - 4;      // where the stack begins: what is said of a worn trinket meanwhile stands over it
// a rule in lines of at most `n` signs, broken between words; as few lines as it needs, and those as even as they can be, so that no word is left alone on the last
function lines(text, n) {
  const w = text.split(' '); if (text.length <= n) return [text]; let best = null;
  const tries = (from, left) => { if (left === 1) { const t = w.slice(from).join(' '); return t.length <= n ? [[t]] : []; } const out = []; for (let k = from + 1; k < w.length; k++) { const t = w.slice(from, k).join(' '); if (t.length > n) break; for (const rest of tries(k, left - 1)) out.push([t, ...rest]); } return out; };
  for (let m = 2; m <= 4 && !best; m++) for (const c of tries(0, m)) { const spread = Math.max(...c.map((l) => l.length)) - Math.min(...c.map((l) => l.length)); if (!best || spread < best.spread) best = { c, spread }; }
  return best ? best.c : [text];
}

// `give(button)`: how far it is pressed in (touch.js)
export function makePick(ui, phone, art, { give }) {
  const hollow = clay(HOLLOW, { dent: 0.3 }); let list = [], on = false, away = false, ink = '#f0ead2';
  return {
    get on() { return on; }, get open() { return on && list.length > 0 && !list.some((q) => q.gone); }, take: (k) => list[k]?.b.click(),
    // Settings lie over it: nothing of it can be pressed meanwhile
    rest(v) { away = v; },
    paint(p) { ink = p.paper[0]; },
    // `ids`: the three; `to`: where the one taken goes, and how large it is there (or a function of its id: the column is laid by what is drawn). Answers with its id.
    async offer(ids, play, to) {
      on = true; list = []; await wait(BREATH); if (!on) return null; play('loot');
      list = ids.map((id, k) => {
        const [x, y] = L.at(k), g = makeDent(ui, L.r, x, y, hollow), m = trinket(art, id, L.r * 1.9); g.position.z = Z; m.position.z = 20; g.add(m); g.name = `offer ${id}`; g.scale.setScalar(0.001);
        const [from, end, align] = L.name([x, y]), word = makeWord(ui, SAYS[id][0], { from, to: end, cap: SIZE.label, align, each: 30, order: 80, glow: 0, high: Z + 4 }), [sx, sy, sa] = L.say([x, y]), say = new THREE.Group();
        lines(SAYS[id][1], L.wide).forEach((t, n) => { const a = typed(t, L.pt, ink, 0.57), w = a.geometry.parameters.width; a.position.set(sx + (sa < 0 ? w / 2 : 0), -(sy + n * L.pt * 1.25), Z + 6); say.add(a); }); say.visible = false; say.name = `rule ${id}`; ui.root.add(say);
        const b = document.createElement('button'), [hx, hy, hw, hh] = L.hit; b.setAttribute('aria-label', `Take the ${SAYS[id][0]}: ${SAYS[id][1]}`); Object.assign(b.style, { left: `${x + hx}px`, top: `${y + hy}px`, width: `${hw}px`, height: `${hh}px` }); b.hidden = true; b.felt = () => play('glint'); phone.append(b);
        return { id, x, y, g, m, word, say, b, at: -k * STEP / GROW, gone: 0, won: false };
      });
      const taken = await new Promise((done) => list.forEach((q, k) => { setTimeout(() => { if (on) { q.word.start(); q.say.visible = true; } }, 90 + k * STEP * 1000); q.b.onclick = () => done(q); }));
      for (const q of list) { q.b.remove(); q.word.stop(); q.say.visible = false; q.gone = 0.001; } Object.assign(taken, { won: true, to: typeof to === 'function' ? to(taken.id) : [...to] }); play('take'); await wait(FLY * 1000 + 40); this.hide(); return taken.id;
    },
    hide() { on = false; for (const q of list) { ui.root.remove(q.g); ui.root.remove(q.say); q.b.remove(); q.word.hide(); } list = []; },
    frame(dt, beat) {
      for (const q of list) {
        q.word.frame(dt, beat, 0); q.at = Math.min(1, q.at + dt / GROW); { const no = away || q.at < 1; if (q.b.hidden !== no) q.b.hidden = no; } const u = Math.max(0.001, q.at), pop = u < 0.6 ? u / 0.6 * 1.12 : 1.12 - (u - 0.6) / 0.4 * 0.12; if (q.gone) q.gone = Math.min(1, q.gone + dt / FLY); const o = q.gone;
        if (q.won && o) {      // to its place in the column: up in an arc, smaller, then gone into the column's own one
          const [tx, ty, size] = q.to, k = o * o * (3 - 2 * o), x = q.x + (tx - q.x) * k, y = q.y + (ty - q.y) * k - Math.sin(k * Math.PI) * 60; q.g.position.set(x, -y, Z); q.g.scale.setScalar(Math.max(0.001, 1 + (size / (L.r * 1.9) - 1) * k)); q.g.children.forEach((c) => { if (c !== q.m) c.visible = o < 0.2; });
        } else { q.g.scale.setScalar(Math.max(0.001, pop * (1 - o) * (1 - 0.1 * give(q.b)))); q.g.position.set(q.x, -q.y + o * 30, Z); }
        q.m.rotation.z = Math.sin(beat * 0.12 + q.x) * 0.06;
      }
    },
  };
}
