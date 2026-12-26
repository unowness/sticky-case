// One of three trinkets (../clay-battle/trinkets.js), at the gate of every map and before the last fight: the sky of the place covers the map (back.js)
// and three of them come down, each in a round place of clay, as the spoils of a fight lie (loot.js), with its name painted and its rule
// typed, as the headline of a photograph is (photo.js). A tap takes one: it flies to the row over his pockets (kit.js), the other two sink. No title: what
// comes up after the gate is read by itself, as the spoils are («Take One» struck out, the owner, 2026-12-17).
// They lie as a stack, three lines, the rule beside the thing («беру S1·A», the owner on sheet 1041, 2026-12-20; three across could not hold the names at the label's size).
import * as THREE from '../../vendor/three/three.module.js';
import { clay } from '../clay-battle/clay.js';
import { HOLLOW, makeDent } from '../clay-battle/things.js';
import { makeWord } from '../clay-battle/letters.js';
import { COL, ROW, SIZE, stand } from '../clay-battle/sizes.js';
import { trinket } from '../clay-battle/kit.js';
import { SAYS } from '../clay-battle/trinkets.js';
import { typed } from './photo.js';
import { FLY } from './juice.js';

// BREATH: from the gate to the first of them, ms: a third of a second until the owner asked for quicker answers (2026-12-20). How they come and go: juice.js; none can be taken before it is whole, so that a press meant
// for the page before takes nothing. GLANCE: seconds between two of them that hop by themselves, in turn. What lives behind them: back.js.
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), BREATH = 120, GLANCE = 1.7;
// `r`: the radius of a place; `at`: its middle; `name`: the line the name stands on, from, to, how it is aligned (-1 left, 0 middle); `say`: where the typed rule begins, how it is
// aligned, how many signs a line holds, its height in points; `hit`: the box a finger may press, round the place's middle. Everything of an offer lies at one depth, the glass's
// own (Z), so that a point here is a point of the screen: at three depths the clay camera spread the dents 11 % from the middle and the names 4 % (frame-critic, 2026-12-19).
// The stack stands clear of the row he wears, every rule but the shortest in two lines. Its margins to the screen's two edges are even, measured on the longest names, which fill
// their line: 64 at the left from the place's rim, 63 at the right from the name's end (the owner's two boxes on a screenshot, 2026-12-21: the left was empty and the names ran to the edge;
// they were 79 and 28). Long names are drawn a little narrower for it, never smaller (letters.js).
export const Z = 4;
const X = COL.a(4), HIGH = ROW.m(9) - ROW.m(6, 7), L = { r: 42, at: (k) => [COL.m(2, 3), ROW.m(9) + (k - 1) * HIGH], name: ([, y]) => { const [a, b, c, d] = stand(4, 7, y - 11); return [[a, b], [c, d], -1]; }, say: ([, y]) => [X, y + 20, -1], wide: 18, pt: 16, hit: [-56, -HIGH / 2, 314, HIGH] };
export const TOP = L.at(0)[1] - L.r - 4;      // where the stack begins: what is said of a worn trinket meanwhile stands over it
// a rule in lines of at most `n` signs, broken between words; as few lines as it needs, and those as even as they can be, so that no word is left alone on the last
function lines(text, n) {
  const w = text.split(' '); if (text.length <= n) return [text]; let best = null;
  const tries = (from, left) => { if (left === 1) { const t = w.slice(from).join(' '); return t.length <= n ? [[t]] : []; } const out = []; for (let k = from + 1; k < w.length; k++) { const t = w.slice(from, k).join(' '); if (t.length > n) break; for (const rest of tries(k, left - 1)) out.push([t, ...rest]); } return out; };
  for (let m = 2; m <= 4 && !best; m++) for (const c of tries(0, m)) { const spread = Math.max(...c.map((l) => l.length)) - Math.min(...c.map((l) => l.length)); if (!best || spread < best.spread) best = { c, spread }; }
  return best ? best.c : [text];
}

