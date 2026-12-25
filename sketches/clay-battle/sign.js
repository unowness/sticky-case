// The second of the shot: what is seen of it, and what the thumb did (the rules: rules.js makeMoment, makePump; guns.js says which a weapon has). Nothing is written about it and nothing is counted; it is all on the drum, the thing under
// the thumb. A press or a release is answered at once: the drum is white for a drawing. ?sign=off: none of this, a held shot is aimed, as it was.
// The revolver: a glint that runs once over the drum. His words, 2026-12-20: «максимум, что можно позволить, там в центре барабана светяшку какую-нибудь или блик по барабану». Of the three kinds on sheet 1049 he took the glint
// (S1·B); the lamp in the hub and the # over a foe who looks away are in git, d514cea.
// The lighter: a flame in the middle of its drum burns low, grows and stands high, over and over (`flame`). The cork rifle: held, the cork swells, stands full, shakes, and bursts out if nobody lets go (`pump`).
import * as THREE from '../../vendor/three/three.module.js';
import { clay, knead } from './clay.js';
import { GUNS } from './guns.js';
import { PUMP, makeMoment, makePump } from './rules.js';

export const SAYS = 'while a glint runs over it';      // for who hears the screen read to him
const BEAT = 1000 / 12;      // the puppets' own clock

// a flame of clay that stands in the middle of the drum, always upright: an orange tongue, a yellow one in it, ink behind. set(h): how high it stands, 0: none, 1: up to the rim of the drum
function makeFlame(ui, dr) {
  const g = new THREE.Group(); g.position.set(0, -dr * 0.2, 46); g.visible = false; ui.drum.add(g);
  const tongue = (w, h) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(w * 1.15, 0, w * 1.1, h * 0.42, w * 0.42, h * 0.66); s.bezierCurveTo(w * 0.2, h * 0.76, w * 0.22, h * 0.9, w * 0.3, h); s.bezierCurveTo(-w * 0.35, h * 0.9, -w * 0.45, h * 0.7, -w * 0.62, h * 0.5); s.bezierCurveTo(-w * 1.2, h * 0.2, -w * 0.9, 0, 0, 0); return s; };
  const cake = (w, h, deep, paint, z) => { let b = new THREE.ExtrudeGeometry(tongue(w, h), { depth: deep, bevelEnabled: true, bevelThickness: 4, bevelSize: 3, bevelSegments: 4, curveSegments: 14 }); b = knead(b, 0.6, 16); return ui.mesh(b, clay(paint, { dent: 0.2 }), g, 0, 0, z); };
  const back = new THREE.Mesh(new THREE.ShapeGeometry(tongue(dr * 0.4, dr * 1.2), 18), new THREE.MeshBasicMaterial({ color: '#0b0a14' })); back.scale.set(1.16, 1.06, 1); back.position.set(0, -4, -2); g.add(back);
  cake(dr * 0.33, dr * 1.1, 6, '#ff6a1f', 0); cake(dr * 0.17, dr * 0.56, 4, '#ffd23c', 8);
  return { paint(p) { back.material.color.set(p.ink); }, set(h, lean = 0) { g.visible = h > 0; if (h > 0) { g.scale.set(0.55 + h * 0.45, h, 0.6 + h * 0.4); g.rotation.z = lean; } } };
}

