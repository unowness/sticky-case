// How he won, in letters: a rank as in Devil May Cry (the owner, 2026-12-17). The mark itself stands behind him, twice as high as a shout; the
// word that begins with it stands before his boots. Which of the seven it is: rank() in rules.js.
import { LOW, SIZE, along } from './sizes.js';
import { makeWord, wideOf } from './letters.js';

export const RANKS = [['D', 'Dumb Luck!', 'Dodgy!'], ['C', 'Close Call!', 'Clumsy!'], ['B', 'Busted!', 'Brutal!'], ['A', 'Airtight!', 'Ace!!'], ['S', 'Slick!', 'Smooth!'], ['SS', "SSmokin'!", 'SSolid!'], ['SSS', 'SSSleuth!', 'SSSuperb!']];
// the mark ends at the side where his hand is not; its other letters go down from there, a step for a letter
const TALL = 1.55, END = 367, FOOT = 270, STEP = 8, CLOSE = 0.74;      // taller and narrower than before, as wide, and higher: the box the owner drew, 15 to 260 down (2026-12-18)

// `back`: the group behind him in the stage, `front`: the one over it. One word at a time, made when the foe goes down.
export function makeRanks(back, front, W, lefty) {
  let now = null, turns = [];
  const made = {}, get = (n, v) => made[`${n}${v}`] ||= (() => {
    const [mark, ...words] = RANKS[n], w = wideOf(mark, SIZE.mark / TALL, CLOSE), low = FOOT + (mark.length - 1) * STEP;
    return { mark: makeWord(back, mark, { ...along([END - w, low, END, FOOT], W, lefty), cap: SIZE.mark, tall: TALL, close: CLOSE, each: 130, order: 0, burst: 2.6, high: 0 }),
      word: makeWord(front, words[v], { ...along(LOW, W, lefty), cap: SIZE.word, each: 45 }) };
  })();
  return {
    ready(n) { turns[n] = ((turns[n] ?? (Math.random() * 2 | 0)) + 1) % 2; now = get(n, turns[n]); now.n = n; },      // the two words of a rank take turns
    mark() { now.mark.start(); }, word() { now.word.start(); }, stop() { const q = now; q?.word.stop(); setTimeout(() => q?.mark.stop(), 180); }, hide() { now?.mark.hide(); now?.word.hide(); },
    frame(dt, beat, shake) { if (now) { now.mark.frame(dt, beat, shake * 1.4); now.word.frame(dt, beat, shake); } }, get now() { return now; },
  };
}
