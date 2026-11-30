import { db } from './store.js';
import { applyAppearance, animateRings } from './ui.js';
import { L } from './i18n.js';
import { setRenderer, setNavigator, currentPath } from './router.js';
import { initNav, go as navGo, selectTab, clearNav } from './nav.js';
import { tabbarHtml, mountTabbar, updateTabbar, TAB_ROOTS } from './tabbar.js';
import * as story from './screens/story.js';
import * as onboarding from './screens/onboarding.js';
import * as startup from './screens/startup.js';
import * as home from './screens/home.js';
import * as workout from './screens/workout.js';
import * as session from './screens/session.js';
import * as exercises from './screens/exercises.js';
import * as food from './screens/food.js';
import * as progress from './screens/progress.js';
import * as motivation from './screens/motivation.js';
import * as profile from './screens/profile.js';
import * as settings from './screens/settings.js';
import * as sick from './screens/sick.js';
import * as challenge from './screens/challenge.js';
import * as water from './screens/water.js';
import * as equipment from './screens/equipment.js';
import { startLoop } from './logic/reminders.js';
import { primeVoice } from './voice.js';
import { startWaterLoop } from './logic/water.js';

// [pattern, screen, tab (null = stays in the current tab), flags]
// flags: transient = not kept in the tab's history, hideNav = no tab bar (forms, full screen)
const routes = [
  ['home', home.render, 'home'],
  ['water', water.render, 'home'],
  ['workout', workout.render, 'workout'],
  ['workout/c/:id', workout.preview, 'workout'],
  ['workout/done/:id', session.summary, 'workout', { transient: true }],
  ['session', session.render, null, { transient: true, hideNav: true }],
  ['sick', sick.render, 'workout'],
  ['challenge', challenge.render, 'workout'],
  ['equipment', equipment.render, 'workout'],
  ['progress', progress.render, 'progress'],
  ['history', progress.history, 'progress'],
  ['exercises', exercises.list, null],
  ['exercises/:id', exercises.detail, null],
  ['food', food.render, 'food'],
  ['food/p/:code', food.product, 'food'],
  ['profile', profile.render, 'profile'],
  ['profile/edit', profile.edit, 'profile', { transient: true, hideNav: true }],
  ['motivation', motivation.render, 'profile'],
  ['settings/:page', settings.render, 'profile'],
];

function match(path) {
  const b = path.split('/');
  for (const [pat, fn, tab, flags = {}] of routes) {
    const a = pat.split('/');
    if (a.length !== b.length) continue;
    const params = {};
    let ok = true;
    a.forEach((s, i) => {
      if (s.startsWith(':')) params[s.slice(1)] = decodeURIComponent(b[i]);
      else if (s !== b[i]) ok = false;
    });
    if (ok) return { fn, tab, flags, params };
  }
  return null;
}

let cleanup = null;

let activeTab = 'home';

function render({ soft = false, scroll = 0 } = {}) {
  const [path, qs = ''] = currentPath().split('?');
  const m = match(path) || match('home');
  try { cleanup?.(); } catch { /* ignore */ }
  cleanup = null;
  const y = window.scrollY;

  let res;
  try {
    res = m.fn(m.params, new URLSearchParams(qs)) || { html: '' };
  } catch (err) {
    console.error(err);
    res = { html: `<div class="empty mt-lg"><b>${L('Something went wrong', 'Etwas ist schiefgelaufen')}</b>${L('This screen could not be shown.', 'Diese Seite konnte nicht angezeigt werden.')}</div><a class="btn btn-primary btn-block" href="#/home">${L('Back to home', 'Zurück zum Start')}</a>` };
  }

  const old = document.getElementById('view');
  const view = document.createElement('main');
  view.id = 'view';
  const hideNav = !!res.noNav || !!m.flags.hideNav;
  view.className = 'view' + (hideNav ? ' no-nav' : '') + (res.noNav ? ' bare' : '') + (soft ? '' : ' enter');
  view.innerHTML = res.html;
  old.replaceWith(view);

  updateTabbar(activeTab, { hidden: hideNav });
  window.scrollTo(0, soft ? y : scroll);

  try {
    const c = res.mount?.(view);
    if (typeof c === 'function') cleanup = c;
  } catch (err) { console.error(err); }
  animateRings(view);
}

function startShell() {
  const app = document.getElementById('app');
  app.innerHTML = `<main id="view" class="view"></main>${tabbarHtml()}`;
  setRenderer(render);
  setNavigator(navGo);
  mountTabbar(selectTab);
  initNav({
    roots: TAB_ROOTS,
    tabOf: path => match(path.split('?')[0])?.tab || null,
    transient: path => !!match(String(path).split('?')[0])?.flags.transient,
    show: (path, tab, { scroll }) => { activeTab = tab; render({ scroll }); },
  });
  startLoop();
  startWaterLoop();
}

// iPhone allows speech only after a tap: the first tap anywhere unlocks the voice countdown.
document.addEventListener('click', primeVoice, { once: true, capture: true });

// Android / Chrome: keep the install prompt so the Profile page can offer one-tap install.
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  window.__bpInstall = e;
  document.dispatchEvent(new Event('bp-installable'));
});
window.addEventListener('appinstalled', () => { window.__bpInstall = null; });

function boot() {
  applyAppearance();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(reg => reg.update()).catch(() => { /* offline support unavailable */ });
    // No automatic reload: new versions only arrive via Profile → "Check for updates".
  }
  if (!db.storySeen) {
    story.show(() => onboarding.show(() => { clearNav(); location.hash = '#/home'; startShell(); }));
  } else if (!db.onboarded) {
    onboarding.show(() => { clearNav(); location.hash = '#/home'; startShell(); });
  } else {
    startShell();
    startup.show();
  }
}

boot();
