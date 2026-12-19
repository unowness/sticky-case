// How the picture is framed: the owner laid it out himself (2026-12-17, «вот такая расстановка», docs/concept/layout/2026-12-17-owner.json), and the numbers here are his, evened out by a point or two.
// What he did, for every screen that he did not lay out: the corners belong to what is read, the television and his health at the left, the name of the place or the foe beside it at the right with one
// row under it; everything else is large and lies on one another, as in a collage, and may run out of the picture: the sleuth, the drum under the thumb, the stone in the hand.
// `hero`: size, steps right and down, round his near boot. `mound`: the point of the ground the foe stands on, `land`: how large that ground is; `step`: where his feet are from there; `size`: how much
// larger he is; `foe`: his own step right and down, so that all of him is on the screen, the cup of the dart off his face. `moon`: steps right and down, size. `tv`: its box; `hp`: the middle of the heart; `blow`: the end of the row under the
// name; `hurt`: where the number of his own wound falls. `drum`, `hand`: the middle and the half-width of what the thumbs hold; `wait`: the things that wait their turn, the next one first: where, how large.
// `map`: the same for the map; `at`: where his feet stand, a share of the height; `him`: how much larger he is; `clock`: the middle of its last leaf; `cup`: how long the coffee holds; `slots`: the middle
// of the last of the three photographs and the step to the next; `pocket`: the first of the four, the step; `free`: how high the signs at the edge may go under the set, under the photographs; `foot`: how
// low under the clock, elsewhere; `side`: how near to an edge.
// The foot of a fight is laid anew (2026-12-17: «пересобери низ во время боя … неудобно так крутить будет барабан, когда он весь в экран не лезет … чтобы геометрия перса читалась и размеры нормальные были»): the sleuth stands a size
// smaller and higher, from the hat to the iron of his near heel, and nothing lies on him; under his boots is one row for the thumbs, its middles on one line: the drum, whole, what waits, the thing in the hand.
// The drum a tenth larger and the stone a tenth smaller (the owner, 2026-12-19: «Барабан бы я чуть побольше сделал, камень чуть поменьше», «+10% и −10%»): the drum grown
// from its lower outer corner, so that its margins to the edge and the bar stay; the row's middles on one line again; what waits moved 11 toward the hand, so that it
// belongs to the hand it waits for and not to the drum (frame-critic, 2026-12-19).
export const FRAME = { hero: [0.88, -31, -36.6], mound: [300, 448], land: 1.1, step: [-31, 18], size: 1.231, foe: { garden: [-2, 0], gate: [-18, 0], clocks: [8, 12], hollow: [-4, -14] }, moon: [-62, -63.4, 1.012],
  tv: [19, 26, 150, 140.5], hp: [32, 197], blow: [377, 130], hurt: [105, 422], drum: [99.4, 734.6, 81.4], hand: [322, 734.6, 47.7], wait: [[253, 790, 1.15], [201, 790, 1], [228, 733.6, 1.12]],
  map: { at: 0.612, him: 1.105, clock: [135, 708.5], cup: [32, 660], slots: [354, 140.5, 51.5], pocket: [54, 794.5, 94.4], free: [276, 214], foot: [610, 699], side: 50 } };
const BOOT = [285, 690], [k, dx, dy] = FRAME.hero;
// a point, or a box [x, y, width, ...], that goes with the sleuth
export const withHero = ([x, y, ...sizes]) => [BOOT[0] + (x - BOOT[0]) * k + dx, BOOT[1] + (y - BOOT[1]) * k + dy, ...sizes.map((v) => v * k)];
// under the foe's feet; a point given for the old mound, that goes with him
export const FEET = [FRAME.mound[0] + FRAME.step[0], FRAME.mound[1] + FRAME.step[1]], withFoe = ([x, y]) => [FEET[0] + (x - 346) * FRAME.size, FEET[1] + (y - 384) * FRAME.size];
// beside the phone on a computer: whatever waits for the owner's pick, a row for a switch: its name, what it is now, its values
export function switches(lab, rows) {
  for (const [name, now, all] of rows) { lab.append(document.createElement('hr')); for (const [k, t] of all) { const b = document.createElement('button'); b.textContent = t; if (k === now) Object.assign(b.style, { color: '#fff', background: '#232126' }); b.onclick = () => { const q = new URLSearchParams(location.search); q.set(name, k); location.search = q; }; lab.append(b); } }
}
