// The cover of the game (the owner, 2026-12-17: «рисуй их с кей-арта … луна как просто круг теперь читается. Фон скучный. Низ надо деревья повыше поднять, дать им второй слой … Под ним буквы
// и снизу еще 3-й слой под буквами. Который на буквы чуть-чуть наезжает»). From the back: a whirling sky, the battered moon, the far wood, the sleuth of the key art, the near wood, the name, the
// lines to press, and before them the leaves at our feet. Everything stands where PLACES says, so that a layout of the owner's can be typed in as it is.
import * as THREE from '../../vendor/three/three.module.js';
import { load, paintable, vec } from '../clay-battle/cel.js';
import { GAMMA } from '../clay-battle/gamma.js';
import { PALETTES } from '../clay-battle/palettes.js';
import { makeSpark } from '../clay-battle/letters.js';

// How the owner laid it out himself (2026-12-17, docs/concept/layout/): the moon looks out from behind the name, the brim of his hat lies on the name, he is larger than the screen, the lines
// to press lie on his coat, the leaves hide his boots. The middle of a thing, its width, points; the two halves of a strip of wood stand by themselves.
export const PLACES = {
  sky: [196.5, 426, 470], moon: [173.5, 120.8, 187.5], name: [196.5, 198.9, 365.5], sleuth: [185.2, 538.2, 573.5],
  farLeft: [22.6, 355.8, 441], farRight: [316.4, 358.9, 491], nearLeft: [-31, 638, 400], nearRight: [404.2, 604, 436], edgeLeft: [145.5, 738, 530.6], edgeRight: [294, 726.7, 303.6], hill: [196.5, 648, 440],
};
// The name is of one tone (the owner, 2026-12-17: «объедини … по тону, чтобы читалось … чтобы этот круг анимирован был, а потом он проходил, и оставалась только надпись, и по ней … блик»): `one` is its
// paint; rings of `two`, a step darker, run out from its middle as it comes, the last one leaves, then a light crosses it. `side`: the thickness of the letters, `line`: what they are drawn round with.
export const NAME = { line: PALETTES.cover.ink, ...GAMMA.title };
const RINGS = { many: 3, pitch: 52, fast: 1.9, first: 0.7, every: 15 }, LIGHT = { after: 4.1, every: 5, runs: 0.75 };      // points from one ring to the next, rings a second, seconds; `after` the rings the light, then again and again
const { glow: GLOW, hill: HILL } = PALETTES.cover;      // the light over the land, the hill under the lines
const VERT = 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
// the sky turns to and fro round the moon, the further from it the later: a whirl, not a wheel; towards the land it grows light in steps, so that the wood stands out dark against it
const skyOf = (map, eye, tall) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, uniforms: { map: { value: map }, t: { value: 0 }, eye: { value: new THREE.Vector2(...eye) }, tall: { value: tall }, glow: { value: vec(GLOW) } }, vertexShader: VERT,
  fragmentShader: `varying vec2 u; uniform sampler2D map; uniform float t, tall; uniform vec2 eye; uniform vec3 glow; void main() { vec2 p = (u - eye) * vec2(1., tall); float r = length(p), a = sin(t * .5 - r * 5.) * .09 * smoothstep(.1, .5, r) * smoothstep(1.5, .7, r), c = cos(a), s = sin(a); p = mat2(c, s, -s, c) * p * (1. + .018 * sin(t * .8 - r * 9.)); gl_FragColor = vec4(texture2D(map, p / vec2(1., tall) + eye).rgb, 1.); float low = clamp(floor((.74 + .02 * sin(u.x * 23.) + .012 * sin(u.x * 61. + t * .4) - u.y) * 18.), 0., 5.) / 5.; gl_FragColor.rgb = max(gl_FragColor.rgb, mix(vec3(0.), glow, low * .94));  }` });
// the letters: red in the mask is their face, green their thickness
const nameOf = (mask, p, w, h) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, uniforms: { mask: { value: mask }, out_: { value: -1 }, glow: { value: -999 }, size: { value: new THREE.Vector2(w, h) }, one: { value: vec(p.one) }, two: { value: vec(p.two) }, side: { value: vec(p.side) }, line: { value: vec(p.line) }, light: { value: vec(p.light || '#ffffff') } }, vertexShader: VERT,
  fragmentShader: `varying vec2 u; uniform sampler2D mask; uniform float out_, glow; uniform vec2 size; uniform vec3 one, two, side, line, light;
    void main() { vec4 m = texture2D(mask, u); if (m.a < .5) discard; vec2 p = (u - vec2(.5, .46)) * size; float k = out_ - length(p * vec2(1., 1.12)) / ${RINGS.pitch}.; vec3 f = k > 0. && k < ${RINGS.many}. && fract(k) < .5 ? two : one, c = m.r > .5 ? f : m.g > .5 ? side : line;
      float d = p.x + p.y * .5 - glow; if (m.r > .5 && (abs(d) < 13. || abs(d - 25.) < 4.)) c = mix(c, light, .9); else if (m.g > .5 && abs(d) < 13.) c = mix(c, light, .4); gl_FragColor = vec4(c, 1.); }` });

