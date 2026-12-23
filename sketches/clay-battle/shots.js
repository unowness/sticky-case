// What flies out of the weapons he finds (guns.js), and the bubbles of the pipe that stay on the foe till a critical shot bursts them: cut out of cels, an ink line round flat paints, as the fire is (fire.js).
// The toy revolver's dart is a painted picture and stays with the stage (stage.js).
import * as THREE from '../../vendor/three/three.module.js';
import { FAR } from './frames.js';

const disc = new THREE.CircleGeometry(1, 28), flat = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, ...o }), form = (list) => new THREE.ShapeGeometry(new THREE.Shape(list.map(([x, y]) => new THREE.Vector2(x, y))));
const tongue = (() => { const s = new THREE.Shape(); s.moveTo(0.62, 0); s.bezierCurveTo(0.6, 0.44, 0.1, 0.5, -0.2, 0.3); s.bezierCurveTo(-0.45, 0.4, -0.7, 0.2, -1.2, 0.24); s.bezierCurveTo(-0.9, 0.02, -0.95, -0.06, -1.3, -0.24); s.bezierCurveTo(-0.7, -0.2, -0.45, -0.42, -0.2, -0.3); s.bezierCurveTo(0.1, -0.5, 0.6, -0.44, 0.62, 0); return new THREE.ShapeGeometry(s, 8); })();
const bung = form([[-0.62, -0.42], [0.6, -0.54], [0.66, -0.4], [0.66, 0.4], [0.6, 0.54], [-0.62, 0.42]]), glare = form([[-0.62, 0.1], [-0.42, 0.5], [-0.1, 0.68], [-0.2, 0.5], [-0.4, 0.3], [-0.46, 0.06]]);
const piece = (g, geo, m, order, s = 1, x = 0, y = 0) => { const a = new THREE.Mesh(geo, m); a.renderOrder = order; a.scale.setScalar(s); a.position.set(x, y, 0); g.add(a); return a; };
const INK = flat('#14101c'), SOAP = flat('#cfe6ee', { opacity: 0.6 }), RIM = flat('#f4fbff'), RED = flat('#e0352c'), BLACK = flat('#2a2634'), CREAM = flat('#f3ead6'), FLAME = [flat('#ee5a24'), flat('#ffd23c')], CORK = [flat('#d3a468'), flat('#8e6236')];
const hoop = new THREE.RingGeometry(0.84, 1, 28), thin = new THREE.RingGeometry(0.72, 0.8, 28);
const bubble = (g, order) => { piece(g, disc, SOAP, order, 0.9); piece(g, hoop, INK, order + 0.1); piece(g, thin, RIM, order + 0.1, 1.02); piece(g, glare, RIM, order + 0.2); };

// one of them, drawn as it flies to the right, laid into `air`; the page takes it out again. `red`: the colour of the roulette's
export function makeShot(gun, air, red) {
  const g = new THREE.Group(), big = 17 * FAR.him, o = 90; air.add(g); const turn = new THREE.Group(); turn.scale.setScalar(big); g.add(turn);
  if (gun === 'pipe') bubble(turn, o); else if (gun === 'cork') { piece(turn, bung, INK, o, 1.28); piece(turn, bung, CORK[0], o + 0.1); for (const [x, y, s] of [[-0.3, 0.14, 0.09], [0.1, -0.2, 0.12], [0.34, 0.22, 0.08]]) piece(turn, disc, CORK[1], o + 0.2, s, x, y); }
  else if (gun === 'lighter') { piece(turn, tongue, INK, o, 1.24); piece(turn, tongue, FLAME[0], o + 0.1); piece(turn, tongue, FLAME[1], o + 0.2, 0.54, 0.2); }
  else { piece(turn, disc, INK, o, 0.74); piece(turn, disc, red ? RED : BLACK, o + 0.1, 0.6); piece(turn, disc, CREAM, o + 0.2, 0.16, 0.18, 0.24); }
  return g;
}

// where they sit on him, shares of his width and height from his feet, and how wide, points; the first ones clear of his face. More than there are places for: the last one swells
const AT = [[-0.2, 0.52, 21], [0.16, 0.44, 25], [-0.06, 0.34, 18], [0.24, 0.62, 17], [-0.28, 0.36, 24], [0.06, 0.58, 15], [0.3, 0.32, 20], [-0.14, 0.2, 22], [0.14, 0.24, 16], [-0.32, 0.64, 16]];
export function makeSoap(scene, order) {
  const root = new THREE.Group(); scene.add(root); const all = AT.map(([x, y, r]) => { const g = new THREE.Group(), burst = new THREE.Group(); bubble(g, order); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + 0.3, d = piece(burst, disc, k % 2 ? RIM : INK, order + 0.3, 0.16); d.userData.a = a; } root.add(g, burst); g.visible = burst.visible = false; return { g, burst, x, y, r, t: 1, on: false, u: 0 }; });
  return { g: root,
    // `n`: how many sit on him; fewer than before: the rest burst, one after another. `box`: where he is: the middle of his foot, his width and height
    frame(dt, beat, box, n, calm) {
      let left = 0; all.forEach((b, k) => {
        const on = k < n; if (b.on && !on) b.t = -0.045 * left++; if (on !== b.on) { b.on = on; b.u = 0; } b.u = Math.min(1, b.u + dt / 0.2); b.t = Math.min(1, b.t + dt / 0.26); const r = b.r * FAR.foe * (k === AT.length - 1 && n > AT.length ? 1.5 : 1);
        const x = box.x + b.x * box.w + (calm ? 0 : Math.sin(beat * 0.23 + k * 2.1) * 2.4), y = box.y + b.y * box.h + (calm ? 0 : Math.sin(beat * 0.31 + k) * 2), s = on ? r * (b.u < 0.6 ? b.u / 0.6 * 1.2 : 1.2 - (b.u - 0.6) / 0.4 * 0.2) : r;
        b.g.visible = on || b.t < 0; b.g.position.set(x, y, 0); b.g.scale.set(s * (1 + (calm ? 0 : Math.sin(beat * 0.6 + k) * 0.04)), s, 1); b.burst.visible = !on && b.t >= 0 && b.t < 1; if (b.burst.visible) { b.burst.position.set(x, y, 0); b.burst.scale.setScalar(r); for (const d of b.burst.children) { const f = 0.7 + b.t * 0.9; d.position.set(Math.cos(d.userData.a) * f, Math.sin(d.userData.a) * f, 0); d.scale.setScalar(0.18 * (1 - b.t)); } }
      });
    } };
}
