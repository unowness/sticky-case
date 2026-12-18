// The fight's interface, by the owner's picks on sheet 832 (Hylics, Pizza Tower; docs/design-system/README.md, section 6):
// - the game speaks in one thin strip across the top, and nowhere else: the last thing that happened, a refusal, the throw;
// - no hands on the glass (the owner, sheet 860, «Да, передай»): the screen is two halves, named by pale lowercase
//   captions on black tape at the bottom, left «tap · fist» over «hold · stone» (the thing in the hand), right
//   «tap · revolver» over the action points and the drum; a short black tick marks the seam. He answers on the stage with
//   his own two hands; first-person gloves only in a first-person shot (the aim). Nobody has more than two hands;
// - his state is a small battered television in a top corner: his grey hat and collar, his two crooked white eyes when
//   things go badly, his health as the channel number;
// - counters are things: the darts in the revolver's drum (tap it to reload), the action points as cells beside it, the
//   potions and bombs on a shelf; the foe's blow as cells on a ticket in the other top corner;
// - acid lime only on what can be pressed now; the centre of the frame stays free.
// The screen behind is still two halves: a tap on the left punches, a hold throws, a tap on the right shoots (owner:
// «когда мы на левую часть экрана, это удар рукой, когда на правую, это выстрел»). The rules live in core/battle.js.

import { TUNING } from '../core/tuning.js';
import { TOKENS } from '../core/tokens.js';
import { cannot, currentFoe } from '../core/battle.js';
import { swingAt, throwLanding, throwBands } from '../core/target.js';
import { UI } from '../core/palette.js';
import { aimMode } from './target.js';
import { keyButton } from './windows.js';
import { ready, canvasFont } from './theme.js';
import { TEXT } from './text.js';

const el = (tag, className, parent) => { const n = document.createElement(tag); if (className) n.className = className; if (parent) parent.append(n); return n; };


