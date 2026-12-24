// The voice of the cry, a draft made by the Web Audio API: a buzzing throat, the four resonances of an open "a", a small loudspeaker.
// Silent until the first tap (the browser's rule) and with ?mute=1. guess: every number, to be judged by ear. These are the four masters' voices; the nine have cries of their own in cries.js.
import { ownCry } from './cries.js';
const FOES = {                                    // pitch of the throat, Hz; how fast and how far it trembles; the size of the mouth; its grit
  garden: { pitch: 215, shake: 6.5, far: 0.04, mouth: 1.0, grit: 5 }, gate: { pitch: 128, shake: 4.5, far: 0.03, mouth: 0.84, grit: 8 },
  clocks: { pitch: 460, shake: 17, far: 0.13, mouth: 1.3, grit: 6 }, hollow: { pitch: 540, shake: 5.6, far: 0.06, mouth: 1.16, grit: 2 } };
const OPEN_A = [[760, 1, 7], [1180, 0.62, 8], [2650, 0.3, 10], [3450, 0.16, 11]], LOUD = 0.13;
export const lend = (who, from) => { FOES[who] ||= FOES[from]; };      // a foe with no voice of his own cries in another's (newscenes.js: one of the nine, in his home's master's, unless cries.js has his own)

export function cryInto(ctx, to, who, at, long) {
  const own = ownCry(who); if (own) return own(ctx, to, at, long);
  const f = FOES[who] || FOES.garden, end = at + long, node = (n, o) => Object.assign(n, o), param = (p, list) => { list.forEach(([t, v], k) => p[k ? 'linearRampToValueAtTime' : 'setValueAtTime'](v, at + t * long)); };
  const pitch = (o, k) => { param(o.frequency, [[0, f.pitch * 0.72 * k], [0.07, f.pitch * 1.16 * k], [0.45, f.pitch * 1.06 * k], [0.8, f.pitch * 0.7 * k], [1, f.pitch * 0.4 * k]]); wobble.connect(o.frequency); }, wobble = ctx.createGain(), lfo = ctx.createOscillator(); lfo.frequency.value = f.shake; param(wobble.gain, [[0, 0], [0.15, f.pitch * f.far], [1, f.pitch * f.far * 1.6]]); lfo.connect(wobble);
  const throat = ctx.createGain(), a = node(ctx.createOscillator(), { type: 'sawtooth' }), b = node(ctx.createOscillator(), { type: 'sawtooth' }); pitch(a, 1); pitch(b, 1.012); a.connect(throat); b.connect(throat); param(throat.gain, [[0, 0.5], [0.6, 0.5], [1, 0.12]]);
  const air = ctx.createBufferSource(), noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), n = noise.getChannelData(0); for (let k = 0; k < n.length; k++) n[k] = Math.random() * 2 - 1; air.buffer = noise; air.loop = true; const breath = ctx.createGain(); param(breath.gain, [[0, 0.05], [0.5, 0.1], [0.85, 0.5], [1, 0.3]]); air.connect(breath);      // the HHH: more breath than voice
  const mouth = ctx.createGain(); for (const [hz, loud, q] of OPEN_A) { const r = node(ctx.createBiquadFilter(), { type: 'bandpass' }), g = ctx.createGain(); r.frequency.value = hz * f.mouth; r.Q.value = q; g.gain.value = loud * 3; throat.connect(r); breath.connect(r); r.connect(g).connect(mouth); }
  const grit = ctx.createWaveShaper(); grit.curve = Float32Array.from({ length: 257 }, (_, k) => Math.tanh((k / 128 - 1) * f.grit)); const low = node(ctx.createBiquadFilter(), { type: 'highpass' }), high = node(ctx.createBiquadFilter(), { type: 'lowpass' }); low.frequency.value = 320; high.frequency.value = 3600;
  const out = ctx.createGain(); param(out.gain, [[0, 0], [0.03, LOUD], [0.62, LOUD], [1, 0]]); mouth.connect(grit).connect(low).connect(high).connect(out).connect(to); for (const s of [a, b, lfo, air]) { s.start(at); s.stop(end); }
}
export function makeVoice(muted) {
  let ctx = null; if (!muted) for (const e of ['pointerdown', 'pointerup', 'touchend']) addEventListener(e, () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); } if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); }, { capture: true });
  return { cry(who, seconds) { if (ctx) cryInto(ctx, ctx.destination, who, ctx.currentTime + 0.02, seconds); } };
}
