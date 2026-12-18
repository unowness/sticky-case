// The fight's simple interface, for the look acid (sheets 898, 901). The owner: «Интерфейс должен быть
// иммерсивным и игровым, но простым в то же время, как Nintendo делает»; on sheet 901 he called the first one «очень
// слабый» and gave it to a game-UI designer's own chat; on sheet 909 he took A ON THE FOE («беру S1·A»), drawn by the
// Game UI Team's pass 1 (sketches/acid-hud/). The player's question it answers: can I shoot, and how many turns until
// his blow? What you act on sits on the foe, where the eye already is (Slay the Spire's intent, Into the Breach):
// - the foe's next blow hangs over its head as a tag: BLOW IN n, a fuse of cells that burns while the hero waits, and how
//   hard it hits; one turn away the tag inverts to pale with a red frame (red is only danger to the hero);
// - the dart's tape waits at its feet: AIM pebbles in pairs (two landed throws buy a dart) and the verb; when a dart can
//   fire the tape turns lime and lime corners and a ring on the lens mark him (lime only on what can be pressed now);
// - the strip at the top says everything the game says (B SCORE, sheet 920: ui/simplestrip.js); under it the hero's
//   television (Pizza Tower's: calm, sweat, hit,
//   gloat) and his health on EarthBound's rolling wheels;
// - bottom right the things on keycaps (the drum, the flasks, the bombs): a usable one stands on its lip, an unusable one
//   lies flat and dim; the drum turns lime when it is the move the fight asks for; what the second hand holds on a tape;
//   the throw's swing in one band above while the finger is held.
// The screen itself is the control: a tap on a part of the foe sends a dart into that part; a hold anywhere throws (a
// drag sideways spins it). ?hud=halves brings back the two halves (ui/battle.js). The rules live in core/battle.js; the
// pixel things in ui/simplesprites.js, on ACID's pixel grid.

import * as THREE from 'three';
import { TUNING } from '../core/tuning.js';
import { cannot, currentFoe } from '../core/battle.js';
import { swingAt, throwBands } from '../core/target.js';
import { SIMPLE, ACID } from '../core/palette.js';
import { TOKENS } from '../core/tokens.js';
import { ready } from './theme.js';
import { TEXT } from './text.js';
import * as S from './simplesprites.js';
import { makeStrip } from './simplestrip.js';

const el = (tag, className, parent, text) => {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (parent) parent.append(n);
  if (text !== undefined) n.textContent = text;
  return n;
};
const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };
const PX = S.PX;
const snap = (v) => Math.round(v / PX) * PX;

// The inks: the interface's own (palette SIMPLE.acid), and for the television's screen the look's background and the
// hero's ramp, so the set shows the fight it sits in.
function inks() {
  const set = (ACID.sets && ACID.sets[TUNING.render.acid.inks]) || {};
  const own = SIMPLE.acid;
  return { ...own, back: set.back || [own.ground, own.set], hero: (set.ramp && set.ramp.hero) || [own.ground, own.steel, own.pale] };
}

// Marks on the stage, in pixels of the look: how far the tag hangs over the head and the tape under the feet, the lime
// corners round the foe (`reach` out from its box, `arm` long), the ring on the lens (`ring` across); the swing's band.
const MARK = { tagLift: 5, tapeDrop: 4, reach: 3, arm: 5, ring: 3, ringDots: 16, meter: 8 };

