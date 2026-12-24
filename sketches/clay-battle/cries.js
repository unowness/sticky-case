// The cries of the nine foes of foes.js NEW, each with a voice and an end of his own. voice.js has the four masters' and calls these. The letters over him say «Aaaaaah!!» whoever he is, so everyone opens his mouth on an "a";
// what differs is the throat (how many, how high, what rattles in it) and what becomes of him while he burns. All of it is made by the Web Audio API as it sounds: no files, nothing drawn beforehand.
// The owner, 2026-12-24, asked whether to make the nine cries of their own: «Да, сделай крики всем девяти врагам».
//
//   movers       three men, low, middle and high, each a little later than the other; then the piano comes down, and nobody holds it
//   sleepwalker  a bear torn out of his sleep: a yawn that opens into a roar and sinks back into a snore
//   toads        three croaks, small, middle, big, each beginning before the last one ends: the coat comes apart from the top
//   angler       he gargles: water in the throat, and the bubbles go up
//   nurse        a gnat shot down: she circles, lower and lower, from ear to ear, and there is a small wet end
//   dentist      he hits twice, he cries twice, short and long; the drill dies under him and his teeth chatter in pairs
//   closet       a hinge that howls, a voice inside a wooden box, skulls that chatter, and the door falls to
//   judge        an owl under the wig: two offended hoots, a screech, and the gavel falls out of his claw
//   moon         a rope snaps, and he falls for a long time from very high: the voice, the hand bell after him, the boards
// Times are parts of the cry (0 to 1), pitches Hz. guess: every number was set by theory and by measuring, not by ear.

const VOWELS = { a: [760, 1180, 2650, 3450], o: [480, 860, 2500, 3300], u: [340, 760, 2350, 3250], e: [560, 1820, 2600, 3500] }, BANDS = [[3, 7], [1.86, 8], [0.9, 10], [0.48, 11]];      // the resonances of a mouth; how strong and how narrow each is, as in voice.js
const LOUD = 0.13, noises = new WeakMap(), curves = {};
const curve = (grit) => (curves[grit] ||= Float32Array.from({ length: 257 }, (_, k) => Math.tanh((k / 128 - 1) * grit)));
function noise(ctx) { if (!noises.has(ctx)) { const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1; noises.set(ctx, b); } return noises.get(ctx); }

