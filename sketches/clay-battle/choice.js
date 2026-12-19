// What a player has set for himself: the hand that throws and the colours of the whole game. A preference, kept apart from what he has found (../cel-walk/saved.js); both pages read it here.
// The record has a version: the first one knew the hand alone, and is still read.
import { moveKey } from '../../core/save.js';

const KEY = 'sticky-case.clay.settings', FIRST_KEY = 'stone-forest.clay.settings', NOW = { v: 2, hand: 'right', gamma: 'night' };      // night: the one the owner called gorgeous, nearest to what the game was
const is = { ...NOW }; try { moveKey(localStorage, FIRST_KEY, KEY); const d = JSON.parse(localStorage.getItem(KEY)); if (d?.v === 1 || d?.v === 2) for (const k of ['hand', 'gamma']) if (typeof d[k] === 'string') is[k] = d[k]; } catch { /* nothing to read */ }
export const chosen = (k) => is[k];
export function choose(k, v) { is[k] = v; try { localStorage.setItem(KEY, JSON.stringify(is)); } catch { /* a closed window keeps nothing */ } }