export function makeSimpleHud(root, push, view, canvas) {
  const T = TUNING.battle.simple, F = TUNING.fight, KINDS = TUNING.enemies.kinds, I = inks();
  const box = el('div', 'simple', root);
  box.hidden = true;
  box.style.setProperty('--px', PX + 'px');
  for (const [role, value] of Object.entries(SIMPLE.acid)) if (typeof value === 'string') box.style.setProperty(`--s-${role}`, value);
  const touch = el('div', 'simple-touch', box);
  const marks = el('canvas', 'simple-marks', box);

  // The top: the strip, then the television and the health.
  const top = el('div', 'simple-top', box);
  const strip = makeStrip(top);
  const me = el('div', 'simple-me', top);
  const tv = S.pixelCanvas(S.TV_W, S.TV_H, 'simple-px');
  me.append(tv);
  const hp = el('div', 'simple-plate simple-hp', me);
  el('span', 'simple-label', hp, TEXT.simple.hp);
  const wheels = S.pixelCanvas(S.WHEEL_W * 2 + 1, S.WHEEL_H, 'simple-px');
  hp.append(wheels);
  const loss = el('span', 'simple-loss', hp);

  // On the foe: the tag over its head and the dart's tape at its feet.
  const tag = el('div', 'simple-plate simple-tag', box);
  const tagTop = el('div', 'simple-tag-row', tag), tagLabel = el('span', 'simple-label', tagTop);
  const tagDigit = S.pixelCanvas(S.DIGIT_W, S.DIGIT_H, 'simple-px');
  tagTop.append(tagDigit);
  const tagBottom = el('div', 'simple-tag-row', tag);
  const fuse = S.pixelCanvas(3, S.FUSE_H, 'simple-px');
  tagBottom.append(fuse);
  const hits = el('span', 'simple-label', tagBottom);
  const tape = el('button', 'simple-tape simple-dart', box);
  const pebbles = S.pixelCanvas(S.pebblesWidth(F.apMax, F.shotCost), S.PEBBLE_H, 'simple-px');
  tape.append(pebbles);
  const tapeText = el('span', '', tape);

  // The bottom: the swing, what the hand holds, the things on their keys, and CONTINUE when it is over.
  const bottom = el('div', 'simple-bottom', box);
  const swing = el('canvas', 'simple-swing', bottom);
  const after = el('button', 'simple-plate simple-after', bottom, TEXT.continue);
  const hand = el('div', 'simple-tape simple-hand', bottom);
  const handArt = S.pixelCanvas(S.HAND, S.HAND, 'simple-px');
  hand.append(handArt);
  const handText = el('span', '', hand);
  const shelf = el('div', 'simple-things', bottom);
  const act = (action, extra) => push({ type: 'battle', action, ...extra });
  const key = (action, w, h, draw) => {
    const node = el('button', 'simple-plate simple-key', shelf), art = S.pixelCanvas(w, h, 'simple-px');
    node.setAttribute('aria-label', TEXT.simple.keys[action]);
    node.append(art);
    node.addEventListener('pointerup', () => act(action));
    return { node, art, action, draw };
  };
  const keys = [
    key('reload', S.DRUM, S.DRUM, (c, s) => S.drawDrum(c, s.battle.darts, F.cylinder, I)),
    key('potion', S.FLASK_W * 2 + 1, S.FLASK_H, (c, s) => S.drawRow(c, 'potion', s.items.potion, TUNING.items.potion, I)),
    key('bomb', S.BOMB_W * 2 + 1, S.BOMB_H, (c, s) => S.drawRow(c, 'bomb', s.items.bomb, TUNING.items.bomb, I)),
  ];
  // Keys of one width and height: the widest thing, a pixel of air round it, the frame, and the lip it stands on.
  const keyArt = Math.max(...keys.map((k) => k.art.height));
  box.style.setProperty('--key-w', Math.max(...keys.map((k) => k.art.width)) * PX + PX * 2 + TOKENS.band * 2 + 'px');
  box.style.setProperty('--key-h', keyArt * PX + PX * 2 + TOKENS.band * 2 + TOKENS.keyRise + 'px');
  tape.addEventListener('pointerup', () => { if (fighting()) act('dart', { part: 'coat' }); });
  after.addEventListener('pointerup', () => push({ type: 'battleEnd' }));

  let current = null, page = 0, sized = 0, rects = null, moodShown = '', marked = false;
  const seen = { hitAt: -1, lost: 0, gloatAt: -1, chain: 0, refusedAt: -1, startAt: -1 };
  const roll = { from: null, to: null, at: -1 };
  const drawn = { tv: '', hand: '', keys: '', tag: '', tape: '' };
  const size = { tag: [0, 0], tape: [0, 0] };
  window.addEventListener('resize', () => { sized++; rects = null; });
  const fighting = () => current && current.battle && current.battle.phase === 'fight';
  const fresh = (at, ms) => at >= 0 && (page - at) * 1000 < ms;
  const throwsFor = (ap) => Math.max(0, Math.ceil((F.shotCost - ap) / F.punchGain));

  // The finger on the stage: a tap on the foe is a dart into the part under it; a hold throws.
  let press = null;
  touch.addEventListener('pointerdown', (e) => {
    if (!fighting()) return;
    touch.setPointerCapture?.(e.pointerId);
    press = { x: e.clientX, y: e.clientY, holding: false, spin: 0, width: touch.clientWidth };
    press.timer = setTimeout(() => { if (press) { press.holding = true; act('hold'); } }, F.throw.holdMs);
  });
  touch.addEventListener('pointermove', (e) => {
    if (press && press.holding) press.spin = Math.max(-1, Math.min(1, (e.clientX - press.x) / (press.width * 0.25)));
  });
  touch.addEventListener('pointerup', (e) => {
    if (!press) return;
    clearTimeout(press.timer);
    const was = press;
    press = null;
    if (!fighting()) return;
    if (was.holding) { act('throw', { spin: was.spin }); return; }
    const part = view.fight.partAt(e.clientX, e.clientY, canvas.getBoundingClientRect());
    if (part) act('dart', { part });
    else strip.say(TEXT.simple.tapFoe, 'note', page * 1000);
  });
  touch.addEventListener('pointercancel', () => {
    if (!press) return;
    clearTimeout(press.timer);
    if (press.holding) act('throw', { spin: press.spin });
    press = null;
  });

  // The foe on the screen, in the box's points: its model's box and its lens, through the fight's own camera.
  const v3 = new THREE.Vector3();
  function foeOnScreen(foe) {
    const fight = view.fight, model = foe && fight.parts.models.get(foe.id);
    if (!model || !model.visible) return null;
    let mesh = null;
    model.traverse((o) => { if (!mesh && o.isMesh && !o.userData.line && !o.userData.flash) mesh = o; });
    if (!mesh) return null;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    if (!rects) { const c = canvas.getBoundingClientRect(), b = box.getBoundingClientRect(); rects = { x: c.left - b.left, y: c.top - b.top, w: c.width, h: c.height }; }
    const bb = mesh.geometry.boundingBox, P = TUNING.battle.parts, midY = (bb.min.y + bb.max.y) / 2;
    const at = (x, y, z) => {
      v3.set(x, y, z).applyMatrix4(mesh.matrixWorld).project(fight.camera);
      return [rects.x + ((v3.x + 1) / 2) * rects.w, rects.y + ((1 - v3.y) / 2) * rects.h];
    };
    let x0 = Infinity, x1 = -Infinity;
    for (const x of [bb.min.x, bb.max.x]) for (const z of [0, (bb.min.z + bb.max.z) / 2]) { const [sx] = at(x, midY, z); x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); }
    const head = at(0, bb.max.y, 0), feet = at(0, bb.min.y, 0), lens = at(0, (P.lens + P.hat) / 2, 0);
    return { x0, x1, head, feet, lens, cx: (head[0] + feet[0]) / 2 };
  }
  // A plate's size, measured again only when what it shows changes; then placed at x, y in points, kept inside the
  // box's air and between the top and the bottom, on the look's pixel grid.
  function measure(node, key, signature) {
    if (drawn[key] !== signature) { drawn[key] = signature; size[key] = [node.offsetWidth, node.offsetHeight]; }
    return size[key];
  }
  function place(node, [w, h], x, y, yMin, yMax) {
    const left = Math.max(TOKENS.air, Math.min(box.clientWidth - TOKENS.air - w, x - w / 2));
    node.style.translate = `${snap(left)}px ${snap(Math.max(yMin, Math.min(yMax - h, y)))}px`;
  }

  // The patch of sky this interface leaves free, for the wall's row of waiting shadows (sheet 920): right of the TV and
  // the health (and of the loss shown beside it on a hit, so the row never slides), under the strip, above the foe's
  // tag; in the screen's -1..1 for ui/fight.js. Null when there is no room.
  const SKY_MIN = 8;   // pixels of the look: a patch narrower or lower than this is no room
  function sky(tagShown) {
    const c = canvas.getBoundingClientRect(), s0 = strip.node.getBoundingClientRect(), m = hp.getBoundingClientRect();
    const t = tagShown ? tag.getBoundingClientRect() : null;
    const x0 = m.right + TOKENS.gap + TOKENS.numberSize * 2 + TOKENS.gap, x1 = box.getBoundingClientRect().right - TOKENS.air;
    const y0 = s0.bottom + TOKENS.gap;
    const y1 = Math.max(y0 + PX * SKY_MIN, t ? Math.min(t.top - TOKENS.gap, m.bottom + TOKENS.gap * 4) : m.bottom + TOKENS.gap);
    if (x1 - x0 <= PX * SKY_MIN || !c.width) return null;
    const nx = (x) => ((x - c.left) / c.width) * 2 - 1, ny = (y) => 1 - ((y - c.top) / c.height) * 2;
    return { left: nx(x0), right: nx(x1), top: ny(y0), bottom: ny(y1) };
  }

  function drawMarks(foeBox, b) {
    const want = !!foeBox;
    if (!want && !marked) return;
    const c = ready(marks);
    marked = want;
    if (!c || !want) return;
    const { g } = c, R = MARK.reach * PX, L = MARK.arm * PX;
    const x0 = snap(foeBox.x0 - R), x1 = snap(foeBox.x1 + R), y0 = snap(foeBox.head[1] - R), y1 = snap(foeBox.feet[1] + PX * 2);
    g.fillStyle = I.press;
    for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
      g.fillRect(sx > 0 ? x : x - L, sy > 0 ? y : y - PX, L, PX);
      g.fillRect(sx > 0 ? x : x - PX, sy > 0 ? y : y - L, PX, L);
    }
    const [cx, cy] = foeBox.lens, r = MARK.ring * PX;
    for (let a = 0; a < MARK.ringDots; a++) {
      const t = (a / MARK.ringDots) * Math.PI * 2;
      g.fillRect(snap(cx + Math.cos(t) * r) - PX / 2, snap(cy + Math.sin(t) * r) - PX / 2, PX, PX);
    }
  }

  // The throw's swing while the hand is held: the graze, the hit, and dead on (lime, taller than the rest, so it reads by
  // its shape too), and the needle that swings.
  function drawSwing(b) {
    const c = ready(swing);
    if (!c) return;
    const { g, w, h } = c, reach = 1 + F.throw.spinReach, bands = throwBands(b.hand), mid = w / 2, half = w / 2 - PX * 4, band = TOKENS.band;
    const X = (v) => mid + (Math.max(-reach, Math.min(reach, v)) / reach) * half, cy = h / 2;
    g.fillStyle = I.bezel; g.fillRect(0, 0, w, h);
    g.fillStyle = I.ground; g.fillRect(band, band, w - band * 2, h - band * 2);
    g.fillStyle = I.dim; g.fillRect(snap(X(-bands.graze)), cy - PX, snap(X(bands.graze) - X(-bands.graze)), PX * 2);
    g.fillStyle = I.pale; g.fillRect(snap(X(-bands.hit)), cy - PX, snap(X(bands.hit) - X(-bands.hit)), PX * 2);
    g.fillStyle = I.press; g.fillRect(snap(X(-bands.crit)), cy - PX * 2, Math.max(PX * 2, snap(X(bands.crit) - X(-bands.crit))), PX * 4);
    const nx = snap(X(swingAt(b.throwing.t)));
    g.fillStyle = I.ground; g.fillRect(nx - PX * 1.5, band, PX * 3, h - band * 2);
    g.fillStyle = I.pale; g.fillRect(nx - PX / 2, band, PX, h - band * 2);
  }

  function update(state, now_, events, active) {
    page = now_;
    current = state;
    const b = state.battle, on = !!active && state.mode === 'battle' && !!b;
    box.hidden = !on;
    if (!on) { roll.to = null; moodShown = ''; for (const k in drawn) drawn[k] = ''; if (marked) drawMarks(null); view.fight.setSky(null); return; }
    for (const e of events) {
      if (e.type === 'battleStart') { seen.chain = 0; seen.startAt = page; strip.reset(); }
      if (e.type === 'line') strip.say(e.text, 'line', page * 1000);
      if (e.type === 'hit' || e.type === 'miss') strip.mark(e);
      if (e.type === 'hit' && e.who === 'hero') { seen.hitAt = page; seen.lost = e.amount; }
      if (e.by === 'shot') { seen.chain = e.grade === 'hit' || e.grade === 'crit' ? seen.chain + 1 : 0; if (seen.chain >= T.combo) seen.gloatAt = page; }
      if (e.type === 'refused') {
        const r = TEXT.simple.refused[e.why] ?? TEXT.refused[e.why] ?? '';
        strip.say(typeof r === 'function' ? r(throwsFor(b.ap)) : r, 'note', page * 1000);
        seen.refusedAt = page;
      }
    }
    strip.endBatch();
    const foe = currentFoe(b), fight = b.phase === 'fight';
    const thing = TEXT.simple.hand[b.hand] || b.hand;

    // The strip: the opening line once the fade into the fight is over, then every beat; the throw's words while held.
    if (seen.startAt < 0) seen.startAt = page;
    if (strip.empty && foe && fight && (page - seen.startAt) * 1000 >= TUNING.battle.enterMs) strip.say(TEXT.simple.open(foe.name), 'open', page * 1000);
    strip.draw(page * 1000, b.throwing ? TEXT.simple.hold(thing.toUpperCase()) : '');

    // The television: hit for a beat, gloating after a run of clean darts, sweating when the blow is one turn away.
    const next = !!foe && foe.far <= 0 && foe.counter <= 1;
    const hit = fresh(seen.hitAt, T.hitMs);
    const mood = hit ? 'hit' : fresh(seen.gloatAt, T.gloatMs) ? 'gloat' : next && fight ? 'sweat' : 'calm';
    const frame = Math.floor(page * T.tvFps), tvKey = `${mood}|${frame}`;
    if (tvKey !== drawn.tv) { S.drawTv(tv, mood, frame, I); drawn.tv = tvKey; }
    moodShown = mood;

    // The health on its wheels: a change rolls them in steps; a hit frames them in danger and shows the loss.
    const hpNow = state.hero.hp;
    if (roll.to === null) { roll.from = roll.to = hpNow; roll.at = -1; }
    if (hpNow !== roll.to) { roll.from = roll.to; roll.to = hpNow; roll.at = page; }
    const k = roll.at < 0 ? 1 : Math.min(1, ((page - roll.at) * 1000) / T.rollMs), stepped = Math.floor(k * T.rollSteps) / T.rollSteps;
    S.drawOdometer(wheels, stepped >= 1 ? roll.to : roll.from, roll.to, stepped >= 1 ? 0 : stepped, I);
    hp.classList.toggle('is-hit', hit);
    loss.hidden = !hit;
    setText(loss, `−${seen.lost}`);

    // The things: a key stands when it can be pressed, lies flat when not; the drum calls when it is the move.
    const keysKey = [b.darts, state.items.potion, state.items.bomb, hpNow, b.phase, b.ap, !!b.aim].join('|');
    if (keysKey !== drawn.keys) {
      drawn.keys = keysKey;
      for (const it of keys) {
        const why = cannot(state, it.action);
        it.draw(it.art, state);
        it.node.classList.toggle('is-off', !!why);
        it.node.classList.toggle('is-call', it.action === 'reload' && b.darts === 0 && !why);
        it.node.setAttribute('aria-disabled', String(!!why)); // still pressed: the rules refuse it and the strip says why
      }
    }
    if (b.hand !== drawn.hand) { S.drawHand(handArt, b.hand, I); drawn.hand = b.hand; }
    setText(handText, TEXT.simple.tapeHold(thing));
    hand.hidden = !fight;
    after.hidden = fight;
    swing.hidden = !b.throwing;
    if (b.throwing) drawSwing(b);

    // On the foe: the tag over its head and the dart's tape at its feet, while it fights.
    const foeBox = fight && foe ? foeOnScreen(foe) : null;
    tag.hidden = tape.hidden = !foeBox;
    if (!foeBox) { drawMarks(null); view.fight.setSky(sky(false)); return; }
    const walking = foe.far > 0, total = walking ? Math.max(foe.far, 1) : Math.max(foe.period, foe.counter), left = walking ? foe.far : foe.counter;
    const burn = b.lock > 0 || b.throwing ? 0 : Math.min(1, b.idle / (F.idleTickMs / 1000));
    const ink = next ? I.ground : I.pale;
    setText(tagLabel, walking ? TEXT.simple.wall : TEXT.simple.blow);
    setText(hits, TEXT.simple.hits(KINDS[foe.kind].attack));
    S.drawNumber(tagDigit, left, ink);
    S.drawFuse(fuse, total, left, burn, ink, I);
    tag.classList.toggle('is-next', next);
    const why = cannot(state, 'dart'), can = why === '';
    tape.classList.toggle('is-ready', can);
    tape.classList.toggle('is-refused', fresh(seen.refusedAt, T.noteMs));
    setText(tapeText, can ? TEXT.simple.tapeDart : why === 'empty' ? TEXT.simple.tapeEmpty : TEXT.simple.tapeThrows(throwsFor(b.ap)));
    S.drawPebbles(pebbles, b.ap, F.apMax, F.shotCost, can, I);
    const ceiling = top.offsetTop + top.offsetHeight + TOKENS.gap, floor = bottom.offsetTop - TOKENS.gap;
    const tagSize = measure(tag, 'tag', `${tagLabel.textContent}|${left}|${total}|${sized}`);
    place(tag, tagSize, foeBox.head[0], foeBox.head[1] - tagSize[1] - MARK.tagLift * PX, ceiling, floor);
    place(tape, measure(tape, 'tape', `${tapeText.textContent}|${sized}`), foeBox.cx, foeBox.feet[1] + MARK.tapeDrop * PX, ceiling, floor);
    drawMarks(can && !b.throwing ? foeBox : null, b);
    view.fight.setSky(sky(true));
  }

  return { update, mood: () => moodShown };
}
