// What a new player is told, and when: lessons.js. A caption says it and an arrow shows the movement (caption.js), and the thing itself answers: the drum gives under the arrow, rocks along with the
// round one, the stone hops after the one that goes up. One lesson at a time; nothing is covered that is to be pressed.
import { bob } from './float.js';
import { EM, LEAD, PT, dyeCaptions, makeCaption, makePen } from './caption.js';

// What a thing does when it is thrown, typed over it as the rule of a trinket is, for whoever does not know it by heart. No line of the hand's is longer than ten signs: an eleventh would lie on the pale toe of his boot.
export const DOES = { stone: ['Hits hard:', '3 to 5'], skull: ['Delays the', 'blow by 2'], flask: ['Burns for', '3 moves'], clock: ['+12 sec.', 'on the map'], coffee: ['Costs you', 'no move'] }, BANE = ['Foe hates', 'this: x2'];
const HEALS = { flask: 'heals 8', coffee: 'heals 4' };

// How they are set (the owner, 2026-12-22: «чуть некрасиво верхняя подсказка выложена и нижняя вот под швыряющимися элементами … стрелка слишком близко указывает на барабан … сделай … прям красиво эти подсказки»).
// Both captions stand over what they speak of, each flush with its own edge of the screen, on one grid of lines: the last line of the drum's a letter's height over the drum, the last line of the hand's
// the next one down. That is the lowest line that nothing on the ring ever comes up to (its highest is 671), and there the sole of his boot makes the ground dark. Under the hand the ring swept through
// the caption, and a thumb lies over whatever is written there.
const STEP = PT * EM, LINE = PT * LEAD, AIR = PT;      // from sign to sign, from line to line; what a caption keeps from the drum, and an arrow from the thing it points at
// `drum`, `hand`: the middle and the half-width of what the thumbs hold; `side`: -1 when the hand is at the right, 1 at the left: then all of it is turned over, but the letters
export function makeHints(ui, { drum: [dx, dy, dr], hand: [hx, hy, hr], side, W, calm }) {
  const left = side < 0, X = (x) => (left ? x : W - x), out = left ? 1 : -1, D = X(dx), H = X(hx), R = ([x, y]) => [X(x), y];      // `out`: the way from the drum's edge of the screen to its middle. Every point below is that of a right hand; `X` and `R` turn it over
  const EDGE = D - dr, FOOT = dy - dr - AIR, set = (lines, x, foot, align) => makeCaption(ui, lines, { at: [X(x), foot - (lines.length - 1) * LINE], align: align * out });      // EDGE: the margin is the drum's own, which is the television's and the heart's too
  const over = (...lines) => set(lines, EDGE, FOOT, -1), hand = (lines) => set(lines, W - EDGE, FOOT + LINE, 1);
  // Every arrow leaves its words one sign's step away and is a single bow, never a wave: `a`, where it begins, `b`, where it heads, `c`, from where it comes, `d`, where it ends.
  const pen = (n, at) => makePen(ui, Array.from({ length: n + 1 }, (_, k) => R(at(k / n)))), bow = (a, b, c, d) => pen(12, (t) => [0, 1].map((n) => a[n] * (1 - t) ** 3 + 3 * b[n] * t * (1 - t) ** 2 + 3 * c[n] * t * t * (1 - t) + d[n] * t ** 3)), from = ([x, y], deg, r) => [x + Math.cos(deg * Math.PI / 180) * r, y + Math.sin(deg * Math.PI / 180) * r];
  // a tap: out of the inner end of the last line, over and square down onto the thing's rim, `deg` round from its right
  const tap = (w, way, at, r, deg) => { const a = R(w.end(way * out)), d = from(at, deg, r + AIR); return bow(a, [a[0] + way * LINE, a[1]], from(d, deg, LINE), d); };
  // a turn: on out of the line and round the drum, nearer and nearer, till it goes along with the rim
  const turn = (w, end) => { const [x, y] = R(w.end(out)), far = Math.hypot(x - D, y - dy), deg = Math.atan2(y - dy, x - D) * 180 / Math.PI; return pen(12, (t) => from([D, dy], deg + (end - deg) * t, dr + AIR + (far - dr - AIR) * (1 - t) ** 2)); };
  // a flick: up out of the word «up», four lines high, leaning to where the foe stands
  const flick = (w) => { const [sx, sy] = w.sign(0, -1), x = X(sx - STEP / 2), y = sy - PT * 0.6 - STEP; return bow([x, y], [x + 7, y - LINE * 1.5], [x + 4, y - LINE * 2.8], [x - 10, y - LINE * 4]); };
  // the one that is held still on the ring (bag.js, SHOWN_AT: 58 in from the hand's middle, 37 down, itself 26 high): down from the inner sign of the last line
  const take = (w) => { const [x, foot] = R(w.sign(1, left ? 0 : -1)), y = foot + STEP, end = hy + 37 - 26 - AIR; return bow([x, y], [x - 10, y + LINE], [H - 62, end - LINE], [H - 58, end]); };
  const does = Object.fromEntries(Object.entries(DOES).map(([k, l]) => [k, hand(l)])), heals = Object.fromEntries(Object.entries(HEALS).map(([k, l]) => [k, hand(['Tap it:', l])])), bane = hand(BANE);
  const lesson = (w, p, each, does = () => ({})) => ({ w, p, each, does }), shoot = over('Tap to shoot'), glint = over('Tap a glint:', 'critical hit'), reload = over('Turn to load'), fling = hand(['Flick up', 'to throw']), other = hand(['Foe hates', 'this: tap']);
  // the caption, the arrow, seconds for a stroke, and what the thing does meanwhile, `a` from 0 to 1 with the stroke
  const LESSONS = {
    shoot: lesson(shoot, tap(shoot, 1, [D, dy], dr, -50), 1.7, (a, t) => ({ press: Math.max(0, 1 - Math.abs(t - 0.34) / 0.12) * 0.4 })),
    glint: lesson(glint, tap(glint, 1, [D, dy], dr, -50), 1, (a) => ({ press: a * 0.25 })),
    reload: lesson(reload, turn(reload, 38), 1.9, (a, t) => ({ spin: (a - Math.max(0, Math.min(1, (t - 0.74) / 0.2))) * 26 * out })),
    throw: lesson(fling, flick(fling), 1.6, (a, t) => ({ lift: Math.sin(Math.min(1, t / 0.4) * Math.PI) * 9 })),
    drink: lesson(null, tap(heals.coffee, -1, [H, hy], hr, -122), 1.7, (a, t) => ({ lift: -Math.max(0, 1 - Math.abs(t - 0.34) / 0.12) * 5 })),
    swap: lesson(other, take(other), 1.7),
    duck: lesson(makeCaption(ui, ['Tap anywhere'], { at: [W - EDGE, 172], align: 1 }), null, 1),
  };
  let now = null, t = 0, told = null, own = null, barred = null; const none = { press: 0, spin: 0, lift: 0 };
  return {
    LESSONS, paint: dyeCaptions, get now() { return now; },
    // A foe of foes.js says something of his own (foeplay.js): `make` types it where the hints stand: over the drum, over the hand, under the counter, where «Tap anywhere» is typed;
    // `own(f)`: f(kind, heal) answers with the caption that stands over the thing in the hand in the place of the thing's own, or with nothing; `bar(f)`: a lesson f(name) says yes to is not given (the Judge forbids what it would teach)
    make: { over, hand, top: (lines) => makeCaption(ui, lines, { at: [W - EDGE, 172], align: 1 }) }, own(f) { own = f; }, bar(f) { barred = f; },
    // which lesson is shown, or none; it goes at once, so that it is never in the way of what he does
    show(k) { if (k && barred?.(k)) k = null; if (k === now) return; if (now) { LESSONS[now].w?.hide(); LESSONS[now].p?.show(false); } now = k; t = 0; if (k) LESSONS[k].w?.start(); },
    // what is said of the thing in the hand: `kind`, or null; `hated`: the foe cannot stand it; `heal`: it would do him good and he has never drunk (after that its tag with the red heart is enough, bag.js: then `kind` is null). A lesson about the hand takes its place.
    tell(kind, hated, heal) { const w = !kind || (now && ['throw', 'swap'].includes(now)) ? null : own?.(kind, heal) || (heal ? heals[kind] : hated ? bane : does[kind]); if (w === told) return; told?.hide(); told = w; told?.start(); },
    // `ready`: the glint is there now; its arrow waits for it
    frame(dt, ready) {
      told?.frame(dt, calm); if (!now) return none; const l = LESSONS[now]; l.w?.frame(dt, calm); if (!l.p) return none; if (now === 'glint' && !ready) { t = 0; l.p.show(false); return none; }
      t = calm ? 0.5 : (t + dt / l.each) % 1; const q = Math.floor(t * l.each * 24) / l.each / 24, b = bob(`hint ${now}`, 0.5), a = l.p.stroke(calm ? 0.5 : q, b.x, b.y); return calm ? none : { ...none, ...l.does(a, q) };
    } };
}
