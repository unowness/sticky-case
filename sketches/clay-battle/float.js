// Everything that is read or pressed hangs a little in the air (the owner, 2026-12-17: «Весь интерфейс такой, пусть будет немного флоутинг»): some three points up and down, each
// thing in its own time, so that no two go together. One source for every screen; nothing moves for whoever asked for less motion, nor on a page that is held still for a picture.
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('still');
const seeds = {};
const seedOf = (id) => seeds[id] ??= [...String(id)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7) / 9973;
// `id`: whose movement it is; `k`: how much of it. Points to the right and up, radians.
export function bob(id, k = 1) {
  if (still || !k) return { x: 0, y: 0, turn: 0 }; const s = seedOf(id), t = performance.now() / 1000 * Math.PI * 2, long = 4 + s * 1.8;      // seconds from one top to the next
  return { x: Math.sin(t / (long * 1.43) + s * 40) * 1.3 * k, y: Math.sin(t / long + s * 90) * 3 * k, turn: Math.sin(t / (long * 1.21) + s * 60) * 0.014 * k };
}
