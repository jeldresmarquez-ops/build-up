// Exercise demonstration: the original YouTube video section (js/clip.js).
// Without a video (no internet, or an equipment exercise without a clip yet) a simple picture card is shown.
import { hasClip, clipHtml, mountClip } from './clip.js';
import { EX } from './data/exercises.js';
import { GEAR_BY_ID } from './data/equipment.js';
import { L } from './i18n.js';
import { icon } from './ui.js';

export const usesVideo = exId => hasClip(exId) && navigator.onLine !== false;

export function figureSvg(exId) {
  return usesVideo(exId) ? clipHtml(exId) : placeholder(exId);
}

function placeholder(exId) {
  const e = EX[exId];
  if (!e) return '';
  if (hasClip(exId)) {
    return `<div class="fig-ph"><span class="fig-ph-ic">${icon('offline')}</span><b>${e.name}</b><small>${L('The video needs an internet connection', 'Das Video braucht eine Internetverbindung')}</small></div>`;
  }
  const g = (e.gear || []).map(id => GEAR_BY_ID[id]).filter(Boolean);
  return `<div class="fig-ph"><span class="fig-ph-ic">${icon(g[0]?.icon || 'workout')}</span><b>${e.name}</b><small>${g.map(x => x.name).join(' / ')}</small></div>`;
}

export function animateFigures(root) {
  root.querySelectorAll('[data-clip]').forEach(el => {
    if (el.__running) return;
    el.__running = true;
    mountClip(el, () => {
      if (!el.isConnected) return;
      const host = el.parentElement;
      el.outerHTML = placeholder(el.dataset.clip);
      host?.classList.remove('has-clip');
    });
  });
}
