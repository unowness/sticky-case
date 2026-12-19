// The last pass over a painted stage and a clay interface. Two switches of Settings (the owner, sheet 1036: «беру S2·G», «беру S3·B», «Давай их в
// настройках можно включать-выключать. Ну и включать вместе.», 2026-12-19): PIXELS draws the stage small, one pixel for two points, hard and never
// blurred; LINES lays the tube's scan line under every two points and its three stripes over the stage. Both: the sharp television. Neither: the soft line.
// The interface lies over the stage as the soft line draws it, with a hard shadow under it; the switches touch the stage alone. The old blurred tape is gone.
import * as THREE from '../../vendor/three/three.module.js';
import { chosen } from './choice.js';

// the stage's pixel with PIXELS, in points (on the glass: whole pixels of it, so that every one is as wide as the next); the stage is drawn at FINE pixels a point
export const PIXEL = 2, FINE = 2;
// what is read or pressed among the painted words (makeWord's `clean`) lies on this layer: drawn last, on the glass itself, never pixelated nor lined
export const CLEAN = 3;
// the four looks by their switches, and the one the player chose (both on, the first time)
export const fxOf = (pixels, lines) => (pixels ? (lines ? 'tv' : 'pixels') : lines ? 'lines' : 'soft'), SWITCHES = { tv: [true, true], pixels: [true, false], lines: [false, true], soft: [false, false] };
export const chosenFx = (asked) => (SWITCHES[asked] ? asked : fxOf(chosen('pixels'), chosen('lines')));

