// What a player has set for himself: the hand that throws, the colours of the whole game and the two switches of the screen (crt.js). A preference, kept apart from what he has found (../cel-walk/saved.js); both pages read it here.
// The record holds only what he has chosen himself, and has a version. The first three (hand; then colours; then the switches) wrote the colours whether they were chosen or not, and Spooky was then what everybody
// began with: a `night` of theirs is no choice, and those players begin with Noir as the new ones do («раскраска noir по умолчанию», the owner, 2026-12-24). Any other colours of theirs were chosen and stay.
import { moveKey } from '../../core/save.js';

const KEY = 'sticky-case.clay.settings', FIRST_KEY = 'stone-forest.clay.settings', V = 4, FIRST = { hand: 'right', gamma: 'deco', pixels: true, lines: true }, own = {};      // deco: Noir (gamma.js)
try { moveKey(localStorage, FIRST_KEY, KEY); const d = JSON.parse(localStorage.getItem(KEY)); if (d?.v >= 1 && d.v <= V) for (const k in FIRST) if (typeof d[k] === typeof FIRST[k] && !(d.v < 4 && k === 'gamma' && d[k] === 'night')) own[k] = d[k]; } catch { /* nothing to read */ }
export const chosen = (k) => own[k] ?? FIRST[k];
export function choose(k, v) { own[k] = v; try { localStorage.setItem(KEY, JSON.stringify({ v: V, ...own })); } catch { /* a closed window keeps nothing */ } }
