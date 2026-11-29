// Wasser-Zähler / water counter – one tap per glass.
import { db, save } from '../store.js';
import { icon, backBar, ring, DAYS, weekdayIdx, toast } from '../ui.js';
import { L } from '../i18n.js';
import { refresh } from '../router.js';
import { askPermission } from '../logic/reminders.js';
import * as Wt from '../logic/water.js';

const glassWord = n => (n === 1 ? L('glass', 'Glas') : L('glasses', 'Gläser'));

// Small card for home and food tab. Buttons work in place (no page reload).
export function waterCard() {
  const n = Wt.todayGlasses(), goal = Wt.goalGlasses(), ml = Wt.todayMl(), done = ml >= Wt.goalMl();
  const shown = Math.min(Math.max(goal, n), 14);
  return `<div class="card card-tight water-card ${done ? 'is-done' : ''}">
    <div class="row-flex">
      <a class="row-flex grow" href="#/water" style="min-width:0"><div class="row-icon water-ic">${icon('drop')}</div>
        <div class="grow" style="min-width:0"><p class="tiny muted">${L('Water today', 'Wasser heute')}</p>
          <p class="row-title">${L('{a} of {b} glasses', '{a} von {b} Gläsern', { a: n, b: goal })} <span class="muted small">· ${Wt.fmtL(ml)}</span></p></div></a>
      <button class="water-btn" data-water="-1" aria-label="${L('One glass less', 'Ein Glas weniger')}" ${n ? '' : 'disabled'}>${icon('minus', 'ic-sm')}</button>
      <button class="water-btn primary" data-water="1" aria-label="${L('Add a glass', 'Ein Glas dazu')}">${icon('plus', 'ic-sm')}</button>
    </div>
    <div class="glasses" aria-hidden="true">${Array.from({ length: shown }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>
  </div>`;
}

// one listener for all water cards
document.addEventListener('click', e => {
  const b = e.target.closest('.water-card [data-water]');
  if (!b) return;
  e.preventDefault();
  Wt.addGlass(Number(b.dataset.water));
  if (Number(b.dataset.water) > 0) navigator.vibrate?.(30);
  const card = b.closest('.water-card');
  card.outerHTML = waterCard();
});

function chart() {
  const days = Wt.lastDays(7), goal = Wt.goalMl();
  const max = Math.max(goal, ...days.map(d => d.ml));
  return `<div class="water-chart">${days.map((d, i) => `<div class="wc-col">
      <div class="wc-bar"><i class="${d.ml >= goal ? 'full' : ''} ${i === 6 ? 'cur' : ''}" style="height:${Math.round((d.ml / max) * 100)}%"></i>
        <b style="bottom:${Math.round((goal / max) * 100)}%"></b></div>
      <span>${i === 6 ? L('Today', 'Heute') : DAYS[weekdayIdx(d.date)].slice(0, 2)}</span></div>`).join('')}</div>`;
}

