// What a new player is told of the things in his pockets (../clay-battle/lessons.js: which and when), set as the fight's hints are (../clay-battle/hints.js) with the same type and the same pen (caption.js): two typed lines inside the arc of
// the pockets, between the two low ones and under the two high ones (the owner's layout, 2026-12-24), always in that one place, so that it is known where to look. Of one thing, a bow of the pen goes from the words to its pocket: up to a high
// one, aside to a low one. What is said of all of them has no arrow. No window, and nothing else has to make room for it.
import { bob } from '../clay-battle/float.js';
import { ROW } from '../clay-battle/sizes.js';
import { AIR, CAP, LINE, makeCaption, makePen, tapping, wideTyped } from '../clay-battle/caption.js';

const FOOT = ROW.a(16) + CAP + LINE, EACH = 1.7;      // the foot of the last line: two of them fill the last row of the grid, inside the arc of the pockets; seconds for a stroke of the pen
const wipe = (g) => { g.parent?.remove(g); g.traverse((o) => { o.material?.uniforms?.map?.value?.dispose(); o.geometry?.dispose(); o.material?.dispose(); }); };

// `over`: where what is typed is drawn (crt.js, the clean layer); `r`: the half-width of a pocket
export function makeTips(over, { r, W, calm }) {
  let now = '', w = null, p = null, t = 0, box = [0, 0];
  return {
    get on() { return !!now; }, get now() { return now; }, get parts() { return w ? [w.g, ...(p ? [p.g] : [])] : []; },
    // from where to where the words go across
    get left() { return box[0]; }, get right() { return box[1]; },
    // `lines`, and `at`: the middle of the pocket they are about, or none; no lines: it goes at once
    show(lines, at = null) {
      const id = lines ? `${at} ${lines}` : ''; if (id === now) return; now = id; if (w) wipe(w.g); if (p) wipe(p.g); w = p = null; if (!lines) return;
      const half = Math.max(...lines.map((l) => wideTyped(l))) / 2; box = [W / 2 - half, W / 2 + half]; w = makeCaption(over, lines, { at: [W / 2, FOOT - (lines.length - 1) * LINE], align: 0 }); w.start(); t = 0; if (!at) return;
      const way = at[0] < W / 2 ? -1 : 1, low = at[1] > FOOT - LINE * 2, deg = low ? 16 : 94; p = makePen(over, tapping(w.end(way), way, at, r + AIR * 0.75, way < 0 ? deg : 180 - deg));      // `low`: it stands beside the words and not over them
    },
    // answers how far the thing in that pocket is lifted now: it hops as the pen comes to it
    frame(dt) {
      if (!w) return 0; w.frame(dt, calm); if (!p) return 0; t = calm ? 0.5 : (t + dt / EACH) % 1; const q = Math.floor(t * EACH * 24) / EACH / 24, b = bob('tip', 0.5); p.stroke(calm ? 0.5 : q, b.x, b.y); return calm ? 0 : Math.max(0, Math.sin((q - 0.24) / 0.24 * Math.PI)) * (q > 0.24 && q < 0.48 ? 7 : 0);
    } };
}
