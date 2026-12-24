// What a trick of foes.js does, shown on the page. battle.js tells it four things: a fight begins (enter), the foe has had his turn (turned), he has struck (struck), he is beaten (beaten), and
// calls it once a frame; the rest it sees by itself: it listens to the answers of the fight's own moves (toss, shoot, take, use), as battle.js does for the trinkets.
// The owner's limit (2026-12-20): «Механики должны быть более лаконичными … у нас так экран перегруженный, то есть максимум, что можно позволить, там в центре барабана светяшку какую-нибудь или
// блик … нет смысла переусложнять». So no panel and no new sign: a trick is said in the voice the fight already has: two typed lines under the counter when the fight begins and when the
// trick has done something (caption.js, where «Tap anywhere» is typed), the hint over the thing in the hand, the number beside «Hit in 1», and the foe himself.
// With one of the four, or the television, nothing here does anything.
import { BAN_SAYS, NEW, NOTES, SAYS, THING_SAYS, bend } from './foes.js';
import { NEW_ON } from './newscenes.js';
import { SCENES } from './scenes.js';
import { makeCaption } from './caption.js';
import { FAR } from './frames.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const FIRST = 4.5, NOTE = 2.6, PLUS = 800, SIGN = 1.1;      // his two lines stand so long when the fight begins, s; a note of what a trick did, s; the number of what he healed, ms; a sign beside the counter has its place to itself so long, s
// What he heals is added to his name, for his name is his health (battle.js, lives): the fight's own sign for a number that is added, under the name's first letters, as «+2» stands beside the counter
const HEALED = [196, 152, 246, 148];
const EDGE = 14;                                // the mark of a stand-in keeps so far from the screen's edge
const HANG = 9, DROP = 46;                      // the Hired Moon on one rope: how far it leans, degrees; how far it comes down when both are cut, points

