// The way out of a map in «carry it out» (carry.js), as it is seen; a draft behind `?carry=1`, the owner has not seen it.
// One sign for one goal, in the world and at the edge of the screen, as the crystals have it already (the library's family «Знаки на мире»: the hexagon of Deus Ex, the diamond of
// Zero Company): a door of clay stands alone in the grass where he came in, and the same door rides the drop at the edge (signs.js). It is shut until he has a picture in his hands;
// then it stands ajar, the light of the room behind it lies on the grass in the crystals' two hard rings (land.js, `gems`), and it can be pressed.
// What he holds is told where it lies already, in the three slots (the family «Угловой блок состояния»: Pragmata): a picture not yet carried out sways there (walk.js).
import * as THREE from '../../vendor/three/three.module.js';
import { block, knead } from '../clay-battle/clay.js';
import { makeCaption } from '../clay-battle/caption.js';
import { doorPlace } from './carry.js';

const HIGH = 66, TALL = 2.7;      // the door in points of clay; so tall in the grass, m
export const LIGHT = '#f0ead2';      // the room behind the door, and its drop at the edge: the paper's white, which no place has for its own
// What is typed, each a guess: when the map wakes, under the pictures he holds; and over the album at the end of a map
export const SAYS = { wake: ['Out by the door,', 'or risk one more'], sum: (n, all, hp) => [`${n} of ${all} carried out.`, `The last foe is down to ${hp}.`] };

// Two posts and a lintel, a leaf with two panels and a knob, the lit room behind. `userData.leaf` swings.
export function makeDoor(inks, glow) {
  const g = new THREE.Group(), leaf = new THREE.Group(), add = (into, geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); into.add(q); return q; };
  for (const s of [-1, 1]) add(g, knead(block(8, HIGH - 4, 9, 2.6), 0.6, 12), inks.wood, s * 19.5, (HIGH - 4) / 2, 0); add(g, knead(block(47, 8, 9, 2.6), 0.6, 12), inks.wood, 0, HIGH - 4, 0);
  add(g, new THREE.PlaneGeometry(31, HIGH - 8), glow, 0, (HIGH - 8) / 2, -1.5);
  leaf.position.set(-15.5, 0, 1.5); add(leaf, knead(block(31, HIGH - 8, 3.6, 1.4), 0.5, 12), inks.cup, 15.5, (HIGH - 8) / 2, 0); for (const y of [42, 15]) add(leaf, knead(block(21, y > 30 ? 21 : 20, 1.6, 0.6), 0.3, 9), inks.knob, 15.5, y, 2); add(leaf, new THREE.SphereGeometry(3, 12, 10), inks.digit, 27, 30, 3.6);
  g.add(leaf); g.userData.leaf = leaf; return g;
}

// `inks`: the clay as it lies in the grass; `small`: as it lies in the hand, for the drop at the edge; `over`: where what is typed is drawn (crt.js, the clean layer)
export function makeGate({ scene, over, inks, small, calm }) {
  const lit = () => new THREE.MeshBasicMaterial({ color: LIGHT, transparent: true }), glow = lit(), door = makeDoor(inks, glow), at = { gate: true, x: 0, z: 0 }; door.visible = false; scene.add(door);
  let open = 0, note = null, icon = null;
  return {
    at, door, tall: TALL, get note() { return note; },
    // a new map: where it stands is a rule (carry.js)
    lay(world, camps) { Object.assign(at, doorPlace(world, camps)); door.position.set(at.x, 0, at.z); door.visible = true; open = 0; },
    // for signs.js: the same door, small, on a drop of its own colour; `wanted()`: whether he may leave now; `go()`: a press on the drop is a press on the door
    sign(wanted, go) { if (!icon) { icon = makeDoor(small, lit()); icon.scale.setScalar(0.4); icon.position.y = -HIGH * 0.2; icon.userData.leaf.rotation.y = -0.9; } return { c: at, icon, colour: LIGHT, lit: wanted, act: go, says: 'The way out: go to the door' }; },      // made once: every map asks for it anew
    // `held`: has he a picture in his hands; `give`: how far a finger has pressed it in; `gem`: the ring of light on the ground that is the door's (land.js)
    frame(dt, { held, yaw, time, give, gem }) {
      open += ((held ? 1 : 0) - open) * (calm ? 1 : 1 - Math.exp(-dt * 7)); door.rotation.y = yaw; door.userData.leaf.rotation.y = -open * 1.1; glow.opacity = open; door.scale.setScalar(TALL / HIGH * (1 - 0.1 * give));
      gem.set(at.x, at.z, open > 0.05 ? (1.55 + (calm ? 0 : Math.sin(time * 1.6) * 0.08)) * open + give * 0.4 : 0);
    },
    // one typed note at a time; `at`: where its first line ends (`align` 1) or has its middle (0), and its foot
    tell(lines, where, align = 1, kind = '') { this.hush(); note = makeCaption(over, lines, { at: where, align }); note.kind = kind; note.start(); },
    hush() { if (!note) return; over.root.remove(note.g); note.g.traverse((o) => { o.material?.uniforms?.map?.value?.dispose(); o.geometry?.dispose(); o.material?.dispose(); }); note = null; },
    notes(dt) { note?.frame(dt, calm); },
  };
}
