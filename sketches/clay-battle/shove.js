// The television on its spring: a shout that comes down knocks it out of its corner, the cry of a beaten foe throws it out of the picture, the one of the clock on the map presses it down under itself; let go, it comes back by itself.
// One spring for the fight and the map: 120 ms there, a little over, 220 ms back.
export const SHOVES = { home: [0, 0, 0], aside: [-158, 16, -19], out: [-200, 26, -26], under: [-4, 176, -6] };      // points to the right and down, degrees; for a left hand the other way
export function makeShove(lefty, calm) {
  const side = lefty ? -1 : 1, at = [0, 0, 0], v = [0, 0, 0]; let to = SHOVES.home;
  return { go(how) { to = SHOVES[how]; if (how === 'aside') v[0] -= 900; if (how === 'under') v[1] += 260; }, reset() { to = SHOVES.home; at.fill(0); v.fill(0); },
    get x() { return at[0] * side; }, get y() { return at[1]; }, get turn() { return at[2] * side * Math.PI / 180; },
    frame(dt) { for (let n = 0; n < 2; n++) for (let k = 0; k < 3; k++) { v[k] += ((to[k] - at[k]) * 420 - v[k] * 25) * dt / 2; at[k] += v[k] * dt / 2; } if (calm) for (let k = 0; k < 3; k++) { at[k] = to[k]; v[k] = 0; } } };
}