export function render() {
  const w = db.water;
  const n = Wt.todayGlasses(), goal = Wt.goalGlasses(), ml = Wt.todayMl(), gml = Wt.goalMl();
  const left = Math.max(0, gml - ml);
  const auto = !w.goalMl;
  const days = Wt.lastDays(7), reached = days.filter(d => d.ml >= gml).length;
  return {
    html: `${backBar('#/home', L('Water', 'Wasser'))}
      <div class="center water-hero">
        ${ring(ml / gml, { size: 190, stroke: 14, label: `<b class="wh-n">${n}<small>/${goal}</small></b>` })}
        <p class="row-title mt">${Wt.fmtL(ml)} ${L('of', 'von')} ${Wt.fmtL(gml)}</p>
        <p class="muted small">${left ? L('{n} more to go', 'Noch {n}', { n: `${Math.ceil(left / Wt.glassMl())} ${glassWord(Math.ceil(left / Wt.glassMl()))}` }) : L('Goal reached – well done! 💧', 'Ziel erreicht – stark! 💧')}</p>
      </div>
      <div class="water-actions">
        <button class="btn btn-ghost" data-w="-1" ${n ? '' : 'disabled'} aria-label="${L('One glass less', 'Ein Glas weniger')}">${icon('minus', 'ic-sm')}</button>
        <button class="btn btn-primary btn-xl grow" data-w="1">${icon('drop', 'ic-sm')} ${L('+1 glass ({m} ml)', '+1 Glas ({m} ml)', { m: Wt.glassMl() })}</button>
      </div>
      <div class="card"><div class="between"><p class="eyebrow">${L('Last 7 days', 'Letzte 7 Tage')}</p><p class="tiny muted">${L('Goal reached {n}×', 'Ziel {n}× erreicht', { n: reached })}</p></div>${chart()}</div>
      <div><p class="eyebrow">${L('Settings', 'Einstellungen')}</p>
      <div class="card stack mt-sm">
        <div><p class="row-title">${L('Daily goal', 'Tagesziel')}</p>
          <div class="row-flex mt-sm"><button class="water-btn" data-goal="-1" aria-label="${L('Less', 'Weniger')}">${icon('minus', 'ic-sm')}</button>
            <p class="grow center num" style="font-size:26px">${Wt.fmtL(gml)}</p>
            <button class="water-btn" data-goal="1" aria-label="${L('More', 'Mehr')}">${icon('plus', 'ic-sm')}</button></div>
          <p class="muted small mt-sm center">${auto
            ? (db.profile.weight ? L('Automatic – based on your weight ({kg} kg)', 'Automatisch – nach deinem Gewicht ({kg} kg)', { kg: db.profile.weight }) : L('Automatic – 2 litres. Add your weight in the profile for a personal goal.', 'Automatisch – 2 Liter. Trag dein Gewicht im Profil ein für ein persönliches Ziel.'))
            : `${L('Set by you', 'Von dir eingestellt')} · <button class="link-btn" data-goal-auto>${L('Back to automatic', 'Zurück auf automatisch')}</button>`}</p></div>
        <div><p class="row-title">${L('Glass size', 'Glasgröße')}</p>
          <div class="seg mt-sm">${Wt.GLASS_SIZES.map(s => `<button class="${Wt.glassMl() === s ? 'on' : ''}" data-glass="${s}">${s} ml</button>`).join('')}</div></div>
      </div></div>
      <div class="card list-card"><label class="row" for="w-remind" style="cursor:pointer">
        <div class="grow"><div class="row-title">${L('Reminder', 'Erinnerung')}</div>
          <div class="row-sub" style="white-space:normal">${L('Every 2 hours between 9:00 and 21:00 – only when you are behind. Works while BUILD UP is open or in the background.', 'Alle 2 Stunden zwischen 9 und 21 Uhr – nur wenn du hinterher bist. Funktioniert, solange BUILD UP offen oder im Hintergrund ist.')}</div></div>
        <span class="switch"><input type="checkbox" id="w-remind" ${w.remind ? 'checked' : ''}><i></i></span></label></div>
      <p class="note">${L('Guide value for healthy adults. Drink more when it is hot or after training. Water, unsweetened tea and spritzers count.', 'Richtwert für gesunde Erwachsene. Bei Hitze und nach dem Training mehr trinken. Wasser, ungesüßter Tee und Schorlen zählen.')}</p>`,
    mount(view) {
      view.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.w) { Wt.addGlass(Number(b.dataset.w)); if (Number(b.dataset.w) > 0) navigator.vibrate?.(30); refresh(); return; }
        if (b.dataset.goal) { w.goalMl = Math.min(5000, Math.max(1000, gml + Number(b.dataset.goal) * 250)); save(); refresh(); return; }
        if (b.matches('[data-goal-auto]')) { w.goalMl = null; save(); refresh(); return; }
        if (b.dataset.glass) { w.glass = Number(b.dataset.glass); save(); refresh(); }
      });
      view.querySelector('#w-remind').addEventListener('change', async e => {
        w.remind = e.target.checked;
        if (w.remind && !db.reminders.notify) {
          const res = await askPermission();
          if (res === 'granted') db.reminders.notify = true;
        }
        save();
        toast(w.remind ? L('Water reminder on.', 'Wasser-Erinnerung an.') : L('Water reminder off.', 'Wasser-Erinnerung aus.'));
      });
    },
  };
}
