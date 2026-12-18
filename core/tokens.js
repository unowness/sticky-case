// Interface tokens: type, spacing, frame, motion, the phone. Colours live in core/palette.js (UI roles).
// The window's values follow Shuttle Blues' windows (SX's own game, read on 2026-12-12): black ground, a 1 px grey
// frame with square corners, a rule under the title, 18 px air, 20 px rows, one mono size, titles in capitals.
// These are numbers, not its code. guess: until SX confirms them for this game (DECISIONS.md).

export const TOKENS = {
  // Lettering is a printed grotesque, never script or calligraphy (the owner, 2026-12-13: «шрифт печатный, гротеск»).
  // The face is being picked on sheet 840 (docs/design-system/README.md, D1); until then a system grotesque stands in.
  // This one value is the CSS variable --font: every text and every canvas label reads it, so the pick goes here only.
  font: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  mono: 'Menlo, "SF Mono", Monaco, "Courier New", monospace',   // the ASCII look's glyphs (ui/look.js)
  fontWeight: 700,   // printed and heavy, like a range target's or a police form's lettering
  size: 15,          // the one type size; hierarchy comes from tone, not size
  numberSize: 22,    // the one exception: a damage or heal number in a fight, read at a glance
  line: 20,          // the row
  hair: 1,           // frame and rules
  air: 18,           // a line to the content
  gap: 9,            // a line to the title or footer text
  keyPadX: 3,        // a keycap button: wider than its letters by this on each side
  keyRise: 2,        // and taller by this
  hoverAlpha: 0.11,  // the hover bar over a key
  veil: 0.5,         // the scene under a window that leaves it in view
  pictureVeil: 0.92, // the scene under a picture: nearly black, as Shuttle Blues' house interior
  band: 2,
  cardTilt: -6,      // degrees: the finishing card crosses the screen at a slant           // the black band around a picture
  windowMax: 430,    // a window's widest, px
  finger: 44,        // the smallest target a finger hits, pt
  // The fight's things (the owner's picks on sheets 832 and 860): his television in a top corner, the revolver's drum, a
  // punched card's cell, a thing on the shelf; the caption tapes at the bottom lean by `tapeTilt` degrees and the seam's
  // tick is `seam` tall. guess: every size, at 393 x 852.
  tvWidth: 86, tvHeight: 72, drum: 54, cell: 11, thing: 44, tapeTilt: -1.5, seam: 48,

  // The phone in shell.html, in points (iPhone 15/16, 6.1"). guess: SX may want the Pro Max size.
  phone: { width: 393, height: 852, safeTop: 59, safeBottom: 34, corner: 55 },
};
