// The look over the 3D: the scene is drawn small into a texture, then a full-screen pass prints it in a manner. The
// interface is HTML and stays as it is. One switch: `?look=`, game.setLook(name), the LOOK links under the phone.
//   palette  the default: ordered dither between the two nearest of the stage's few inks, so the colours stay the
//            concept's (the owner: «сделай пока лучше стиль dithering», then «беру S1·B» on sheet 869).
//   ascii    each cell filled with the scene's colour, a black glyph printed in it, denser where darker (the owner's
//            PRINT on sheet 864, «беру S1·C»; the default before the dither, kept since his «пока»).
//   plain    the picture as it is.
//   acid     «Кислотный эфир» (EarthBound's battles, Moon, Lunacid): the picture a third of the screen, the figures in
//            their own textures snapped and warped like the PS1 (ui/acid.js); where the scene is empty, a scrolling
//            pattern of two inks (checker, zigzag, grid), one per foe.
//            Picked on sheet 901 over cel (manner C), obra (two inks dithered) and boil (odd inks boiling); all three
//            are gone.

import * as THREE from 'three';
import { TUNING } from '../core/tuning.js';
import { TOKENS } from '../core/tokens.js';
import { LOOK as INKS } from '../core/palette.js';
import { BAYER4 } from './scene.js';

export const LOOKS = ['plain', 'ascii', 'palette', 'acid'];
// The looks that dress the fight (ui/acid.js) and frame it closer; acid also has the simple interface and the hit's
// feel (ui/simplehud.js, ui/fight.js).
export const DRESSED = ['acid'];
export const SIMPLE_LOOKS = ['acid'];
// acid's two-ink patterns behind the fight, in the shader's order.
export const ACID_PATTERNS = ['checker', 'zigzag', 'grid'];

const VERTEX = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
// Every pass reads one texel of the small scene per cell or pixel, in sRGB, as `c`, at `at` (cell units).
const HEAD = `
  uniform sampler2D tScene; uniform vec2 uGrid; uniform vec3 uInk; uniform float uTime;
  varying vec2 vUv;
  vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
  float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
  ${BAYER4}
`;
const READ = `
  vec2 at = vUv * uGrid;
  vec3 c = toSRGB(texture2D(tScene, (floor(at) + 0.5) / uGrid).rgb);
`;
const FRAGMENTS = {
  ascii: `${HEAD}
    uniform sampler2D tGlyphs; uniform float uCount;
    void main() {
      ${READ}
      float idx = min(floor((1.0 - luma(c)) * uCount), uCount - 1.0);
      vec2 inCell = fract(at);
      float a = texture2D(tGlyphs, vec2((idx + inCell.x) / uCount, inCell.y)).r;
      gl_FragColor = vec4(mix(c, uInk, a), 1.0);
    }`,
  palette: `${HEAD}
    uniform vec3 uInks[${INKS.inks.length}];
    void main() {
      ${READ}
      vec3 a = uInks[0], b = uInks[0]; float da = 1e9, db = 1e9;
      for (int k = 0; k < ${INKS.inks.length}; k++) {
        vec3 d = c - uInks[k]; float e = dot(d, d);
        if (e < da) { db = da; b = a; da = e; a = uInks[k]; } else if (e < db) { db = e; b = uInks[k]; }
      }
      vec3 ab = b - a;
      float t = clamp(dot(c - a, ab) / max(dot(ab, ab), 1e-5), 0.0, 1.0);
      gl_FragColor = vec4(t > bayer4(at) ? b : a, 1.0);
    }`,
  acid: `${HEAD}
    uniform vec3 uBack[2]; uniform vec2 uScroll; uniform vec3 uPattern;
    // One of the patterns in two inks (0 or 1) at a picture pixel; c is the cell.
    float pattern(float kind, vec2 p, float c) {
      if (kind < 0.5) return mod(floor(p.x / c) + floor(p.y / c), 2.0);
      if (kind < 1.5) return mod(floor((p.y + abs(mod(p.x, c * 1.5) - c * 0.75)) / (c * 0.5)), 2.0);
      return max(step(c - 2.0, mod(p.x, c)), step(c - 2.0, mod(p.y, c)));
    }
    void main() {
      vec2 at = vUv * uGrid;
      vec4 s = texture2D(tScene, (floor(at) + 0.5) / uGrid);
      if (s.a > 0.5) { gl_FragColor = vec4(toSRGB(s.rgb), 1.0); return; }
      vec2 p = floor(at);
      // The whole pattern scrolls as one (in whole pixels), then is tilted about the middle by its angle.
      p -= floor(uScroll * uTime);
      float ca = cos(uPattern.z), sa = sin(uPattern.z);
      p = mat2(ca, sa, -sa, ca) * (p - uGrid * 0.5) + uGrid * 0.5;
      gl_FragColor = vec4(pattern(uPattern.x, p, uPattern.y) > 0.5 ? uBack[1] : uBack[0], 1.0);
    }`,
};

