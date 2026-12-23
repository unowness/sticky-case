// How the picture is framed: the owner laid it out himself (2026-12-17, «вот такая расстановка», docs/concept/layout/2026-12-17-owner.json), and the numbers here are his, evened out by a point or two.
// What he did, for every screen that he did not lay out: the corners belong to what is read, the television and his health at the left, the name of the place or the foe beside it at the right with one
// row under it; everything else is large and lies on one another, as in a collage, and may run out of the picture: the sleuth, the drum under the thumb, the stone in the hand.
// `hero`: size, steps right and down, round his near boot. `mound`: the point of the ground the foe stands on, `land`: how large that ground is; `step`: where his feet are from there; `size`: how much
// larger he is; `foe`: his own step right and down, so that all of him is on the screen, the cup of the dart off his face. `moon`: steps right and down, size. `tv`: its box; `hp`: the middle of the heart; `blow`: the end of the row under the
// name; `hurt`: where the number of his own wound falls. `drum`, `hand`: the middle and the half-width of what the thumbs hold; `wait`: the things that wait their turn, the next one first: where, how large; `says`: how far under the middle of the hand the tag of a drink lies (bag.js), under the ring; what is typed stands over it (hints.js).
// `map`: the same for the map; `at`: where his feet stand, a share of the height; `him`: how much larger he is; `clock`: the middle of its last leaf; `cup`: how long the coffee holds; `slots`: the middle
// of the last of the three photographs and the step to the next; `pocket`: the first of the four, the step; `free`: how high the signs at the edge may go under the set, under the photographs; `foot`: how
// low under the clock, elsewhere; `side`: how near to an edge.
// The foot of a fight is laid anew (2026-12-17: «пересобери низ во время боя … неудобно так крутить будет барабан, когда он весь в экран не лезет … чтобы геометрия перса читалась и размеры нормальные были»): the sleuth stands a size
// smaller and higher, from the hat to the iron of his near heel, and nothing lies on him; under his boots is one row for the thumbs, its middles on one line: the drum, whole, what waits, the thing in the hand.
// The drum a tenth larger and the stone a tenth smaller (the owner, 2026-12-19: «Барабан бы я чуть побольше сделал, камень чуть поменьше», «+10% и −10%»): the drum grown
// from its lower outer corner, so that its margins to the edge and the bar stay; the row's middles on one line again; what waits moved 11 toward the hand, so that it
// belongs to the hand it waits for and not to the drum (frame-critic, 2026-12-19).
export const FRAME = { hero: [0.88, -31, -36.6], mound: [300, 448], land: 1.1, step: [-31, 18], size: 1.231, foe: { garden: [-2, 0], gate: [-18, 0], clocks: [8, 12], hollow: [-4, -14] }, moon: [-62, -63.4, 1.012],
  tv: [19, 26, 150, 140.5], hp: [32, 197], blow: [377, 130], hurt: [105, 422], drum: [99.4, 734.6, 81.4], hand: [322, 734.6, 47.7], wait: [[253, 790, 1.15], [201, 790, 1], [228, 733.6, 1.12]], says: 80.5,
  map: { at: 0.612, him: 1.105, clock: [135, 708.5], cup: [32, 660], slots: [354, 140.5, 51.5], pocket: [54, 794.5, 94.4], free: [276, 214], foot: [610, 699], side: 50 } };
