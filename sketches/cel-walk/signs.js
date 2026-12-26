// Where the pictures are: a pointer at the edge of the screen (pointers.js) for each photograph that is out of sight, turned towards it, in the
// colour of its country (the owner, 2026-12-17: «на карте тяжело ориентироваться»). It grows as he comes nearer. A tap turns the camera that way.
import { clay } from '../clay-battle/clay.js';
import { makePointer } from './pointers.js';

const ROOM = 54, HALF = 24;      // how far two of them keep apart; half the width of the largest and some air; points
export const REACH = 50;      // from the middle of a pointer to what it points at: the tip of the largest, 38, its float and some air
// `lies()`: what of the interface hangs at the top now, boxes [left, top, right, bottom]; `floor()`: what stands at the foot now, boxes [left, top, right]; `seen`: as low as this a photograph is still seen by itself; `side`: how near to an edge
export function makeSigns(ui, { W, H, colours, press, felt, give, calm, label, lies, floor, seen: SEEN, side: SIDE }) {
  const mats = Object.fromEntries(Object.entries(colours).map(([p, c]) => [p, clay(c, { dent: 0.3 })]));
  let all = [];
  // one pointer: `c`, where its goal is. A photograph's: `place`, whose country it hangs in. Any other goal's (gate.js, the way out of «carry it out»): `icon`, the goal itself, small, `colour`, the clay of its pointer, `lit()`, whether it is wanted now, `act()`, what a press on it does instead of turning that way, `says`, for whoever cannot see it
  const one = ({ c, place, icon, colour, lit, act, says }) => {
    const g = ui.spot(W / 2, 400, 20), b = document.createElement('button'), { g: body, aim } = makePointer({ paint: colour ? clay(colour, { dent: 0.3 }) : mats[place], icon }); g.add(body); g.visible = false; g.scale.setScalar(0.001);
    Object.assign(b.style, { left: '-29px', top: '-29px', width: '58px', height: '58px', display: 'none' }); b.setAttribute('aria-label', says || label(place)); b.drawn = [22, 22]; b.felt = felt; b.onclick = () => { s.hop = 1; (act || press)(c); }; document.querySelector('.phone').append(b);
    const s = { c, g, aim, b, lit, x: W / 2, y: 400, size: 0, hop: 0, at: 0 }; return s;
  };
  // so high it may stand at `x`: under whatever hangs over it there
  const top = (x, boxes) => Math.max(...boxes.map(([a, , b, low]) => (x > a - HALF && x < b + HALF ? low + REACH : 0)));
  // and so low, over whatever stands under it
  const foot = (x, boxes) => Math.min(H, ...boxes.map(([a, high, b]) => (x > a - HALF && x < b + HALF ? high - REACH : H)));
  return {
    // a new map: its photographs, the country each hangs in
    set(list) {
      for (const s of all) { ui.root.remove(s.g); s.b.remove(); }
      all = list.map(one);
    },
    // one more beside the photographs, until the next map is set
    add(o) { all.push(one(o)); },
    // `eye`: where he stands, on the ground and on the screen; `right`, `fwd`: the camera's ways on the ground; `lit(c)`: not yet photographed
    frame(dt, beat, { x, z, at, right, fwd, squash, project, lit, on }) {
      const under = floor(), FOOT = Math.max(...under.map((q) => q[1])) - REACH, over = lies(), TOP = Math.min(...over.map((q) => q[3])) + REACH, shown = []; for (const s of all) {
        const dx = s.c.x - x, dz = s.c.z - z, far = Math.hypot(dx, dz), a = dx * right.x + dz * right.z, f = dx * fwd.x + dz * fwd.z, p = project(s.c.x, 1.2, s.c.z), seen = f > -12 && p[0] > 22 && p[0] < W - 22 && p[1] > 60 && p[1] < SEEN;
        s.want = on && (s.lit ? s.lit() : lit(s.c)) && !seen; if (!s.want) continue; const vx = a, vy = -f * squash, n = Math.hypot(vx, vy) || 1, ux = vx / n, uy = vy / n;
        // from him to the edge, along the way to it
        let k = Math.min(ux > 0 ? (W - SIDE - at[0]) / ux : ux < 0 ? (SIDE - at[0]) / ux : 1e9, uy > 0 ? (FOOT - at[1]) / uy : uy < 0 ? (TOP - at[1]) / uy : 1e9); s.tx = at[0] + ux * k; s.ty = Math.min(foot(s.tx, under), Math.max(top(s.tx, over), at[1] + uy * k)); s.angle = Math.atan2(-ux, -uy); s.big = 1.16 - Math.min(1, Math.max(0, (far - 8) / 26)) * 0.34; shown.push(s);
      }
      shown.sort((a, b) => a.ty - b.ty || a.tx - b.tx); for (let n = 0; n < 3; n++) for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) { const a = shown[i], b = shown[j], d = Math.hypot(a.tx - b.tx, a.ty - b.ty); if (d >= ROOM) continue; const level = Math.max(a.ty, b.ty) > FOOT - 4 || (a.tx > SIDE + 4 && a.tx < W - SIDE - 4), o = (ROOM - d) / 2 + 1; if (level) { const q = a.tx <= b.tx ? 1 : -1; a.tx = Math.max(SIDE, a.tx - o * q); b.tx = Math.min(W - SIDE, b.tx + o * q); } else { a.ty = Math.max(top(a.tx, over), a.ty - o); b.ty = Math.min(foot(b.tx, under), b.ty + o); } }
      for (const s of all) {
        s.size += ((s.want ? 1 : 0) - s.size) * (1 - Math.exp(-dt * 12)); s.hop *= Math.exp(-dt * 6); const on = s.size > 0.04; s.g.visible = on; if (s.b.style.display !== (s.want ? '' : 'none')) s.b.style.display = s.want ? '' : 'none'; if (!on) { s.fresh = true; continue; }
        if (s.want) { const k = s.fresh || calm ? 1 : 1 - Math.exp(-dt * 16); s.fresh = false; s.x += (s.tx - s.x) * k; s.y += (s.ty - s.y) * k; s.at += Math.atan2(Math.sin(s.angle - s.at), Math.cos(s.angle - s.at)) * k; const to = `translate(${Math.round(s.x)}px, ${Math.round(s.y)}px)`; if (s.b.style.transform !== to) s.b.style.transform = to; }
        s.g.position.set(s.x, -s.y, 20); s.g.scale.setScalar(Math.max(0.001, s.size * s.big * (1 + s.hop * 0.3) * (1 - 0.18 * give(s.b)))); s.aim(s.at + (calm ? 0 : Math.sin(beat * 0.31 + s.c.x) * 0.04));
      }
    } };
}
