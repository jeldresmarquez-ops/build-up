// Small progress cards used on several screens.
import { db } from '../store.js';
import { esc, emo } from '../ui.js';
import { L } from '../i18n.js';
import { levelInfo, backupDue } from '../logic/milestones.js';
import { records } from '../logic/stats.js';

export const progressBar = (pct, label = '') => `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct * 100)}"${label ? ` aria-label="${esc(label)}"` : ''}><i style="width:${Math.max(0, Math.min(1, pct)) * 100}%"></i></div>`;

export function levelCard(href = '#/progress') {
  const lv = levelInfo();
  return `<a class="card level-card" href="${href}">
    <div class="between"><p class="eyebrow">${L('Level {n}', 'Level {n}', { n: lv.level })} · ${esc(lv.name)}</p>
      <p class="tiny muted">${L('{n} workouts', '{n} Trainings', { n: lv.sessions })}</p></div>
    <div class="mt-sm">${progressBar(lv.pct, L('Progress to next level', 'Fortschritt zum nächsten Level'))}</div>
    <p class="small muted mt-sm">${lv.max ? L('Highest level reached. Respect. 🏆', 'Höchstes Level erreicht. Respekt. 🏆')
      : lv.left === 1 ? L('1 more workout to level {n} “{name}”', 'Noch 1 Training bis Level {n} „{name}“', { n: lv.level + 1, name: esc(lv.nextName) })
      : L('{k} more workouts to level {n} “{name}”', 'Noch {k} Trainings bis Level {n} „{name}“', { k: lv.left, n: lv.level + 1, name: esc(lv.nextName) })}</p></a>`;
}

// "Secure your progress": only real numbers, only when a milestone was reached, easy to postpone.
export function backupCard() {
  const due = backupDue();
  if (!due) return '';
  const recs = records().length;
  return `<div class="card accent backup-card">
    <p class="eyebrow">${emo('🔒')} ${L('Secure your progress', 'Sichere deinen Fortschritt')}</p>
    <p class="row-title mt-sm">${recs
      ? L('Your {n} workouts and {r} records are only stored on this phone.', 'Deine {n} Trainings und {r} Rekorde sind nur auf diesem Handy gespeichert.', { n: due.sessions, r: recs })
      : L('Your {n} workouts are only stored on this phone.', 'Deine {n} Trainings sind nur auf diesem Handy gespeichert.', { n: due.sessions })}</p>
    <p class="small muted mt-sm">${L('If the browser data is deleted, they are gone. A backup file takes two seconds.', 'Werden die Browser-Daten gelöscht, sind sie weg. Eine Backup-Datei dauert zwei Sekunden.')}</p>
    <div class="row-flex mt"><button class="btn btn-primary btn-sm" data-backup>${L('Save backup', 'Backup speichern')}</button>
      <button class="link-btn" data-backup-later="${due.step}">${L('Later', 'Später')}</button></div></div>`;
}
