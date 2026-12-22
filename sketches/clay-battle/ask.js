// A file asked for again when it does not come: one lost picture used to leave the page without the game (seen three times on the live site soon after a publish, 2026-12-22).
// The page's own scripts cannot be asked for from here: `again()` in the two index.html opens the page anew. The check: node tools/lost.mjs
import * as THREE from '../../vendor/three/three.module.js';

const PAUSES = [400, 1200, 3000];      // ms before the second, the third and the last asking
// another address each time, so that no cache on the way answers with the failure it has kept
async function ask(url, get) {
  for (let n = 0; ; n++) try { return await get(n ? `${url}?again=${n}` : url); } catch (e) { if (n === PAUSES.length) throw new Error(`${url} did not come: ${e?.message || 'no answer'}`); await new Promise((r) => setTimeout(r, PAUSES[n])); }
}
export const askPicture = (url) => ask(url, (u) => new THREE.TextureLoader().loadAsync(u));
export const askData = (url) => ask(url, async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(String(r.status)); return r.json(); });
// the page is up: its count of new openings begins again
export const arrived = () => { try { sessionStorage.removeItem('again'); } catch { /* a browser that keeps nothing */ } };