// `free()`: he may fire; `burst`: what happens when the cork goes by itself; `drums`: the drum in his hand (drums.js)
export function makeSign({ W, H, ui, sounds, calm, drums, burst, at: [dx, dy, dr] }) {
  let m = makeMoment(Math.random), gun = null, shown = false, yes = 0, flame = null, pal = null, left = 0, beatWas = -1;      // `yes`: it has just been answered, fades to 0; `left`: how full the cork still is, going back
  const pumps = () => !!m.stop, flames = () => !!GUNS[gun]?.flame, out = { air: 0, shake: 0 };      // `out`: what the whole drum does of it: how far it swells, 0 to 1, and which way it is thrown at this drawing
  // a band of light in the paint of the drum itself, bent by its dents; `gleam`: the drum's middle as the camera sees it, where the band is, how white the whole drum is
  const gleam = { value: new THREE.Vector4(dx - W / 2, H / 2 - dy, -999, 0) };
  for (const m of ui.glints) { const own = m.onBeforeCompile; m.onBeforeCompile = (s) => { own(s); s.uniforms.gleam = gleam; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 gleam;')
    .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n{ vec2 q = -vViewPosition.xy - gleam.xy; float d = (q.x - q.y * .55) / 1.14 - gleam.z + (normal.x + normal.y) * 2.5; float b = max(smoothstep(13., 10., abs(d)), smoothstep(5., 3., abs(d + 22.))); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1., .99, .94), max(b * .9, gleam.w)); }'); }; }
  // the cork by drawings: it swells step by step, stands full, then trembles harder and harder and reddens
  function pumping(dt, held, fresh) {
    if (held) { if (!m.on) m.start(); const l = m.tick(dt * 1000); if (l === 1 || l === 2) sounds.play('load'); else if (l === 3) sounds.play('sign'); else if (l === 4) { m.let(); left = 0; drums.air(0, 0); out.air = out.shake = 0; return burst(); } } else if (m.on) m.stop();
    if (!fresh) return; if (!m.on) { left = left > 0.05 ? left * 0.45 : 0; drums.air(left, 0); out.air = left; out.shake = 0; return; }
    const hot = m.level === 3 ? 0.35 + 0.65 * Math.min(1, (m.t - m.at) / m.lasts) : 0; left = Math.min(1, m.t / PUMP.full) + hot * 0.25; drums.air(left, hot); out.air = left; out.shake = hot && !calm ? (beatWas % 2 ? 1 : -1) * hot : 0;
  }
  return { get on() { return m.on; }, get moment() { return m; }, get pumps() { return pumps(); }, get teaches() { return pumps() ? 'pump' : flames() ? 'flame' : 'glint'; }, out,
    reset(worn, id) { gun = id; m = GUNS[id].pump ? makePump(Math.random, worn) : makeMoment(Math.random, worn, id); shown = false; yes = left = 0; out.air = out.shake = 0; flame?.set(0); if (flames()) { flame ||= makeFlame(ui, dr); if (pal) flame.paint(pal); } },
    paint(p) { pal = p; flame?.paint(p); },
    // a press on the drum: was it the moment? If it was, it is answered before the finger is up. The cork is not pressed but held: let() says what has become of it
    pressed() { if (pumps()) return false; const hit = m.press(); if (hit) { shown = false; yes = 1; } return hit; },
    let() { if (!pumps()) return 'sure'; const how = m.on ? m.let() : 'sure'; if (how === 'crit') yes = 1; return how; },
    close() { if (pumps()) m.stop(); else m.close(); shown = false; },
    // `free`: he may fire and no finger is down; only that time brings it nearer. `held`: he may fire and his thumb lies on the drum; `there`: a dart is in and nobody strikes
    frame(dt, beat, free, held = false, there = true) {
      const n = Math.floor(performance.now() / BEAT), fresh = n !== beatWas; beatWas = n; yes = Math.max(0, yes - dt / 0.3); gleam.value.w = yes > 0.65 ? 0.85 : yes * 0.3; if (pumps()) { gleam.value.z = -999; return pumping(dt, held, fresh); }
      const said = m.tick(dt * 1000, free); if (said === 'came') { shown = true; sounds.play('sign'); } else if (said === 'went') shown = false;
      if (flames()) { gleam.value.z = -999; if (!fresh) return; const grows = Math.max(0, m.near * 2 - 1);      // half the wait it burns low, then it grows, so that he sees it coming
        flame.set(!there ? 0 : m.on ? (calm ? 1 : [1, 0.94][n % 2]) : 0.36 + (calm ? 0 : [0, 0.05, -0.03][n % 3]) + grows * 0.36, calm ? 0 : [0.05, -0.04, 0.02, -0.06][n % 4]); return; }
      const R = dr + 6, steps = m.lasts / 1000 * 24;      // it runs at 24 drawings a second, the fight's own beat
      gleam.value.z = shown ? (calm ? 0 : -R + 2 * R * Math.floor(m.gone * steps) / steps) : -999;
    } };
}
