// What a player has already done himself, and which one thing to show him next: an arrow and a word where his thumb is needed (hints.js draws them). The owner, 2026-12-22: «Нет никаких коротких
// инструкций, что когда револьвер разрядился его надо крутить … Надо добавить простенькие чисто знаешь стрелочки и подписи». One at a time, at the moment it is needed, gone as soon as it is done.
// Nothing is drawn here: battle.js says what is going on, duel.mjs checks the order.
export const NEED = { shoot: 1, throw: 1, glint: 2, flame: 2, pump: 2, reload: 2, drink: 1, swap: 1, duck: 2, up: 2 };      // how many times he does it before the hint stays away
const MOST = { glint: 8, flame: 8, pump: 6, throw: 6, drink: 6, swap: 4, up: 6 };      // `up`: a thing that hangs over the foe (bounce.js, which says it itself); whoever has seen it for so many moves and did not want it is left in peace

const KEY = 'sticky-case.clay.lessons', none = { getItem: () => null, setItem() {} };
// What is known, kept under `key`: a thing is known once it is done `need` times, or was seen `most` times and not wanted. `store`: where it is kept, as the browser keeps things; `afresh`: as if he had never played
function makeKnown(store, afresh, key, need, most) {
  const is = { v: 1, done: {}, seen: {} }; try { const d = afresh ? null : JSON.parse(store.getItem(key)); if (d?.v === 1) for (const list of ['done', 'seen']) for (const k in need) if (d[list]?.[k] > 0) is[list][k] = d[list][k]; } catch { /* nothing to read */ }
  const keep = () => { try { store.setItem(key, JSON.stringify(is)); } catch { /* a closed window keeps nothing */ } }, count = (list, k) => { is[list][k] = (is[list][k] || 0) + 1; keep(); };
  const known = (k) => (is.done[k] || 0) >= need[k] || (is.seen[k] || 0) >= (most[k] || Infinity);
  return { known, done(k) { if (!known(k)) count('done', k); }, seen(k) { if (k && !known(k)) count('seen', k); } };
}
export function makeLessons(store = none, afresh = false) {
  const l = makeKnown(store, afresh, KEY, NEED, MOST), { known } = l;
  return { ...l,
    // `dart`: one lies before the hammer; `dry`: he has just pulled the trigger on nothing; `kind`: what is in his hand; `drink`: it can be drunk, `thirst`: he needs it; `bane`: what the foe cannot stand waits on the ring; `glint`: what makes a shot critical in this fight, by the name of its lesson (sign.js): the glint, the lighter's `flame`, the cork's `pump`, or nothing; `quick`: a plain tap is a shot: the cork is to be held, so there he is told that first
    next({ dart, dry, kind, drink, thirst, bane, glint = 'glint', quick = true }) {
      if (!dart) return dry || !known('reload') ? 'reload' : null;
      if (!quick) { if (glint && !known(glint)) return glint; } else if (!known('shoot')) return 'shoot';
      if (thirst && drink && !known('drink')) return 'drink';
      if (bane && !known('swap')) return 'swap';
      if (kind && !known('throw')) return 'throw';
      return !glint || known(glint) ? null : glint;
    } };
}

// The map teaches its things as the fight does (the owner, 2026-12-24: «надо как-то учить, как применять предметы на карте»), each once: `use`, at the gate, before his first step, of all of them at once («написать инструкцию в начале игры»); `drink`, when a drink would do him good and none of it is wasted; `coffee`, when he is
// whole and has a cup; `fling`, when a stone or a skull has just come into its pocket. Kept apart from what the fight has taught, for the two pages are open side by side and each writes its own whole.
export const MAP_NEED = { use: 1, drink: 1, coffee: 1, fling: 1 }, TIP = { first: 2, shows: 7, rests: 12 };      // seconds on the way before the first one and after anything that broke in, how long one stands, how long till the next. guess: the numbers
// what each says (../cel-walk/tips.js types it over the pocket), two lines of ten signs at most, as over the hand in a fight, but for `use`, which has the width of the row; `n`: how much the drink heals
export const MAP_SAYS = { use: () => ['Tap a thing', 'to use it'], drink: (n) => ['Tap it:', `heals ${n}`], coffee: () => ['Tap it:', 'run faster'], fling: () => ['Tap to', 'throw out'] };
const MAP_KEY = 'sticky-case.clay.lessons.map', MAP_MOST = { use: 2, drink: 3, coffee: 3, fling: 3 };
export function makeMapLessons(store = none, afresh = false) {
  const l = makeKnown(store, afresh, MAP_KEY, MAP_NEED, MAP_MOST); let now = null, t = 0, rest = TIP.first; const end = (s) => { now = null; t = 0; rest = s; };
  return { ...l, get now() { return now; },
    done(k) { l.done(k); if (now === k || now === 'use') end(TIP.first); },
    // which one stands there now, or none. `free`: he goes his way and nothing else is said or after him; `wants`: which of them would be of use this very moment; `waits`: he has not set off yet, and what stands there stays till he does. `use` does not wait its turn: it is said at once or not at all
    tick(dt, free, wants, waits = false) {
      if (!free) { end(TIP.first); return null; } if (now && !wants[now]) end(0); if (now) { if (!waits && (t += dt) >= TIP.shows) { l.seen(now); end(TIP.rests); } return now; }
      if ((rest -= dt) <= 0 || (wants.use && !l.known('use'))) now = Object.keys(MAP_NEED).find((k) => wants[k] && !l.known(k)) || null; return now;
    } };
}
