import { db } from '../store.js';
import { esc, icon, emo, backBar, ring, fmtMin, fmtDate, relDay, confirmDialog, DAYS } from '../ui.js';
import { L } from '../i18n.js';
import { nameOf } from '../logic/plan.js';
import * as St from '../logic/stats.js';
import { EX } from '../data/exercises.js';
import { deleteEntry } from '../logic/session.js';
import { refresh } from '../router.js';
import { levelCard } from './cards.js';

let period = 7;
let monthOffset = 0;

// Month grid like an activity chart: each training day fills in your colour (3 shades by minutes).
function monthCalendar() {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // Monday first
  const mins = {};
  for (const h of db.history) {
    const d = new Date(h.start);
    if (d.getFullYear() === first.getFullYear() && d.getMonth() === first.getMonth()) mins[d.getDate()] = (mins[d.getDate()] || 0) + (h.dur || 0) / 60;
  }
  const count = db.history.filter(h => { const d = new Date(h.start); return d.getFullYear() === first.getFullYear() && d.getMonth() === first.getMonth(); }).length;
  const lvl = m => (!m ? 0 : m < 15 ? 1 : m < 30 ? 2 : 3);
  const today = now.getMonth() === first.getMonth() && now.getFullYear() === first.getFullYear() ? now.getDate() : 0;
  const title = first.toLocaleDateString(L('en-GB', 'de-DE'), { month: 'long', year: 'numeric' });
  const cells = [...Array(lead).fill('<span class="mc-cell pad"></span>'),
    ...Array.from({ length: days }, (_, i) => {
      const d = i + 1, m = Math.round(mins[d] || 0), future = today && d > today || monthOffset > 0;
      const label = m ? L('{d}: trained {m} min', '{d}.: {m} Min. trainiert', { d, m }) : L('{d}: no workout', '{d}.: kein Training', { d });
      return `<span class="mc-cell lv${lvl(m)}${d === today ? ' today' : ''}${future ? ' future' : ''}" style="--i:${i}" role="img" aria-label="${label}">${d}</span>`;
    })];
  return `<div class="card month-cal">
    <div class="between"><div><p class="eyebrow">${L('Training calendar', 'Trainings-Kalender')}</p><p class="h3 mt-sm" style="text-transform:capitalize">${title}</p></div>
      <div class="row-flex" style="gap:0"><button class="icon-btn" data-month="-1" aria-label="${L('Previous month', 'Vorheriger Monat')}">${icon('left', 'ic-sm')}</button>
        <button class="icon-btn" data-month="1" aria-label="${L('Next month', 'Nächster Monat')}" ${monthOffset >= 0 ? 'disabled style="opacity:.3"' : ''}>${icon('right', 'ic-sm')}</button></div></div>
    <div class="mc-head mt" aria-hidden="true">${DAYS.map(d => `<span>${d.slice(0, 2)}</span>`).join('')}</div>
    <div class="mc-grid mt-sm">${cells.join('')}</div>
    <div class="between mt"><p class="tiny muted">${count === 1 ? L('1 workout this month', '1 Training in diesem Monat') : L('{n} workouts this month', '{n} Trainings in diesem Monat', { n: count })}</p>
      <p class="mc-legend tiny muted" aria-hidden="true">${L('less', 'weniger')} <i class="lv0"></i><i class="lv1"></i><i class="lv2"></i><i class="lv3"></i> ${L('more', 'mehr')}</p></div></div>`;
}

function barChart(series, target) {
  const W = 320, H = 150, pad = 22, bw = (W - 8) / series.length;
  const max = Math.max(target, ...series.map(s => s.sessions), 1);
  const y = v => H - pad - (v / max) * (H - pad - 12);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${L('Workouts per week', 'Trainings pro Woche')}">
    <line x1="0" x2="${W}" y1="${y(target)}" y2="${y(target)}" stroke="var(--line2)" stroke-dasharray="3 4"/>
    <text x="${W}" y="${y(target) - 5}" text-anchor="end">${L('goal', 'Ziel')} ${target}</text>
    ${series.map((s, i) => {
      const h = Math.max(2, H - pad - y(s.sessions));
      const x = 4 + i * bw + bw * 0.22;
      const cur = i === series.length - 1;
      return `<rect class="cb" style="--i:${i}" x="${x}" y="${H - pad - h}" width="${bw * 0.56}" height="${h}" rx="4" fill="${cur ? 'var(--accent)' : s.sessions >= target ? 'var(--text)' : 'var(--bar)'}"/>
        ${s.sessions ? `<text x="${x + bw * 0.28}" y="${H - pad - h - 5}" text-anchor="middle" style="fill:var(--muted)">${s.sessions}</text>` : ''}
        <text x="${x + bw * 0.28}" y="${H - 6}" text-anchor="middle">${s.start.getDate()}.${s.start.getMonth() + 1}</text>`;
    }).join('')}</svg>`;
}

const delta = (a, b) => {
  if (!b && !a) return '<span class="delta down">–</span>';
  if (!b) return `<span class="delta up">${L('new', 'neu')}</span>`;
  const d = a - b;
  return `<span class="delta ${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '+' : '−'}${Math.abs(d)}</span>`;
};