// `give(button)`: how far it is pressed in (touch.js); `juice`: how it all answers (juice.js); `back`: the sky behind it (back.js)
export function makePick(ui, phone, art, { give, juice, back }) {
  const hollow = clay(HOLLOW, { dent: 0.3 }), { hand } = juice, plane = new THREE.PlaneGeometry(1, 1); let list = [], on = false, away = false, ink = '#f0ead2', t = 0, play = () => {};
  return {
    get on() { return on; }, get open() { return on && list.length > 0 && !list.some((q) => q.gone); }, take: (k) => list[k]?.b.click(),
    // Settings lie over it: nothing of it can be pressed meanwhile
    rest(v) { away = v; },
    paint(p, place) { ink = p.paper[0]; juice.paint(p); back.paint(p, place); },
    // `ids`: the three; `to`: where the one taken goes, and how large it is there (or a function of its id: the row is laid by what is drawn). Answers with its id.
    async offer(ids, sound, to) {
      on = true; list = []; play = sound; t = 0; back.show(); await wait(BREATH); if (!on) return null; play('loot');
      list = ids.map((id, k) => {
        const [x, y] = L.at(k), g = makeDent(ui, L.r, x, y, hollow), m = trinket(art, id, L.r * 1.9); g.position.z = Z; m.position.z = 20; g.add(m); g.name = `offer ${id}`; g.scale.setScalar(0.001);
        const [from, end, align] = L.name([x, y]), word = makeWord(ui, SAYS[id][0], { from, to: end, cap: SIZE.label, align, each: 30, order: 80, glow: 0, high: Z + 4 }), [sx, sy, sa] = L.say([x, y]), say = new THREE.Group();
        lines(SAYS[id][1], L.wide).forEach((t, n) => { const a = typed(t, L.pt, ink, 0.57), w = a.geometry.parameters.width; a.position.set(sx + (sa < 0 ? w / 2 : 0), -(sy + n * L.pt * 1.25), Z + 6); say.add(a); }); say.visible = false; say.name = `rule ${id}`; ui.root.add(say);
        const b = document.createElement('button'), [hx, hy, hw, hh] = L.hit; b.setAttribute('aria-label', `Take the ${SAYS[id][0]}: ${SAYS[id][1]}`); Object.assign(b.style, { left: `${x + hx}px`, top: `${y + hy}px`, width: `${hw}px`, height: `${hh}px` }); b.hidden = true; b.felt = () => { play(hand.sounds.felt); back.kick(0.5); }; phone.append(b);
        return { id, k, x, y, g, m, big: m.scale.x, word, say, b, at: -k * hand.step / hand.come, down: !hand.down, hop: 0, gone: 0, won: false, left: 0 };
      });
      const taken = await new Promise((done) => list.forEach((q, k) => { setTimeout(() => { if (on) { q.word.start(); q.say.visible = true; } }, (hand.down ? hand.land * hand.come : 0.09) * 1000 + k * hand.step * 1000); q.b.onclick = () => done(q); }));
      for (const q of list) { q.b.remove(); q.word.stop(); q.say.visible = false; q.gone = 0.001; } const end = typeof to === 'function' ? to(taken.id) : [...to]; Object.assign(taken, { won: true, to: [end[0], end[1], end[2] / (L.r * 1.9)] }); play('take'); back.leave(0.08);
      if (hand.stop) { taken.white = new THREE.Mesh(plane, juice.flat(art[taken.id])); taken.white.scale.setScalar(taken.big); taken.white.position.z = 21; taken.g.add(taken.white); juice.burst(hand.burst, taken.x, taken.y); if (hand.sounds.gone) setTimeout(() => play(hand.sounds.gone), hand.stop * FLY * 1000); }
      await wait(FLY * 1000 + 40); this.hide(); return taken.id;
    },
    hide() { on = false; if (back.on) back.leave(); for (const q of list) { ui.root.remove(q.g); ui.root.remove(q.say); q.b.remove(); q.word.hide(); } list = []; },
    frame(dt, beat) {
      t += dt; const held = Math.max(0, ...list.map((q) => (q.gone ? 0 : give(q.b)))), led = list.find((q) => give(q.b) === held && held > 0); juice.shine(led?.x, led?.y, held); back.hush(held);
      // by themselves they hop in turn
      if (hand.idle && list.length && held <= 0 && Math.floor(t / GLANCE) !== Math.floor((t - dt) / GLANCE)) list[Math.floor(t / GLANCE) % list.length].hop = 1;
      for (const q of list) {
        q.word.frame(dt * (q.gone ? hand.apart[q.won ? 0 : 1] : 1), beat, 0); q.at = Math.min(1, q.at + dt / hand.come); { const no = away || q.at < 1; if (q.b.hidden !== no) q.b.hidden = no; } if (q.gone) q.gone = Math.min(1, q.gone + dt / FLY); const g = q.gone ? 0 : Math.max(0, give(q.b)), stop = hand.stop, o = q.gone <= stop ? 0 : (q.gone - stop) / (1 - stop), off = Math.min(1, q.gone / hand.gone);
        if (!q.down && q.at >= hand.land) { q.down = true; juice.burst(hand.down, q.x, q.y); if (hand.down.kick) back.kick(hand.down.kick); play(hand.sounds.down); }
        q.g.visible = q.at > 0 || !hand.down;
        if (q.won && q.gone) {      // struck, it stands white for a moment; then to its place in the row, smaller, and into the row's own one
          const [x, y, s, turn] = hand.fly(o, q), k = o > 0 || !stop ? 1 : hand.struck; q.g.position.set(x, -y, Z); q.g.scale.setScalar(Math.max(0.001, s * k)); q.g.rotation.z = turn; q.g.children.forEach((c) => { if (c !== q.m && c !== q.white) c.visible = stop ? o <= 0 : o < 0.2; }); if (q.white) q.white.visible = o <= 0;
          if (hand.ghosts && o > 0 && Math.floor(o * hand.ghosts) !== q.left) { q.left = Math.floor(o * hand.ghosts); juice.print(art[q.id], x, y, q.big * s * 0.6, turn); }
        } else if (q.gone) { const side = q.k === 1 ? 1 : -1, [x, y, w, h, turn] = hand.leave(off, side, q.k - 1 || 0.3); q.g.position.set(q.x + x, -q.y - y, Z); q.g.scale.set(Math.max(0.001, w), Math.max(0.001, h), Math.max(0.001, w)); q.g.rotation.z = -turn;
        } else {
          const [x, y, w, h, turn] = hand.enter(Math.max(0.001, q.at), q.k, q.y), low = 1 - hand.press * g - hand.aside * Math.max(0, held - g); q.g.position.set(q.x + x, -q.y - y, Z); q.g.scale.set(Math.max(0.001, w * low), Math.max(0.001, h * low), Math.max(0.001, Math.min(w, h) * low)); q.g.rotation.z = turn;
        }
        q.hop = Math.max(0, q.hop - dt / 0.42); const up = Math.abs(Math.sin(q.hop * Math.PI * 1.5)) * q.hop * (hand.idle || 0), [big, lift, lean] = hand.held(g, t); q.m.scale.setScalar(q.big * big * (1 + up * 0.006)); q.m.position.y = lift + up; q.m.rotation.z = Math.sin(beat * 0.12 + q.x) * 0.06 + lean + (q.hop > 0 ? Math.sin(q.hop * 14) * 0.12 * q.hop : 0);
      }
    },
  };
}
