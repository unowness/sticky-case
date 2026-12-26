// The phone the two pages are drawn on: 393 by 852 points. On a computer it is a frame on a black table; on a real phone it fills the glass, and the
// canvas is cut to the glass's own pixels, so that the large painted pixels stay even. In the frame too, since 2026-12-24: three pixels a point on a
// screen with one or two showed one of the tube's three stripes more than the others, and the whole map was green or pink. ?fps=1 writes how many frames a second there are.
import { drawGrid } from './grid.js';

export const FRAMED = innerWidth > 600 && innerHeight > 500;

export function makeScreen(W, H) {
  const phone = document.createElement('div'); phone.className = `phone${FRAMED ? ' framed' : ''}`; document.body.append(phone);
  let renderer = null, scale = 1, most = 3, slow = 0, mean = 1 / 60, frames = 0, since = 0, n = 0; const out = new URLSearchParams(location.search).has('fps') && document.createElement('output');
  const host = () => (window === parent ? 1 : (parent.document.querySelector('.phone')?.getBoundingClientRect().width || W) / W);      // the fight lies inside the map's page, which is scaled too
  const cut = () => { if (!renderer) return; const r = Math.min(most, (devicePixelRatio || 1) * scale * host()); if (Math.abs(r - renderer.getPixelRatio()) > 0.002) renderer.setPixelRatio(r); };
  const fit = () => { scale = FRAMED ? Math.min(1, innerHeight / H) : Math.min(innerWidth / W, innerHeight / H); phone.style.transform = `scale(${scale})`; if (FRAMED) phone.style.left = `${Math.round((innerWidth - W) / 2) + W / 2}px`; cut(); };      // on a whole pixel, or its edge is blurred
  fit(); addEventListener('resize', fit); if (out) { Object.assign(out.style, { position: 'absolute', left: '8px', bottom: '4px', font: '12px ui-monospace, monospace', color: '#fff', zIndex: 1, pointerEvents: 'none' }); phone.append(out); }
  if (window === parent && new URLSearchParams(location.search).get('grid') === '1') drawGrid(phone, W, H);      // a fight inside the map's page lies under the map's own
  return { phone,
    attach(r) { renderer = r; most = 3.2; cut(); },
    // A weak or a hot phone: the frames' mean over a third of a second past 19 ms for three seconds, and the canvas is cut coarser, twice at most.
    // Not while something else is being loaded (`busy`). It used to count only frames past 24 ms, and a phone at 40 to 50 frames a second, whose
    // 60 Hz glass then shows frames of two lengths so that the walk judders, was never helped (2026-12-18, «тормозит очень»). A coarser canvas
    // under the tape looks the same on the glass: the PlayStation pixel is five of a phone's at the finest.
    tick(dt, busy = false) {
      frames++; since += dt; if (++n % 90 === 0) cut(); mean += (dt - mean) * 0.05; slow = busy ? 0 : mean > 0.019 ? slow + dt : Math.max(0, slow - dt); if (slow > 3 && most > 1.7 && !FRAMED) { most = most > 2 ? 2 : 5 / 3; slow = 0; mean = 1 / 60; cut(); }
      if (out && since > 0.5) { out.textContent = `${Math.round(frames / since)} fps, ${renderer.domElement.width} x ${renderer.domElement.height}`; frames = since = 0; }
    } };
}
