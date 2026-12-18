// The phone the two pages are drawn on: 393 by 852 points. On a computer it is a frame on a black table; on a real phone it fills the glass, and the
// canvas is cut to the glass's own pixels, so that the large painted pixels stay even. ?fps=1 writes how many frames a second there are.
export const FRAMED = innerWidth > 600 && innerHeight > 500;

export function makeScreen(W, H) {
  const phone = document.createElement('div'); phone.className = `phone${FRAMED ? ' framed' : ''}`; document.body.append(phone);
  let renderer = null, scale = 1, most = 3, slow = 0, frames = 0, since = 0, n = 0; const out = new URLSearchParams(location.search).has('fps') && document.createElement('output');
  const host = () => (window === parent ? 1 : (parent.document.querySelector('.phone')?.getBoundingClientRect().width || W) / W);      // the fight lies inside the map's page, which is scaled too
  const cut = () => { if (!renderer || FRAMED) return; const r = Math.min(most, (devicePixelRatio || 1) * scale * host()); if (Math.abs(r - renderer.getPixelRatio()) > 0.002) renderer.setPixelRatio(r); };
  const fit = () => { scale = FRAMED ? Math.min(1, innerHeight / H) : Math.min(innerWidth / W, innerHeight / H); phone.style.transform = `scale(${scale})`; cut(); };
  fit(); addEventListener('resize', fit); if (out) { Object.assign(out.style, { position: 'absolute', left: '8px', bottom: '4px', font: '12px ui-monospace, monospace', color: '#fff', zIndex: 1, pointerEvents: 'none' }); phone.append(out); }
  return { phone,
    attach(r) { renderer = r; most = 3.2; cut(); },
    // A weak or a hot phone: four seconds of slow frames, and the canvas is cut coarser, twice at most. Not while something else is being loaded (`busy`).
    tick(dt, busy = false) {
      frames++; since += dt; if (++n % 90 === 0) cut(); slow = busy ? 0 : dt > 0.024 ? slow + dt : Math.max(0, slow - dt * 2); if (slow > 4 && most > 1.7 && !FRAMED) { most = most > 2 ? 2 : 5 / 3; slow = 0; cut(); }
      if (out && since > 0.5) { out.textContent = `${Math.round(frames / since)} fps, ${renderer.domElement.width} x ${renderer.domElement.height}`; frames = since = 0; }
    } };
}
