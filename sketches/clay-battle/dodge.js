// The dodge: the rules of his blow and of the thumb that answers it, nothing drawn (slip.js and hub.js draw it, battle.js calls it, checks/dodge.mjs holds it, reach.mjs guesses who gets there in time).
// At his blow the middle of the drum swells: press it and hold, and the sleuth ducks for as long. One place, always the same: what is asked is not where but when. Too early is not heard, so nobody can lie in wait; let go too soon, and
// the blow finds him after all. The owner, 2026-12-24: «в серединке … чуть шире делать барабана револьверного … И там вмятина такая, будто бы это иконка отпечатка пальца», and after playing it: «Отпечаток оставляем».
// What it was before: the word «Duck!!» and a tap anywhere; arrows (e8b4bd1); a beam of light, a pull, the word «Hold» (65af30b). Times in ms from the first drawing of the wind-up.
export const DODGE = {
  waits: [450, 900],     // from the grin till it swells, at random between the two
  window: [960, 780, 620],      // from there to the blow, a number for each map
  pass: 290,             // the blow goes by for so long: the three drawings of it (battle.js, strike)
  grace: 60,             // the glass of a phone tells of a finger that much later than it came down
  patience: 4000,        // a new player's first two blows wait for him, so long at most (slip.js)
  mouse: 150,            // a hand on a mouse has one pointer for the whole screen, and gets so much more
  reach: 64, leave: 84,  // so far from the middle of the drum a press means it; so far a thumb may drift that holds it: the drum's own edge
};

// One blow. `rnd`: a number from 0 to 1, from the fight's own stream; `mouse`: see above; `hub`: the middle of the drum.
export function makeDodge(map, rnd, { mouse = false, hub = [99.4, 734.6] } = {}) {
  const lit = DODGE.waits[0] + rnd() * (DODGE.waits[1] - DODGE.waits[0]), blow = lit + DODGE.window[Math.min(map, DODGE.window.length - 1)] + (mouse ? DODGE.mouse : 0), over = blow + DODGE.pass;
  // the fingers on the glass, the oldest first: { id, early, on }; `on`: it holds the middle; `early`: it was there before that had swollen: not heard, it must come down again
  const all = []; let now = 0, verdict = null; const held = () => all.some((f) => f.on), see = (f, [x, y]) => { f.on = !f.early && Math.hypot(x - hub[0], y - hub[1]) < (f.on ? DODGE.leave : DODGE.reach); }, find = (id) => all.findIndex((f) => f.id === id);
  const d = { lit, blow, over, get safe() { return verdict === true; }, get done() { return verdict !== null; }, get held() { return held(); }, get early() { return all.some((f) => f.early); },
    down(id, p, t) { d.tick(t); const k = find(id), f = { id, early: now < lit, on: false }; if (k >= 0) all.splice(k, 1); all.push(f); see(f, p); },
    move(id, p, t) { d.tick(t); const f = all[find(id)]; if (f) see(f, p); },
    up(id, _, t) { d.tick(t); const k = find(id); if (k >= 0) all.splice(k, 1); d.tick(t); },
    // time goes on: at the blow it must be held, and till that is over
    tick(t) { now = Math.max(now, t); if (verdict !== null) return; if (now >= blow + DODGE.grace && !held()) verdict = false; else if (now >= over) verdict = true; } };
  return d;
}