// `c`: what battle.js hands over of itself (its line after comeOut)
export function makeFoePlay(c) {
  // a caption is typed once and kept: `where` is one of the hints' own places (hints.js, make)
  const { ui, stage, bag, hints, sounds } = c, caps = {}, cap = (where, lines) => caps[`${where} ${lines.join('|')}`] ||= where === 'over' ? hints.make.over(...lines) : hints.make[where](lines), over = (l) => cap('over', l), hand = (l) => cap('hand', l), top = (l) => cap('top', l);
  let st = null, id = null, note = null, until = 0, from = 0, time = 0, plus = null, ban = null, sketch = null, tilt = 0, drop = 0, snatched = []; const pluses = {};
  // a foe of the nine borrows the voice of the master whose place he stands in, till he has one
  if (NEW_ON) { const play = sounds.play; sounds.play = (name, what) => play(name, NEW[what] && SCENES[what] ? SCENES[what].place : what); }
  const mine = (f) => { const of = st; return (...a) => { if (of && c.duel === of) f(...a); }; }, soon = (f) => { Promise.resolve().then(mine(f)); }, later = (ms, f) => { setTimeout(mine(f), ms); };
  // two lines under the counter, for so many seconds. A sign beside the counter («+4» after a skull) stands in the same place: the lines wait till it has gone (hush)
  function say(lines, s = NOTE) { const w = top(lines); if (note !== w) { note?.hide(); note = w; } until = Math.max(from, time) + s; if (time >= from) w.start(); }
  // the face of his own trick on the television, if he has one drawn (newscenes.js `more`): the sixth of his sheet
  const face = (n, ms = 1100) => { if (SCENES[id]?.foe.more?.includes(n)) c.show([`foe-${n}`, ms], ['me']); };
  function hush(s = SIGN) { from = time + s; if (note) { note.hide(); until += s; } }
  // what he has healed: the letters of his name alight again, and the sign under them. While a shout («Smash!!») stands in the name's place, the sign waits for the name to come back
  function healed(v) {
    if (!v) return; c.lives(); const w = pluses[v] ||= c.sign(`+${v}`, HEALED), turn = w.turn = (w.turn || 0) + 1; plus?.hide(); plus = w;
    const up = (n) => { if (w.turn !== turn) return; if (!c.named && n < 40) return setTimeout(() => up(n + 1), 50); w.start(); setTimeout(() => { if (w.turn === turn) w.stop(); }, PLUS); }; up(0);
  }
  // the Moon comes down and is hauled up again: the number on it is the hit and the fall together, in the place of the hit's own
  function fall(v) { drop = 1; tilt = 0; c.kick(1.5); c.impact(120); sounds.play('fall'); ui.pop(...c.star(), v, 1.3); c.lives(); say(NOTES.down); }
  const roped = (r) => { if (r.fell) fall(r.hurt + r.fell); else if (r.rope === 1) { sounds.play('flip'); say(NOTES.rope); face('rope', 1300); } };
  const order = () => { say(NOTES.broke); face('order', 1300); };      // the Judge, when what he forbade is done all the same
  function tossed(kind, r) {
    if (r.fear) hush(); if (id === 'movers' && r.fear) { c.lands('skull', r); face('break', 1500); }                                   // a break: he starts back, and the counter says by how much, as after a skull
    if (r.woke) say(NOTES.woke); if (r.fed) { healed(r.fed); say(NOTES.fed); face('fed', 1300); } if (id === 'toads' && r.fell) { c.counter(); say(NOTES.toppled); face('toppled', 1400); } if (id === 'moon') roped(r);
    if (r.lifted) say(NOTES.lifted); if (r.broke) order();
  }
  // his hook, his sleeves: the things leave the hand and fly to him
  async function snatch() {
    const things = snatched; snatched = []; if (!things.length) return; const [x, y] = c.chest(); sounds.play('grab'); say(NOTES.took(things.length));
    await Promise.all(things.map(async (thing, k) => { await wait(k * 70); thing.g.visible = true; sounds.play('throw'); await c.fly({ thing, big: thing.g.scale.x || 1, from: [thing.x, thing.y], to: [c.flip(x), y], ms: 330, small: 0.34 * FAR.foe, spin: 6, arc: 60 }); bag.drop(thing); }));
  }
  const api = {
    get on() { return !!st; }, get id() { return id; },
    // a new fight: one of the nine is bent to his trick, his two lines are typed, his own lines stand over the things; anybody else is left as he is
    enter(duel) {
      for (const w of [note, plus, ban, sketch]) w?.hide(); note = plus = ban = sketch = null; from = tilt = drop = 0; snatched = []; hints.own(null); hints.bar(null); st = null; id = duel.id; if (!NEW[id]) return;
      st = bend(duel, { kinds: () => bag.kinds(), lose: (n) => { const l = []; while (l.length < n && bag.size) l.push(bag.take()); snatched.push(...l); return l.map((t) => t.kind); } });
      const { toss, shoot, take, use } = st;
      st.toss = (kind, hard) => { const r = toss(kind, hard); soon(() => tossed(kind, r)); return r; };
      st.shoot = (how) => { const r = shoot(how); if (r) later(170, () => { if (id === 'moon') roped(r); if (r.broke) order(); }); return r; };      // when the dart has landed
      st.take = (v) => { const was = st.foe, left = take(v); if (st.foe > was) { const by = st.foe - was; soon(() => healed(by)); later(520, () => face('fed', 1200)); } return left; };                   // the Night Nurse
      st.use = (kind) => { const r = use(kind); if (r?.broke) soon(order); return r; };
      hints.own((kind, heal) => { if (st.ban?.on === 'hand') return hand(BAN_SAYS.hand(st.ban.left)); const l = THING_SAYS[id]?.[kind]; return !l || heal || (id === 'sleepwalker' && st.awake) || (id === 'judge' && !st.ban) ? null : hand(l); });
      if (id === 'judge') hints.bar((k) => (st.ban?.on === 'drum' ? ['shoot', 'glint'] : st.ban?.on === 'hand' ? ['throw', 'drink', 'swap'] : []).includes(k));
      if (SCENES[id].foe.sketch) { sketch = caps[`sketch ${Math.round(stage.foe.y)}`] ||= makeCaption(ui, ['Sketch'], { at: [c.W - EDGE, stage.foe.y + 24], align: 1, pt: 12 }); sketch.start(); }      // at the height of his feet, in the margin
      say(SAYS[id][1], FIRST);
    },
    // he has had his turn, and it was not a plain one: shown before his blow, if one comes
    async turned(r) {
      r.fight = st; if (!st || c.duel !== st) return;
      if (r.slept) { healed(r.slept); if (SCENES[id].foe.more?.includes('snore')) c.show(['foe-snore', 900], ['me']); } if (r.took) { if (id === 'angler') face('catch', 1300); await snatch(); }
      if (r.dud) { sounds.play('dry'); say(NOTES.dud); c.show(['foe-mad', 700], ['me']); await wait(240); }
      if (r.sip) { sounds.play('drink'); healed(r.sip); say(NOTES.sip); c.show(['foe-grin', 700], ['me']); await wait(240); }
      if (r.scald) { say(NOTES.scald); sounds.play('burn'); stage.flakes.loose(c.body(), 9); c.show(['foe-burnt', 900], ['me']); await c.hurtFoe(r.scald, 'own'); }
    },
    // he has struck: the Dentist once more; the Sleepwalker sleeps again
    async struck(r) {
      if (!r.fight || c.duel !== r.fight || !st.foe || !st.hp) return; if (id === 'sleepwalker' && r.blow) say(NOTES.asleep);
      if (r.again) { ui.setBlow(0); await wait(120); later(340, () => face('next', 900)); await c.strike(r.again); }
    },
    // what he hooked is the sleuth's again
    beaten() { for (const w of [note, plus, ban, sketch]) w?.hide(); note = plus = ban = sketch = null; if (st?.hooked?.length) { bag.fill([...bag.kinds(), ...st.hooked]); st.hooked.length = 0; } },
    frame(dt, beat) {
      time += dt; for (const n in pluses) pluses[n].frame(dt, beat, c.calm ? 0 : 1.2); if (!st) return; const there = !c.closed() && hints.now !== 'duck' && stage.foe.now !== 'hit';      // «Tap anywhere» is typed in the lines' place; struck, he is thrown up into it
      if (note) { if (time >= until) { note.hide(); note = null; } else if (time >= from && !note.on && there) note.start(); else if (!there && note.on) note.hide(); note?.frame(dt, c.calm); }
      if (sketch) sketch.frame(dt, c.calm);
      // the Judge's ban over the drum, where no lesson stands; the one over the hand is the hand's own caption (hints.own)
      const b = st.ban?.on === 'drum' && !c.closed() && !c.s.guard && !hints.now && !c.s.busy ? over(BAN_SAYS.drum(st.ban.left)) : null; if (b !== ban) { ban?.hide(); ban = b; b?.start(); } ban?.frame(dt, c.calm);
      // the Moon: on one rope it hangs askew; with both cut it comes down and is hauled up, twelve drawings a second
      // (it turns round the point it hangs from: the board turns round its feet, so it is carried back by as much as its top went)
      if (id === 'moon') { const f = stage.foe, want = st.ropes === 1 && !drop ? HANG : 0, a = tilt * Math.PI / 180; tilt = c.calm ? want : tilt + (want - tilt) * (1 - Math.exp(-dt * 9)); if (drop) { drop = Math.max(0, drop - dt / 0.7); f.dy = Math.round(Math.sin(drop * Math.PI) * DROP / 6) * 6; } f.g.rotation.z -= a; f.g.position.x -= f.h * Math.sin(a); f.g.position.y += f.h * (1 - Math.cos(a)); }
    },
  };
  window.foeplay = api; return api;
}
