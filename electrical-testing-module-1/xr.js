// AR and VR buttons. They show only where the device and the page allow them; otherwise nothing is added.
import { el } from './shared/player.js';
export async function xrButtons(c, kind) {
  const xr = navigator.xr, mode = kind === 'vr' ? 'immersive-vr' : 'immersive-ar'; let ok = false; try { ok = !!xr && await xr.isSessionSupported(mode); } catch { ok = false; }
  if (ok && c.live()) c.add(el('button', '', kind === 'vr' ? 'Stand inside it with a headset' : 'Put the meter on my table', () => c.stage.xr(mode, h => h && c.vrTap?.(h)).catch(() => {})));
}