// How far the camera stands (the owner, 2026-12-20: «Надо отдалить камеру»). A step back and not a zoom: the sleuth, who is near, grows smaller most, the foe and the ground under him less, the sky,
// the moon and the horizon stay. `him`: the sleuth's size, round his near boot, and `boot`: where that goes, right and down; `foe`: the foe's size and the ground's; `mound`: where the point he stands on
// goes. What is read and what is pressed keep their places. 0 is the owner's layout of 2026-12-17 and the fight's own: «на драках не надо было камеру отодвигать. Камеру нужно было отодвинуть только на карте» (the owner, 2026-12-20, after 1 had been the default for a day).
// ?far=0|1|2|3, on the fight's page or on the map's that opened it.
// For a left hand the drum stands under his near boot: what stands on the ground is 8 higher there, so that the boot does not stand on the drum (frame-critic, 2026-12-20).
export const LEFT = new URLSearchParams(location.search).has('mirror');
// what the address of the fight's page, or of the map's that opened it, says under a name
export const asks = (name) => [location, ...(parent !== window ? [parent.location] : [])].map((l) => new URLSearchParams(l.search).get(name)).filter((v) => v !== null);
// At the owner's own distance (0) the drum of a left hand lay over the toe of his near boot: for a left hand only the sleuth stands so many points higher (sheet 1049, S2·B, the owner's pick of
// 2026-12-20; the dart then lies on the Gardener's shears, and he took it so). A right hand is as it was.
const LIFT = LEFT ? 36 : 0;
export const FARS = [
  { him: 1, foe: 1, boot: [0, -LIFT], mound: [300, 448] },
  { him: 0.84, foe: 0.87, boot: [0, -14], mound: [300, 478] },
  { him: 0.72, foe: 0.77, boot: [0, -10], mound: [300, 498] },
  { him: 0.6, foe: 0.66, boot: [0, -6], mound: [300, 516] },
].map((f, n) => (LEFT && n ? { ...f, boot: [f.boot[0], f.boot[1] - 8], mound: [f.mound[0], f.mound[1] - 8] } : f));
export const FAR = FARS[asks('far').find((v) => FARS[v]) ?? 0], BOOT = [285, 690], NEAR = [BOOT[0] + FRAME.hero[1], BOOT[1] + FRAME.hero[2]], MOUND0 = FRAME.mound;
// a point of the owner's layout, carried along with the sleuth, with the foe
export const byHim = ([x, y]) => [0, 1].map((n) => NEAR[n] + FAR.boot[n] + ([x, y][n] - NEAR[n]) * FAR.him), byFoe = ([x, y]) => [0, 1].map((n) => FAR.mound[n] + ([x, y][n] - MOUND0[n]) * FAR.foe);
FRAME.hurt = byHim(FRAME.hurt); FRAME.hero = [FRAME.hero[0] * FAR.him, FRAME.hero[1] + FAR.boot[0], FRAME.hero[2] + FAR.boot[1]]; FRAME.mound = FAR.mound; FRAME.land *= FAR.foe; FRAME.size *= FAR.foe; FRAME.step = FRAME.step.map((v) => v * FAR.foe); for (const id in FRAME.foe) FRAME.foe[id] = FRAME.foe[id].map((v) => v * FAR.foe);
const [k, dx, dy] = FRAME.hero;
// a point, or a box [x, y, width, ...], that goes with the sleuth
export const withHero = ([x, y, ...sizes]) => [BOOT[0] + (x - BOOT[0]) * k + dx, BOOT[1] + (y - BOOT[1]) * k + dy, ...sizes.map((v) => v * k)];
// under the foe's feet; a point given for the old mound, that goes with him
export const FEET = [FRAME.mound[0] + FRAME.step[0], FRAME.mound[1] + FRAME.step[1]], withFoe = ([x, y]) => [FEET[0] + (x - 346) * FRAME.size, FEET[1] + (y - 384) * FRAME.size];
// beside the phone on a computer: whatever waits for the owner's pick, a row for a switch: its name, what it is now, its values
export function switches(lab, rows) {
  for (const [name, now, all] of rows) { lab.append(document.createElement('hr')); for (const [k, t] of all) { const b = document.createElement('button'); b.textContent = t; if (k === now) Object.assign(b.style, { color: '#fff', background: '#232126' }); b.onclick = () => { const q = new URLSearchParams(location.search); q.set(name, k); location.search = q; }; lab.append(b); } }
}
