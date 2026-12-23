// What a player has already done himself, and which one thing to show him next: an arrow and a word where his thumb is needed (hints.js draws them). The owner, 2026-12-22: «Нет никаких коротких
// инструкций, что когда револьвер разрядился его надо крутить … Надо добавить простенькие чисто знаешь стрелочки и подписи». One at a time, at the moment it is needed, gone as soon as it is done.
// Nothing is drawn here: battle.js says what is going on, duel.mjs checks the order.
export const NEED = { shoot: 1, throw: 1, glint: 2, reload: 2, drink: 1, swap: 1, duck: 2 };      // how many times he does it before the hint stays away
const MOST = { glint: 8, throw: 6, drink: 6, swap: 4 };      // whoever has seen it for so many moves and did not want it is left in peace

const KEY = 'sticky-case.clay.lessons', none = { getItem: () => null, setItem() {} };
// `store`: where it is kept, as the browser keeps things; `afresh`: as if he had never played
export function makeLessons(store = none, afresh = false) {
  const is = { v: 1, done: {}, seen: {} }; try { const d = afresh ? null : JSON.parse(store.getItem(KEY)); if (d?.v === 1) for (const list of ['done', 'seen']) for (const k in NEED) if (d[list]?.[k] > 0) is[list][k] = d[list][k]; } catch { /* nothing to read */ }
  const keep = () => { try { store.setItem(KEY, JSON.stringify(is)); } catch { /* a closed window keeps nothing */ } }, count = (list, k) => { is[list][k] = (is[list][k] || 0) + 1; keep(); };
  const known = (k) => (is.done[k] || 0) >= NEED[k] || (is.seen[k] || 0) >= (MOST[k] || Infinity);
  return { known, done(k) { if (!known(k)) count('done', k); }, seen(k) { if (k && !known(k)) count('seen', k); },
    // `dart`: one lies before the hammer; `dry`: he has just pulled the trigger on nothing; `kind`: what is in his hand; `drink`: it can be drunk, `thirst`: he needs it; `bane`: what the foe cannot stand waits on the ring; `glint`: a glint comes over the drum in this fight (sign.js); `quick`: a plain tap hits: with the cork rifle it does not, so there he is told of the glint first
    next({ dart, dry, kind, drink, thirst, bane, glint = true, quick = true }) {
      if (!dart) return dry || !known('reload') ? 'reload' : null;
      if (!quick) { if (glint && !known('glint')) return 'glint'; } else if (!known('shoot')) return 'shoot';
      if (thirst && drink && !known('drink')) return 'drink';
      if (bane && !known('swap')) return 'swap';
      if (kind && !known('throw')) return 'throw';
      return !glint || known('glint') ? null : 'glint';
    } };
}