// what a cry is put together of, over one clock
function hands(ctx, to, at, long) {
  const T = (t) => at + t * long, end = at + long, line = (p, list) => list.forEach(([t, v], k) => p[k ? 'linearRampToValueAtTime' : 'setValueAtTime'](v, T(t)));
  const gain = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; }, filter = (type, hz, q = 0.7) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; return f; };
  const wave = (type, hz) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = hz; return o; }, air = () => { const n = ctx.createBufferSource(); n.buffer = noise(ctx); n.loop = true; return n; };
  const run = (from, till, ...l) => l.forEach((s) => { s.start(from); s.stop(Math.min(end, till)); }), side = (x) => { const p = ctx.createStereoPanner(); p.pan.value = x; p.connect(to); return p; };
  // a throat: two strings of it a little apart, breath, a mouth that changes its vowel, grit, what rattles in it [times a second, how deep, how far that wanders]
  function throat({ pitch, vowels = [[0, 'a']], mouth = 1, shake = [6, 0.04], grit = 5, loud = 1, breath = 0.1, rattle = null, pan = 0, shape = null, top = 3600, low = 300, box = 0, wave: kind = 'sawtooth' }) {
    const from = pitch[0][0], till = pitch.at(-1)[0], len = till - from, src = gain(0.5), wind = gain(0), m = gain(1), tremble = wave('sine', shake[0]), far = gain(0), strings = [1, 1.012].map((k) => { const o = wave(kind, 100); line(o.frequency, pitch.map(([t, hz]) => [t, hz * k])); far.connect(o.frequency); o.connect(src); return o; }), a = air();
    const mean = Math.max(...pitch.map(([, hz]) => hz)); line(far.gain, [[from, 0], [from + len * 0.15, mean * shake[1]], [till, mean * shake[1] * 1.5]]); tremble.connect(far); line(wind.gain, [[from, breath * 0.5], [from + len * 0.5, breath], [from + len * 0.85, breath * 4], [till, breath * 3]]); a.connect(wind);
    BANDS.forEach(([l, q], k) => { const f = filter('bandpass', 1000, q), g = gain(l); line(f.frequency, vowels.map(([t, v]) => [Math.max(t, from), VOWELS[v][k] * mouth])); src.connect(f); wind.connect(f); f.connect(g).connect(m); });
    const bite = ctx.createWaveShaper(); bite.curve = curve(grit); const out = gain(0), pans = side(pan); let last = m.connect(bite);
    if (box) { const d = ctx.createDelay(0.05), back = gain(0.62), mix = gain(0.7); d.delayTime.value = box; last.connect(d); d.connect(back).connect(d); d.connect(mix); last.connect(mix); last = mix; }      // it stands inside something wooden
    const extra = []; if (rattle) { const [hz, deep, wander = 0] = rattle, r = gain(1 - deep / 2), o = wave('sine', hz), g = gain(deep / 2); o.connect(g).connect(r.gain); extra.push(o); if (wander) { const w = wave('sine', hz * 0.37), wg = gain(hz * wander); w.connect(wg).connect(o.frequency); extra.push(w); } last = last.connect(r); }
    last.connect(filter('highpass', low)).connect(filter('lowpass', top)).connect(out).connect(pans); line(out.gain, (shape || [[0, 0], [0.03, 1], [0.62, 1], [1, 0]]).map(([t, v]) => [from + t * len, v * LOUD * loud])); run(T(from), T(till), ...strings, tremble, a, ...extra); return { pans, out };
  }
  // struck things: [Hz, seconds it rings, loudness]
  const ring = (t, list, { pan = 0, loud = 1 } = {}) => { const p = side(pan); for (const [hz, secs, l] of list) { const o = wave('sine', hz), g = gain(0), a = T(t); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(l * loud * LOUD, a + 0.002); g.gain.exponentialRampToValueAtTime(1e-4, a + secs); o.connect(g).connect(p); run(a, a + secs, o); } };
  const burst = (t, secs, type, hz, loud, { q = 0.7, pan = 0, to: hz2 = 0 } = {}) => { const n = air(), f = filter(type, hz, q), g = gain(0), a = T(t); if (hz2) { f.frequency.setValueAtTime(hz, a); f.frequency.exponentialRampToValueAtTime(hz2, a + secs); } g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(loud * LOUD, a + 0.003); g.gain.exponentialRampToValueAtTime(1e-4, a + secs); n.connect(f).connect(g).connect(side(pan)); run(a, a + secs, n); };
  const slide = (t, hz, hz2, secs, loud, { pan = 0, type = 'sine' } = {}) => { const o = wave(type, hz), g = gain(0), a = T(t); o.frequency.setValueAtTime(hz, a); o.frequency.exponentialRampToValueAtTime(hz2, a + secs); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(loud * LOUD, a + 0.004); g.gain.exponentialRampToValueAtTime(1e-4, a + secs); o.connect(g).connect(side(pan)); run(a, a + secs, o); };
  const thud = (t, hz, loud, pan = 0) => { slide(t, hz * 2.4, hz, 0.22, loud, { pan }); ring(t, [[hz * 3.1, 0.12, 0.4], [hz * 4.7, 0.08, 0.25]], { pan, loud }); burst(t, 0.12, 'lowpass', 900, loud * 0.8, { pan }); };
  const wood = (t, hz, loud, pan = 0) => ring(t, [[hz, 0.045, 1], [hz * 1.62, 0.03, 0.5], [hz * 2.7, 0.018, 0.25]], { pan, loud });
  return { T, line, gain, filter, wave, air, run, side, throat, ring, burst, slide, thud, wood };
}

