// How large everything written is, and along which line it stands. The owner, 2026-12-17: «размеры текстов рандомные», then «надо тексты заверстать красиво, чтобы они
// были примерно одного размера … с большой буквы, типа просто надпись». So every word is of one size, the name of the foe, a shout, a title, a button; what is smaller is a
// number or a small label. Heights of a capital, points; a size is never made smaller so that a word fits: it is drawn taller and narrower (letters.js).
// Five sizes and no more (the owner, 2026-12-18: «Найди пожалуйста баланс 4-5 размеров текста чтобы было максимум»), each at least 1.35 times the one under it, so that two
// sizes never look like one size drawn twice; the shout and the rank larger (the same day: «букву рейтинга покрупнее и снизу надпись прям побольше»).
// Outside the scale on purpose: the name of the game on the first page (a drawn sign), Game Over (painted on its floor in perspective, his own layout), and what is typed on a
// photograph (it is printed on the card and grows with it).
export const SCALE = [22, 32, 44, 84, 240];
// What hangs at the top is smaller everywhere (the owner, 2026-12-24: «чуть-чуть телевизор, чуть-чуть надпись, кроме надписи во время драки»), and the foe's name takes the room the set gave up («надпись босса лучше
// за счет телевизора чуть покрупнее сделать»). How much is his own: he laid both screens out himself the same evening (docs/concept/layout/2026-12-24-owner.json). The name of a place or of a page is LESS of the
// middle step, the foe's name as much larger; so that step stands at the top in two sizes and never both on one screen. SET: the share of the set, one on both screens: he had 86.6 % on the map and 85.1 % in the fight of what it was.
export const LESS = 0.84;
// ---------- the grid (the owner, 2026-12-25: «Я бы хотел чтобы ты нарисовал сетку с модулем и подровнял все») ----------
// The module is a photograph as it hangs on the map: 34 by 40 points, 12 from one to the next, eight across and sixteen down. That fills the screen of 393 by 852 with even margins, 18.5 at the sides, 16 above and below, and the
// steps, 46 and 52, are the ones his own layout had nearly everywhere (he put the photographs, the clock and the trinkets 57 and 53 apart, the pockets 88 by 64, the drum 173 across: here 52, 92 by 52, 172).
// Whatever is read or pressed takes whole modules, or stands with its middle in the middle of a module or of a gap. `a`: where the n-th begins, `b`: where it ends, `m`: the middle, from one to another; `wide`: n of them with their gaps.
// ?grid=1 draws it over the live game (grid.js). What is not on it, on purpose: the painted scenes, whoever stands in them, the first page and the last, whose words lie on a picture.
export const GRID = { w: 34, h: 40, gap: 12, cols: 8, rows: 16 };
const axis = (size, n, full) => { const wide = (k) => k * size + (k - 1) * GRID.gap, from = (full - wide(n)) / 2, a = (k) => from + (k - 1) * (size + GRID.gap); return { n, size, wide, a, b: (k) => a(k) + size, m: (k, to = k) => (a(k) + a(to) + size) / 2 }; };
export const COL = axis(GRID.w, GRID.cols, 393), ROW = axis(GRID.h, GRID.rows, 852);
// The set is three modules wide. TV: as it is modelled (clay.js), the width and the height of its box; DRAWN: how wide it is seen, its clay swells over that box; BROW: from the top of the box down to the clay, over which only the feelers stand.
const DRAWN = 154.3;
export const TV = [150, 140.5], SET = COL.wide(3) / DRAWN, BROW = 34.6;
// The two lines everything that is read stands on, on every screen: the set, the health, the coffee begin at the first; the foe's name, the moves till his blow, the photographs, the clock, the trinkets end at the second.
export const EDGE = [COL.a(1), COL.b(8)];
export const SIZE = {
  print: SCALE[0],     // a count on a pocket, what a drink gives
  label: SCALE[0],     // the moves till a blow, the name of a thing
  figure: SCALE[1],    // every number that is read, and what is added to it
  line: SCALE[1],      // a line to press on the first page: three of them, small, in the middle (the owner, 2026-12-17)
  hit: SCALE[2],       // the number of a blow on its star
  title: SCALE[2] * LESS,      // what this place or this page is called: at the top, beside the television (the owner's layout, 2026-12-17)
  foe: SCALE[2] / LESS,        // whom he fights: in the same corner, larger
  word: SCALE[3],      // a shout, and every word that has the screen to itself
  mark: SCALE[4],      // the rank behind him
};
// One angle for every painted word: over the whole width it climbs half a step of the grid. A line is from the foot of the first letter to the foot of the last: left, its foot, right, its foot.
// `stand`: a line over the columns from one to another that crosses the height `y` in its middle, or in the middle of the columns up to `mid`: a word that climbs stands on a line by its middle.
const CLIMB = (GRID.h + GRID.gap) / 2 / COL.wide(8);
export const stand = (from, to, y, mid = to) => { const c = COL.m(from, mid); return [COL.a(from), y + (c - COL.a(from)) * CLIMB, COL.b(to), y - (COL.b(to) - c) * CLIMB]; };
// Two lines for a word that has the screen to itself, each from the middle of a row at the left to the middle of the gap over it at the right: HEAD at the top, a strip that belongs to words alone (whoever stands on the
// screen begins under it, frames.js), LOW at the end of a page.
// The upper corner beside the television, from the fourth column to the edge, on the foot of the second row: TITLE a page's name, FOE the name of a foe. PLACE, the name of a place on the map, said when he comes in: across the land,
// right under everything that is read there (sheets 1110 and 1112, the owner, 2026-12-25: «не нравится как на карте надпись располагается»).
const across = (n) => [COL.a(1), ROW.m(n), COL.b(8), ROW.m(n) - (GRID.h + GRID.gap) / 2];
export const HEAD = across(3), LOW = across(16), TITLE = stand(4, 8, ROW.b(2)), FOE = TITLE, PLACE = stand(1, 8, ROW.b(6));
export const down = ([a, b, c, d], n) => [a, b + n, c, d + n];
// for makeWord; for a left hand the line is turned over, and climbs the other way
export const along = ([a, b, c, d], W = 393, lefty = false) => (lefty ? { from: [W - c, d], to: [W - a, b] } : { from: [a, b], to: [c, d] });
// A number on leaves (flaps.js): the width and the height of a leaf, the gap between two, the place of a colon; `sign`: how far from the middle of its sign the middle of the first leaf stands.
export const CARD = { w: 28, h: 42, gap: 2, colon: 10, sign: 35 };
export const wideLeaves = (n, colon = 0) => n * CARD.w + (n - 1 - colon) * CARD.gap + colon * CARD.colon;
