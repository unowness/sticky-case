// Aaaaaah!! The cry of a beaten foe, in the strip for words at the top: he burns under it, and nothing covers him.
import { HEAD, SIZE, along } from './sizes.js';
import { makeWord } from './letters.js';

// `land(k)`: a letter has come down
export const makeCry = (back, W, lefty, land) => makeWord(back, 'Aaaaaah!!', { ...along(HEAD, W, lefty), cap: SIZE.word, burst: 2.2, each: 60, order: 5.6, high: 0, land });