const CRIES = {
  movers(h) {
    const fall = [[0, 0], [0.05, 1], [0.52, 1], [0.6, 0.22], [0.85, 0.16], [1, 0]];
    h.throat({ pitch: [[0, 88], [0.06, 148], [0.42, 138], [0.8, 92], [1, 58]], mouth: 0.82, grit: 8, loud: 0.62, pan: -0.5, shake: [4.3, 0.03], shape: fall }); h.throat({ pitch: [[0.035, 128], [0.1, 208], [0.44, 192], [0.8, 124], [0.98, 80]], mouth: 0.95, grit: 6, loud: 0.62, pan: 0.5, shake: [5.6, 0.04], shape: fall }); h.throat({ pitch: [[0.075, 175], [0.15, 276], [0.46, 252], [0.8, 160], [0.95, 105]], mouth: 1.08, grit: 5, loud: 0.55, shake: [6.9, 0.05], shape: fall });
    const strings = [1, 1.06, 1.335, 1.5, 1.79, 2.02, 2.38, 2.7, 3.02, 3.6, 4.27, 5.1]; for (const [t, k] of [[0.58, 1], [0.74, 0.45]]) { h.thud(t, 62, 1.9 * k); h.ring(t, strings.map((r, n) => [147 * r, (1.0 - n * 0.04) * (k < 1 ? 0.6 : 1), 0.4 - n * 0.012]), { loud: 2.1 * k }); } for (const [t, hz, p] of [[0.67, 620, 0.5], [0.71, 540, -0.4], [0.8, 700, 0.2], [0.84, 590, -0.6]]) h.wood(t, hz, 1.6, p);
  },
  sleepwalker(h) {
    h.throat({ pitch: [[0, 92], [0.09, 150], [0.22, 236], [0.46, 220], [0.72, 128], [0.9, 72]], vowels: [[0, 'u'], [0.07, 'o'], [0.18, 'a'], [0.5, 'a'], [0.74, 'o'], [0.88, 'u']], mouth: 0.72, grit: 9, breath: 0.16, rattle: [25, 0.4, 0.2], shake: [3.4, 0.05], shape: [[0, 0], [0.08, 0.7], [0.2, 1], [0.6, 1], [1, 0]], low: 220 });
    const n = h.air(), f = h.filter('bandpass', 420, 1.6), r = h.gain(0.5), o = h.wave('sine', 23), d = h.gain(0.5), g = h.gain(0); h.line(f.frequency, [[0.76, 330], [0.88, 760], [1, 420]]); o.connect(d).connect(r.gain); n.connect(f).connect(r).connect(g).connect(h.side(0)); h.line(g.gain, [[0.76, 0], [0.87, 0.75], [1, 0]]); h.run(h.T(0.76), h.T(1), n, o);
  },
  toads(h) {
    const shape = [[0, 0], [0.05, 1], [0.6, 1], [1, 0]];
    h.throat({ pitch: [[0, 270], [0.05, 372], [0.2, 350], [0.42, 205]], mouth: 1.3, rattle: [43, 1, 0.12], loud: 0.95, pan: 0.6, shake: [9, 0.05], shape }); h.throat({ pitch: [[0.2, 190], [0.26, 262], [0.45, 244], [0.68, 140]], mouth: 1.04, rattle: [33, 1, 0.12], loud: 0.95, pan: -0.05, shake: [7, 0.05], grit: 7, shape }); h.throat({ pitch: [[0.44, 112], [0.52, 158], [0.74, 146], [1, 74]], mouth: 0.78, rattle: [23, 1, 0.12], loud: 1.05, pan: -0.6, shake: [5, 0.05], grit: 9, shape });
  },
  angler(h) {
    h.burst(0, 0.35, 'bandpass', 1500, 1.1, { q: 0.6, to: 700 });
    h.throat({ pitch: [[0, 150], [0.07, 268], [0.4, 246], [0.72, 158], [0.94, 96]], vowels: [[0, 'e'], [0.1, 'a'], [0.5, 'a'], [0.8, 'o']], mouth: 0.92, grit: 6, rattle: [12.5, 0.85, 0.45], shake: [8.5, 0.09], breath: 0.14, top: 2900, shape: [[0, 0], [0.03, 1], [0.52, 1], [0.75, 0.45], [1, 0]] });
    for (const [t, hz, l, p] of [[0.3, 330, 0.5, 0.3], [0.41, 420, 0.5, -0.3], [0.5, 380, 0.7, 0.1], [0.58, 520, 0.8, 0.5], [0.64, 440, 0.9, -0.5], [0.7, 600, 0.9, 0.2], [0.75, 500, 0.9, -0.2], [0.8, 700, 0.8, 0.5], [0.84, 620, 0.7, -0.4], [0.88, 860, 0.55, 0.1], [0.93, 1050, 0.4, 0.3]]) h.slide(t, hz, hz * 2.1, 0.085, l * 1.9, { pan: p });
  },
  nurse(h) {
    const { pans } = h.throat({ pitch: [[0, 420], [0.06, 700], [0.3, 640], [0.42, 700], [0.56, 520], [0.68, 560], [0.82, 340], [0.93, 170]], mouth: 1.42, grit: 3, rattle: [29, 0.5, 0.1], shake: [3.4, 0.035], breath: 0.03, top: 2700, low: 420, loud: 1.12, shape: [[0, 0], [0.03, 1], [0.8, 0.9], [1, 0.35]] });
    h.line(pans.pan, [[0, 0], [0.1, 0.8], [0.28, -0.8], [0.44, 0.75], [0.58, -0.7], [0.7, 0.6], [0.8, -0.45], [0.93, 0]]); h.slide(0.935, 700, 190, 0.09, 1.8); h.burst(0.935, 0.12, 'lowpass', 1300, 1.5); h.slide(0.965, 420, 900, 0.06, 0.6, { pan: 0.3 });
  },
  dentist(h) {
    h.throat({ pitch: [[0, 250], [0.03, 345], [0.1, 300], [0.13, 220]], mouth: 1.12, grit: 7, shape: [[0, 0], [0.12, 1], [0.7, 1], [1, 0]] }); h.throat({ pitch: [[0.17, 255], [0.22, 392], [0.5, 356], [0.78, 214], [0.97, 110]], mouth: 1.12, grit: 7, shake: [13, 0.06], shape: [[0, 0], [0.03, 1], [0.45, 1], [0.66, 0.5], [1, 0]] });
    const o = h.wave('sawtooth', 300), f = h.filter('bandpass', 1500, 1.2), g = h.gain(0); h.line(o.frequency, [[0, 300], [0.17, 560], [0.5, 520], [0.72, 210], [0.86, 60]]); o.connect(f).connect(g).connect(h.side(0.4)); h.line(g.gain, [[0, 0], [0.05, 0.055], [0.6, 0.055], [0.86, 0]]); h.run(h.T(0), h.T(0.86), o);
    for (let k = 0, t = 0.6; t < 0.97; k++, t += 0.062) for (const d of [0, 0.021]) h.wood(t + d, k % 2 ? 1500 : 1720, 2.2 - k * 0.16, k % 2 ? -0.3 : 0.25);
  },
  closet(h) {
    h.throat({ pitch: [[0, 105], [0.1, 186], [0.42, 170], [0.72, 104], [0.86, 70]], vowels: [[0, 'o'], [0.14, 'a'], [0.55, 'a'], [0.8, 'o']], mouth: 0.86, grit: 7, box: 0.0052, loud: 0.8, shake: [5, 0.04], shape: [[0, 0], [0.05, 1], [0.72, 1], [1, 0.3]] });
    const o = h.wave('sawtooth', 40), g = h.gain(0), p = h.side(-0.35); h.line(o.frequency, [[0, 34], [0.12, 108], [0.3, 74], [0.48, 128], [0.66, 66], [0.86, 24]]); for (const [hz, l] of [[430, 1], [980, 0.9], [1760, 0.55]]) { const f = h.filter('bandpass', hz, 13); h.line(f.frequency, [[0, hz * 0.86], [0.12, hz * 1.1], [0.3, hz * 0.95], [0.48, hz * 1.16], [0.86, hz * 0.8]]); const m = h.gain(l); o.connect(f).connect(m).connect(g); } g.connect(p); h.line(g.gain, [[0, 0], [0.04, 0.36], [0.7, 0.36], [0.86, 0.12]]); h.run(h.T(0), h.T(0.87), o);
    [0.3, 0.335, 0.4, 0.43, 0.47, 0.54, 0.565, 0.6, 0.66, 0.685, 0.75, 0.78].forEach((t, k) => h.wood(t, [1250, 1480, 1080][k % 3], 2, [0.7, -0.7, 0.35][k % 3])); h.thud(0.87, 74, 1.9); h.wood(0.87, 330, 1.3); h.wood(0.945, 260, 0.6, 0.2);
  },
  judge(h) {
    const hoot = [[0, 0], [0.2, 1], [0.6, 0.9], [1, 0]]; for (const [a, b, hz] of [[0, 0.1, 372], [0.125, 0.225, 392]]) h.throat({ pitch: [[a, hz * 0.8], [a + 0.03, hz], [b, hz * 0.72]], vowels: [[0, 'u']], wave: 'triangle', mouth: 1.1, grit: 6, breath: 0.12, loud: 0.95, shape: hoot, low: 250 });
    h.throat({ pitch: [[0.25, 330], [0.31, 566], [0.5, 530], [0.76, 330], [0.94, 160]], vowels: [[0.25, 'o'], [0.32, 'a']], mouth: 1.16, grit: 6, breath: 0.2, rattle: [58, 0.6, 0.25], shake: [7.5, 0.07], top: 3300 }); h.wood(0.86, 410, 2.2, -0.2); h.thud(0.86, 92, 1.3, -0.2); h.wood(0.94, 380, 1, -0.05);
  },
  moon(h) {
    h.slide(0, 1100, 190, 0.16, 1.3, { pan: 0.4, type: 'triangle' }); h.burst(0, 0.05, 'bandpass', 2200, 1.2, { pan: 0.4 });
    h.throat({ pitch: [[0, 330], [0.06, 560], [0.14, 545], [0.3, 410], [0.46, 292], [0.62, 200], [0.76, 132], [0.87, 84]], vowels: [[0, 'a'], [0.35, 'a'], [0.6, 'o'], [0.84, 'u']], mouth: 0.9, grit: 4, shake: [5.2, 0.045], breath: 0.12, shape: [[0, 0], [0.04, 1], [0.6, 0.9], [1, 0.4]] }); h.throat({ pitch: [[0, 165], [0.06, 280], [0.14, 272], [0.3, 205], [0.46, 146], [0.62, 100], [0.76, 66], [0.87, 42]], vowels: [[0, 'a'], [0.35, 'a'], [0.6, 'o'], [0.84, 'u']], mouth: 0.9, grit: 4, loud: 0.45, low: 200 });
    [[0.16, 0.9, 0.5], [0.33, 0.7, -0.4], [0.47, 0.5, 0.3], [0.6, 0.34, -0.2]].forEach(([t, l, p]) => h.ring(t, [[1318, 0.6, 0.5], [2636, 0.35, 0.22], [3560, 0.2, 0.1]], { pan: p, loud: l })); h.thud(0.875, 56, 3); h.burst(0.875, 0.2, 'bandpass', 520, 1.6); h.wood(0.93, 300, 0.9, 0.4); h.ring(0.95, [[1318, 0.1, 0.4]], { pan: -0.3 });
  },
};
// as loud as the masters', by measure (tools/sound/cries.mjs)
const LEVEL = { movers: 1.35, sleepwalker: 1.5, toads: 1.65, angler: 1.95, nurse: 1.65, dentist: 1.2, closet: 1.3, judge: 1.65, moon: 1.3 };
export const ownCry = (who) => Object.hasOwn(CRIES, who) && ((ctx, to, at, long) => { const all = ctx.createGain(); all.gain.value = LEVEL[who]; all.connect(to); CRIES[who](hands(ctx, all, at, long)); });
