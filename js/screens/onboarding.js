import { db, save } from '../store.js';
import { esc, icon, DAYS, ACCENTS, applyAppearance, themeOf } from '../ui.js';
import { L, lang, setLang } from '../i18n.js';
import { GOALS, AREAS_TO_IMPROVE, EXPERIENCE, MINUTES, DAYS_PER_WEEK } from '../data/options.js';
import { defaultDays, cycle, CAT } from '../logic/plan.js';

// Ready-made choices, so nothing starts as an empty field.
export const REMIND_TIMES = ['07:00', '12:00', '18:00', '20:00'];
export const PLAN_NAMES = () => [L('Project Strong', 'Projekt Stark'), L('Summer shape', 'Sommerform'), L('Fit for football', 'Fit für Fußball'), L('New me', 'Neues Ich')];
const RECOMMENDED = { daysPerWeek: 3, minutes: 20 };

const opt = (on, title, sub = '', attrs = '') => `<button type="button" class="opt ${on ? 'on' : ''}" aria-pressed="${on}" ${attrs}>
  <span class="grow"><span class="row-title">${esc(title)}</span>${sub ? `<span class="row-sub" style="white-space:normal;display:block">${esc(sub)}</span>` : ''}</span>
  <span class="opt-check">${icon('check')}</span></button>`;
const rec = `<span class="rec">${L('recommended', 'empfohlen')}</span>`;

