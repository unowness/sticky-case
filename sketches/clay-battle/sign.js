// The one moment of a fight (rules.js MOMENT: when it comes, how long it stays) and what is seen of it: three kinds of one sign behind ?sign=, till the owner takes one. Nothing is written about it and nothing is counted. His words, 2026-12-20:
// «максимум, что можно позволить, там в центре барабана светяшку какую-нибудь или блик по барабану, или там блик, если нажать там, когда на враге какая-то такая символ решетки появляется, то есть он, знаете, отвлекся».
//   lamp   the hub of the drum is a lamp: it goes on, and its light lies on the clay round it, so that a thumb on the drum does not hide it
//   glint  a light runs once over the drum, from one edge to the other: while it is on the drum it is the moment
//   hash   a # over the foe, and he looks the other way: his own cel, turned over; the set turns its glass away
// A press in it is answered at once: the lamp flares, the drum is white for a drawing, a quick glint runs. With no ?sign= nothing of this is made.
import * as THREE from '../../vendor/three/three.module.js';
import { makeMoment } from './rules.js';
import { makeWord } from './letters.js';
import { CLEAN } from './crt.js';
import { SIZE } from './sizes.js';

export const SIGNS = ['lamp', 'glint', 'hash'];
export const SAYS = { lamp: 'while the light is on', glint: 'while a glint runs over it', hash: 'while the foe looks away' };      // for who hears the screen read to him
const LAMP = '#ffd84a', TURN = [1, 0.3, -0.55, -1];      // TURN: how wide the foe is, drawing after drawing, as he turns over
// where the # stands, by the head that has turned away: the middle of its foot
const HASH = { garden: [232, 192], gate: [222, 214], clocks: [228, 172], hollow: [207, 185], set: [332, 206] };

export function makeSign({ kind, W, H, ui, stage, over, sounds, calm, at: [dx, dy, dr] }) {
  let m = makeMoment(Math.random), shown = false, pop = 0, yes = 0, turned = 0, word = null, step = 0;      // `pop`: it has just come, `yes`: it has just been answered, both fade to 0
  // the glint: a band of light in the paint of the drum itself, bent by its dents; `gleam`: the drum's middle as the camera sees it, where the band is, how white the whole drum is
  const gleam = { value: new THREE.Vector4(dx - W / 2, H / 2 - dy, -999, 0) };
  if (kind !== 'lamp') for (const n of ['drum', 'hub', 'nock']) { const own = ui.M[n].onBeforeCompile; ui.M[n].onBeforeCompile = (s) => { own(s); s.uniforms.gleam = gleam; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 gleam;')
    .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n{ vec2 q = -vViewPosition.xy - gleam.xy; float d = (q.x - q.y * .55) / 1.14 - gleam.z + (normal.x + normal.y) * 2.5; float b = max(smoothstep(13., 10., abs(d)), smoothstep(5., 3., abs(d + 22.))); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1., .99, .94), max(b * .9, gleam.w)); }'); }; }
  const lamp = kind === 'lamp' ? new THREE.PointLight(LAMP, 0, dr * 1.9, 0) : null, glow = new THREE.Color(LAMP), hub = ui.turn.children[2];
  if (lamp) { lamp.position.set(0, 0, 58); lamp.layers.enable(CLEAN); ui.drum.add(lamp); }
  const words = {}; const hash = () => (words[stage.now] ||= (([x, y]) => makeWord(over, '#', { from: [x - 30, y], to: [x + 30, y], cap: SIZE.hit, order: 62, high: 4, burst: 2, glow: 0, air: 0.6 }))(HASH[stage.now]));
  const go = () => { shown = false; word?.stop(); word = null; };
  return { kind, get on() { return m.on; }, get moment() { return m; },
    reset(worn) { m = makeMoment(Math.random, worn); for (const k in words) words[k].hide(); shown = false; word = null; pop = yes = turned = 0; },
    // a press on the drum: was it the moment? If it was, it is answered before the finger is up
    pressed() { const hit = m.press(); if (hit) { word?.hide(); go(); yes = 1; turned = 0; } return hit; },
    close() { m.close(); if (shown) go(); },
    frame(dt, beat, free) {
      const said = m.tick(dt * 1000, free); if (said === 'came') { shown = true; pop = 1; sounds.play('sign', kind); if (kind === 'hash') { word = hash(); word.start(); } } else if (said === 'went') go();
      pop *= Math.exp(-dt * 9); yes = Math.max(0, yes - dt / 0.3); step += dt * 12; const drawing = step >= 1; if (drawing) step %= 1;
      if (lamp) { const out = Math.max(0, (m.gone - 0.82) / 0.18), lit = shown ? (1 - out) * (calm || beat % 3 ? 1 : 0.88) : 0, v = Math.max(lit, yes); lamp.intensity = v * (2.6 + pop * 1.4 + yes * 4); ui.M.hub.emissive.copy(glow).multiplyScalar(v); hub.scale.setScalar(1 + (shown ? 0.12 : 0) + pop * 0.3 + yes * 0.5); }
      else if (kind === 'glint') { const R = dr + 6; gleam.value.z = shown ? (calm ? 0 : -R + 2 * R * Math.floor(m.gone * m.lasts / 1000 * 24) / (m.lasts / 1000 * 24)) : -999; gleam.value.w = yes > 0.65 ? 0.85 : yes * 0.3; }
      else {
        gleam.value.z = yes > 0 ? (calm ? 0 : -dr + 2.4 * dr * (1 - yes)) : -999; if (drawing) turned = Math.max(0, Math.min(TURN.length - 1, turned + (shown ? 1 : -1)));
        if (stage.boss) { ui.tv.rotation.y += turned / 3 * 1.05; stage.tv.face.scale.x = turned > 1 ? -1 : 1; } else { stage.foe.g.scale.x *= TURN[turned]; stage.foe.g.children[0].position.x = turned > 1 ? -5 : 5; }
      }
      for (const k in words) words[k].frame(dt, beat, calm ? 0 : 0.6);
    } };
}