export async function makeCover(root, { H, calm }) {
  const [sky, moon, far, near, edge, man, mask] = await Promise.all(['cover-sky', 'cover-moon', 'cover-far', 'cover-near', 'cover-edge', 'cover-sleuth', 'name-mask'].map((f) => load(`../cel-walk/art/${f}.webp`)));
  sky.wrapS = sky.wrapT = THREE.MirroredRepeatWrapping; const all = {};
  const put = (name, place, map_, order, mat, half) => { const [x, y, w] = PLACES[place], h = w * map_.image.height / map_.image.width * (half === undefined ? 1 : 2), geo = new THREE.PlaneGeometry(w, h, 10, 13); if (half !== undefined) { const a = geo.attributes.uv; for (let k = 0; k < a.count; k++) a.setX(k, (a.getX(k) + half) / 2); } const m = new THREE.Mesh(geo, mat || paintable(map_, [], { boil: 0.8 })); m.position.set(x, -y, 0); m.renderOrder = order; m.name = name; root.add(m); return all[name] = { m, x, y, w, h, u: m.material.uniforms }; };
  const [sx, sy, sw] = PLACES.sky, sh = sw * sky.image.height / sky.image.width, [mx, my] = PLACES.moon; put('sky', 'sky', sky, 80, skyOf(sky, [0.5 + (mx - sx) / sw, 0.5 + (sy - my) / sh], sh / sw)); put('moon', 'moon', moon, 90, paintable(moon, []));
  const tree = (o) => paintable(o, [], { wind: 1.6 }), leaf = (o) => paintable(o, [], { wind: 4 }); put('far wood left', 'farLeft', far, 92, tree(far), 0); put('far wood right', 'farRight', far, 92, tree(far), 1);
  const him = put('sleuth', 'sleuth', man, 114); put('near wood left', 'nearLeft', near, 108, tree(near), 0); put('near wood right', 'nearRight', near, 116, tree(near), 1);
  // the hill he stands on, under the lines; its top is uneven
  const [hx, hy, hw] = PLACES.hill, hill = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-0.5, 1], ...Array.from({ length: 23 }, (_, k) => [k / 22 - 0.5, ((k * 7) % 5) * 0.008 + (k / 11 - 1) ** 2 * 0.06]), [0.5, 1]].map(([x, y]) => new THREE.Vector2(x * hw, -y * (H + 20 - hy))))), new THREE.MeshBasicMaterial({ color: HILL, depthTest: false, transparent: true, side: THREE.DoubleSide })); hill.position.set(hx, -hy, 0); hill.renderOrder = 106; hill.name = 'hill'; root.add(hill);
  const nw = PLACES.name[2], title = put('Sticky Case', 'name', mask, 110, nameOf(mask, NAME, nw, nw * mask.image.height / mask.image.width)); const spark = makeSpark(112); root.add(spark); put('leaves left', 'edgeLeft', edge, 130, leaf(edge), 0); put('leaves right', 'edgeRight', edge, 130, leaf(edge), 1);
  // `t`: seconds since the page came. The moon sinks in, he rises, the name slaps on the moon and quivers like gum; the leaves come last
  return { all, frame(t, beat) {
    const s = calm ? 0 : Math.floor(t * 12) / 12, ease = (d, l) => (calm ? 1 : 1 - (1 - Math.max(0, Math.min(1, (s - d) / l))) ** 3), v = calm ? 9 : Math.max(0, Math.floor(t * 24) / 24 - 0.34), wet = Math.exp(-v * 5.5) * Math.cos(v * 19), again = calm ? 0 : Math.max(0, s % 6 - 5.2) / 0.8, gum = Math.sin(again * Math.PI * 4) * (1 - again) * 0.035;
    all.sky.u.t.value = s; for (const n in all) if (all[n].u.beat) all[n].u.beat.value = calm ? 0 : beat;
    all.moon.m.position.y = -all.moon.y + (1 - ease(0, 0.5)) * 300; him.m.position.y = -him.y - (1 - ease(0.05, 0.4)) * 520; title.m.visible = v > 0; title.m.scale.set(1 + wet * 0.22 + gum, 1 - wet * 0.3 - gum, 1);
    // the rings go as drawings do, twelve a second; the light twice as quick, and a star where it leaves the last letter
    const q = calm ? -1 : t - RINGS.first, gone = q - LIGHT.after, u = gone < 0 ? -1 : Math.floor(gone % LIGHT.every * 24) / 24 / LIGHT.runs, star = u > 0.8 ? Math.sin(Math.min(1, (u - 0.8) / 0.6) * Math.PI) : 0; title.u.out_.value = q < 0 ? -1 : Math.floor(q % RINGS.every * 12) / 12 * RINGS.fast; title.u.glow.value = u < 0 || u > 1 ? -999 : (u - 0.5) * (nw + 120);
    spark.visible = star > 0.05; if (spark.visible) { spark.position.set(title.x + nw * 0.462, -(title.y - title.h * 0.3), 1); spark.scale.setScalar(26 * star); spark.rotation.z = u * 1.1; }
    for (const n of ['far wood left', 'far wood right']) all[n].m.position.y = -all[n].y - (1 - ease(0, 0.4)) * 160; for (const n of ['near wood left', 'near wood right']) all[n].m.position.y = -all[n].y - (1 - ease(0.1, 0.4)) * 220; for (const [n, d] of [['leaves left', -1], ['leaves right', 1]]) all[n].m.position.x = all[n].x + d * (1 - ease(0.3, 0.4)) * 260;
  } };
}
