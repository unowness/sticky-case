// Where the pictures are: a drop of clay at the edge of the screen for each crystal that is out of sight, its point towards it, in the
// colour of its country (the owner, 2026-12-17: «на карте тяжело ориентироваться»). It grows as he comes nearer. A tap turns the camera that way.
import * as THREE from '../../vendor/three/three.module.js';
import { clay, knead } from '../clay-battle/clay.js';
import { makeThing } from '../clay-battle/things.js';

const R = 17, TIP = 33, ROOM = 54;      // the drop and its point; how far two of them keep apart; points
export function makeSigns(ui, { W, lefty, colours, inks, press, felt, give, calm, label, free: [underTv, TOP], under = () => 0, foot: [overClock, FLOOR], low = () => FLOOR, side: SIDE }) {
  const drop = new THREE.Shape(); drop.moveTo(0, TIP); drop.bezierCurveTo(5, 24, R, 14, R, 0); drop.absarc(0, 0, R, 0, Math.PI, true); drop.bezierCurveTo(-R, 14, -5, 24, 0, TIP);
  const geo = knead(new THREE.ExtrudeGeometry(drop, { depth: 6, bevelThickness: 4, bevelSize: 3, bevelSegments: 4, curveSegments: 14 }), 0.9, 15), mats = Object.fromEntries(Object.entries(colours).map(([p, c]) => [p, clay(c, { dent: 0.3 })]));
  let all = [];
  // one drop. A crystal's: `c`, `place`. Any other goal (gate.js, the way out of «carry it out»): `icon`, what rides the drop instead of a crystal, `colour`, its clay, `lit()`, whether it is wanted now, `act()`, what a press on it does instead of turning that way, `says`, for whoever cannot see it
  const one = ({ c, place, icon, colour, lit, act, says }) => {
    const g = ui.spot(W / 2, 400, 20), turn = new THREE.Group(), gem = icon || makeThing('crystal', inks), b = document.createElement('button'); ui.mesh(geo, colour ? clay(colour, { dent: 0.3 }) : mats[place], turn, 0, 0, -6); if (!icon) gem.scale.setScalar(0.42); gem.position.z = 12; g.add(turn, gem); g.visible = false; g.scale.setScalar(0.001);
    Object.assign(b.style, { left: '-29px', top: '-29px', width: '58px', height: '58px', display: 'none' }); b.setAttribute('aria-label', says || label(place)); b.drawn = [22, 22]; b.felt = felt; b.onclick = () => { s.hop = 1; (act || press)(c); }; document.querySelector('.phone').append(b);
    const s = { c, g, turn, gem, b, lit, still: !!icon, x: W / 2, y: 400, size: 0, hop: 0, at: 0 }; return s;
  };
  // under the television and over the clock it has less room than at the other side, and less again under what he wears (`under`: the column below his heart, kit.js; far enough for a point that looks up, 38, its float and some air). `low`: how low they may go now: a hint over the pockets lifts them (tips.js)
  const flip = (x) => (lefty ? W - x : x), top = (x) => (flip(x) < 84 ? Math.max(underTv, under()) : flip(x) < 172 ? underTv : TOP);      // beside the clock it stands apart from it, or else over it
  const clear = (s) => { if (s.ty <= overClock || flip(s.tx) >= 194) return; if (flip(s.tx) > 150) s.tx = flip(194); else s.ty = overClock; };
  return {
    // a new map: its crystals, the country each stands in
    set(list) {
      for (const s of all) { ui.root.remove(s.g); s.b.remove(); }
      all = list.map(one);
    },
    // one more beside the crystals, until the next map is set
    add(o) { all.push(one(o)); },
    // `eye`: where he stands, on the ground and on the screen; `right`, `fwd`: the camera's ways on the ground; `lit(c)`: not yet photographed
    frame(dt, beat, { x, z, at, right, fwd, squash, project, lit, on }) {
      const FOOT = low(), shown = []; for (const s of all) {
        const dx = s.c.x - x, dz = s.c.z - z, far = Math.hypot(dx, dz), a = dx * right.x + dz * right.z, f = dx * fwd.x + dz * fwd.z, p = project(s.c.x, 1.2, s.c.z), seen = f > -12 && p[0] > 22 && p[0] < W - 22 && p[1] > 60 && p[1] < FLOOR + 10;
        s.want = on && (s.lit ? s.lit() : lit(s.c)) && !seen; if (!s.want) continue; const vx = a, vy = -f * squash, n = Math.hypot(vx, vy) || 1, ux = vx / n, uy = vy / n;
        // from him to the edge, along the way to it
        let k = Math.min(ux > 0 ? (W - SIDE - at[0]) / ux : ux < 0 ? (SIDE - at[0]) / ux : 1e9, uy > 0 ? (FOOT - at[1]) / uy : uy < 0 ? (TOP - at[1]) / uy : 1e9); s.tx = at[0] + ux * k; s.ty = Math.max(top(s.tx), at[1] + uy * k); clear(s); s.angle = Math.atan2(-ux, -uy); s.big = 1.16 - Math.min(1, Math.max(0, (far - 8) / 26)) * 0.34; shown.push(s);
      }
      shown.sort((a, b) => a.ty - b.ty || a.tx - b.tx); for (let n = 0; n < 3; n++) for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) { const a = shown[i], b = shown[j], d = Math.hypot(a.tx - b.tx, a.ty - b.ty); if (d >= ROOM) continue; const level = Math.max(a.ty, b.ty) > FOOT - 4 || (a.tx > SIDE + 4 && a.tx < W - SIDE - 4), o = (ROOM - d) / 2 + 1; if (level) { const q = a.tx <= b.tx ? 1 : -1; a.tx = Math.max(SIDE, a.tx - o * q); b.tx = Math.min(W - SIDE, b.tx + o * q); } else { a.ty = Math.max(top(a.tx), a.ty - o); b.ty += o; } }
      for (const s of all) {
        s.size += ((s.want ? 1 : 0) - s.size) * (1 - Math.exp(-dt * 12)); s.hop *= Math.exp(-dt * 6); const on = s.size > 0.04; s.g.visible = on; if (s.b.style.display !== (s.want ? '' : 'none')) s.b.style.display = s.want ? '' : 'none'; if (!on) { s.fresh = true; continue; }
        if (s.want) { const k = s.fresh || calm ? 1 : 1 - Math.exp(-dt * 16); s.fresh = false; s.x += (s.tx - s.x) * k; s.y += (s.ty - s.y) * k; s.at += Math.atan2(Math.sin(s.angle - s.at), Math.cos(s.angle - s.at)) * k; const to = `translate(${Math.round(s.x)}px, ${Math.round(s.y)}px)`; if (s.b.style.transform !== to) s.b.style.transform = to; }
        s.g.position.set(s.x, -s.y, 20); s.g.scale.setScalar(Math.max(0.001, s.size * s.big * (1 + s.hop * 0.3) * (1 - 0.18 * give(s.b)))); s.turn.rotation.z = s.at + (calm ? 0 : Math.sin(beat * 0.31 + s.c.x) * 0.04); if (!s.still) s.gem.rotation.y = calm ? 0.4 : beat * 0.09;
      }
    } };
}
