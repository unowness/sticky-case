// What a thrown thing does after it has hit him: it bounces up over him and hangs there for a moment, and a tap on the drum shoots it down on him, in the same move, for one dart. The owner, 2026-12-24: «Подумай, как интереснее
// сделать бросание.»; picked on sheet 1105, 2026-12-25 (the other one, sent back from hand to foe three times, is in git: 51bd36d). Whoever does nothing loses nothing: the thing falls, as it always did. Whoever presses too early has
// gone on to his next move, and the fight goes with him. The flask does not bounce: it is glass. Only the rules are here, in ms; checks/throw.mjs plays them, bounce.js draws them. guess: every number
export const BREAKS = ['flask'], bounces = (kind) => !BREAKS.includes(kind);
// `rise`: from his chest to the place where it hangs; `hangs`: how long; `grace`: a press so soon after still counts
export const UP = { rise: 220, hangs: 320, grace: 60 };
export const PATIENCE = 2600;      // a player who has not done it yet is waited for: the thing stands still so long at the best moment, once

// `sharp`: the monocle makes the moment longer, as it does the glint. `patience`: ms. `end`: null while it is in the air, then `hit`, `early` (he pressed before it hung there), or `fell`
export function makeUp({ sharp = 1, patience = 0 } = {}) {
  const off = UP.rise + UP.hangs * sharp; let t = 0, left = patience, end = null;
  return { get t() { return t; }, get end() { return end; }, off, get on() { return !end && t >= UP.rise && t < off; }, get waits() { return !end && left > 0 && t >= UP.rise; },
    tick(ms) { if (end) return end; if (t < UP.rise) { t += ms; if (t < UP.rise) return end; ms = t - UP.rise; t = UP.rise; } const w = Math.min(left, ms); left -= w; t += ms - w; if (t > off + UP.grace) end = 'fell'; return end; },
    // the drum is pressed: does the dart hit it?
    press() { if (end) return false; end = t < UP.rise ? 'early' : 'hit'; return end === 'hit'; },
    // he does something else
    leave() { end ||= 'early'; } };
}
