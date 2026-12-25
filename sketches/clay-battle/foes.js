// The nine foes the owner took on sheet 1043 (2026-12-20): six common ones and three elites. Their numbers, and the one trick each of them has. Nothing is drawn here: foeplay.js shows on the
// page what a trick did, foebots.mjs lets the bots of duel.mjs play them. In the game since 2026-12-24; ?foes=0 is the game without them (newscenes.js).
// A trick is put round a fight that rules.js made (`bend`), as the trinkets he did not take are (docs/concept/rogue/next.mjs): rules.js itself is not touched, its table of foes only grows.
// The owner on new rules, 2026-12-20: «Механики должны быть более лаконичными … нет смысла переусложнять»: so one trick a foe, read from the number the fight already shows («Hit in 3»,
// the threat beside his health), and two typed lines under that number when the fight begins.
import { FOES, THINGS } from './rules.js';

// hp; `every`: moves between two blows; `blow`: what it takes; `hates`: the thing that works twice on him; `leaves`: what he always has on him; `home`: whose country he is met in (none of the nine has
// one of his own: the two new maps of sheet 1043 are not built); `elite`: a big one, who waits behind the door of a map (BOSSES); `boss`: his health there and his blow over the map's own (rules.js HARDER),
// in the place of what a master of the country would have (rules.js MASTER). guess: the numbers, by the bots (duel.mjs 4000 foes, «behind the doors»)
export const NEW = {
  movers: { hp: 21, every: 5, blow: 10, hates: 'coffee', leaves: 'stone', home: 'garden' },
  sleepwalker: { hp: 14, every: 4, blow: 7, hates: 'skull', leaves: 'coffee', home: 'hollow' },
  toads: { hp: 23, every: 3, blow: 9, hates: 'stone', leaves: 'skull', home: 'clocks' },
  angler: { hp: 18, every: 3, blow: 3, hates: 'coffee', leaves: 'clock', home: 'hollow' },
  nurse: { hp: 14, every: 3, blow: 4, hates: 'skull', leaves: 'flask', home: 'gate' },
  dentist: { hp: 16, every: 4, blow: 3, hates: 'coffee', leaves: 'coffee', home: 'clocks' },
  closet: { hp: 26, every: 4, blow: 4, hates: 'flask', leaves: 'skull', home: 'garden', elite: true, boss: { hp: 43, blow: 2 } },
  moon: { hp: 46, every: 2, blow: 7, hates: 'clock', leaves: 'clock', home: 'hollow', elite: true, boss: { hp: 62, blow: -2 } },
  judge: { hp: 26, every: 4, blow: 6, hates: 'skull', leaves: 'flask', home: 'gate', elite: true, boss: { hp: 44, blow: 0 } },
};
export const NEW_IDS = Object.keys(NEW), ELITES = NEW_IDS.filter((id) => NEW[id].elite), MASTERS = Object.keys(FOES).filter((id) => !FOES[id].last);      // the four the game began with: a country is called by its master's name
Object.assign(FOES, NEW);      // makeFight, spoils and the bots find them where they find the four
// WHO HOLDS A CAMP (the owner, 2026-12-23, asked whether the nine go into the game's pools, each on the map he was tried on: «да, ставь в пулы по картам из nine.md»).
// POOLS: a country's camp is held by its master or by a common one whose home it is, each as likely as another.
// BOSSES: who waits behind the door of each map of a run (../cel-walk/run.js MAPS), in the country of that map: the three big ones, whom his sheet 1043 put «за опасной дверью», from the plainest trick
// to the heaviest fight. Till 2026-12-24 the game had no such door, and one of them stood in a camp of the last map.
export const POOLS = Object.fromEntries(MASTERS.map((p) => [p, [p, ...NEW_IDS.filter((id) => NEW[id].home === p && !NEW[id].elite)]])), BOSSES = ['closet', 'judge', 'moon'];
// One map's four camps. `rnd`: the next number of the world's own stream for this (one seed is one world); `has`: whether a foe can be shown there (the map has a figure of him): one who cannot
// is left out, and the master holds his camp.
export function holders(rnd, has = () => true) { const one = (l) => l[Math.floor(rnd() * l.length)]; return Object.fromEntries(Object.entries(POOLS).map(([p, l]) => [p, one(l.filter((id) => id === p || has(id)))])); }
// Every number of a trick.
export const T = { BREAK: 2, SLEEP: 2, SIP: 4, BAIT: 6, SLEEVE: 3, SHELF: 5, FALL: 0.1, BAN: 2, GAVEL: 4 };
// His name (its last word goes across the sky), and what is typed under the counter when the fight begins: two lines of twelve signs at most. The narrative designer's pass of 2026-12-23;
// «Лже-сыщик» is The Impostor, for the last word of The False Sleuth across the sky would be the hero's own.
export const SAYS = {
  movers: ['The Movers', ['Slow to hit,', 'hits hardest']], sleepwalker: ['The Sleepwalker', ['Heals', 'asleep']], toads: ['The Impostor', ['Copies your', 'last move']],
  angler: ['The Angler', ['Hooks what', 'you hold']], nurse: ['The Night Nurse', ['Her blows', 'heal her']], dentist: ['The Dentist', ['Hits twice:', 'duck twice']],
  closet: ['The Closet', ['Use things', 'or lose them']], moon: ['The Hired Moon', ['Crits cut', 'the ropes']], judge: ['The Judge', ['Bans one of', 'your hands']],
};
// What is typed over a thing in his hand when this foe makes something else of it than its own line (hints.js DOES, BANE): two lines of ten signs at most.
export const THING_SAYS = {
  movers: { coffee: ['Delays the', 'blow by 2'] }, sleepwalker: { skull: ['Wakes him:', 'no healing'] }, angler: { coffee: ['Hold it:', 'no blow'] },
  closet: { skull: ['Heals him:', "don't"] }, moon: { clock: ['Cuts both', 'ropes'] }, judge: { skull: ['Lifts the', 'ban'] },
};
// What is typed under the counter when a trick has done something, in the place of his two lines: two lines of twelve signs at most
export const NOTES = {
  woke: ['Awake:', 'no healing'], asleep: ['Asleep', 'again'], dud: ['His drum', 'clicks too'], sip: ['He drinks', 'too'], toppled: ['Toppled:', 'starts over'], scald: ['Hot coffee:', 'no blow'],
  took: (n) => ['Took your', n > 1 ? `${n} things` : 'thing'], fed: ['The skull', 'heals him'], rope: ['One rope', 'left'], down: ['Down it', 'comes'], broke: ['Contempt:', 'he strikes'], lifted: ['Ban lifted', 'for now'],
};
// The Judge's ban, typed over what is forbidden: the drum, the hand; `n` moves are left of it
export const BAN_SAYS = { drum: (n) => ['No shooting', n > 1 ? `for ${n} moves` : 'for 1 move'], hand: (n) => ['No things', n > 1 ? `${n} moves` : '1 move'] };

