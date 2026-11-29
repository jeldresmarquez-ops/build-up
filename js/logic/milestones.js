// Things the user builds up over time – levels, weekly goal, profile, backups.
// Everything here is computed from the user's real data; nothing is made up.
import { db, save } from '../store.js';
import { L } from '../i18n.js';
import { totals, weekCount, weekStreak, records } from './stats.js';
import { download, toast } from '../ui.js';

// ---------- levels: one step per real completed workout ----------
const THRESHOLDS = [0, 3, 7, 12, 20, 30, 45, 65, 90, 120, 160, 210, 270];
const NAMES = () => [
  L('Starter', 'Starter'), L('Beginner', 'Einsteiger'), L('Sticking with it', 'Dranbleiber'), L('Climber', 'Aufsteiger'),
  L('Doer', 'Macher'), L('Strong', 'Stark'), L('Athlete', 'Athlet'), L('Machine', 'Maschine'), L('Iron will', 'Eiserner Wille'),
  L('Elite', 'Elite'), L('Champion', 'Champion'), L('Legend', 'Legende'), L('BUILD UP master', 'BUILD UP Meister'),
];

export function levelInfo(sessions = totals().sessions) {
  let i = 0;
  while (i < THRESHOLDS.length - 1 && sessions >= THRESHOLDS[i + 1]) i++;
  const from = THRESHOLDS[i], to = THRESHOLDS[i + 1];
  const max = to == null;
  return {
    level: i + 1, name: NAMES()[i], sessions, max,
    left: max ? 0 : to - sessions,
    pct: max ? 1 : (sessions - from) / (to - from),
    nextName: max ? null : NAMES()[i + 1],
  };
}

// ---------- weekly goal ----------
export function weekGoal() {
  const target = Math.max(1, db.planDays.length);
  const done = weekCount(0);
  return { done, target, left: Math.max(0, target - done), reached: done >= target };
}

// ---------- profile: what is filled in, what could still be added ----------
export function profileSteps() {
  const p = db.profile;
  const steps = [
    { done: !!p.name, label: L('Name', 'Name'), href: '#/profile/edit' },
    { done: !!p.planName, label: L('Name your plan', 'Plan benennen'), href: '#/profile/edit' },
    { done: p.goals.length > 0, label: L('Goals', 'Ziele'), href: '#/profile/edit' },
    { done: p.preferred.length > 0, label: L('Favourite exercises', 'Lieblingsübungen'), href: '#/profile/edit' },
    { done: !!p.weight, label: L('Weight (for your water goal)', 'Gewicht (für dein Wasserziel)'), href: '#/profile/edit' },
    { done: !!db.reminders.enabled, label: L('Reminders', 'Erinnerungen'), href: '#/settings/reminders' },
  ];
  const done = steps.filter(s => s.done).length;
  return { steps, done, total: steps.length, pct: done / steps.length, open: steps.filter(s => !s.done) };
}

// ---------- what the user built (IKEA effect – shown back to them) ----------
export function built() {
  const t = totals();
  return {
    sessions: t.sessions,
    minutes: Math.round(t.seconds / 60),
    records: records().length,
    streak: weekStreak(),
    favourites: (db.favExercises || []).length,
    gear: (db.equipment?.items || []).length,
  };
}

// ---------- backups: data only lives on this phone ----------
const BACKUP_AT = [3, 10, 25, 50, 100, 150, 200, 300];
export function backupDue() {
  const n = totals().sessions;
  const last = db.backup?.atSessions || 0;
  const step = [...BACKUP_AT].reverse().find(x => n >= x) || 0;
  if (!step || last >= step) return null;
  if (db.backup?.snoozedAt === step) return null;
  return { sessions: n, step };
}
export function exportBackup() {
  download(`buildup-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(db, null, 2));
  db.backup = { ...(db.backup || {}), atSessions: totals().sessions, at: Date.now() };
  save();
  toast(L('Backup saved. Keep the file somewhere safe. ✅', 'Backup gespeichert. Bewahre die Datei gut auf. ✅'));
}
export function snoozeBackup(step) {
  db.backup = { ...(db.backup || {}), snoozedAt: step };
  save();
}

// ---------- small celebration: pop animation + light vibration ----------
export function celebrate(el) {
  if (navigator.userActivation?.isActive !== false) try { navigator.vibrate?.([12, 40, 18]); } catch { /* not supported */ }
  if (!el) return;
  el.classList.remove('celebrate'); void el.offsetWidth; el.classList.add('celebrate');
}
