// What a new player is told of the things in his pockets (../clay-battle/lessons.js: which and when), set as the fight's hints are (../clay-battle/hints.js) with the same type and the same pen (caption.js): two typed lines,
// no longer than ten signs, on the free ground between the clock and the edge, and one bow of the pen from the end of the last line to the pocket. No window, and nothing lies on the clock, on a pocket or on a
// picture; the drops at the edge go higher while one stands there (`TOP`, signs.js `low`).
import { bob } from '../clay-battle/float.js';
import { LEAD, PT, makeCaption, makePen } from '../clay-battle/caption.js';

const FOOT = 704, EACH = 1.7;      // the foot of the last line; seconds for a stroke of the pen
export const TOP = 616;            // so low the middle of a drop may be while a hint stands: its point, 38 under it, stays clear of the first line
// for each of the four places of a pocket, by where its middle is: where the lines begin (`align` -1) or end (1), and the way of the pen from there: two points it is drawn towards and its end, clear of the pocket and of the count at its shoulder.
// The one under the alarm clock is reached from the side, between the clock and the next pocket
const PLACE = [[54, 190, -1, [174, 744], [146, 750], [107, 752]], [148, 190, -1, [170, 706], [166, 724], [164, 744]], [243, 284, -1, [262, 706], [257, 724], [255, 744]], [337, 292, 1, [313, 706], [321, 724], [323, 744]]];
const wipe = (g) => { g.parent?.remove(g); g.traverse((o) => { o.material?.uniforms?.map?.value?.dispose(); o.geometry?.dispose(); o.material?.dispose(); }); };

// `over`: where what is typed is drawn (crt.js, the clean layer)
export function makeTips(over, { calm }) {
  let now = '', w = null, p = null, t = 0;
  return {
    get on() { return !!now; }, get now() { return now; }, get parts() { return w ? [w.g, p.g] : []; },
    // `lines` over the pocket whose middle is at `x`; none: it goes at once
    show(lines, x = 0) {
      const id = lines ? `${x} ${lines}` : ''; if (id === now) return; now = id; if (w) { wipe(w.g); wipe(p.g); w = p = null; } if (!lines) return;
      const [, at, align, b, c, d] = PLACE.reduce((a, q) => (Math.abs(q[0] - x) < Math.abs(a[0] - x) ? q : a)), bow = (a) => Array.from({ length: 13 }, (_, k) => { const u = k / 12; return [0, 1].map((n) => a[n] * (1 - u) ** 3 + 3 * b[n] * u * (1 - u) ** 2 + 3 * c[n] * u * u * (1 - u) + d[n] * u ** 3); });
      w = makeCaption(over, lines, { at: [at, FOOT - (lines.length - 1) * PT * LEAD], align }); p = makePen(over, bow(w.end(align))); w.start(); t = 0;
    },
    // answers how far the thing in that pocket is lifted now: it hops as the pen comes to it
    frame(dt) {
      if (!w) return 0; w.frame(dt, calm); t = calm ? 0.5 : (t + dt / EACH) % 1; const q = Math.floor(t * EACH * 24) / EACH / 24, b = bob('tip', 0.5); p.stroke(calm ? 0.5 : q, b.x, b.y); return calm ? 0 : Math.max(0, Math.sin((q - 0.24) / 0.24 * Math.PI)) * (q > 0.24 && q < 0.48 ? 7 : 0);
    } };
}