const hurt = (st, v) => { const was = st.foe; st.foe = Math.max(0, st.foe - v); return was - st.foe; }, heal = (st, v) => { const was = st.foe; st.foe = Math.min(st.full0, st.foe + v); return st.foe - was; };
// The answers of rules.js say what a trick did, as they say what a trinket did: toss(): `fear` (the Movers' break), `woke`, `fell` (the Impostor's counter is anew; the Moon is down: by how much),
// `fed`, `rope` (how many are left), `lifted`, `broke`; shoot(): `rope`, `fell`, `broke`; turn(): `slept`, `dud`, `sip`, `took` (the things he took), `scald`, `again` (a second blow), `gavel`.
const TRICKS = {
  // A thrown coffee is a break: the piano waits so many moves longer.
  movers(st) { const { toss } = st; st.toss = (kind, hard) => { const r = toss(kind, hard); if (kind === 'coffee' && st.foe) { st.blow += T.BREAK; r.fear = T.BREAK; } return r; }; },
  // Asleep he heals every move. A skull is a nightmare: he is `awake`, and heals nothing, till he has fallen on the sleuth.
  sleepwalker(st) {
    const { toss, turn } = st; st.awake = false; st.toss = (kind, hard) => { const r = toss(kind, hard); if (kind === 'skull' && st.foe) { st.awake = true; r.woke = true; } return r; };
    st.turn = () => { const r = turn(); if (!st.foe) return r; if (r.blow) st.awake = false; else if (!st.awake) { const v = heal(st, T.SLEEP); if (v) r.slept = v; } return r; };
  },
  // Three toads in one coat do what the sleuth did last (`last`): he shot or threw, they strike; he turned the drum, they turn theirs, it clicks, and the blow is one move later; he drank, they drink.
  // A stone knocks the lowest one over: their counter begins anew.
  toads(st) {
    const { shoot, toss, missed, use, load, turn } = st, every = FOES.toads.every; st.last = null;
    st.shoot = (how) => { const r = shoot(how); if (r) st.last = 'shot'; return r; }; st.missed = () => { st.last = 'throw'; return missed(); }; st.use = (kind) => { const r = use(kind); if (r) st.last = 'drink'; return r; }; st.load = () => { const ok = load(); if (ok) st.last = 'load'; return ok; };
    st.toss = (kind, hard) => { const r = toss(kind, hard); st.last = 'throw'; if (kind === 'stone' && st.foe && st.blow < every) { st.blow = every; r.fell = true; } return r; };
    st.turn = () => { const r = turn(); if (!r.blow || !st.foe) return r; if (st.last === 'load') { delete r.blow; r.dud = true; st.blow = 1; } else if (st.last === 'drink') { delete r.blow; r.sip = heal(st, T.SIP); } st.last = null; return r; };
  },
  // He hooks what the sleuth has in his hand and strikes with it; it is his (`hooked`) till he is beaten. A coffee scalds him, never to death: nobody wins with idle hands. The threat is the thing's: `next` follows the hand.
  angler(st, hand) {
    const { turn } = st, base = st.next, held = () => hand.kinds?.()[0] || null, with_ = (k) => (!k ? base : k === st.hates ? 0 : base + THINGS[k].hard); st.hooked = []; Object.defineProperty(st, 'next', { get: () => with_(held()), enumerable: true, configurable: true });
    st.turn = () => { const r = turn(); if (!r.blow || !st.foe) return r; const k = held(); if (k) { hand.lose(1); st.hooked.push(k); r.took = [k]; } if (k === st.hates) { delete r.blow; r.scald = hurt(st, Math.min(T.BAIT, st.foe - 1)); } else r.blow = with_(k); return r; };
  },
  // What her needle takes she keeps (`drawn`).
  nurse(st) { const { take } = st; st.take = (v) => { const was = st.hp, left = take(v); st.drawn = heal(st, was - left); return left; }; },
  // He drills twice: `again` is the second blow, to be ducked by itself.
  dentist(st) { const { turn } = st; st.turn = () => { const r = turn(); if (r.blow && st.foe) r.again = r.blow; return r; }; },
  // Four sleeves take every thing he has left, and the blow is harder for each. A skull thrown at it stands on its shelf with the others.
  closet(st, hand) {
    const { turn, toss } = st, base = st.next, all = () => hand.kinds?.() || []; st.hooked = []; Object.defineProperty(st, 'next', { get: () => base + T.SLEEVE * all().length, enumerable: true, configurable: true });
    st.turn = () => { const r = turn(); if (!r.blow || !st.foe) return r; const took = all().length ? hand.lose(all().length) : []; st.hooked.push(...took); if (took.length) r.took = took; r.blow = base + T.SLEEVE * took.length; return r; };
    st.toss = (kind, hard) => { const r = toss(kind, hard); if (kind === 'skull' && st.foe) r.fed = heal(st, T.SHELF); return r; };
  },
  // It hangs on two ropes (`ropes`). A critical shot cuts one, and so does a quick one of the Hip Holster, which has no critical ones (without that the average bot beat the Moon with it 9 times in 100, with none 77); the Cork Rifle, which has one shot to a move that loads it, cuts both at once (35 in 100 before), and so does the red dart of the Roulette, which chance brings and no hand can wait for (57 in 100 before, 82 since); with both cut it comes down, loses a share of its whole health, and is hauled up again. A clock is dawn: it comes down at once.
  moon(st) {
    const { shoot, toss } = st, down = (r) => { r.rope = 0; r.fell = hurt(st, Math.round(st.full0 * T.FALL)); st.ropes = 2; return r; }, cut = (r) => { if (!st.foe) return r; st.ropes -= st.holds === 1 || st.wheel ? 2 : 1; return st.ropes > 0 ? Object.assign(r, { rope: st.ropes }) : down(r); }; st.ropes = 2;
    st.shoot = (how) => { const r = shoot(how); return r?.how === 'crit' || r?.hip ? cut(r) : r; }; st.toss = (kind, hard) => { const r = toss(kind, hard); return kind === 'clock' && st.foe ? down(r) : r; };
  },
  // One of his two hands is forbidden (`ban`: on the drum or on the hand, and for how many moves yet), the drum first, then the other, and so on. Whoever does it all the same has his
  // blow at the end of that move. A skull is evidence: the ban is lifted till his next blow.
  judge(st) {
    const { shoot, toss, missed, use, turn } = st, other = (on) => (on === 'drum' ? 'hand' : 'drum'); let broke = false, then = 'hand'; st.ban = { on: 'drum', left: T.BAN };
    const breaks = (on) => { if (st.ban?.on !== on) return false; broke = true; return true; };
    st.shoot = (how) => { const r = shoot(how); if (r && breaks('drum')) r.broke = true; return r; }; st.missed = () => { breaks('hand'); return missed(); }; st.use = (kind) => { const r = use(kind); if (r && breaks('hand')) r.broke = true; return r; };
    st.toss = (kind, hard) => { const b = breaks('hand'), r = toss(kind, hard); if (b) r.broke = true; else if (kind === 'skull' && st.foe && st.ban) { then = other(st.ban.on); st.ban = null; r.lifted = true; } return r; };
    st.turn = () => {
      if (broke) st.blow = 1; const r = turn(); if (broke) { r.gavel = true; if (r.blow) r.blow += T.GAVEL; broke = false; }
      if (st.ban) { if (--st.ban.left <= 0) st.ban = { on: other(st.ban.on), left: T.BAN }; } else if (r.blow) { st.ban = { on: then, left: T.BAN }; } return r;
    };
  },
};
// `hand`: what the fight needs to know of his pockets: kinds() lists what he has in this fight, the thing in his hand first; lose(n) takes the first n away and answers with them.
// One of the old four comes back as it was.
export function bend(st, hand = {}) { TRICKS[st.id]?.(st, hand); return st; }
