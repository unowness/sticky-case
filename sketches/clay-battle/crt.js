// The last pass over a painted stage and a clay interface: PlayStation pixels, the same on an old television, or a soft line.
// The stage is drawn small (one pixel for five of a phone's), and so are the words shouted over it (`over`); the interface at one pixel a point with a hard shadow under it.
import * as THREE from '../../vendor/three/three.module.js';

export function makeCrt(W, H, stencil = false) {
  const rt = (w, h, samples, filter, stencilBuffer = false) => new THREE.WebGLRenderTarget(w, h, { samples, minFilter: filter, magFilter: filter, stencilBuffer });
  const PX = 5 / 3, near = THREE.NearestFilter, lin = THREE.LinearFilter;      // the stage's pixel, points: five of a phone's own
  const FX = { ps1: { mode: 0, s: rt(Math.round(W / PX), Math.round(H / PX), 0, near, stencil), u: rt(W, H, 0, near), cut: 1 }, soft: { mode: 1, s: rt(W * 2, H * 2, 4, lin, stencil), u: rt(W * 2, H * 2, 4, lin), cut: 0 } };
  FX.crt = { ...FX.ps1, mode: 2 };
  const flat = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }', SHARED = { s: { value: null }, u: { value: null }, fore: { value: null }, deep: { value: 0 }, sz: { value: new THREE.Vector2() }, uz: { value: new THREE.Vector2() } };
  // Before the tape: every pixel of the stage and every point of the interface cut to fifteen bits with its dither, once, at their own small sizes,
  // into two sheets of whole numbers (the level; the interface's cover, or the shadow under it). The tape looks at a point of the phone eleven times,
  // and it used to work all of this out at each look, on every pixel of the glass: most of a frame on a phone (2026-12-18, «тормозит очень»). Now it
  // reads the two sheets. The picture is the same. A sheet has a border of `M` pixels past the glass, where the tape's looks at the sides land: there
  // the colour is the edge's and the dither is the place's, as it was. Only the PlayStation looks have the sheets; the soft line reads its own as before.
  const M = 8, BITS = `const float M = ${M}.; float bayer(vec2 p) { ivec2 i = ivec2(mod(p, 4.)); int k = i.x + i.y * 4; int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(m[k]) + .5) / 16. - .5; }
      vec3 bits(vec3 c, vec2 p, float n, float k) { return floor(clamp(c + bayer(p) * k / n, 0., 1.) * n + .5); }          // fifteen-bit colour and its ordered dither: the level, a whole number`;
  const level = { value: 1.2 }, sheet = (w, h) => new THREE.WebGLRenderTarget(w + 2 * M, h + 2 * M, { minFilter: near, magFilter: near, depthBuffer: false });
  const cut = { s: sheet(FX.ps1.s.width, FX.ps1.s.height), u: sheet(W, H) }, pass = (fragmentShader) => { const scene = new THREE.Scene(), m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...SHARED, k: level }, vertexShader: flat, fragmentShader })); m.frustumCulled = false; scene.add(m); return scene; };
  cut.stage = pass(`varying vec2 v; uniform sampler2D s, fore; uniform float deep, k; uniform vec2 sz; ${BITS}
      void main() { vec2 p = floor(gl_FragCoord.xy) - M; gl_FragColor = vec4(bits(texture2D(s, (p + .5) / sz).rgb, p, 15., k) / 255., deep > 0. ? step(.5, texture2D(fore, (p + .5) / sz).a) : 0.); }`);
  cut.ui = pass(`varying vec2 v; uniform sampler2D u; uniform float k; uniform vec2 uz; ${BITS}
      void main() { vec2 p = floor(gl_FragCoord.xy) - M; vec4 t = texture2D(u, (p + .5) / uz); float a = step(.5, t.a), sh = step(.5, texture2D(u, (p + vec2(-3., 5.) + .5) / uz).a); gl_FragColor = vec4(bits(t.rgb, p, 24., k * .7) * a / 255., a > .5 ? 1. : sh * .5); }`);
  const post = new THREE.ShaderMaterial({ depthTest: false, uniforms: { ...SHARED, cs: { value: cut.s.texture }, cu: { value: cut.u.texture }, mode: { value: 0 }, dark: { value: new THREE.Color() }, snow: { value: 0 }, white: { value: 0 }, t: { value: 0 } }, vertexShader: flat,
    fragmentShader: `varying vec2 v; uniform sampler2D s, u, fore, cs, cu; uniform float deep; uniform int mode; uniform vec2 sz, uz; uniform vec3 dark; uniform float snow, white, t; const vec2 P = vec2(1. / ${W}., 1. / ${H}.); const float M = ${M}.;
      vec3 join(vec2 q, float k) {
        if (k > 0.) { vec4 i = texture2D(cu, (floor(q * uz) + M + .5) / (uz + 2. * M)); if (i.a > .75) return floor(i.rgb * 255. + .5) / 24.; vec4 o = texture2D(cs, (floor(q * sz) + M + .5) / (sz + 2. * M)); float sh = step(.25, i.a); if (deep > 0. && q.y > .5) sh *= 1. - o.a; return mix(floor(o.rgb * 255. + .5) / 15., dark, sh * .55); }
        vec3 c = texture2D(s, q).rgb; float sh = texture2D(u, q + vec2(-3., 5.) * P).a; if (deep > 0. && q.y > .5) sh *= 1. - step(.5, texture2D(fore, q).a); c = mix(c, dark, sh * .55); vec4 t = texture2D(u, q); return c * (1. - t.a) + t.rgb; }
      vec3 yc(vec3 c) { float y = dot(c, vec3(.299, .587, .114)); return vec3(y, c.r - y, c.b - y); } vec3 rgb(vec3 k) { float r = k.x + k.y, b = k.x + k.z; return vec3(r, (k.x - .299 * r - .114 * b) / .587, b); }
      vec3 tape(float k, float wy, float wc) { vec3 a = vec3(0.), c = vec3(0.); for (int i = -2; i <= 2; i++) { float f = float(i), g = exp(-f * f * .5); a += vec3(yc(join(v + vec2(f * wy, 0.) * P, k)).x, 0., 1.) * g; vec3 q = yc(join(v + vec2(f * wc - 1.4, f * .5) * P, k)); c += vec3(q.yz, 1.) * g; } float y = a.x / a.z, y0 = yc(join(v + vec2(0., 1.2) * P, k)).x; return rgb(vec3(mix(y, y0, .3), c.xy / c.z)); }
      void main() { vec3 c = mode == 0 ? join(v, 1.2) : mode == 1 ? tape(0., 1., 2.4) : tape(1.3, .62, 2.2); if (mode == 2) c *= .93 + .07 * cos(v.y * ${H}. * 6.2832 / ${PX.toFixed(4)}); 
      if (snow > 0.) { vec2 q = floor(v * sz / vec2(3., 2.)); float g = fract(sin(dot(q, vec2(12.9, 78.2)) + t) * 43758.5), row = fract(sin(floor(q.y / 5.) * 37.7 + t) * 915.3); if (fract(g * 7.3) < snow * (.7 + row * .7)) c = vec3(g * .75 + .12); }      // the channel is lost: the whole screen snows
      c = mix(c, vec3(1.), white);      // the flash of a camera
      gl_FragColor = vec4(c, 1.); }` });
  const screen = new THREE.Scene(), eye = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, -1, 1); screen.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), post));
  let fx = FX.ps1;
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
    use(name) { fx = FX[name]; const u = post.uniforms; u.mode.value = fx.mode; u.s.value = fx.s.texture; u.u.value = fx.u.texture; u.sz.value.set(fx.s.width, fx.s.height); u.uz.value.set(fx.u.width, fx.u.height); level.value = fx.mode === 2 ? 1.3 : 1.2; return fx; },
    dark(ink) { post.uniforms.dark.value.set(ink); },
    draw(renderer, stage, camera, ui, uiCamera, ink, over = null, behind = null) {      // `behind`: the one thing of the interface that the painted ones stand before
      renderer.setRenderTarget(fx.s); renderer.setClearColor(ink, 1); renderer.clear(); renderer.render(stage, camera); if (over) renderer.render(over.scene, over.camera);
      post.uniforms.deep.value = behind ? 1 : 0; renderer.setClearColor(0, 0); if (behind) deep(renderer, stage, camera, ui, uiCamera, over, behind); else { renderer.setRenderTarget(fx.u); renderer.clear(); renderer.render(ui, uiCamera); }
      if (fx.mode !== 1) { renderer.setRenderTarget(cut.s); renderer.render(cut.stage, eye); renderer.setRenderTarget(cut.u); renderer.render(cut.ui, eye); }
      renderer.setRenderTarget(null); renderer.render(screen, eye);
    } };
}

// what is shouted over a stage: points of the screen, y down as minus, never turned over for a left hand
export function makeOver(W, H) { const scene = new THREE.Scene(), root = new THREE.Group(); scene.add(root); return { scene, root, camera: new THREE.OrthographicCamera(0, W, 0, -H, -200, 200) }; }
