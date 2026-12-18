// The save, with a version from day one (AGENTS.md, Architecture 7). Preferences live apart (Architecture 9).
// A change to the save's shape raises SAVE_VERSION and adds a migration that carries its own literals.

export const SAVE_VERSION = 2;
const SAVE_KEY = 'stone-forest.save';
const PREFS_KEY = 'stone-forest.prefs';

const MIGRATIONS = {
  // 1 -> 2 (2026-12-12, the fight by ticks): the heal became a potion; the revolver's darts are kept between fights.
  // Its literals are its own, never today's TUNING.
  1: { run: (old) => {
    const { heal, ...items } = old.items || {};
    return { ...old, v: 2, items: { ...items, potion: heal ?? 2 }, darts: 6 };
  } },
};

export function snapshot(state) {
  return {
    v: SAVE_VERSION,
    seed: state.seed,
    hero: { x: state.hero.x, z: state.hero.z, hp: state.hero.hp },
    seen: [...state.seen],
    defeated: [...state.defeated],
    items: { ...state.items },
    darts: state.darts,
  };
}

export function migrate(data) {
  let d = data;
  while (d && d.v !== SAVE_VERSION) {
    const step = MIGRATIONS[d.v];
    if (!step) return null;
    d = step.run(d);
  }
  return d;
}

export function readSave(storage) {
  try {
    const raw = storage && storage.getItem(SAVE_KEY);
    return raw ? migrate(JSON.parse(raw)) : null;
  } catch { return null; }
}

export function writeSave(storage, state) {
  try { storage && storage.setItem(SAVE_KEY, JSON.stringify(snapshot(state))); } catch { /* private mode: play on */ }
}

export function readPrefs(storage) {
  try { return JSON.parse((storage && storage.getItem(PREFS_KEY)) || '{}'); } catch { return {}; }
}

export function writePrefs(storage, prefs) {
  try { storage && storage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { /* ignore */ }
}