export function show(done) {
  const p = JSON.parse(JSON.stringify(db.profile));
  p.reminderTime = p.reminderTime || '18:00';
  const toggle = (key, id) => { p[key] = p[key].includes(id) ? p[key].filter(x => x !== id) : [...p[key], id]; };
  let otherTime = !REMIND_TIMES.includes(p.reminderTime);

  // Step 0 of the bar is already done: the app is installed / open and ready.
  const steps = [
    {
      title: L('What should we call you?', 'Wie sollen wir dich nennen?'),
      sub: L('That’s all we need to start. Everything stays on this device.', 'Mehr brauchen wir zum Start nicht. Alles bleibt auf diesem Gerät.'),
      body: () => `<div class="stack">
        <div class="seg" style="margin-bottom:6px">
          <button type="button" class="${lang === 'de' ? 'on' : ''}" data-lang="de">Deutsch</button>
          <button type="button" class="${lang === 'en' ? 'on' : ''}" data-lang="en">English</button></div>
        <label class="field"><span>${L('Your first name', 'Dein Vorname')}</span><input class="input" id="f-name" maxlength="30" autocomplete="given-name" placeholder="${L('e.g. Alex', 'z. B. Alex')}" value="${esc(p.name)}"></label></div>`,
      read(el) { p.name = el.querySelector('#f-name').value.trim(); },
      valid: el => el.querySelector('#f-name').value.trim().length > 0,
    },
    {
      title: L('How much do you train?', 'Wie viel trainierst du?'),
      sub: L('This sets your starting level. It adjusts itself as you go.', 'Danach richtet sich dein Startlevel. Es passt sich mit der Zeit selbst an.'),
      body: () => EXPERIENCE.map(([id, t, s]) => opt(p.experience === id, t, s, `data-one="experience" data-id="${id}"`)).join(''),
    },
    {
      title: L('What do you want to achieve?', 'Was willst du erreichen?'),
      sub: L('Pick what fits – or skip, you can add it later.', 'Wähle, was passt – oder überspringe, du kannst es später ergänzen.'), optional: true,
      body: () => `${GOALS.map(([id, t]) => opt(p.goals.includes(id), t, '', `data-many="goals" data-id="${id}"`)).join('')}
        <p class="eyebrow mt-lg">${L('Focus (optional)', 'Fokus (optional)')}</p>
        <div class="chips mt-sm">${AREAS_TO_IMPROVE.map(([id, t]) => `<button type="button" class="chip ${p.areas.includes(id) ? 'on' : ''}" aria-pressed="${p.areas.includes(id)}" data-many="areas" data-id="${id}">${esc(t)}</button>`).join('')}</div>`,
    },
    {
      title: L('Your week', 'Deine Woche'),
      sub: L('We picked a good start. One tap to change it.', 'Wir haben einen guten Start vorausgewählt. Ein Tipp zum Ändern.'),
      body: () => `<div class="stack-lg">
        <div><p class="eyebrow">${L('Training days per week', 'Trainingstage pro Woche')}</p>
          <div class="seg mt-sm">${DAYS_PER_WEEK.map(n => `<button type="button" class="${p.daysPerWeek === n ? 'on' : ''}" data-set="daysPerWeek" data-v="${n}">${n}</button>`).join('')}</div>
          <p class="note mt-sm">${p.daysPerWeek === RECOMMENDED.daysPerWeek ? L('3 days is a great start ✓', '3 Tage sind ein super Start ✓') : p.daysPerWeek >= 6 ? L('Keep at least one full rest day. Recovery is part of training.', 'Plane mindestens einen ganzen Ruhetag ein. Erholung gehört zum Training.') : L('Recommended for the start: 3 days.', 'Für den Start empfohlen: 3 Tage.')}</p></div>
        <div><p class="eyebrow">${L('Time per session', 'Zeit pro Training')}</p>
          <div class="chips mt-sm">${MINUTES.map(m => `<button type="button" class="chip ${p.minutes === m ? 'on' : ''}" data-set="minutes" data-v="${m}">${m} min${m === RECOMMENDED.minutes ? ' ' + rec : ''}</button>`).join('')}</div></div>
        <div><p class="eyebrow">${L('Reminder', 'Erinnerung')}</p>
          <div class="chips mt-sm">${REMIND_TIMES.map(t => `<button type="button" class="chip ${!otherTime && p.reminderTime === t ? 'on' : ''}" data-time="${t}">${t}</button>`).join('')}
            <button type="button" class="chip ${otherTime ? 'on' : ''}" data-time="other">${L('Other time', 'Andere Zeit')}</button></div>
          ${otherTime ? `<input class="input mt-sm" id="f-time" type="time" value="${esc(p.reminderTime)}" aria-label="${L('Reminder time', 'Erinnerungszeit')}">` : ''}
          <p class="note mt-sm">${L('You can switch reminders on or off in Profile.', 'Erinnerungen schaltest du im Profil an oder aus.')}</p></div>
      </div>`,
      read(el) { const t = el.querySelector('#f-time'); if (t && t.value) p.reminderTime = t.value; },
    },
  ];
  const TOTAL = steps.length + 1; // + the step that is already done

  const el = document.createElement('div');
  el.className = 'onb';
  document.getElementById('overlay-root').appendChild(el);
  let i = 0;

  const progress = (doneCount, labelHtml) => `<div class="onb-progress">
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(doneCount / TOTAL * 100)}"><i style="width:${(doneCount / TOTAL) * 100}%"></i></div>
      <p class="onb-steps">${labelHtml}</p></div>`;

  function paint() {
    const s = steps[i];
    const left = steps.length - i;
    el.innerHTML = `<div class="onb-top">
        <button class="icon-btn" type="button" data-back ${i === 0 ? 'style="visibility:hidden"' : ''} aria-label="${L('Back', 'Zurück')}">${icon('left')}</button>
        ${progress(i + 1, `<span class="onb-done">${icon('check', 'ic-sm')} ${L('App ready', 'App bereit')}</span> · ${left === 1 ? L('last step', 'letzter Schritt') : L('{n} steps left', 'noch {n} Schritte', { n: left })}`)}
        <button class="link-btn" type="button" data-skip ${s.optional ? '' : 'style="visibility:hidden"'}>${L('Skip', 'Überspringen')}</button>
      </div>
      <div class="onb-body"><h1 class="onb-title">${esc(s.title)}</h1><p class="onb-sub">${esc(s.sub)}</p><div>${s.body()}</div></div>
      <div class="onb-foot"><button class="btn btn-primary btn-block btn-xl" type="button" data-next>${L('Continue', 'Weiter')}</button></div>`;
    updateValid();
    const first = el.querySelector('#f-name');
    if (first && !p.name) setTimeout(() => first.focus(), 350);
  }
  function updateValid() {
    const s = steps[i];
    const btn = el.querySelector('[data-next]');
    if (btn && s?.valid) btn.disabled = !s.valid(el);
  }
  function next() {
    const s = steps[i];
    if (s.valid && !s.valid(el)) return;
    s.read?.(el);
    if (i < steps.length - 1) { i++; paint(); } else summary();
  }

  el.addEventListener('input', e => {
    updateValid();
    if (e.target.id === 'f-plan') p.planName = e.target.value.slice(0, 30);
  });
  el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); if (e.target.id === 'f-plan') e.target.blur(); else next(); } });
  el.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.lang) { if (t.dataset.lang !== lang) { steps[i]?.read?.(el); db.profile = { ...db.profile, name: p.name }; save(); setLang(t.dataset.lang); } return; }
    if (t.matches('[data-back]')) { if (i >= steps.length) { i = steps.length - 1; paint(); return; } steps[i].read?.(el); i = Math.max(0, i - 1); paint(); return; }
    if (t.matches('[data-skip]')) { if (i < steps.length - 1) { i++; paint(); } else summary(); return; }
    if (t.matches('[data-next]')) { next(); return; }
    if (t.matches('[data-final]')) { finish(); return; }
    if (t.dataset.one) { p[t.dataset.one] = t.dataset.id; paint(); return; }
    if (t.dataset.many) { toggle(t.dataset.many, t.dataset.id); t.classList.toggle('on'); t.setAttribute('aria-pressed', t.classList.contains('on')); return; }
    if (t.dataset.set) { p[t.dataset.set] = Number(t.dataset.v); paint(); return; }
    if (t.dataset.time) {
      otherTime = t.dataset.time === 'other';
      if (!otherTime) p.reminderTime = t.dataset.time;
      paint();
      if (otherTime) el.querySelector('#f-time')?.focus();
      return;
    }
    if (t.dataset.planName) { p.planName = t.dataset.planName; const f = el.querySelector('#f-plan'); if (f) f.value = p.planName; el.querySelectorAll('[data-plan-name]').forEach(x => x.classList.toggle('on', x === t)); return; }
    if (t.dataset.accent) {
      db.settings.accent = t.dataset.accent; save(); applyAppearance();
      el.querySelectorAll('[data-accent]').forEach(x => { x.classList.toggle('on', x === t); x.setAttribute('aria-pressed', x === t); });
    }
  });

  // The user builds their own plan: name it, pick a colour, see what they made.
  function summary() {
    i = steps.length;
    const days = defaultDays(p.daysPerWeek);
    const cyc = cycle(p);
    if (!p.planName) p.planName = PLAN_NAMES()[0];
    const light = themeOf() === 'light';
    el.innerHTML = `<div class="onb-top">
        <button class="icon-btn" type="button" data-back aria-label="${L('Back', 'Zurück')}">${icon('left')}</button>
        ${progress(TOTAL, `<span class="onb-done">${icon('check', 'ic-sm')} ${L('All set', 'Alles erledigt')}</span>`)}
        <span style="width:44px"></span></div>
      <div class="onb-body">
        <p class="eyebrow">${L('You built your plan', 'Du hast deinen Plan gebaut')}</p>
        <h1 class="onb-title mt-sm">${L('Nice, {name}! Give it a name.', 'Stark, {name}! Gib ihm einen Namen.', { name: esc(p.name) })}</h1>
        <p class="onb-sub">${L('{d} sessions per week · {m} min each. You can change everything anytime.', '{d} Trainings pro Woche · je {m} Min. Du kannst alles jederzeit ändern.', { d: p.daysPerWeek, m: p.minutes })}</p>
        <label class="field"><span>${L('Plan name', 'Name deines Plans')}</span><input class="input" id="f-plan" maxlength="30" value="${esc(p.planName)}"></label>
        <div class="chips mt-sm">${PLAN_NAMES().map(n => `<button type="button" class="chip ${p.planName === n ? 'on' : ''}" data-plan-name="${esc(n)}">${esc(n)}</button>`).join('')}</div>
        <p class="eyebrow mt-lg">${L('Your colour', 'Deine Farbe')}</p>
        <div class="swatches mt-sm">${Object.entries(ACCENTS).map(([k, a]) => `<button type="button" class="swatch ${db.settings.accent === k ? 'on' : ''}" data-accent="${k}" aria-pressed="${db.settings.accent === k}" aria-label="${esc(a.name)}" style="--sw:${light ? a.light : a.color}"></button>`).join('')}</div>
        <div class="card list-card mt-lg">${days.map((d, k) => `<div class="row"><div class="row-icon">${icon('workout')}</div>
          <div class="grow"><div class="row-title">${CAT[cyc[k % cyc.length]].name}</div><div class="row-sub">${DAYS[d]}</div></div></div>`).join('')}</div>
        <p class="note mt">${L('All other days are rest days. Rest is where you grow.', 'Alle anderen Tage sind Ruhetage. In der Pause wächst du.')}</p>
      </div>
      <div class="onb-foot"><button class="btn btn-primary btn-block btn-xl" type="button" data-final>${L('Start my plan', 'Meinen Plan starten')}</button></div>`;
  }

  function finish() {
    const f = el.querySelector('#f-plan');
    p.planName = (f ? f.value : p.planName).trim().slice(0, 30) || PLAN_NAMES()[0];
    db.profile = p;
    db.planDays = defaultDays(p.daysPerWeek);
    db.reminders.time = p.reminderTime || '18:00';
    db.reminders.days = [...db.planDays];
    db.onboarded = true;
    save();
    el.style.transition = 'opacity .4s';
    el.style.opacity = '0';
    setTimeout(() => { el.remove(); done(); }, 400);
  }

  paint();
}