export function render() {
  const t = St.totals();
  const target = Math.max(1, db.planDays.length);
  const cons = St.consistency(4);
  const { cur, prev } = St.compare(period);
  const recs = St.records();
  const series = St.weeklySeries(8);

  if (!t.sessions) {
    return {
      html: `<h1 class="h1">${L('Progress', 'Fortschritt')}</h1>
        <div class="card empty mt">${icon('chart')}<b>${L('Your progress starts with one workout', 'Dein Fortschritt beginnt mit einem Training')} ${emo('🌱')}</b>${L('Complete a session and your consistency, records and weekly activity appear here.', 'Schließe ein Training ab, dann erscheinen hier Beständigkeit, Rekorde und Wochenaktivität.')}</div>
        <a class="btn btn-primary btn-block" href="#/workout">${L('Choose a workout', 'Training auswählen')}</a>`,
    };
  }

  const consText = cons >= .8 ? L('Strong rhythm. Keep it going.', 'Starker Rhythmus. Bleib dran.')
    : cons >= .5 ? L('Solid base. One more session a week makes a difference.', 'Solide Basis. Ein Training mehr pro Woche macht den Unterschied.')
    : L('Every session counts. Start with the next one.', 'Jedes Training zählt. Fang mit dem nächsten an.');

  return {
    html: `<h1 class="h1">${L('Progress', 'Fortschritt')}</h1>
      ${levelCard('#/history')}
      <div class="stat-row">
        <div class="stat"><div class="num">${t.sessions}</div><div class="tiny">${L('Workouts', 'Trainings')}</div></div>
        <div class="stat"><div class="num">${Math.round(t.seconds / 60)}</div><div class="tiny">${L('Minutes', 'Minuten')}</div></div>
        <div class="stat"><div class="num">${St.weekStreak()}</div><div class="tiny">${L('Week streak', 'Wochen in Folge')}</div></div>
      </div>
      ${monthCalendar()}
      <div class="card between">
        <div><p class="eyebrow">${L('Consistency · 4 weeks', 'Beständigkeit · 4 Wochen')}</p><p class="h2 mt-sm">${L('{p}% of plan', '{p}% vom Plan', { p: Math.round(cons * 100) })}</p>
          <p class="muted small mt-sm">${consText}</p></div>
        ${ring(cons, { size: 76, stroke: 7, label: `${Math.round(cons * 100)}` })}</div>
      <div class="card"><div class="between"><p class="eyebrow">${L('Weekly activity', 'Wochenaktivität')}</p><span class="tiny muted">${L('last 8 weeks', 'letzte 8 Wochen')}</span></div>
        <div class="mt">${barChart(series, target)}</div></div>
      <div><div class="section-title"><h3 class="h3">${L('Compare', 'Vergleich')}</h3></div>
        <div class="seg">${[7, 30, 90].map(d => `<button class="${period === d ? 'on' : ''}" data-p="${d}">${L('{d} days', '{d} Tage', { d })}</button>`).join('')}</div>
        <div class="card list-card mt-sm">
          <div class="row"><div class="grow"><div class="row-title">${L('Workouts', 'Trainings')}</div><div class="row-sub">${L('previous {d} days: {v}', 'vorherige {d} Tage: {v}', { d: period, v: prev.sessions })}</div></div><span class="num" style="font-size:22px">${cur.sessions}</span>${delta(cur.sessions, prev.sessions)}</div>
          <div class="row"><div class="grow"><div class="row-title">${L('Training time', 'Trainingszeit')}</div><div class="row-sub">${L('previous: {v}', 'vorher: {v}', { v: fmtMin(prev.seconds) })}</div></div><span class="num" style="font-size:22px">${Math.round(cur.seconds / 60)}<span class="small muted"> min</span></span>${delta(Math.round(cur.seconds / 60), Math.round(prev.seconds / 60))}</div>
          <div class="row"><div class="grow"><div class="row-title">${L('Sets completed', 'Geschaffte Sätze')}</div><div class="row-sub">${L('previous: {v}', 'vorher: {v}', { v: prev.sets })}</div></div><span class="num" style="font-size:22px">${cur.sets}</span>${delta(cur.sets, prev.sets)}</div>
        </div></div>
      <div><div class="section-title"><h3 class="h3">${L('Personal records', 'Persönliche Rekorde')}</h3></div>
        ${recs.length ? `<div class="medals">${recs.map((r, i) => `<a class="card medal-card" href="#/exercises/${r.exId}" style="--i:${i}">
            <div class="medal" aria-hidden="true">${icon('star')}</div>
            <p class="num medal-val">${St.unit(r.exId, r.best)}</p>
            <p class="medal-name">${EX[r.exId].name}</p>
            <p class="tiny muted">${r.best > r.first ? L('+{d} since the start', '+{d} seit dem Start', { d: St.unit(r.exId, r.best - r.first) }) : L('{n} sessions', '{n} Trainings', { n: r.sessions })} · ${relDay(r.bestAt)}</p></a>`).join('')}</div>`
          : `<p class="muted small">${L('Records appear after your first tracked workout.', 'Rekorde erscheinen nach deinem ersten erfassten Training.')}</p>`}</div>
      <a class="btn btn-ghost btn-block" href="#/history">${icon('history', 'ic-sm')} ${L('Workout history', 'Trainingsverlauf')}</a>
      <p class="note center">${L('BUILD UP compares you only with yourself.', 'BUILD UP vergleicht dich nur mit dir selbst.')}</p>`,
    mount(view) {
      view.addEventListener('click', e => {
        const b = e.target.closest('[data-p]');
        if (b) { period = Number(b.dataset.p); refresh(); return; }
        const m = e.target.closest('[data-month]');
        if (m && !m.disabled) { monthOffset = Math.min(0, monthOffset + Number(m.dataset.month)); refresh(); }
      });
    },
  };
}