export function makeCrt(W, H, stencil = false) {
  const rt = (w, h, samples, filter, stencilBuffer = false) => new THREE.WebGLRenderTarget(w, h, { samples, minFilter: filter, magFilter: filter, stencilBuffer });
  // The stage is always drawn fine; PIXELS then takes the mean of each square of it (as the sheet did), into `small`, whose pixel is a whole number of the glass's
  const near = THREE.NearestFilter, lin = THREE.LinearFilter, fine = rt(W * FINE, H * FINE, 4, lin, stencil), u = rt(W * FINE, H * FINE, 4, lin), small = rt(1, 1, 0, near), glass = new THREE.Vector2();
  const FX = Object.fromEntries(Object.entries(SWITCHES).map(([k, [pixels, lines]]) => [k, { s: fine, u, cut: 0, pixels: pixels ? 1 : 0, lines: lines ? 1 : 0 }]));
  const flat = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }', SHARED = { s: { value: null }, u: { value: null }, fore: { value: null }, deep: { value: 0 } };
  const down = new THREE.Scene(), mean = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { f: { value: fine.texture }, span: { value: new THREE.Vector2() } }, vertexShader: flat,
    fragmentShader: `uniform sampler2D f; uniform vec2 span; void main() { vec2 p = floor(gl_FragCoord.xy); vec3 c = vec3(0.); for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) c += texture2D(f, (p + (vec2(float(i), float(j)) + .5) / 4.) * span).rgb; gl_FragColor = vec4(c / 16., 1.); }` });
  down.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mean)); down.children[0].frustumCulled = false;
  // the tube, by the sheet's numbers (docs/concept/sheets/2026-12-19-filter/work/filters.py, `sharp_tv`), counted in pixels of the glass: in each row of `cell` of them
  // (two points) the lowest dark, the next a little, the rest a little lit; on each pixel one of the three stripes lit and the other two dimmed
  const post = new THREE.ShaderMaterial({ depthTest: false, uniforms: { ...SHARED, d: { value: small.texture }, dz: { value: new THREE.Vector2(1, 1) }, cell: { value: 6 }, pixels: { value: 0 }, lines: { value: 0 }, dark: { value: new THREE.Color() }, snow: { value: 0 }, white: { value: 0 }, t: { value: 0 } }, vertexShader: flat,
    fragmentShader: `varying vec2 v; uniform sampler2D s, u, fore, d; uniform float deep, pixels, lines, cell; uniform vec2 dz; uniform vec3 dark; uniform float snow, white, t; const vec2 P = vec2(1. / ${W}., 1. / ${H}.);
      vec3 tube(vec3 c) { float r = mod(floor(gl_FragCoord.y), cell); c *= r < 1. ? .5 : r < 2. && cell > 2. ? .92 : 1.11; float k = mod(floor(gl_FragCoord.x), 3.); return c * vec3(k == 0. ? 1.12 : .82, k == 1. ? 1.12 : .82, k == 2. ? 1.12 : .82); }
      void main() {
        vec3 c = pixels > 0. ? texture2D(d, (floor(gl_FragCoord.xy / cell) + .5) / dz).rgb : texture2D(s, v).rgb; float sh = texture2D(u, v + vec2(-3., 5.) * P).a; if (deep > 0. && v.y > .5) sh *= 1. - step(.5, texture2D(fore, v).a); c = mix(c, dark, sh * .55);      // the interface's hard shadow on the stage
        if (lines > 0.) c = tube(c);
        vec4 i = texture2D(u, v); c = c * (1. - i.a) + i.rgb;
        if (snow > 0.) { vec2 q = floor(v * vec2(${(W / 5).toFixed(2)}, ${(H * 0.3).toFixed(2)})); float g = fract(sin(dot(q, vec2(12.9, 78.2)) + t) * 43758.5), row = fract(sin(floor(q.y / 5.) * 37.7 + t) * 915.3); if (fract(g * 7.3) < snow * (.7 + row * .7)) c = vec3(g * .75 + .12); }      // the channel is lost: the whole screen snows
        c = mix(c, vec3(1.), white);      // the flash of a camera
        gl_FragColor = vec4(c, 1.); }` });
  const screen = new THREE.Scene(), eye = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, -1, 1); screen.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), post));
  let fx = FX.tv;
  // A thing of clay that stands behind the painted ones (the last foe): it is drawn first, then whatever is painted before it is rubbed out of the
  // clay's sheet, stage pixel by stage pixel, so that the stage shows through. What is before it lies on layer 1 of the stage.
  const masks = {}, rubber = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { m: { value: null } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }', fragmentShader: 'varying vec2 v; uniform sampler2D m; void main() { if (texture2D(m, v).a < .5) discard; gl_FragColor = vec4(1.); }' })), wipe = new THREE.Scene(); rubber.frustumCulled = false; wipe.add(rubber);
  function deep(renderer, stage, camera, ui, uiCamera, over, thing) {
    const m = masks[fx.s.width] ||= rt(fx.s.width, fx.s.height, 0, near), all = ui.children.flatMap((c) => (c.isLight ? [] : [...c.children])), were = all.map((c) => c.visible);
    renderer.setRenderTarget(m); renderer.setClearColor(0, 0); renderer.clear(); camera.layers.set(1); renderer.render(stage, camera); camera.layers.set(0); if (over) renderer.render(over.scene, over.camera);
    renderer.setRenderTarget(fx.u); renderer.clear(); all.forEach((c) => { c.visible = c === thing && c.visible; }); renderer.render(ui, uiCamera); rubber.material.uniforms.m.value = post.uniforms.fore.value = m.texture; renderer.render(wipe, eye); renderer.clearDepth();
    all.forEach((c, k) => { c.visible = were[k] && c !== thing; }); renderer.render(ui, uiCamera); all.forEach((c, k) => { c.visible = were[k]; });
  }
  return { FX, post, snow: post.uniforms.snow, white: post.uniforms.white, t: post.uniforms.t,
    use(name) { fx = FX[name]; const u = post.uniforms; u.pixels.value = fx.pixels; u.lines.value = fx.lines; u.s.value = fx.s.texture; u.u.value = fx.u.texture; return fx; },
    dark(ink) { post.uniforms.dark.value.set(ink); },
    draw(renderer, stage, camera, ui, uiCamera, ink, over = null, behind = null) {      // `behind`: the one thing of the interface that the painted ones stand before
      renderer.setRenderTarget(fx.s); renderer.setClearColor(ink, 1); renderer.clear(); renderer.render(stage, camera); if (over) renderer.render(over.scene, over.camera);
      post.uniforms.deep.value = behind ? 1 : 0; renderer.setClearColor(0, 0); if (behind) deep(renderer, stage, camera, ui, uiCamera, over, behind); else { renderer.setRenderTarget(fx.u); renderer.clear(); renderer.render(ui, uiCamera); }
      // the glass: a stage pixel is `cell` of its pixels (two points, rounded), the scan row the same; `small` as many of them as the glass holds
      renderer.getDrawingBufferSize(glass); const cell = Math.max(2, Math.round(2 * glass.x / W)), cw = Math.ceil(glass.x / cell), ch = Math.ceil(glass.y / cell), pu = post.uniforms; pu.cell.value = cell;
      if (fx.pixels) { if (small.width !== cw || small.height !== ch) small.setSize(cw, ch); pu.dz.value.set(cw, ch); mean.uniforms.span.value.set(cell / glass.x, cell / glass.y); renderer.setRenderTarget(small); renderer.render(down, eye); }
      renderer.setRenderTarget(null); renderer.render(screen, eye);
      // the words that are read or pressed, clean on the glass, and over them what of the interface marks them (a switch's pin)
      if (over && pu.snow.value < 0.02 && pu.white.value < 0.02) { const was = renderer.autoClear; renderer.autoClear = false; over.camera.layers.set(CLEAN); renderer.render(over.scene, over.camera); over.camera.layers.set(0); renderer.clearDepth(); uiCamera.layers.set(CLEAN); renderer.render(ui, uiCamera); uiCamera.layers.set(0); renderer.autoClear = was; }
    } };
}

// what is shouted over a stage: points of the screen, y down as minus, never turned over for a left hand
export function makeOver(W, H) { const scene = new THREE.Scene(), root = new THREE.Group(); scene.add(root); return { scene, root, camera: new THREE.OrthographicCamera(0, W, 0, -H, -200, 200) }; }
