// Wasser-Zähler / water counter – one tap per glass.
import { db, save } from '../store.js';
import { icon, backBar, ring, DAYS, weekdayIdx, toast, sheet, esc } from '../ui.js';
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
          <p class="row-title">${L('{a} of {b} glasses', '{a} von {b} Gläsern', { a: n, b: goal })} <span class="muted small">· ${Wt.fmtL(ml)}${Wt.todayOtherMl() ? ` · +${Wt.fmtL(Wt.todayOtherMl())} ${L('other', 'andere')}` : ''}</span></p></div></a>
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

// ---------- other drinks ----------
const DRINK_ML = [200, 250, 330, 500, 1000];
const COMMON = () => [L('Coffee', 'Kaffee'), L('Tea', 'Tee'), L('Juice', 'Saft'), 'Cola', L('Milk', 'Milch'), L('Spritzer', 'Schorle')];
const nutri = d => {
  const parts = [];
  const s = Wt.per(d, 'sugar100'), k = Wt.per(d, 'kcal100');
  if (s != null) parts.push(L('{n} g sugar', '{n} g Zucker', { n: s }));
  if (k != null) parts.push(`${k} kcal`);
  return parts.join(' · ');
};

function drinksSection() {
  const list = Wt.todayDrinks(), other = Wt.todayOtherMl(), water = Wt.todayMl();
  const recent = db.water.recent || [];
  return `<div><div class="between"><p class="eyebrow">${L('Other drinks today', 'Andere Getränke heute')}</p>${other ? `<p class="tiny muted">${Wt.fmtL(other)}</p>` : ''}</div>
    <div class="card list-card mt-sm">
      ${list.map(d => `<div class="row"><div class="row-icon">${icon('drink')}</div>
        <div class="grow" style="min-width:0"><div class="row-title">${esc(d.name)}</div>
          <div class="row-sub">${d.ml} ml${nutri(d) ? ` · ${nutri(d)}` : ''}</div></div>
        <button class="icon-btn" data-del-drink="${d.id}" aria-label="${L('Remove', 'Entfernen')}">${icon('trash', 'ic-sm')}</button></div>`).join('')}
      <button class="row" data-add-drink><div class="row-icon">${icon('plus')}</div>
        <div class="grow"><div class="row-title">${L('Add another drink', 'Anderes Getränk hinzufügen')}</div>
          <div class="row-sub">${L('Type it in or scan the barcode', 'Eintippen oder Barcode scannen')}</div></div>${icon('right', 'chev')}</button>
    </div>
    ${recent.length ? `<div class="chips mt-sm">${recent.slice(0, 5).map((r, i) => `<button class="chip" data-again="${i}">＋ ${esc(r.name)} · ${r.ml} ml</button>`).join('')}</div>` : ''}
    ${other ? `<p class="note mt-sm">${L('Total today: {t} (water {w} + other drinks {o}). Your daily goal counts water only.', 'Insgesamt heute: {t} (Wasser {w} + andere Getränke {o}). Dein Tagesziel zählt nur Wasser.', { t: Wt.fmtL(water + other), w: Wt.fmtL(water), o: Wt.fmtL(other) })}</p>` : ''}
  </div>`;
}