export function history() {
  const list = [...db.history].reverse();
  if (!list.length) {
    return { html: `${backBar('#/progress', L('History', 'Verlauf'))}<div class="card empty mt">${icon('history')}<b>${L('No workouts yet', 'Noch keine Trainings')} ${emo('📭')}</b>${L('Your completed sessions will appear here.', 'Deine abgeschlossenen Trainings erscheinen hier.')}</div>
      <a class="btn btn-primary btn-block" href="#/workout">${L('Start training', 'Training starten')}</a>` };
  }
  const groups = {};
  for (const h of list) {
    const k = fmtDate(h.start, { month: 'long', year: 'numeric' });
    (groups[k] = groups[k] || []).push(h);
  }
  return {
    html: `${backBar('#/progress', L('History', 'Verlauf'))}
      ${Object.entries(groups).map(([m, hs]) => `<div><p class="eyebrow">${m}</p><div class="card list-card mt-sm">${hs.map(h => `
        <details class="row" style="display:block">
          <summary class="row-flex" style="list-style:none;cursor:pointer">
            <div class="row-icon">${icon('check')}</div>
            <div class="grow"><div class="row-title">${esc(nameOf(h))}</div><div class="row-sub">${fmtDate(h.start)} · ${fmtMin(h.dur)} · ${L('{n} sets', '{n} Sätze', { n: h.sets })}${h.manual ? ' · ' + L('marked', 'markiert') : ''}</div></div>
          </summary>
          <div style="padding:10px 0 0 54px">
            ${h.items.length ? h.items.map(it => `<p class="small"><b style="font-weight:500">${EX[it.exId]?.name || it.exId}</b> <span class="muted">${it.done.map(d => St.unit(it.exId, d, it.mode)).join(' · ')}</span></p>`).join('') : `<p class="small muted">${L('Marked as completed without tracking.', 'Ohne Erfassung als erledigt markiert.')}</p>`}
            <button class="link-btn text-danger" data-del="${h.id}">${L('Remove', 'Entfernen')}</button>
          </div></details>`).join('')}</div></div>`).join('')}`,
    mount(view) {
      view.addEventListener('click', async e => {
        const b = e.target.closest('[data-del]');
        if (!b) return;
        if (await confirmDialog({ title: L('Remove this workout?', 'Dieses Training entfernen?'), text: L('This changes your progress and records.', 'Das ändert deinen Fortschritt und deine Rekorde.'), confirm: L('Remove', 'Entfernen'), danger: true })) {
          deleteEntry(b.dataset.del); refresh();
        }
      });
    },
  };
}
