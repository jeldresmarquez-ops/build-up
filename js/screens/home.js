import { db } from '../store.js';
import { esc, icon, logo, greeting, ring, fmtMin, fmtDate } from '../ui.js';
import { L } from '../i18n.js';
import { todayRecommendation, buildWorkout, nameOf, activeSick, sickDaysLeft } from '../logic/plan.js';
import { dailyQuote } from '../logic/quotes.js';
import { EX } from '../data/exercises.js';
import { EXPERIENCE, label } from '../data/options.js';
import { startSession } from '../logic/session.js';
import { go, refresh } from '../router.js';
import { confirmEndSick } from './sick.js';
import { challengeRow, confirmEndChallenge } from './challenge.js';
import { backupCard } from './cards.js';
import { exportBackup, snoozeBackup, weekGoal, levelInfo } from '../logic/milestones.js';
import * as Wt from '../logic/water.js';
import * as Ch from '../logic/challenge.js';

function todayCard() {
  if (db.session) {
    const s = db.session;
    return `<div class="card hero">
      <div><p class="eyebrow">${L('In progress', 'Läuft gerade')}</p><h2 class="h1 mt-sm">${esc(nameOf(s))}</h2>
        <div class="hero-meta"><span>${icon('workout')}${EX[s.items[s.ex].exId].name}</span><span>${L('Exercise {a} of {b}', 'Übung {a} von {b}', { a: s.ex + 1, b: s.items.length })}</span></div></div>
      <a class="btn btn-primary btn-block mt" href="#/session">${icon('play', 'ic-sm')} ${L('Continue workout', 'Training fortsetzen')}</a></div>`;
  }
  const r = todayRecommendation();
  if (r.kind === 'done') {
    return `<div class="card hero">
      <div><p class="eyebrow">${L('Today', 'Heute')}</p><h2 class="h1 mt-sm">${L('Done.<br>Well built.', 'Geschafft.<br>Stark gebaut.')}</h2>
      <div class="hero-meta"><span>${icon('check')}${esc(nameOf(r.entry))}</span><span>${icon('clock')}${fmtMin(r.entry.dur)}</span></div></div>
      <p class="muted small mt">${L('Recovery starts now. Eat well, sleep well.', 'Jetzt beginnt die Erholung. Gut essen, gut schlafen.')}</p></div>`;
  }
  if (r.kind === 'sickrest') {
    return `<div class="card hero">
      <div><p class="eyebrow">${L('Sick mode', 'Krank-Modus')}</p><h2 class="h1 mt-sm">${L('Rest &amp;<br>get well', 'Ruhe &amp;<br>gesund werden')}</h2>
      <p class="muted small mt-sm">${esc(r.note)}</p></div>
      <div class="row-flex mt"><a class="btn btn-ghost grow" href="#/sick">${L('Open', 'Öffnen')}</a>
        <button class="btn btn-outline grow" data-end-sick>${L('End sick mode', 'Krank-Modus beenden')}</button></div></div>`;
  }
  const w = buildWorkout(r.cat, db.profile, r.minutes);
  const lbl = r.kind === 'sick' ? L('Sick mode', 'Krank-Modus') : r.kind === 'rest' ? L('Rest day', 'Ruhetag') : r.kind === 'recover' ? L('Recovery', 'Erholung') : L('Today’s workout', 'Heutiges Training');
  const title = r.kind === 'rest' ? L('Rest &amp;<br>recover', 'Ruhen &amp;<br>erholen') : esc(w.name);
  return `<div class="card hero">
    <div><p class="eyebrow">${lbl}</p><h2 class="h1 mt-sm">${title}</h2>
      ${r.kind === 'rest'
        ? `<p class="muted small mt-sm">${esc(r.note)}</p><div class="hero-meta"><span>${L('Optional', 'Optional')}: ${esc(w.name)} · ${fmtMin(w.seconds)}</span></div>`
        : `<div class="hero-meta"><span>${icon('clock')}${fmtMin(w.seconds)}</span><span>${icon('workout')}${L('{n} exercises', '{n} Übungen', { n: w.items.length })}</span><span>${icon('bolt')}${label(EXPERIENCE, w.level)}</span></div>
           ${r.note ? `<p class="muted small mt-sm">${esc(r.note)}</p>` : ''}`}
    </div>
    <div class="row-flex mt">
      ${r.kind === 'rest'
        ? `<a class="btn btn-outline grow" href="#/workout/c/${w.cat}?m=${r.minutes}">${L('Light session', 'Lockere Einheit')}</a>`
        : `<button class="btn btn-primary grow" data-start="${w.cat}" data-min="${r.minutes}">${icon('play', 'ic-sm')} ${L('Start workout', 'Training starten')}</button>
           <a class="btn btn-ghost" href="#/workout/c/${w.cat}?m=${r.minutes}">${L('Details', 'Details')}</a>`}
    </div></div>`;
}