// Bottom sheet: name (typed, quick pick or scanned) + amount in ml
function drinkSheet(state = {}) {
  const st = { name: '', ml: 330, ...state };
  const close = sheet(`<h3 class="sheet-title">${L('Other drink', 'Anderes Getränk')}</h3>
    <form id="drink-form" class="stack mt" autocomplete="off">
      <label class="field"><span>${L('What did you drink?', 'Was hast du getrunken?')}</span>
        <input class="input" name="name" maxlength="60" placeholder="${L('e.g. cola, juice, coffee', 'z. B. Cola, Saft, Kaffee')}" value="${esc(st.name)}"></label>
      <div class="chips">${COMMON().map(n => `<button type="button" class="chip" data-name="${esc(n)}">${esc(n)}</button>`).join('')}</div>
      <button type="button" class="btn btn-ghost btn-block" data-scan-drink>${icon('scan', 'ic-sm')} ${L('Scan barcode', 'Barcode scannen')}</button>
      ${st.code ? `<p class="small muted">${L('Scanned', 'Gescannt')}: ${esc(st.name)}${st.sugar100 != null ? ` · ${L('{n} g sugar per 100 ml', '{n} g Zucker pro 100 ml', { n: st.sugar100 })}` : ''}</p>` : ''}
      <div><span class="field"><span>${L('How much?', 'Wie viel?')}</span></span>
        <div class="chips">${DRINK_ML.map(m => `<button type="button" class="chip ${st.ml === m ? 'on' : ''}" data-ml="${m}">${m >= 1000 ? Wt.fmtL(m) : m + ' ml'}</button>`).join('')}</div>
        <label class="row-flex mt-sm" style="gap:8px"><input class="input" name="ml" type="number" inputmode="numeric" min="10" max="3000" step="10" value="${st.ml}" style="max-width:140px"><span class="muted">ml</span></label></div>
      <p class="note" data-err></p>
      <button class="btn btn-primary btn-block btn-xl">${L('Add', 'Hinzufügen')}</button>
    </form>`, {
    onMount(el, closeSheet) {
      const f = el.querySelector('#drink-form');
      const nameIn = f.querySelector('[name=name]'), mlIn = f.querySelector('[name=ml]');
      const sync = () => { st.name = nameIn.value; st.ml = Number(mlIn.value) || st.ml; };
      el.addEventListener('click', async e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.name) { nameIn.value = b.dataset.name; delete st.code; delete st.kcal100; delete st.sugar100; sync(); return; }
        if (b.dataset.ml) {
          mlIn.value = b.dataset.ml; sync();
          el.querySelectorAll('[data-ml]').forEach(x => x.classList.toggle('on', x === b));
          return;
        }
        if (b.matches('[data-scan-drink]')) {
          sync(); closeSheet();
          const { openScanner } = await import('./food.js');
          const F = await import('../logic/food.js');
          openScanner(async code => {
            toast(L('Looking up the drink …', 'Getränk wird gesucht …'));
            let p = null;
            try { p = await F.lookup(code); } catch { /* offline */ }
            if (p) {
              const n = p.n || {};
              drinkSheet({ ...st, name: (p.name && p.name !== 'Unnamed product' ? p.name : p.brand || st.name).slice(0, 60), code, kcal100: n.kcal, sugar100: n.sugar });
            } else {
              toast(L('Product not found – just type the name.', 'Produkt nicht gefunden – tippe den Namen einfach ein.'));
              drinkSheet({ ...st, code: undefined });
            }
          }, () => drinkSheet(st));
        }
      });
      mlIn.addEventListener('input', () => {
        sync();
        el.querySelectorAll('[data-ml]').forEach(x => x.classList.toggle('on', Number(x.dataset.ml) === st.ml));
      });
      f.addEventListener('submit', e => {
        e.preventDefault(); sync();
        const err = el.querySelector('[data-err]');
        if (!st.name.trim()) { err.textContent = L('Please enter what you drank.', 'Bitte gib ein, was du getrunken hast.'); return; }
        if (!(st.ml >= 10 && st.ml <= 3000)) { err.textContent = L('Please enter an amount between 10 and 3000 ml.', 'Bitte eine Menge zwischen 10 und 3000 ml eingeben.'); return; }
        Wt.addDrink(st);
        closeSheet();
        toast(L('Added: {n} ({m} ml)', 'Hinzugefügt: {n} ({m} ml)', { n: st.name.trim(), m: st.ml }));
        refresh();
      });
    },
  });
  return close;
}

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
        ${ring(ml / gml, { size: 190, stroke: 14, key: 'water-big', label: `<b class="wh-n">${n}<small>/${goal}</small></b>` })}
        <p class="row-title mt">${Wt.fmtL(ml)} ${L('of', 'von')} ${Wt.fmtL(gml)}</p>
        <p class="muted small">${left ? L('{n} more to go', 'Noch {n}', { n: `${Math.ceil(left / Wt.glassMl())} ${glassWord(Math.ceil(left / Wt.glassMl()))}` }) : L('Goal reached – well done! 💧', 'Ziel erreicht – stark! 💧')}</p>
      </div>
      <div class="water-actions">
        <button class="btn btn-ghost" data-w="-1" ${n ? '' : 'disabled'} aria-label="${L('One glass less', 'Ein Glas weniger')}">${icon('minus', 'ic-sm')}</button>
        <button class="btn btn-primary btn-xl grow" data-w="1">${icon('drop', 'ic-sm')} ${L('+1 glass ({m} ml)', '+1 Glas ({m} ml)', { m: Wt.glassMl() })}</button>
      </div>
      ${drinksSection()}
      <div class="card"><div class="between"><p class="eyebrow">${L('Last 7 days', 'Letzte 7 Tage')}</p><p class="tiny muted">${L('Goal reached {n}×', 'Ziel {n}× erreicht', { n: reached })}</p></div>${chart()}</div>
      <div><p class="eyebrow">${L('Settings', 'Einstellungen')}</p>
      <div class="card stack mt-sm">
        <div><p class="row-title">${L('Daily goal', 'Tagesziel')}</p>
          <div class="row-flex mt-sm"><button class="water-btn" data-goal="-1" aria-label="${L('Less', 'Weniger')}">${icon('minus', 'ic-sm')}</button>
            <p class="grow center num" style="font-size:26px">${Wt.fmtL(gml)}</p>
            <button class="water-btn" data-goal="1" aria-label="${L('More', 'Mehr')}">${icon('plus', 'ic-sm')}</button></div>
          <div class="chips mt-sm" style="justify-content:center">${[1500, 2000, 2500, 3000].map(v => `<button class="chip ${gml === v ? 'on' : ''}" data-goal-set="${v}">${Wt.fmtL(v)}${v === Wt.autoGoalMl() ? ' <span class="rec">' + L('for you', 'für dich') + '</span>' : ''}</button>`).join('')}</div>
          ${!db.profile.weight ? `<div class="callout mt-sm" style="display:block"><b style="color:var(--text)">${L('Personal goal?', 'Persönliches Ziel?')}</b> ${L('Pick your weight – your goal adjusts to it.', 'Wähle dein Gewicht – dein Ziel passt sich daran an.')}
            <div class="chips mt-sm">${[50, 60, 70, 80, 90, 100].map(kg => `<button class="chip" data-kg="${kg}">${kg} kg</button>`).join('')}</div></div>` : ''}
          <p class="muted small mt-sm center">${auto
            ? (db.profile.weight ? L('Automatic – based on your weight ({kg} kg)', 'Automatisch – nach deinem Gewicht ({kg} kg)', { kg: db.profile.weight }) : L('Automatic – 2 litres.', 'Automatisch – 2 Liter.'))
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
        if (b.matches('[data-add-drink]')) { drinkSheet(); return; }
        if (b.dataset.again) { const r = (w.recent || [])[Number(b.dataset.again)]; if (r) drinkSheet({ ...r }); return; }
        if (b.dataset.delDrink) { Wt.removeDrink(b.dataset.delDrink); refresh(); return; }
        if (b.dataset.goal) { w.goalMl = Math.min(5000, Math.max(1000, gml + Number(b.dataset.goal) * 250)); save(); refresh(); return; }
        if (b.matches('[data-goal-auto]')) { w.goalMl = null; save(); refresh(); return; }
        if (b.dataset.goalSet) { const v = Number(b.dataset.goalSet); w.goalMl = v === Wt.autoGoalMl() ? null : v; save(); refresh(); return; }
        if (b.dataset.kg) { db.profile.weight = Number(b.dataset.kg); save(); toast(L('Goal adjusted to your weight. 💧', 'Ziel an dein Gewicht angepasst. 💧')); refresh(); return; }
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
