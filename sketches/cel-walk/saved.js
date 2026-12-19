import { choose, chosen } from '../clay-battle/choice.js';
import { moveKey } from '../../core/save.js';

// What is kept from one run to the next: the pieces of evidence he has found, by name. A record, not a condition: a found one stays found.
// The shape has a version; what cannot be read is left alone and counts as nothing found.
const KEY = 'sticky-case.clay.evidence', VERSION = 1, FIRST_KEY = 'stone-forest.clay.evidence';      // FIRST_KEY: under the project's first name, until 2026-12-19
// `all`: every one counts as found, for looking only; nothing is written.
export function makeSaved(ids, all) {
  const found = new Set(); try { moveKey(localStorage, FIRST_KEY, KEY); const d = JSON.parse(localStorage.getItem(KEY)); if (d?.v === VERSION) for (const id of d.found) if (ids.includes(id)) found.add(id); } catch { /* nothing to read */ }
  return { has: (id) => all || found.has(id), get size() { return all ? ids.length : found.size; },
    add(id) { if (found.has(id) || !ids.includes(id)) return false; found.add(id); try { localStorage.setItem(KEY, JSON.stringify({ v: VERSION, found: [...found] })); } catch { /* a closed window keeps nothing */ } return true; } };
}

// Which hand is the main one (the owner, 2026-12-16: «For a right hand the stone lies at the right»); kept with his other settings (../clay-battle/choice.js). `now`: what the address asks for, for looking only.
export function makeHand(now) {
  let is = now || (chosen('hand') === 'left' ? 'left' : 'right'); const began = is;
  return { get is() { return is; }, get changed() { return is !== began; }, to(k) { is = k; choose('hand', k); } };
}
