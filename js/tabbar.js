// Bottom navigation bar. Tabs are configured in TABS below (route, label, outline/filled icon, badge).
import { db } from './store.js';
import { L } from './i18n.js';
import * as Ch from './logic/challenge.js';

const svg = (body, cls) => `<svg class="ic tab-ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const F = 'fill="currentColor" stroke="none"';

// badge(): null = nothing, true = dot, number = count (shown up to 99+)
export const TABS = [
  {
    id: 'home', route: 'home', label: L('Home', 'Start'),
    icon: {
      off: '<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9v11h13V9"/><path d="M10 20v-5.5h4V20"/>',
      on: `<path d="M12 2.6 2.7 10.3a1 1 0 0 0 1.3 1.5l.9-.7V20a1 1 0 0 0 1 1h4v-5.5a.5.5 0 0 1 .5-.5h3.2a.5.5 0 0 1 .5.5V21h4a1 1 0 0 0 1-1v-8.9l.9.7a1 1 0 0 0 1.3-1.5z" ${F}/>`,
    },
    badge: () => null,
  },
  {
    id: 'workout', route: 'workout', label: L('Workout', 'Training'),
    icon: {
      off: '<rect x="5" y="6" width="3" height="12" rx="1.2"/><rect x="16" y="6" width="3" height="12" rx="1.2"/><path d="M3 10v4M21 10v4M8 12h8"/>',
      on: `<rect x="4.6" y="5.4" width="3.8" height="13.2" rx="1.4" ${F}/><rect x="15.6" y="5.4" width="3.8" height="13.2" rx="1.4" ${F}/><rect x="1.8" y="9" width="2.4" height="6" rx="1" ${F}/><rect x="19.8" y="9" width="2.4" height="6" rx="1" ${F}/><rect x="8" y="10.7" width="8" height="2.6" ${F}/>`,
    },
    // today's challenge day is still open
    badge: () => {
      const c = Ch.active();
      if (!c || Ch.finished(c)) return null;
      const n = Ch.dayNo(c);
      return n >= 1 && n <= Ch.DAYS_TOTAL && !Ch.doneOn(c, n) ? true : null;
    },
    badgeLabel: L('challenge open today', 'Challenge heute offen'),
  },
  {
    id: 'progress', route: 'progress', label: L('Progress', 'Fortschritt'),
    icon: {
      off: '<rect x="4" y="12" width="3.6" height="8" rx="1.2"/><rect x="10.2" y="4" width="3.6" height="16" rx="1.2"/><rect x="16.4" y="8.5" width="3.6" height="11.5" rx="1.2"/>',
      on: `<rect x="3.2" y="11.2" width="5.2" height="9.6" rx="1.6" ${F}/><rect x="9.4" y="3.2" width="5.2" height="17.6" rx="1.6" ${F}/><rect x="15.6" y="7.7" width="5.2" height="13.1" rx="1.6" ${F}/>`,
    },
    badge: () => null,
  },
  {
    id: 'food', route: 'food', label: L('Food', 'Essen'),
    icon: {
      off: '<path d="M12 7.5c-1.4-1.1-3.4-1.4-5-.6-2.4 1.3-3 4.2-2.2 7.1.9 3.3 3.2 6.5 5.2 6.5.8 0 1.3-.4 2-.4s1.2.4 2 .4c2 0 4.3-3.2 5.2-6.5.8-2.9.2-5.8-2.2-7.1-1.6-.8-3.6-.5-5 .6Z"/><path d="M12 7.5c0-2 1-3.5 3-4"/>',
      on: `<path d="M12 7.5c-1.4-1.1-3.4-1.4-5-.6-2.4 1.3-3 4.2-2.2 7.1.9 3.3 3.2 6.5 5.2 6.5.8 0 1.3-.4 2-.4s1.2.4 2 .4c2 0 4.3-3.2 5.2-6.5.8-2.9.2-5.8-2.2-7.1-1.6-.8-3.6-.5-5 .6Z" ${F}/><path d="M12 7.5c0-2 1-3.5 3-4"/>`,
    },
    badge: () => null,
  },
  {
    id: 'profile', route: 'profile', label: L('Profile', 'Profil'),
    icon: {
      off: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5c1.5-3.8 4.5-5.5 8-5.5s6.5 1.7 8 5.5"/>',
      on: `<circle cx="12" cy="8" r="4.6" ${F}/><path d="M3.4 20.2C5 16.1 8.2 14.2 12 14.2s7 1.9 8.6 6a.6.6 0 0 1-.6.8H4a.6.6 0 0 1-.6-.8Z" ${F}/>`,
    },
    badge: () => null,
  },
];

export const TAB_ROOTS = Object.fromEntries(TABS.map(t => [t.id, t.route]));

let bar = null, active = null, onSelect = () => {};

const badgeHtml = b => (b === true ? '<span class="tab-badge tab-dot" aria-hidden="true"></span>'
  : typeof b === 'number' && b > 0 ? `<span class="tab-badge" aria-hidden="true">${b > 99 ? '99+' : b}</span>` : '');

function ariaLabel(t, i) {
  const b = t.badge();
  const extra = b === true ? `, ${t.badgeLabel || L('new', 'neu')}` : typeof b === 'number' && b > 0 ? `, ${L('{n} new', '{n} neu', { n: b > 99 ? '99+' : b })}` : '';
  return `${t.label}, ${L('tab {i} of {n}', 'Tab {i} von {n}', { i: i + 1, n: TABS.length })}${t.id === active ? ', ' + L('selected', 'ausgewählt') : ''}${extra}`;
}

export function tabbarHtml() {
  return `<nav class="tabbar" id="tabbar" aria-label="${L('Main navigation', 'Hauptnavigation')}" style="--tabs:${TABS.length}">
    <span class="tab-ind" aria-hidden="true"></span>
    ${TABS.map(t => `<a class="tab" href="#/${t.route}" data-tab="${t.id}">
      <span class="tab-icon">${svg(t.icon.off, 'off')}${svg(t.icon.on, 'on')}<span class="tab-b"></span></span>
      <span class="tab-label">${t.label}</span></a>`).join('')}
  </nav>`;
}

// shrink a label a little if it would not fit (narrow phones, large text) – never wrap or cut it
function fitLabels() {
  if (!bar) return;
  bar.querySelectorAll('.tab-label').forEach(l => {
    l.style.fontSize = '';
    const max = l.parentElement.clientWidth - 4;
    if (l.scrollWidth <= max) return;
    const size = parseFloat(getComputedStyle(l).fontSize);
    l.style.fontSize = Math.max(8, Math.floor((size * max / l.scrollWidth) * 2) / 2) + 'px';
  });
}

export function updateTabbar(tabId, { hidden = false } = {}) {
  if (!bar) return;
  bar.classList.toggle('hidden', hidden);
  bar.classList.remove('tucked');
  quietUntil = Date.now() + 400; // page change restores scroll – don't treat that as scrolling
  const changed = tabId !== active;
  active = tabId;
  const idx = Math.max(0, TABS.findIndex(t => t.id === tabId));
  bar.style.setProperty('--tab-i', idx);
  TABS.forEach((t, i) => {
    const a = bar.querySelector(`[data-tab="${t.id}"]`);
    const on = t.id === tabId;
    a.classList.toggle('on', on);
    a.setAttribute('aria-label', ariaLabel(t, i)); // e.g. "Start, Tab 1 von 5, ausgewählt"
    a.querySelector('.tab-b').innerHTML = badgeHtml(t.badge());
    if (on && changed && bar.classList.contains('ready')) {
      const ic = a.querySelector('.tab-icon');
      ic.classList.remove('pop'); void ic.offsetWidth; ic.classList.add('pop');
    }
  });
  fitLabels(); // the bold active label is a bit wider
  if (!bar.classList.contains('ready')) requestAnimationFrame(() => requestAnimationFrame(() => bar?.classList.add('ready')));
}

// optional: hide while scrolling down, show again when scrolling up (Profile → Appearance)
let lastY = 0, quietUntil = 0;
function onScroll() {
  const y = window.scrollY;
  if (!bar || db.settings.hideNav !== true || bar.classList.contains('hidden') || Date.now() < quietUntil) { lastY = y; return; }
  const dy = y - lastY;
  if (Math.abs(dy) < 6) return;
  const atBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
  bar.classList.toggle('tucked', dy > 0 && y > 80 && !atBottom);
  lastY = y;
}

export function mountTabbar(select) {
  bar = document.getElementById('tabbar');
  onSelect = select;
  bar.addEventListener('click', e => {
    const a = e.target.closest('[data-tab]');
    if (!a) return;
    e.preventDefault();
    // light haptic tap (Android; iPhone does not allow it) – only for a real finger tap
    if (a.dataset.tab !== active && navigator.userActivation?.isActive !== false) try { navigator.vibrate?.(8); } catch { /* not supported */ }
    onSelect(a.dataset.tab);
  });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', fitLabels);
  document.fonts?.ready.then(fitLabels);
  fitLabels();
}
