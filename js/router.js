let renderer = () => {};
let navigator = null;
export const setRenderer = fn => { renderer = fn; };
// the tab navigation (js/nav.js) takes over once the app shell is running
export const setNavigator = fn => { navigator = fn; };
export const go = path => {
  if (navigator) return navigator(path);
  const target = '#/' + path;
  if (location.hash === target) renderer({});
  else location.hash = target;
};
// Re-render the current screen without resetting scroll or replaying the entry animation.
export const refresh = () => renderer({ soft: true });
export const currentPath = () => location.hash.replace(/^#\/?/, '') || 'home';
