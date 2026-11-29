// Exercise demonstration: 3D sports avatar on a consistent skeleton (js/avatar.js + js/skeleton.js).
// Falls back to the flat 2D figure when WebGL is not available.
import { MOVES } from './data/moves.js';
import * as Flat from './figure2d.js';
import { hasClip, clipHtml, mountClip } from './clip.js';
import { EX } from './data/exercises.js';
import { GEAR_BY_ID } from './data/equipment.js';

let THREE = null, Avatar = null, loading = null;
const webgl = (() => {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
})();
const load = () => (loading = loading || Promise.all([import('../vendor/three.module.min.js'), import('./avatar.js')])
  .then(([t, a]) => { THREE = t; Avatar = a; }));

// "video" = original YouTube demonstration where available, "3d" = own avatar
export function figMode() {
  try { return localStorage.getItem('buildup.figmode') === '3d' ? '3d' : 'video'; } catch { return 'video'; }
}
export function setFigMode(m) {
  try { localStorage.setItem('buildup.figmode', m); } catch { /* private mode */ }
}
export const usesVideo = exId => hasClip(exId) && figMode() === 'video' && navigator.onLine !== false;

export function figureSvg(exId, { avatar = false } = {}) {
  if (!avatar && usesVideo(exId)) return clipHtml(exId);
  if (!MOVES[exId]) return gearPlaceholder(exId);
  if (!webgl) return Flat.figureSvg(exId);
  return `<div class="fig3d" data-fig3d="${exId}"></div>`;
}

// equipment exercises without a video yet: show the equipment and point to the written steps
function gearPlaceholder(exId) {
  const e = EX[exId];
  if (!e) return '';
  const g = (e.gear || []).map(id => GEAR_BY_ID[id]).filter(Boolean);
  return `<div class="fig-ph"><span class="fig-ph-emoji">${g[0]?.emoji || '💪'}</span><b>${e.name}</b><small>${g.map(x => x.name).join(' / ')}</small></div>`;
}

export function animateFigures(root) {
  root.querySelectorAll('[data-clip]').forEach(el => {
    if (el.__running) return;
    el.__running = true;
    mountClip(el, () => {
      if (!el.isConnected) return;
      const host = el.parentElement;
      el.outerHTML = figureSvg(el.dataset.clip, { avatar: true });
      host?.classList.remove('has-clip');
      animateFigures(host || root);
    });
  });
  if (!webgl) return Flat.animateFigures(root);
  const els = [...root.querySelectorAll('[data-fig3d]')].filter(el => !el.__running);
  if (!els.length) return;
  els.forEach(el => { el.__running = true; });
  load().then(() => els.forEach(el => { if (el.isConnected) run(el, el.dataset.fig3d); }))
    .catch(() => els.forEach(el => { el.outerHTML = Flat.figureSvg(el.dataset.fig3d); Flat.animateFigures(root); }));
}

function run(el, id) {
  const av = Avatar.createAvatarScene(THREE, el, id);
  const t0 = performance.now();
  let done = false;
  const stop = () => { if (!done) { done = true; clearInterval(watch); av.dispose(); } };
  // free the GPU as soon as the figure leaves the screen (also while animation frames are paused)
  const watch = setInterval(() => { if (!el.isConnected) stop(); }, 1000);
  const frame = now => {
    if (done) return;
    if (!el.isConnected) { stop(); return; }
    av.renderAt(now - t0);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Render one moment of an exercise (used for checks and previews).
export async function showFrame(el, id, ms) {
  await load();
  return Avatar.createAvatarScene(THREE, el, id, { at: ms });
}