// The glyphs in one row, white on black, the emptiest first.
function glyphAtlas(ramp, px) {
  const canvas = document.createElement('canvas');
  canvas.width = px * ramp.length; canvas.height = px;
  const g = canvas.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `${TOKENS.fontWeight} ${Math.round(px * 0.9)}px ${TOKENS.mono}`;
  [...ramp].forEach((ch, k) => g.fillText(ch, k * px + px / 2, px / 2 + 1));
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

const srgb = (hex) => { const o = {}; new THREE.Color(hex).getRGB(o, THREE.SRGBColorSpace); return new THREE.Vector3(o.r, o.g, o.b); };

export function makeLook(renderer) {
  const A = TUNING.render.ascii, D = TUNING.render.dither, R = TUNING.render;
  const target = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
  const shared = {
    tScene: { value: target.texture }, uGrid: { value: new THREE.Vector2(1, 1) },
    uInk: { value: srgb(INKS.ink) }, uTime: { value: 0 },
  };
  const extra = {
    ascii: () => ({ tGlyphs: { value: glyphAtlas(A.ramp, A.glyphPx) }, uCount: { value: A.ramp.length } }),
    palette: () => ({ uInks: { value: INKS.inks.map(srgb) } }),
    acid: () => ({ uBack: { value: acidBack }, uScroll: { value: acidScroll }, uPattern: { value: acidPattern } }),
  };
  // acid's two inks behind, as the palette sets them (setAcid), and their pattern (setPattern).
  const acidBack = [0, 1].map(() => new THREE.Vector3());
  const setAcid = (set) => set.back.forEach((hex, k) => acidBack[k].copy(srgb(hex)));
  // The scroll in picture pixels a second: the picture's y runs up, so a pattern going down reads from above.
  const acidPattern = new THREE.Vector3(0, 12, 0), acidScroll = new THREE.Vector2(0, 0);
  const setPattern = (name, cell, degrees = 0, way = 'down') => {
    acidPattern.set(Math.max(0, ACID_PATTERNS.indexOf(name)), cell, (degrees * Math.PI) / 180);
    const v = R.acid.drift;
    acidScroll.set(way === 'right' ? v : 0, way === 'right' ? 0 : -v);
  };
  // A look's pixel, in points; acid draws over an empty (clear) background.
  const pixelOf = (look) => (R[look] && R[look].pixel) || D.pixel;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const screen = new THREE.Scene();
  screen.add(quad);
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const materials = {}; // made on first use, one per look
  const size = new THREE.Vector2(), buffer = new THREE.Vector2(), saved = new THREE.Vector2();

  function material(look) {
    return (materials[look] ||= new THREE.ShaderMaterial({
      vertexShader: VERTEX, fragmentShader: FRAGMENTS[look], depthTest: false, depthWrite: false,
      uniforms: { ...shared, ...extra[look]() },
    }));
  }

  // Draws `scene` through `camera` in `look` (not plain). `cut` holds the see-through hole's uniforms, given in the
  // screen's drawing pixels: they are scaled to the small texture for the scene's pass and put back after. `scale`: the
  // renderer's size units a point, so a picture drawn at twice its shown size keeps the screen's cell.
  function render(scene, camera, cut, look, scale = 1, time = 0) {
    renderer.getSize(size);
    const ascii = look === 'ascii';
    const cell = (ascii ? A.cell : pixelOf(look)) * scale;
    const cols = Math.max(1, Math.ceil(size.x / cell)), rows = Math.max(1, Math.ceil(size.y / cell));
    const each = ascii ? A.samples : 1;
    const w = cols * each, h = rows * each;
    if (target.width !== w || target.height !== h) target.setSize(w, h);
    renderer.getDrawingBufferSize(buffer);
    const k = h / buffer.y;
    saved.copy(cut.uCutCentre.value);
    const radius = cut.uCutRadius.value;
    cut.uCutCentre.value.set(saved.x * (w / buffer.x), saved.y * k);
    if (radius > 0 && radius < 1e4) cut.uCutRadius.value = radius * k;
    renderer.setRenderTarget(target);
    const clearAlpha = renderer.getClearAlpha();
    if (look === 'acid') renderer.setClearAlpha(0);
    renderer.render(scene, camera);
    renderer.setClearAlpha(clearAlpha);
    renderer.setRenderTarget(null);
    shared.uTime.value = time;
    cut.uCutCentre.value.copy(saved);
    cut.uCutRadius.value = radius;
    shared.uGrid.value.set(cols, rows);
    quad.material = material(look);
    renderer.render(screen, flat);
  }

  // Whether a look is a pass drawn here (the others draw the scene as it is).
  const passes = (name) => !!FRAGMENTS[name];
  return { render, passes, setAcid, setPattern };
}