// The hero's battered set: grey hat and collar on the screen; cracked when hurt, two crooked eyes when it goes badly,
// snow for a beat when he is hit; his health as the channel number.
function drawTv(c, hp, maxHp, snow) {
  const { g, w, h } = c, b = TOKENS.band * 2, low = hp / maxHp;
  g.strokeStyle = UI.bezel; g.lineWidth = TOKENS.hair * 2;
  g.beginPath(); g.moveTo(w * 0.4, h * 0.12); g.lineTo(w * 0.28, 0); g.moveTo(w * 0.55, h * 0.12); g.lineTo(w * 0.72, h * 0.02); g.stroke(); // antennae
  g.save(); g.translate(w / 2, h / 2); g.rotate(-0.05); g.translate(-w / 2, -h / 2);                       // battered: set askew
  g.fillStyle = UI.set; g.fillRect(b, h * 0.12, w - b * 2, h * 0.84); g.strokeRect(b, h * 0.12, w - b * 2, h * 0.84);
  const sx = b * 3, sy = h * 0.12 + b * 2, sw = w * 0.7 - b * 2, sh = h * 0.84 - b * 4;
  g.fillStyle = UI.screen; g.fillRect(sx, sy, sw, sh);
  g.save(); g.beginPath(); g.rect(sx, sy, sw, sh); g.clip();
  const cx = sx + sw / 2;
  g.fillStyle = UI.figure; g.beginPath(); g.ellipse(cx, sy + sh * 0.55, sw * 0.2, sh * 0.26, 0, 0, Math.PI * 2); g.fill();   // the head, no face
  g.fillStyle = UI.quiet;                                                                                       // grey fedora and collar
  g.fillRect(cx - sw * 0.34, sy + sh * 0.3, sw * 0.68, sh * 0.07);
  g.beginPath(); g.moveTo(cx - sw * 0.2, sy + sh * 0.31); g.lineTo(cx - sw * 0.15, sy + sh * 0.08); g.lineTo(cx + sw * 0.17, sy + sh * 0.1); g.lineTo(cx + sw * 0.2, sy + sh * 0.31); g.fill();
  g.beginPath(); g.moveTo(cx - sw * 0.45, sy + sh); g.lineTo(cx - sw * 0.1, sy + sh * 0.78); g.lineTo(cx, sy + sh); g.lineTo(cx + sw * 0.1, sy + sh * 0.78); g.lineTo(cx + sw * 0.45, sy + sh); g.fill();
  if (low < 0.4) {                                                                                               // two crooked white eyes
    g.fillStyle = UI.pale;
    g.beginPath(); g.ellipse(cx - sw * 0.08, sy + sh * 0.5, sw * 0.06, sh * 0.09, -0.3, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(cx + sw * 0.09, sy + sh * 0.53, sw * 0.045, sh * 0.065, 0.4, 0, Math.PI * 2); g.fill();
  }
  if (snow > 0) {                                                                                                // a hit: snow on the set
    g.fillStyle = UI.pale;
    for (let k = 0; k < 40 * snow; k++) g.fillRect(sx + Math.random() * sw, sy + Math.random() * sh, 2, 1);
  }
  if (low < 0.7) {                                                                                               // a crack across the glass
    g.strokeStyle = UI.pale; g.lineWidth = TOKENS.hair;
    g.beginPath(); g.moveTo(sx, sy + sh * 0.2); g.lineTo(sx + sw * 0.35, sy + sh * 0.45); g.lineTo(sx + sw * 0.3, sy + sh * 0.7); g.lineTo(sx + sw * 0.6, sy + sh); g.stroke();
  }
  g.restore();
  g.fillStyle = UI.bezel; g.textAlign = 'center'; g.textBaseline = 'middle';                                      // the channel: his health
  g.font = canvasFont(h * 0.2);
  g.fillText(String(hp), sx + sw + (w - b - sx - sw) / 2, h * 0.42);
  for (const y of [0.66, 0.8]) { g.beginPath(); g.arc(sx + sw + (w - b - sx - sw) / 2, h * y, h * 0.04, 0, Math.PI * 2); g.fill(); } // knobs
  g.restore();
}

// The revolver's drum: a chamber for each dart, red where one sits; ringed in lime when a reload can be pressed.
function drawDrum(c, darts, cylinder, pressable) {
  const { g, w } = c, r = w / 2 - TOKENS.band * 2, cx = w / 2;
  if (pressable) { g.strokeStyle = UI.press; g.lineWidth = TOKENS.band * 1.5; g.beginPath(); g.arc(cx, cx, r + TOKENS.band, 0, Math.PI * 2); g.stroke(); }
  g.fillStyle = UI.figure; g.strokeStyle = UI.bezel; g.lineWidth = TOKENS.hair;
  g.beginPath(); g.arc(cx, cx, r, 0, Math.PI * 2); g.fill(); g.stroke();
  for (let k = 0; k < cylinder; k++) {
    const a = -Math.PI / 2 + (k / cylinder) * Math.PI * 2, x = cx + Math.cos(a) * r * 0.58, y = cx + Math.sin(a) * r * 0.58;
    g.fillStyle = k < darts ? UI.dart : UI.set;
    g.beginPath(); g.arc(x, y, r * 0.24, 0, Math.PI * 2); g.fill();
  }
}

// A thing on the shelf: a potion bottle or a round bomb with its fuse.
function drawShelfThing(c, name) {
  const { g, w, h } = c, x = w / 2, y = h * 0.55, r = Math.min(w, h) * 0.3;
  g.lineWidth = TOKENS.band; g.strokeStyle = UI.figure;
  if (name === 'potion') {
    g.fillStyle = UI.pale; g.fillRect(x - r * 0.25, y - r * 1.5, r * 0.5, r * 0.6);
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = UI.heal; g.beginPath(); g.arc(x, y, r * 0.75, 0, Math.PI); g.fill();
  } else {
    g.fillStyle = UI.figure; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = UI.pale; g.beginPath(); g.moveTo(x + r * 0.5, y - r * 0.8); g.quadraticCurveTo(x + r, y - r * 1.6, x + r * 1.3, y - r * 1.3); g.stroke();
  }
}

// A row of cells: `punched` of them filled (a hole in a card), in `ink` on a ground of `ground`.
function cells(parent, className) {
  const row = el('span', 'cells ' + className, parent);
  return (punched, total) => {
    while (row.children.length < total) el('span', 'cell', row);
    while (row.children.length > total) row.lastChild.remove();
    [...row.children].forEach((p, k) => p.classList.toggle('is-punched', k < punched));
  };
}

export function makeBattleUi(root, push, sounds = { play() {} }) {
  const veil = el('div', 'veil', root);
  veil.hidden = true;
  const flash = el('div', 'hurt-flash', root);
  // The finishing card (rule 7 of the conductor's research): clean shots in a row, or a critical hit that fells the foe,
  // pay in a short card across the screen.
  const card = el('div', 'card', root);
  card.hidden = true;
  let chain = 0, cardAt = -1;
  let flashAt = -1, flashHeavy = false;
  const zones = el('div', 'fight-zones', root);
  el('div', 'zone zone-left', zones);
  el('div', 'zone zone-right', zones);

  // The things, laid out by ui/style.css: the strip, the set, the foe's ticket, the two halves' tapes, the shelf.
  const hud = el('div', 'hud', root);
  const strip = el('div', 'hud-strip', hud);
  const tv = el('canvas', 'hud-tv', hud);
  const ticket = el('div', 'hud-ticket', hud);
  const foeName = el('div', 'hud-foe', ticket);
  const blowRow = el('div', 'hud-row', ticket);
  const blowLabel = el('span', '', blowRow);
  const blowCells = cells(blowRow, 'is-blow');
  const foeLife = el('div', 'hud-life', ticket);
  const foeFill = el('span', '', foeLife);
  const halfL = el('div', 'hud-half is-left', hud), halfR = el('div', 'hud-half is-right', hud);
  const tapeFist = el('div', 'hud-tape', halfL), tapeStone = el('div', 'hud-tape', halfL);
  tapeFist.textContent = TEXT.hud.tap;
  const tapeGun = el('div', 'hud-tape', halfR);
  tapeGun.textContent = TEXT.hud.revolver;
  const tapeCount = el('div', 'hud-tape is-count', halfR);
  const pointCells = cells(tapeCount, 'is-points');
  const drum = el('button', 'hud-drum', tapeCount);
  const drumCanvas = el('canvas', '', drum);
  el('div', 'hud-seam', hud);
  const shelf = el('div', 'hud-shelf', hud);
  const thing = () => { const node = el('button', 'hud-thing', shelf); return { node, art: el('canvas', '', node), count: el('span', '', node) }; };
  const potion = thing(), bomb = thing();
  const after = el('div', 'hud-after', hud);
  hud.hidden = zones.hidden = true;

  let fadeFrom = 0, wasBattle = false, built = '', note = '', noteAt = -1, page = 0, current = null, hitAt = -1;
  // Per-frame work is kept to what changed: each text is written only when it differs, the set and the ticket only when
  // their inputs change, the things only when the rules' state or the screen's size does. The face is read once.
  let sized = 0, tvShown = '', ticketShown = '';
  window.addEventListener('resize', () => { sized++; });
  const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  const T = TUNING.battle, F = TUNING.fight;

  // A half of the screen: the right shoots; the left punches on a tap and throws on a hold (the owner: «зажать,
  // отпустить, подкрутить»): held past `holdMs` the swing starts, a drag sideways puts spin on it, letting go throws.
  const lane = el('canvas', 'throw-lane', root);
  lane.hidden = true;
  let press = null; // { x, timer, holding, spin } while the left half is pressed
  const fighting = () => current && current.battle && current.battle.phase === 'fight';
  zones.addEventListener('pointerdown', (e) => {
    if (!fighting()) return;
    const rect = zones.getBoundingClientRect();
    if (e.clientX - rect.left >= rect.width / 2) return;
    zones.setPointerCapture?.(e.pointerId);
    press = { x: e.clientX, holding: false, spin: 0, width: rect.width };
    press.timer = setTimeout(() => { if (press) { press.holding = true; push({ type: 'battle', action: 'hold' }); } }, F.throw.holdMs);
  });
  zones.addEventListener('pointermove', (e) => {
    if (press && press.holding) press.spin = Math.max(-1, Math.min(1, (e.clientX - press.x) / (press.width * 0.25)));
  });
  zones.addEventListener('pointerup', (e) => {
    if (!fighting()) { press = null; return; }
    const rect = zones.getBoundingClientRect();
    if (press) {
      clearTimeout(press.timer);
      push(press.holding ? { type: 'battle', action: 'throw', spin: press.spin } : { type: 'battle', action: 'hand' });
      press = null;
      return;
    }
    if (e.clientX - rect.left >= rect.width / 2) push({ type: 'battle', action: 'aim', mode: aimMode() });
  });
  // The system took the finger (a gesture, a call): no punch; a swing already started is let go where it is.
  zones.addEventListener('pointercancel', () => {
    if (!press) return;
    clearTimeout(press.timer);
    if (press.holding) push({ type: 'battle', action: 'throw', spin: press.spin });
    press = null;
  });

  const act = (action) => push({ type: 'battle', action });
  drum.addEventListener('pointerup', () => act('reload'));
  potion.node.addEventListener('pointerup', () => act('potion'));
  bomb.node.addEventListener('pointerup', () => act('bomb'));

  // The throw's lane while the hand is held: the bands round the foe, the swing, where the spin bends it to.
  function drawLane(b) {
    const c = ready(lane);
    if (!c) return;
    const { g, w, h } = c, reach = 1 + F.throw.spinReach; // the farthest a throw can land from dead on
    const cx = w / 2, half = w / 2 - TOKENS.air, x = (v) => cx + Math.max(-reach, Math.min(reach, v)) * half / reach;
    const bands = throwBands(b.hand);
    for (const [band, colour] of [['graze', UI.rule], ['hit', UI.frame], ['crit', UI.gold]]) {
      const r = bands[band] * half / reach;
      g.fillStyle = colour; g.fillRect(cx - r, h * 0.3, 2 * r, h * 0.4);
    }
    g.fillStyle = UI.ink; g.fillRect(x(swingAt(b.throwing.t)) - TOKENS.band, 0, TOKENS.band * 2, h);
    g.fillStyle = UI.hurt; g.fillRect(x(throwLanding(b.throwing.t, press ? press.spin : 0)) - TOKENS.band, h * 0.15, TOKENS.band * 2, h * 0.7);
  }

  // What changes only with the rules' state: the tapes, the points, the drum, the shelf.
  function build(state) {
    const b = state.battle, over = b.phase !== 'fight';
    after.replaceChildren();
    if (over) keyButton(TEXT.continue, after, () => push({ type: 'battleEnd' }));
    const aimWhy = cannot(state, 'aim'), canShoot = !over && !aimWhy;
    // A half that cannot act now is dimmed; the tapes stay where they are.
    halfL.classList.toggle('is-off', over || !!b.aim);
    tapeGun.classList.toggle('is-off', !canShoot);
    tapeStone.textContent = `${TEXT.hud.hold} · ${TEXT.things[b.hand] || b.hand}`;
    const canReload = !over && !cannot(state, 'reload');
    const d = ready(drumCanvas);
    if (d) drawDrum(d, b.darts, F.cylinder, canReload);
    drum.disabled = !canReload;
    pointCells(b.ap, b.apMax);
    for (const [it, name] of [[potion, 'potion'], [bomb, 'bomb']]) {
      it.count.textContent = `×${state.items[name]}`;
      it.node.title = name === 'potion' ? TEXT.potion : TEXT.bomb;
      it.node.disabled = over || !!cannot(state, name);
      it.node.classList.toggle('is-press', !it.node.disabled);
      const c = ready(it.art);
      if (c) drawShelfThing(c, name);
    }
  }

  function showCard(text) { card.textContent = text; cardAt = page; sounds.play('card'); }

  // `off`: the simple interface has the fight (ui/simplehud.js), so this one stays hidden.
  function update(state, now, events, off = false) {
    page = now;
    current = state;
    const b = state.battle, on = !off && state.mode === 'battle' && !!b;
    if (!on && !wasBattle && hud.hidden && veil.hidden && lane.hidden) return; // on the map nothing here moves
    if (on !== wasBattle) { fadeFrom = page; wasBattle = on; built = tvShown = ticketShown = ''; note = ''; }
    const fade = 1 - Math.min(1, (page - fadeFrom) * 1000 / T.enterMs);
    veil.hidden = fade <= 0;
    veil.style.opacity = String(fade);
    zones.hidden = hud.hidden = !on;

    for (const e of events) {
      if (e.type === 'hit' && e.who === 'hero') { flashAt = hitAt = page; flashHeavy = !!e.heavy; }
      if (e.by === 'shot') {
        chain = e.grade === 'hit' || e.grade === 'crit' ? chain + 1 : 0;
        if (chain >= T.chainCard) { showCard(TEXT.card.clean(chain)); }
      }
      if (e.type === 'fall' && events.some((o) => o.grade === 'crit' && o.who === e.who)) showCard(TEXT.card.finish);
      if (e.type === 'battleStart') chain = 0;
      if (e.type === 'refused') { note = TEXT.refused[e.why] || ''; noteAt = page; }
    }
    card.hidden = !on || cardAt < 0 || (page - cardAt) * 1000 > T.cardMs;
    // The hero is hit: the screen's edge flushes red, longer for a heavy blow.
    const flashT = flashAt < 0 ? 1 : ((page - flashAt) * 1000) / (T.shakeMs * (flashHeavy ? 2 : 1));
    flash.style.opacity = on && flashT < 1 ? String(1 - flashT) : '0';
    lane.hidden = !(on && b.throwing);
    if (!on) return;

    // The strip: the throw while the hand is held, a refusal for a moment, else the last thing that happened.
    const fresh = note && (page - noteAt) * 1000 < T.numberMs * 1.5;
    setText(strip, b.throwing ? `${TEXT.things[b.hand] || b.hand} · ${TEXT.throwHint}` : fresh ? note : b.line || TEXT.fightOpen);
    strip.classList.toggle('is-warn', !!fresh && !b.throwing);
    if (b.throwing) drawLane(b);

    // The set, with snow for a beat after a hit.
    const snow = hitAt < 0 ? 0 : Math.max(0, 1 - ((page - hitAt) * 1000) / T.shakeMs);
    const tvKey = `${state.hero.hp}|${sized}`;
    if (snow > 0 || tvKey !== tvShown) {
      const c = ready(tv);
      if (c) { drawTv(c, state.hero.hp, state.hero.maxHp, snow); tvShown = snow > 0 ? '' : tvKey; }
    }

    // The foe's ticket: its name, the ticks to its blow punched as cells (or the ticks it still needs to walk out of the
    // wall), its health as a thin line.
    const foe = currentFoe(b);
    const ticketKey = foe ? `${foe.id}|${foe.far}|${foe.counter}|${foe.hp}` : '';
    if (ticketKey !== ticketShown) {
      ticketShown = ticketKey;
      ticket.hidden = !foe;
      if (foe) {
        setText(foeName, foe.name);
        setText(blowLabel, foe.far > 0 ? TEXT.hud.wall : TEXT.hud.blow);
        blowCells(foe.far > 0 ? foe.far : foe.counter, foe.far > 0 ? foe.far : Math.max(foe.period, foe.counter));
        ticket.classList.toggle('is-next', foe.far <= 0 && foe.counter <= 1);
        foeFill.style.width = `${(100 * foe.hp) / foe.maxHp}%`;
      }
    }

    const signature = [b.phase, b.ap, b.darts, state.items.potion, state.items.bomb, state.hero.hp === state.hero.maxHp, !!b.aim, b.hand, sized].join('|');
    if (signature !== built) { built = signature; build(state); }
  }

  return { update, targets: () => [] };
}
