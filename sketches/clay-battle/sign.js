// The one moment of a fight (rules.js MOMENT: when it comes, how long it stays) and what is seen of it: a glint that runs once over the drum. Nothing is written about it and nothing is counted.
// His words, 2026-12-20: «максимум, что можно позволить, там в центре барабана светяшку какую-нибудь или блик по барабану». Of the three kinds on sheet 1049 he took the glint (S1·B); the lamp
// in the hub and the # over a foe who looks away are in git, d514cea. A press in it is answered at once: the drum is white for a drawing. ?sign=off: none of this, a held shot is aimed, as it was.
import * as THREE from '../../vendor/three/three.module.js';
import { makeMoment } from './rules.js';

export const SAYS = 'while a glint runs over it';      // for who hears the screen read to him

export function makeSign({ W, H, ui, sounds, calm, at: [dx, dy, dr] }) {
  let m = makeMoment(Math.random), shown = false, yes = 0;      // `yes`: it has just been answered, fades to 0
  // a band of light in the paint of the drum itself, bent by its dents; `gleam`: the drum's middle as the camera sees it, where the band is, how white the whole drum is
  const gleam = { value: new THREE.Vector4(dx - W / 2, H / 2 - dy, -999, 0) };
  for (const n of ['drum', 'hub', 'nock']) { const own = ui.M[n].onBeforeCompile; ui.M[n].onBeforeCompile = (s) => { own(s); s.uniforms.gleam = gleam; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 gleam;')
    .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n{ vec2 q = -vViewPosition.xy - gleam.xy; float d = (q.x - q.y * .55) / 1.14 - gleam.z + (normal.x + normal.y) * 2.5; float b = max(smoothstep(13., 10., abs(d)), smoothstep(5., 3., abs(d + 22.))); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1., .99, .94), max(b * .9, gleam.w)); }'); }; }
  return { get on() { return m.on; }, get moment() { return m; },
    reset(worn) { m = makeMoment(Math.random, worn); shown = false; yes = 0; },
    // a press on the drum: was it the moment? If it was, it is answered before the finger is up
    pressed() { const hit = m.press(); if (hit) { shown = false; yes = 1; } return hit; },
    close() { m.close(); shown = false; },
    frame(dt, beat, free) {      // `free`: he may fire and no finger is down; only that time brings it nearer
      const said = m.tick(dt * 1000, free); if (said === 'came') { shown = true; sounds.play('sign'); } else if (said === 'went') shown = false;
      yes = Math.max(0, yes - dt / 0.3); const R = dr + 6, steps = m.lasts / 1000 * 24;      // it runs at 24 drawings a second, the fight's own beat
      gleam.value.z = shown ? (calm ? 0 : -R + 2 * R * Math.floor(m.gone * steps) / steps) : -999; gleam.value.w = yes > 0.65 ? 0.85 : yes * 0.3;
    } };
}
