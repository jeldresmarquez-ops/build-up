// Tab navigation on top of the browser history.
// - Every tab keeps its own stack of pages and the scroll position of each page.
// - History always looks like [Start, <active tab's pages …>], so the Android back button
//   goes back inside the tab first, then to the Start tab, then leaves the app.
// - The active tab and its stack are stored, so a restart opens where you left off.
import { currentPath } from './router.js';

const KEY = 'buildup.nav';
const HOME = 'home';

let cfg;                          // { roots, tabOf(path), transient(path), show(path, tab, { scroll }) }
let cur = HOME;                   // active tab
let pos = { td: 0, g: 0 };        // shown entry: depth inside its tab, index in the history
let trail = [HOME];               // pages of the active tab in history (index = depth)
let shownHref = '';
let waiting = null;               // set while history.go() runs
let busy = false;
let mem = { tab: HOME, stacks: {}, scroll: {} };

function load() {
  try {
    const m = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (m && typeof m === 'object') mem = { tab: m.tab || HOME, stacks: m.stacks || {}, scroll: m.scroll || {} };
  } catch { /* private mode – start fresh */ }
  if (!cfg.roots[mem.tab]) mem.tab = HOME;
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* storage full or blocked */ }
}
export const clearNav = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } };

const href = path => location.pathname + location.search + '#/' + path;
const state = (tab, td, g) => ({ bu: 1, tab, td, g });
const ours = () => (history.state && history.state.bu ? history.state : null);
const reduced = () => document.documentElement.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;

function rememberScroll() {
  const p = trail[pos.td];
  if (!p) return;
  delete mem.scroll[p];
  mem.scroll[p] = Math.round(window.scrollY);
  const keys = Object.keys(mem.scroll);
  if (keys.length > 40) delete mem.scroll[keys[0]];
}

function show(path, { restore = false } = {}) {
  trail = trail.slice(0, pos.td);
  trail[pos.td] = path;
  mem.tab = cur;
  mem.stacks[cur] = trail.filter(p => !cfg.transient(p));
  shownHref = location.href;
  persist();
  cfg.show(path, cur, { scroll: restore ? mem.scroll[path] || 0 : 0 });
}

// history.go(-n) and wait until the browser is there
function back(n) {
  if (n <= 0) return Promise.resolve();
  return new Promise(res => {
    const done = () => { if (waiting === done) { waiting = null; res(); } };
    waiting = done;
    history.go(-n);
    setTimeout(done, 800); // safety net if no popstate arrives
  });
}

async function switchTo(tab, path) {
  busy = true;
  try {
    rememberScroll();
    const root = cfg.roots[tab];
    let stack = path ? (path === root ? [root] : [root, path]) : (mem.stacks[tab] || []).filter(p => !cfg.transient(p));
    if (stack[0] !== root) stack = [root, ...stack];
    const s = ours();
    await back(s ? s.g : pos.g + 1);
    cur = tab;
    const entries = tab === HOME ? stack : [cfg.roots[HOME], ...stack];
    entries.forEach((p, g) => {
      const st = tab === HOME ? state(HOME, g, g) : g === 0 ? state(HOME, 0, 0) : state(tab, g - 1, g);
      if (g === 0) history.replaceState(st, '', href(p)); else history.pushState(st, '', href(p));
    });
    pos = { td: stack.length - 1, g: entries.length - 1 };
    trail = stack.slice();
    show(stack[stack.length - 1], { restore: !path });
  } finally { busy = false; }
}

// a page opened from inside the app
export function go(path) {
  path = String(path).replace(/^#?\/?/, '') || HOME;
  if (busy) return;
  const tab = cfg.tabOf(path) || cur;
  if (tab !== cur) { switchTo(tab, path); return; }
  if (path === trail[pos.td]) { show(path); return; }
  rememberScroll();
  // going "up" to a page that is already below in this tab → step back instead of piling up pages
  const i = trail.lastIndexOf(path);
  if (i >= 0 && i < pos.td) {
    busy = true;
    back(pos.td - i).then(() => {
      busy = false;
      const s = ours();
      pos = s ? { td: s.td, g: s.g } : { td: i, g: pos.g - (pos.td - i) };
      show(path, { restore: true });
    });
    return;
  }
  // pages that should not stay in the history (running workout, summary, form) are replaced
  if (cfg.transient(trail[pos.td])) history.replaceState(state(cur, pos.td, pos.g), '', href(path));
  else { pos = { td: pos.td + 1, g: pos.g + 1 }; history.pushState(state(cur, pos.td, pos.g), '', href(path)); }
  show(path);
}

export function selectTab(tab) {
  if (busy || !cfg.roots[tab]) return;
  if (tab !== cur) { switchTo(tab); return; }
  // tapping the active tab again: back to its first page, or scroll to the top
  if (pos.td > 0) {
    busy = true;
    back(pos.td).then(() => {
      busy = false;
      const s = ours();
      pos = s ? { td: s.td, g: s.g } : { td: 0, g: pos.g - pos.td };
      mem.scroll[cfg.roots[cur]] = 0;
      show(currentPath());
    });
  } else window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
}

export const canGoBack = () => pos.td > 0;
export const activeTab = () => cur;

// back / forward with the browser or the Android back button
function onPop() {
  if (waiting) { waiting(); return; }
  const s = ours();
  if (!s) { external(); return; }
  rememberScroll();
  if (s.tab !== cur) { cur = s.tab; trail = (mem.stacks[cur] || [cfg.roots[cur]]).slice(0, s.td); }
  pos = { td: s.td, g: s.g };
  show(currentPath(), { restore: true });
}
// the address was changed some other way (typed URL, plain hash change)
function external() {
  const path = currentPath();
  const tab = cfg.tabOf(path) || cur;
  if (tab !== cur) { switchTo(tab, path); return; }
  rememberScroll();
  pos = { td: pos.td + 1, g: pos.g + 1 };
  history.replaceState(state(cur, pos.td, pos.g), '', location.href);
  show(path);
}
function onHash() {
  if (waiting || busy || location.href === shownHref) return;
  if (ours()) onPop(); else external();
}

function onClick(e) {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href^="#/"]');
  if (!a || a.target) return;
  e.preventDefault();
  if (a.hasAttribute('data-back') && canGoBack()) { if (!busy) history.back(); return; }
  go(a.getAttribute('href'));
}

export function initNav(c) {
  cfg = c;
  load();
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; // we restore scroll per page ourselves
  addEventListener('popstate', onPop);
  addEventListener('hashchange', onHash);
  document.addEventListener('click', onClick);
  addEventListener('pagehide', () => { rememberScroll(); persist(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { rememberScroll(); persist(); } });

  const start = currentPath();
  const s = ours();
  if (s) { // page reloaded inside the same browser tab: keep its history
    cur = cfg.roots[s.tab] ? s.tab : HOME;
    pos = { td: s.td, g: s.g };
    trail = (mem.stacks[cur] || []).slice(0, s.td);
    show(start, { restore: true });
    return;
  }
  history.replaceState(state(HOME, 0, 0), '', href(HOME));
  cur = HOME; pos = { td: 0, g: 0 }; trail = [HOME];
  if (start !== HOME) go(start); // opened with a link to a page
  else if (mem.tab !== HOME || (mem.stacks[HOME] || []).length > 1) switchTo(mem.tab);
  else show(HOME, { restore: true });
}
