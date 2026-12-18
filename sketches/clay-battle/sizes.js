// How large everything written is, and along which line it stands. The owner, 2026-12-17: «размеры текстов рандомные», then «надо тексты заверстать красиво, чтобы они
// были примерно одного размера … с большой буквы, типа просто надпись». So every word is of one size, the name of the foe, a shout, a title, a button; what is smaller is a
// number or a small label. Heights of a capital, points; a size is never made smaller so that a word fits: it is drawn taller and narrower (letters.js).
// Five sizes and no more (the owner, 2026-12-18: «Найди пожалуйста баланс 4-5 размеров текста чтобы было максимум»), each at least 1.35 times the one under it, so that two
// sizes never look like one size drawn twice; the shout and the rank larger (the same day: «букву рейтинга покрупнее и снизу надпись прям побольше»).
// Outside the scale on purpose: the name of the game on the first page (a drawn sign), Game Over (painted on its floor in perspective, his own layout), and what is typed on a
// photograph (it is printed on the card and grows with it).
export const SCALE = [22, 32, 44, 84, 240];
export const SIZE = {
  print: SCALE[0],     // a count on a pocket, what a drink gives
  label: SCALE[0],     // the moves till a blow, the name of a thing
  figure: SCALE[1],    // every number that is read, and what is added to it
  line: SCALE[1],      // a line to press on the first page: three of them, small, in the middle (the owner, 2026-12-17)
  hit: SCALE[2],       // the number of a blow on its star
  title: SCALE[2],     // what this place, this foe or this page is called: at the top, beside the television (the owner's layout, 2026-12-17)
  word: SCALE[3],      // a shout, and every word that has the screen to itself
  mark: SCALE[4],      // the rank behind him
};
// One angle for every painted word, 7 up in 100, and two lines: what is read at the top, what ends a page at the bottom. From the foot of the first letter to the foot of the last:
// left, its foot, right, its foot. The upper line is a strip that belongs to words alone: whoever stands on the screen begins under it (frames.js), so no word lies on anybody.
// TITLE: the upper corner beside the television; ROW: the middle of what stands under it, the moves till a blow, the photographs, a count.
export const HEAD = [16, 140, 377, 114], LOW = [16, 804, 377, 778], TITLE = [182, 108, 381, 93], ROW = 146;
export const down = ([a, b, c, d], n) => [a, b + n, c, d + n];
// for makeWord; for a left hand the line is turned over, and climbs the other way
export const along = ([a, b, c, d], W = 393, lefty = false) => (lefty ? { from: [W - c, d], to: [W - a, b] } : { from: [a, b], to: [c, d] });
// A number on leaves (flaps.js): the width and the height of a leaf, the gap between two, the place of a colon; `sign`: how far from the middle of its sign the middle of the first leaf stands.
export const CARD = { w: 28, h: 42, gap: 2, colon: 10, sign: 35 };
export const wideLeaves = (n, colon = 0) => n * CARD.w + (n - 1 - colon) * CARD.gap + colon * CARD.colon;
