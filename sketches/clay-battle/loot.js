// What a beaten foe leaves (rules.js, spoils): one to three things in round places of clay, as in the pockets of the map; he may take one. They come out of
// his open hand and drop on the dark of his trousers, large, each with its name, so that his boots are clear; no title (the owner's marks, 2026-12-17: Take One struck out, an arrow from the hand to a box on his
// shins). They come last, when he has stood a moment by himself («оно должно в конце появляться только»). A tap: the thing jumps into his pocket, the others go out.
import * as THREE from '../../vendor/three/three.module.js';
import { PALETTES } from './palettes.js';
import { clayColours, HOLLOW, makeDent, makeThing } from './things.js';
import { clay } from './clay.js';
import { makeWord } from './letters.js';
import { SIZE } from './sizes.js';

const Y = 560, BREATH = 650, HAND = [116, 284],      // the middle of the places, his open palm
   // the radius of a place and the step to the next, by how many there are: one or two lie larger on his shins (the critic, 2026-12-17)
   PLACES = { 1: [64, 0], 2: [60, 140], 3: [52, 124] },
   wait = (ms) => new Promise((r) => setTimeout(r, ms));
export function makeLoot(ui, over, phone, W, lefty) {
  const colours = clayColours(PALETTES.night.ui), hollow = clay(HOLLOW, { dent: 0.3 }), names = {}; let list = [], on = false;
  let R = 52; const name = (kind, x) => names[`${kind}${x}${R}`] ||= makeWord(ui, kind[0].toUpperCase() + kind.slice(1), { from: [x - 58, Y + R + 31], to: [x + 58, Y + R + 31], cap: SIZE.label, each: 30, order: 80, glow: 0, high: 60 });
  return { get on() { return on; }, take: (k) => list[k]?.b.click(),
    async offer(kinds, play) {
      on = true; list = []; await wait(BREATH); if (!on) return null; play('loot'); const [r, STEP] = PLACES[Math.min(3, kinds.length)]; R = r; list = kinds.map((kind, k) => { const x = W / 2 + (k - (kinds.length - 1) / 2) * STEP, g = makeDent(ui, R, x, Y, hollow), thing = makeThing(kind, colours), says = name(kind, x), b = document.createElement('button'); thing.position.z = 18; g.name = `spoil ${kind}`; g.add(thing); g.scale.setScalar(0.001); b.setAttribute('aria-label', `Take the ${kind}`); Object.assign(b.style, { left: `${x - R - 6}px`, top: `${Y - R - 6}px`, width: `${2 * R + 12}px`, height: `${2 * R + 42}px`, borderRadius: '24px' }); phone.append(b); return { kind, x, g, thing, says, b, at: -k * 0.12, gone: 0, won: false }; });
      const taken = await new Promise((done) => list.forEach((q) => { setTimeout(() => { if (on) q.says.start(); }, 160 + list.indexOf(q) * 120); q.b.onclick = () => done(q); })); for (const q of list) { q.b.remove(); q.says.stop(); q.gone = 0.001; } taken.won = true; play('take', taken.kind); await wait(620); this.hide(); return taken.kind;
    },
    hide() { on = false; for (const q of list) { ui.root.remove(q.g); q.b.remove(); q.says.hide(); } list = []; },
    frame(dt, beat) {
      for (const q of list) {
        q.says.frame(dt, beat, 0); q.at = Math.min(1, q.at + dt / 0.34); const u = Math.max(0.001, q.at), pop = u < 0.6 ? u / 0.6 * 1.14 : 1.14 - (u - 0.6) / 0.4 * 0.14; if (q.gone) q.gone = Math.min(1, q.gone + dt / 0.45); const o = q.gone;
        q.g.scale.setScalar(Math.max(0.001, pop * (q.won ? 1 + Math.sin(Math.min(1, o * 2) * Math.PI) * 0.3 : 1 - o))); const way = 1 - (1 - u) ** 2, hx = lefty ? W - HAND[0] : HAND[0]; q.g.position.x = hx + (q.x - hx) * way; q.g.position.y = -(HAND[1] + (Y - HAND[1]) * u * u) - (q.won ? o ** 3 * 300 - Math.sin(Math.min(1, o * 1.3) * Math.PI) * 70 : 0); q.thing.scale.setScalar(1.45 * R / 52); q.thing.rotation.set(0.1, -0.2 + Math.sin(beat * 0.12 + q.x) * 0.35, 0.06);
      }
    } };
}
