// The dodge on the screen (the rules: dodge.js; the clay: hub.js). At his blow the middle of the drum swells; as long as a thumb holds it the sleuth lies low. It shrinks till the blow lands: that is the clock. When the blow has gone by it
// goes back by itself, and there is nothing to hold.
// battle.js calls strike() at his blow, pass() while the blow goes by and end() after it, and asks `low` whether the sleuth ducks; the finger is heard here.
import { stream } from '../../core/rng.js';
import { makeCaption } from './caption.js';
import { DODGE, makeDodge } from './dodge.js';
import { makeHub } from './hub.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms)), BEAT = 1000 / 12;      // BEAT: the puppets' own clock
const LUNGE = 240;      // ms before the blow he comes forward: he draws back slowly and strikes at once
const BACK = [0.94, 0.94, 8, -2, 3];      // how he stands when he has drawn back: size across and up, steps right and down, lean
// the middle of the drum, drawing by drawing: how it swells, what it shrinks to by the blow, how it is while a thumb holds it, how it goes back; 1: up to the chambers, never past them
const GROW = [0.72, 1], CLOCK = [0.97, 0.68], UNDER = 0.92, BACKS = [0.7, 0.45];

// `c`: what battle.js hands over of itself (its line after `moment`)
export function makeSlip(c) {
  const { phone, sounds, lessons, foe, s, calm, W } = c, AT = c.drum.slice(0, 2), hub = makeHub(c.ui, c.drum, c.drums); let d = null, t0 = 0, mouse = matchMedia('(pointer: fine)').matches, next = stream(Number(new URLSearchParams(location.search).get('seed')) || 1, 'dodge').next, taught = null, words = null, still = 0, held = false, after = false, gone = 9, flinch = 0;
  const at = () => (still || performance.now()) - t0;      // `still`: the blow stands still, for a picture
  // the finger, and the arrow down of a keyboard. On the drum too early: a dull knock, and it flinches: not yet. Judged by when the finger came, not by when the page heard of it
  const point = (e) => { const b = phone.getBoundingClientRect(), k = W / b.width; return [(e.clientX - b.left) * k, (e.clientY - b.top) * k]; };
  const on = (what, id, p, t = performance.now()) => { if (!d || d.done) return; const soon = d.early; d[what](id, p, Math.min(at(), t - t0)); if (d.early && !soon) { flinch = 3; sounds.play('stuck'); } const h = !d.done && d.held; if (h && !held) sounds.play('grab'); held = h; };
  addEventListener('pointerdown', (e) => { mouse = e.pointerType === 'mouse'; if (!s.guard || !phone.contains(e.target)) return; e.stopPropagation(); try { phone.setPointerCapture(e.pointerId); } catch { /* a finger that is gone already */ } on('down', e.pointerId, point(e), e.timeStamp); }, true);
  addEventListener('pointermove', (e) => on('move', e.pointerId, point(e), e.timeStamp)); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => on('up', e.pointerId, null, e.timeStamp));
  addEventListener('keydown', (e) => { if (d && s.guard && !e.repeat && e.key === 'ArrowDown') { e.preventDefault(); on('down', e.key, AT); } }); addEventListener('keyup', (e) => { if (e.key === 'ArrowDown') on('up', e.key); });

  return { get now() { return d; }, get at() { return at(); }, get held() { return held; }, get low() { return (!!d && !d.done && d.held) || after; },      // `low`: he ducks
    halt(yes) { if (yes) still = performance.now(); else if (still) { t0 += performance.now() - still; still = 0; } },
    // a new fight: its dodges come from its own number, so one seed is one fight
    get wide() { return hub.wide; },      // points: the button with its rim, for the checks
    enter(seed) { if (seed) next = stream(seed, 'dodge').next; if (!s.guard) d = null; held = after = false; taught?.hide(); taught = null; gone = 9; flinch = 0; hub.set(0); },
    // whoever cannot aim a finger (a key on the drum, a script): it is held for him, as soon as it has swollen
    any() { if (!d || d.done || d.held || at() < d.lit) return false; on('down', 'any', AT); return true; },
    // He grins, he draws back, he comes. Answers whether the sleuth was down when the blow lands
    async strike(map) {
      const slow = !lessons.known('duck'), m = d = makeDodge(map, next, { mouse, hub: AT }), [k, x, y, a] = c.lunge(), stand = ([sx, sy, x, y, a]) => { foe.sx = sx; foe.sy = sy; foe.dx = x; foe.dy = y; c.lean(a); }; hub.paint(c.pal()); gone = flinch = 0; held = after = false; t0 = performance.now(); s.guard = true; let lit = false, was = t0, waited = 0;
      for (;;) {
        // a new player is waited for: half of the time to the blow goes by, then the foe stands and threatens till the thumb is where it should be
        const p = performance.now(); if (slow && !still && !m.held && waited < DODGE.patience && at() >= (m.lit + m.blow) / 2) { t0 += p - was; waited += p - was; } was = p;
        const t = at(); m.tick(t); if (t >= m.blow && (m.held || m.done)) break;
        if (!lit && t >= m.lit) { lit = true; sounds.play('light'); if (slow && c.shown) { taught = words ||= makeCaption(c.ui, ['Press and hold'], { at: [Math.max(78, Math.min(W - 78, AT[0])), AT[1] - c.drum[2] - 58], align: 0 }); taught.start(); } }
        stand(t >= m.blow - LUNGE ? [k, k, x, y, a] : t < 150 ? [1, 1, 0, 0, 0] : BACK); await wait(12);
      }
      return m.held;
    },
    // so long while the blow goes by, or till he lets go
    async pass(ms) { const m = d, to = at() + ms; while (at() < to && !(m.done && !m.safe)) { await wait(8); m.tick(at()); } },
    async end() { const m = d; while (!m.done) { await wait(8); m.tick(at()); } s.guard = false; held = false; taught?.hide(); taught = null; after = m.safe; if (after) setTimeout(() => { if (d === m) after = false; }, 300); return m.safe; },
    // the middle of the drum as it is at this drawing: twelve a second, as everything that is a puppet's
    frame: (() => { let beatWas = -1; return (dt) => {
      taught?.frame(dt, calm); if (!d) return; const n = Math.floor(performance.now() / BEAT), fresh = n !== beatWas, t = at(); beatWas = n;
      if (d.done) { if (fresh && gone < 9) gone++; return hub.set(gone > 8 || calm ? 0 : gone ? BACKS[gone - 1] ?? 0 : UNDER); }
      if (t < d.lit) { if (fresh && flinch) flinch--; return hub.set(flinch ? hub.rest * 1.2 : 0); }
      if (d.held) return hub.set(UNDER, 1); const u = Math.max(0, Math.min(1, Math.floor((t - d.lit) / (d.blow - d.lit) * 10) / 10)); hub.set(calm ? 1 : GROW[Math.floor((t - d.lit) / BEAT)] ?? CLOCK[0] + (CLOCK[1] - CLOCK[0]) * u);
    }; })() };
}
