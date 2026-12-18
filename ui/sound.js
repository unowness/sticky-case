// Placeholder sounds: one short synthesised blip for each reaction in a fight (the conductor's research, rule 8: "every
// reaction has one sound of its own; sound carries half of the motion when drawings are few"). No files: the Web Audio
// API makes each one, so final sounds replace this table, not the code that calls it. Silent until the first tap (the
// browser's rule) and with ?mute=1. guess: every pitch and length.

// [start Hz, end Hz, seconds, wave, loudness 0..1]; a list plays its notes one after another.
const BLIPS = {
  punch:   [[140, 70, 0.07, 'square', 0.35]],
  stone:   [[420, 260, 0.05, 'square', 0.25]],
  aim:     [[1200, 1200, 0.02, 'sine', 0.2]],
  shot:    [[700, 180, 0.09, 'triangle', 0.35]],
  crit:    [[880, 880, 0.06, 'square', 0.3], [1320, 1320, 0.12, 'square', 0.3]],
  graze:   [[520, 420, 0.06, 'triangle', 0.25]],
  miss:    [[320, 120, 0.18, 'sawtooth', 0.2]],
  hurt:    [[110, 60, 0.12, 'square', 0.4]],
  heavy:   [[80, 40, 0.28, 'square', 0.5]],
  windup:  [[180, 360, 0.5, 'sawtooth', 0.15]],
  stepUp:  [[90, 70, 0.1, 'sine', 0.4]],
  fall:    [[300, 60, 0.3, 'triangle', 0.3]],
  card:    [[660, 660, 0.07, 'square', 0.25], [880, 880, 0.07, 'square', 0.25], [1320, 1320, 0.16, 'square', 0.25]],
  won:     [[520, 520, 0.1, 'triangle', 0.3], [780, 780, 0.22, 'triangle', 0.3]],
  lost:    [[300, 300, 0.15, 'triangle', 0.3], [200, 140, 0.35, 'triangle', 0.3]],
};

export function makeSound(muted) {
  let ctx = null;
  const wake = () => {
    if (muted || ctx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) ctx = new Ctx();
  };
  window.addEventListener('pointerdown', wake, { capture: true });

  function play(name) {
    if (!ctx || !BLIPS[name]) return;
    let at = ctx.currentTime;
    for (const [from, to, length, wave, loud] of BLIPS[name]) {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(from, at);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + length);
      gain.gain.setValueAtTime(loud * 0.4, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + length);
      at += length;
    }
  }

  // The fight's events, each to its sound.
  function onEvents(events) {
    for (const e of events) {
      if (e.type === 'hit' && e.who === 'hero') play(e.heavy ? 'heavy' : 'hurt');
      else if (e.type === 'hit' && e.by === 'shot') play(e.grade === 'crit' ? 'crit' : e.grade === 'graze' ? 'graze' : 'shot');
      else if (e.type === 'hit' && (e.by === 'punch' || e.by === 'stone')) play(e.by);
      else if (e.type === 'hit' && e.by === 'throw') play(e.grade === 'crit' ? 'crit' : 'stone');
      else if (e.type === 'throwHold') play('aim');
      else if (e.type === 'hit' && e.by === 'bomb') play('heavy');
      else if (e.type === 'miss') play('miss');
      else if (e.type === 'aimOpen') play('aim');
      else if (e.type === 'windup') play('windup');
      else if (e.type === 'stepUp') play('stepUp');
      else if (e.type === 'fall') play('fall');
      else if (e.type === 'battleWon') play('won');
      else if (e.type === 'battleLost') play('lost');
    }
  }

  return { play, onEvents };
}
