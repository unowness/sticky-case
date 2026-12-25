// What flies out of the weapons he finds (guns.js): cut out of cels, an ink line round flat paints, as the fire is (fire.js).
// The toy revolver's dart is a painted picture and stays with the stage (stage.js).
import * as THREE from '../../vendor/three/three.module.js';
import { FAR } from './frames.js';

const disc = new THREE.CircleGeometry(1, 28), flat = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, ...o }), form = (list) => new THREE.ShapeGeometry(new THREE.Shape(list.map(([x, y]) => new THREE.Vector2(x, y))));
const tongue = (() => { const s = new THREE.Shape(); s.moveTo(0.62, 0); s.bezierCurveTo(0.6, 0.44, 0.1, 0.5, -0.2, 0.3); s.bezierCurveTo(-0.45, 0.4, -0.7, 0.2, -1.2, 0.24); s.bezierCurveTo(-0.9, 0.02, -0.95, -0.06, -1.3, -0.24); s.bezierCurveTo(-0.7, -0.2, -0.45, -0.42, -0.2, -0.3); s.bezierCurveTo(0.1, -0.5, 0.6, -0.44, 0.62, 0); return new THREE.ShapeGeometry(s, 8); })();
const bung = form([[-0.62, -0.42], [0.6, -0.54], [0.66, -0.4], [0.66, 0.4], [0.6, 0.54], [-0.62, 0.42]]);
const piece = (g, geo, m, order, s = 1, x = 0, y = 0) => { const a = new THREE.Mesh(geo, m); a.renderOrder = order; a.scale.setScalar(s); a.position.set(x, y, 0); g.add(a); return a; };
const INK = flat('#14101c'), RED = flat('#e0352c'), GREEN = flat('#2f9e57'), BLACK = flat('#2a2634'), CREAM = flat('#f3ead6'), FLAME = [flat('#ee5a24'), flat('#ffd23c')], CORK = [flat('#d3a468'), flat('#8e6236')];

// one of them, drawn as it flies to the right, laid into `air`; the page takes it out again. `tint`: the colour of the roulette's
export function makeShot(gun, air, tint) {
  const g = new THREE.Group(), big = 17 * FAR.him, o = 90; air.add(g); const turn = new THREE.Group(); turn.scale.setScalar(big); g.add(turn);
  if (gun === 'cork') { piece(turn, bung, INK, o, 1.28); piece(turn, bung, CORK[0], o + 0.1); for (const [x, y, s] of [[-0.3, 0.14, 0.09], [0.1, -0.2, 0.12], [0.34, 0.22, 0.08]]) piece(turn, disc, CORK[1], o + 0.2, s, x, y); }
  else if (gun === 'lighter') { piece(turn, tongue, INK, o, 1.24); piece(turn, tongue, FLAME[0], o + 0.1); piece(turn, tongue, FLAME[1], o + 0.2, 0.54, 0.2); }
  else { piece(turn, disc, INK, o, 0.74); piece(turn, disc, { red: RED, green: GREEN }[tint] || BLACK, o + 0.1, 0.6); piece(turn, disc, CREAM, o + 0.2, 0.16, 0.18, 0.24); }
  return g;
}

// The bubble pipe is gone (the owner, 2026-12-24: «трубка с пузырями вообще надо удалить»). stage.js still asks for its soap: an empty group till that line goes
export const makeSoap = (scene) => { const g = new THREE.Group(); scene.add(g); return { g, frame() {} }; };