// only shown while sick mode is on (the entry point lives in the Training tab)
function sickRow() {
  if (!activeSick()) return '';
  const n = sickDaysLeft();
  return `<div class="card card-tight row-flex is-on">
    <a class="row-flex grow" href="#/sick" style="min-width:0"><div class="row-icon">${icon('shield')}</div>
    <div class="grow"><p class="tiny muted">${L('Sick mode active', 'Krank-Modus aktiv')}</p>
      <p class="row-title">${n ? L('{n} days left', 'Noch {n} Tage', { n }) : L('Feeling better?', 'Geht’s dir besser?')}</p></div></a>
    <button class="btn btn-ghost btn-sm" data-end-sick>${L('End', 'Beenden')}</button></div>`;
}

// only while today's challenge day is still open
function challengeToday() {
  const c = Ch.active();
  if (!c || Ch.finished(c)) return '';
  const n = Ch.dayNo(c);
  if (n < 1 || n > Ch.DAYS_TOTAL || Ch.doneOn(c, n)) return '';
  return challengeRow();
}

// three small rings: week · water · level
function ringStrip() {
  const wg = weekGoal(), lv = levelInfo();
  const wn = Wt.todayGlasses(), wgoal = Wt.goalGlasses();
  const sub = (left, done) => (left ? L('{n} to go', 'noch {n}', { n: left }) : done);
  return `<div class="ring-strip">
    <a class="rs" href="#/progress" aria-label="${L('Week: {a} of {b} workouts', 'Woche: {a} von {b} Trainings', { a: wg.done, b: wg.target })}">
      ${ring(wg.done / wg.target, { size: 66, stroke: 6, key: 'week', label: `<i class="rl">${wg.done}<small>/${wg.target}</small></i>` })}
      <b>${L('Week', 'Woche')}</b><span>${sub(wg.left, L('goal ✓', 'Ziel ✓'))}</span></a>
    <div class="rs">
      <a href="#/water" class="rs-link" aria-label="${L('Water: {a} of {b} glasses', 'Wasser: {a} von {b} Gläsern', { a: wn, b: wgoal })}">
        ${ring(Wt.todayMl() / Wt.goalMl(), { size: 66, stroke: 6, key: 'water', label: `<i class="rl">${wn}<small>/${wgoal}</small></i>` })}
        <b>${L('Water', 'Wasser')}</b></a>
      <button class="rs-add" data-glass aria-label="${L('Add one glass of water', 'Ein Glas Wasser hinzufügen')}">${icon('plus', 'ic-sm')} ${L('Glass', 'Glas')}</button></div>
    <a class="rs" href="#/progress" aria-label="${L('Level {n}, {k} workouts to the next level', 'Level {n}, noch {k} Trainings bis zum nächsten Level', { n: lv.level, k: lv.left })}">
      ${ring(lv.pct, { size: 66, stroke: 6, key: 'level', label: `<i class="rl"><small>L</small>${lv.level}</i>` })}
      <b>${L('Level', 'Level')}</b><span>${sub(lv.left, L('max ✓', 'max ✓'))}</span></a>
  </div>`;
}

export function render() {
  const p = db.profile;
  const q = dailyQuote();

  const html = `
    <div class="app-head">${logo('sm')}<a class="avatar" href="#/profile" aria-label="${L('Profile', 'Profil')}">${esc((p.name || 'A')[0].toUpperCase())}</a></div>
    <div><p class="eyebrow">${fmtDate(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <h1 class="greet mt-sm">${esc(greeting(p.name))}</h1></div>
    ${todayCard()}
    ${ringStrip()}
    ${sickRow()}
    ${challengeToday()}
    ${backupCard()}
    <a class="card quote-card" href="#/motivation"><p class="eyebrow">${L('Daily motivation', 'Tägliche Motivation')}</p><p>${esc(q.text)}</p></a>`;

  return {
    html,
    mount(view) {
      view.addEventListener('click', async e => {
        if (e.target.closest('[data-glass]')) { Wt.addGlass(1); navigator.vibrate?.(20); refresh(); return; }
        if (e.target.closest('[data-end-sick]')) { if (await confirmEndSick()) refresh(); return; }
        if (e.target.closest('[data-end-challenge]')) { if (await confirmEndChallenge()) refresh(); return; }
        if (e.target.closest('[data-backup]')) { exportBackup(); refresh(); return; }
        const later = e.target.closest('[data-backup-later]');
        if (later) { snoozeBackup(Number(later.dataset.backupLater)); refresh(); return; }
        const b = e.target.closest('[data-start]');
        if (!b) return;
        startSession(buildWorkout(b.dataset.start, db.profile, Number(b.dataset.min) || undefined));
        go('session');
      });
    },
  };
}
