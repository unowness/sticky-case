// A thrown thing after it has hit him, on the screen (the rules: throws.js): it bounces up over him and hangs there to be shot down. Clay flies, as in every throw; nothing is drawn over the picture. When it can be hit it is white
// for a drawing and a glint runs over it, the sign he knows from the drum. battle.js asks up() once a thing has hit, and hands over the thumb that presses the drum: press().
import * as THREE from '../../vendor/three/three.module.js';
import { PATIENCE, UP, makeUp } from './throws.js';

const BEAT = 1000 / 12, FALL = 340;      // the puppets' own clock; ms for a thing nobody wanted to be gone
const PLACE = [194, 252], LARGE = 0.8;      // where it hangs, in the free sky between the television and his counter, and how large, a share of what it is in the hand

// `c`: what battle.js hands over of itself
export function makeBounce(c) {
  const { ui, bag, sounds, lessons, hints, calm, shown } = c, falls = []; let m = null, thing = null, from = [0, 0], small = 1, at = [0, 0], word = null, done = null, white = 0, was = -1, beatWas = -1, keeps = false;      // `keeps`: the boomerang brings it back to him, however it ends
  // the glint: a round light on whatever clay of the hand lies in it: where, as the camera sees it, how white, how far the band has run
  const spot = { value: new THREE.Vector4(0, 0, 0, -999) };
  for (const q of Object.values(bag.colours)) { const own = q.onBeforeCompile; q.onBeforeCompile = (s) => { own(s); s.uniforms.spot = spot; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 spot;')
    .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n{ vec2 q = -vViewPosition.xy - spot.xy; float d = (q.x - q.y * .55) / 1.14 - spot.w, b = max(smoothstep(6., 4.5, abs(d)), smoothstep(2.6, 1.6, abs(d + 11.))); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1., .99, .94), step(length(q), 44.) * max(b * .9, spot.z)); }'); }; }
  const put = ([x, y], k, turn) => { at = [x, y]; thing.g.position.set(x, -y, 40); thing.g.scale.setScalar(k); thing.turn.rotation.set(turn * -0.7, 0, 0.1 + turn); };
  const news = () => shown && !lessons.known('up'), over = (how) => { const f = done; spot.value.z = 0; spot.value.w = -999; word?.hide(); done = null; f?.(how); };
  const drop = () => { if (thing && !keeps) falls.push({ thing, x: at[0], y: at[1], t: 0, k: thing.g.scale.x, side: Math.sign(at[0] - from[0]) || 1 }); thing = m = null; };
  return { set keeps(v) { keeps = v; }, get on() { return !!m; }, get rules() { return m; }, get at() { return at; }, get glint() { return spot.value.w; },
    // `t`: the thing, where it has hit him: `p`. Answers `hit` when the drum was pressed in time: then the thing is the caller's again, where it hangs; else it falls by itself
    async up(t, p, sharp = 1) { thing = t; from = p; small = t.g.scale.x; m = makeUp({ sharp, patience: news() ? PATIENCE : 0 }); was = -1; white = 0; if (news()) lessons.seen('up'); const how = await new Promise((f) => { done = f; }); if (how === 'hit') { lessons.done('up'); m = null; } else drop(); return how; },
    press() { if (!m) return false; const yes = m.press(); if (yes) { white = 1; spot.value.z = 1; } over(m.end); return yes; },
    // he does something else, or it is over
    leave() { if (!m) return; m.leave(); if (done) return over('early'); thing = m = null; },
    frame(dt) {
      const n = Math.floor(performance.now() / BEAT), fresh = n !== beatWas; beatWas = n; word?.frame(dt, calm);
      for (const f of [...falls]) { f.t += dt * 1000 / FALL; f.thing.g.position.set(f.x + f.side * 26 * f.t, -(f.y - 40 * f.t + 300 * f.t * f.t), 40); f.thing.g.scale.setScalar(Math.max(0.01, f.k * (1 - f.t))); if (!calm) f.thing.turn.rotation.z += dt * 9; if (f.t >= 1) { bag.drop(f.thing); falls.splice(falls.indexOf(f), 1); } }
      if (!m || !done) return; const end = m.tick(dt * 1000), slow = calm ? 0 : 1; white = Math.max(0, white - dt / 0.1);
      if (m.on && was !== 1) { was = 1; white = 1; sounds.play('sign'); } if (m.waits) { word ||= hints.make.over('Tap: shoot', 'it down'); if (!word.on) word.start(); }
      const u = Math.min(1, m.t / UP.rise), e = 1 - (1 - u) ** 2, hang = u >= 1 ? n % 2 : 0; put([from[0] + (PLACE[0] - from[0]) * e, from[1] + (PLACE[1] - from[1]) * e - hang * 3 * slow], small + (LARGE * c.size(thing.kind) - small) * e, slow * (-5 * (1 - e) + (u >= 1 ? [0.06, -0.08][n % 2] : 0)));
      if (fresh || spot.value.w < -900) spot.value.w = m.on ? (calm ? 0 : -40 + 80 * ((m.t - UP.rise) / (m.off - UP.rise)) + (m.waits ? (n % 8) * 10 : 0)) : -999;
      spot.value.x = thing.g.position.x - c.W / 2; spot.value.y = thing.g.position.y + c.H / 2; spot.value.z = white; if (end) over(end);
    } };
}
