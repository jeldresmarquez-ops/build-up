// Water counter: one tap per glass, a daily goal and an optional reminder while the app is open.
import { db, save } from '../store.js';
import { dayKey, toast } from '../ui.js';
import { L } from '../i18n.js';
import { notificationsSupported } from './reminders.js';

export const GLASS_SIZES = [200, 250, 330, 500];

export const W = () => db.water;
export const glassMl = () => W().glass || 250;
// automatic goal: about 35 ml per kg body weight, otherwise 2 litres
export const autoGoalMl = () => (db.profile.weight ? Math.min(4000, Math.max(1500, Math.round((db.profile.weight * 35) / 250) * 250)) : 2000);
export const goalMl = () => W().goalMl || autoGoalMl();
export const goalGlasses = () => Math.max(1, Math.round(goalMl() / glassMl()));

export const mlOn = k => W().days[k] || 0;
export const todayMl = () => mlOn(dayKey(Date.now()));
export const todayGlasses = () => Math.round(todayMl() / glassMl());

export const fmtL = ml => `${(ml / 1000).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 })} L`;

export function addGlass(dir = 1) {
  const k = dayKey(Date.now());
  const before = mlOn(k);
  const next = Math.max(0, before + dir * glassMl());
  W().days[k] = next;
  if (dir > 0) W().lastDrink = Date.now();
  // keep only the last 60 days
  const keys = Object.keys(W().days).sort();
  keys.slice(0, Math.max(0, keys.length - 60)).forEach(x => delete W().days[x]);
  save();
  if (dir > 0 && before < goalMl() && next >= goalMl()) toast(L('Daily water goal reached! 💧', 'Tagesziel erreicht! 💧'));
}

export function lastDays(n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (n - 1 - i));
    return { key: dayKey(d), date: d, ml: mlOn(dayKey(d)) };
  });
}

// ---------- reminder: 9:00–21:00, at most every 2 hours, only if you're behind ----------
const START = 9, END = 21;
async function notify(body) {
  if (db.reminders.notify && notificationsSupported() && Notification.permission === 'granted') {
    try {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification('BUILD UP', { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'buildup-water' });
      return;
    } catch { /* fall back to in-app */ }
  }
  toast(body);
}

function check() {
  const w = W();
  if (!w.remind) return;
  const now = new Date(), h = now.getHours() + now.getMinutes() / 60;
  if (h < START || h >= END) return;
  const since = Date.now() - Math.max(w.lastDrink || 0, w.lastRemind || 0);
  if (since < 2 * 3600e3) return;
  const expected = goalMl() * Math.min(1, (h - START) / (END - START));
  if (todayMl() >= expected || todayMl() >= goalMl()) return;
  w.lastRemind = Date.now(); save();
  notify(L('Time for a glass of water 💧', 'Zeit für ein Glas Wasser 💧'));
}

export function startWaterLoop() {
  setTimeout(check, 5000);
  setInterval(check, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
}
