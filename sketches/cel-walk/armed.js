// The weapon he finds (../clay-battle/guns.js), on the map: one lies off the road on every map, its clay picture stood up to face the camera; he taps it, walks up and has it at once, and the one he had lies
// there instead, so a tap takes it back and nothing has to be asked. What he has lies in the row of trinkets, of one size with them (column.js; the owner, 2026-12-20: «Сделай все иконки слева
// одного размера примерно»), at its very end, under the clock: the one thing of the row he always has, so that the row grows away from it. In a fight it is not there: the drum under the thumb is the weapon.
import * as THREE from '../../vendor/three/three.module.js';
import { BELT, trinket } from '../clay-battle/kit.js';
import { COL } from '../clay-battle/sizes.js';
import { bob } from '../clay-battle/float.js';

const WIDE = 1.35, UP = 0.6, plane = new THREE.PlaneGeometry(1, 1);      // how wide one is on the land and how high its middle hangs, metres

// `art`: the pictures as they lie on the land; `own`: the same made even with the trinkets; `line`: where the middles of their row stand (kit.js)
export function makeArmed(ui, art, own, line) {
  const g = new THREE.Group(); g.name = 'weapon'; ui.root.add(g); let id = null, m = null, hop = 0, seen = 0, x = null;
  const wide = () => own[id].userData.wide * BELT.size, goal = () => COL.m(COL.n);      // the last column
  return {
    g, get id() { return id; }, place: () => [goal(), line], get left() { return goal() - wide() / 2; }, flash() { hop = 1; },
    set(gun) { if (gun === id) return; if (m) g.remove(m); id = gun; m = trinket(own, id, BELT.size); g.add(m); },
    // `on`: it is to be seen
    frame(dt, on) {
      seen += ((on ? 1 : 0) - seen) * (1 - Math.exp(-dt * 14)); g.visible = seen > 0.02; const to = goal(); x = x === null || !g.visible ? to : x + (to - x) * (1 - Math.exp(-dt * 12)); hop = Math.max(0, hop - dt / 0.7);
      const air = bob('weapon'), out = hop > 0 ? Math.sin((1 - hop) * Math.PI) * 11 : 0; m.position.set(x + air.x / 2, -line + air.y / 2 + out, 0); m.scale.setScalar(BELT.size * Math.max(0.001, seen) * (1 + (hop > 0 ? Math.sin(Math.min(1, (1 - hop) * 2.2) * Math.PI) * 0.45 : 0))); m.rotation.z = air.turn * 4 + Math.sin((1 - hop) * 18) * 0.25 * hop;
    },
    // one that lies on the land at `at`; `give`: how far a finger presses it in
    lay(gun, at, plot) {
      const p = { gun, x: at.x, z: at.z, phase: at.phase, up: UP, wide: WIDE, pop: 0, m: new THREE.Mesh(plane.clone(), new THREE.MeshBasicMaterial({ alphaTest: 0.5 })), change(to) { p.gun = to; p.pop = 1; p.m.material.map = art[to]; p.m.material.needsUpdate = true; } }; p.change(gun); p.pop = 0; plot.add(p.m);
      p.frame = (dt, world, camera, show, give) => { p.pop = Math.max(0, p.pop - dt / 0.3); const hopping = Math.max(0, Math.sin(world * 1.6 + p.phase) - 0.75) * 1.1; p.up = UP + hopping * (1 - Math.max(0, give)); p.m.position.set(p.x, p.up, p.z); p.m.quaternion.copy(camera.quaternion).multiply(TURN.setFromAxisAngle(AXIS, Math.sin(world * 0.9 + p.phase) * 0.09)); p.m.scale.setScalar(Math.max(0.001, WIDE * show * (1 - 0.26 * give) * (1 + Math.sin(p.pop * Math.PI) * 0.3))); return hopping; };
      return p;
    },
    // the picture that flies from the land to the row
    flying(gun) { const f = new THREE.Group(); f.add(trinket(own, gun, BELT.size)); ui.root.add(f); return f; },
  };
}
const TURN = new THREE.Quaternion(), AXIS = new THREE.Vector3(0, 0, 1);
