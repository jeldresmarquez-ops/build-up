// 30-day challenge: one exercise every day, a little more each day. Can be ended at any time.
import { db, save } from '../store.js';
import { dayKey } from '../ui.js';

export const DAYS_TOTAL = 30;

// start amount and daily increase per experience level (b / i / a)
export const CHALLENGES = {
  pushup: { base: { b: 5, i: 10, a: 20 }, step: { b: 1, i: 1, a: 2 } },
  squat: { base: { b: 10, i: 20, a: 30 }, step: { b: 1, i: 2, a: 2 } },
  plank: { base: { b: 20, i: 30, a: 45 }, step: { b: 3, i: 4, a: 5 } },
  crunch: { base: { b: 10, i: 15, a: 25 }, step: { b: 1, i: 2, a: 2 } },
};

const level = () => ({ beginner: 'b', intermediate: 'i', advanced: 'a' }[db.profile.experience] || 'b');
const noon = k => new Date(k + 'T12:00:00').getTime();

export function plan(exId) {
  const c = CHALLENGES[exId], lv = level();
  return { base: c.base[lv], step: c.step[lv] };
}

export const active = () => db.challenge || null;
export const targetOn = (c, n) => c.base + c.step * (n - 1);
// 1 on the start day, 2 the next day, …
export const dayNo = (c, now = Date.now()) => Math.round((noon(dayKey(now)) - noon(c.start)) / 86400000) + 1;
export const finished = c => dayNo(c) > DAYS_TOTAL || c.done.length >= DAYS_TOTAL;
export const doneOn = (c, n) => c.done.includes(n);

export function start(exId) {
  db.challenge = { exId, start: dayKey(Date.now()), ...plan(exId), done: [] };
  save();
}

export function toggle(n) {
  const c = active();
  if (!c || n < 1 || n > Math.min(DAYS_TOTAL, dayNo(c))) return;
  c.done = doneOn(c, n) ? c.done.filter(x => x !== n) : [...c.done, n].sort((a, b) => a - b);
  save();
}

export function end() {
  db.challenge = null;
  save();
}
