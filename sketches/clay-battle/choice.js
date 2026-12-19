// What a player has set for himself: the hand that throws, the colours of the whole game and the two switches of the screen (crt.js). A preference, kept apart from what he has found (../cel-walk/saved.js); both pages read it here.
// The record has a version: the first one knew the hand alone, the second the colours too; both are still read, the switches on.
import { moveKey } from '../../core/save.js';

const KEY = 'sticky-case.clay.settings', FIRST_KEY = 'stone-forest.clay.settings', NOW = { v: 3, hand: 'right', gamma: 'night', pixels: true, lines: true };      // night: the one the owner called gorgeous, nearest to what the game was
const is = { ...NOW }; try { moveKey(localStorage, FIRST_KEY, KEY); const d = JSON.parse(localStorage.getItem(KEY)); if (d?.v >= 1 && d?.v <= 3) { for (const k of ['hand', 'gamma']) if (typeof d[k] === 'string') is[k] = d[k]; for (const k of ['pixels', 'lines']) if (typeof d[k] === 'boolean') is[k] = d[k]; } } catch { /* nothing to read */ }
export const chosen = (k) => is[k];
export function choose(k, v) { is[k] = v; try { localStorage.setItem(KEY, JSON.stringify(is)); } catch { /* a closed window keeps nothing */ } }
