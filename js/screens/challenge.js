// 30-Tage-Challenge / 30-day challenge – one exercise a day, a little more each day.
// "Cancel challenge" is always visible (top right and at the bottom).
import { icon, backBar, toast, confirmDialog } from '../ui.js';
import { L } from '../i18n.js';
import { EX } from '../data/exercises.js';
import { CHALLENGES, DAYS_TOTAL, plan, active, targetOn, dayNo, finished, doneOn, start, toggle, end } from '../logic/challenge.js';
import { figureSvg, animateFigures } from '../figure.js';
import { beep } from './session.js';
import { countdown, primeVoice } from '../voice.js';
import { go, refresh } from '../router.js';

let choice = null;
let timer = null; // { end, n } while the plank timer runs

const amount = (exId, n) => (EX[exId].type === 'time' ? `${n} s` : `${n}`);
const unitWord = exId => (EX[exId].type === 'time' ? L('seconds', 'Sekunden') : L('reps', 'Wiederholungen'));

export async function confirmEndChallenge() {
  const ok = await confirmDialog({
    title: L('Cancel challenge?', 'Challenge abbrechen?'),
    text: (active()?.done.length
      ? L('You have completed {n} of 30 days. This progress will be deleted. ', 'Du hast {n} von 30 Tagen geschafft. Dieser Fortschritt wird gelöscht. ', { n: active().done.length })
      : '') + L('You can start a new one any time.', 'Du kannst jederzeit eine neue starten.'),
    confirm: L('Cancel challenge', 'Challenge abbrechen'),
    cancel: L('Keep going', 'Weitermachen'),
    danger: true,
  });
  if (!ok) return false;
  stopTimer();
  end();
  toast(L('Challenge cancelled.', 'Challenge abgebrochen.'));
  return true;
}

function stopTimer() {
  clearInterval(timer?.iv);
  timer?.cd?.reset();
  timer = null;
}

function choose() {
  const opt = id => {
    const p = plan(id);
    return `<button type="button" class="opt ${choice === id ? 'on' : ''}" data-pick="${id}">
      <span class="grow"><span class="row-title">${L('30 days', '30 Tage')} ${EX[id].name}</span>
        <span class="row-sub" style="display:block">${L('Day 1', 'Tag 1')}: ${amount(id, p.base)} → ${L('Day 30', 'Tag 30')}: ${amount(id, targetOn(p, DAYS_TOTAL))}</span></span>
      <span class="opt-check">${icon('check')}</span></button>`;
  };
  return `${backBar('#/workout', L('30-day challenge', '30-Tage-Challenge'))}
    <div><h1 class="h1">${L('30-day challenge', '30-Tage-Challenge')}</h1>
      <p class="muted mt-sm">${L('One exercise every day – and every day a little more. Tick off each day in the calendar.', 'Jeden Tag eine Übung – und jeden Tag ein bisschen mehr. Hak jeden Tag im Kalender ab.')}</p></div>
    <div><p class="eyebrow">${L('Choose your challenge', 'Wähle deine Challenge')}</p>
      <div class="mt-sm">${Object.keys(CHALLENGES).map(opt).join('')}</div></div>
    <button class="btn btn-primary btn-block btn-xl" data-start ${choice ? '' : 'disabled'}>${L('Start challenge', 'Challenge starten')}</button>
    <p class="note">${L('The amounts fit your level from your profile. You can cancel at any time.', 'Die Mengen passen zu deinem Level aus dem Profil. Du kannst jederzeit abbrechen.')}</p>`;
}

let justTicked = 0; // the day you just ticked off draws its check mark

function calendar(c, today) {
  return `<div class="cal">${Array.from({ length: DAYS_TOTAL }, (_, i) => {
    const n = i + 1, done = doneOn(c, n);
    const cls = done ? 'done' : n === today ? 'today' : n < today ? 'missed' : 'future';
    const tap = n <= today;
    return `<${tap ? 'button' : 'div'} class="cal-day ${cls}" ${tap ? `data-day="${n}"` : ''} aria-label="${L('Day', 'Tag')} ${n}">
      <span class="cal-n">${done ? icon('check', n === justTicked ? 'draw' : '') : n}</span><span class="cal-t">${amount(c.exId, targetOn(c, n))}</span></${tap ? 'button' : 'div'}>`;
  }).join('')}</div>`;
}

function running(c) {
  const today = Math.min(dayNo(c), DAYS_TOTAL);
  const e = EX[c.exId];
  const over = finished(c);
  const todayDone = doneOn(c, today);
  const goal = targetOn(c, today);
  const count = c.done.length;
  let main;
  if (over) {
    main = `<div class="card center chal-today"><p class="eyebrow" style="color:var(--accent)">${L('Challenge finished', 'Challenge beendet')}</p>
      <p class="chal-big">${count}<span>/${DAYS_TOTAL}</span></p>
      <p class="muted">${count >= DAYS_TOTAL ? L('All 30 days done. Incredible!', 'Alle 30 Tage geschafft. Stark!') : L('days done. Well done – keep it up!', 'Tage geschafft. Gut gemacht – bleib dran!')}</p>
      <button class="btn btn-primary btn-block mt" data-new>${L('Start a new challenge', 'Neue Challenge starten')}</button></div>`;
  } else if (timer && timer.n === today) {
    main = `<div class="card center chal-today"><p class="eyebrow">${L('Day {n}', 'Tag {n}', { n: today })} · ${e.name}</p>
      <p class="chal-big" data-cd>${Math.max(0, Math.ceil((timer.end - Date.now()) / 1000))}</p><p class="muted">${L('seconds', 'Sekunden')}</p>
      <button class="btn btn-ghost btn-block mt" data-stop-timer>${L('Stop timer', 'Timer stoppen')}</button></div>`;
  } else {
    main = `<div class="card center chal-today"><p class="eyebrow">${L('Today', 'Heute')} · ${L('Day {n}', 'Tag {n}', { n: today })}</p>
      <p class="chal-big">${goal}</p><p class="muted">${e.name} · ${unitWord(c.exId)}</p>
      ${todayDone
        ? `<p class="chal-ok mt">${icon('check', 'ic-sm')} ${L('Done for today – see you tomorrow!', 'Heute erledigt – bis morgen!')}</p>
           <button class="link-btn mt-sm" data-day="${today}">${L('Undo', 'Rückgängig')}</button>`
        : e.type === 'time'
          ? `<button class="btn btn-primary btn-block btn-xl mt" data-timer>${icon('play', 'ic-sm')} ${L('Start {n} s', '{n} s starten', { n: goal })}</button>
             <button class="link-btn mt-sm" data-day="${today}">${L('Already done – just tick off', 'Schon gemacht – nur abhaken')}</button>`
          : `<button class="btn btn-primary btn-block btn-xl mt" data-day="${today}">${icon('check', 'ic-sm')} ${L('Done today', 'Heute geschafft')}</button>`}
    </div>`;
  }
  return `${backBar('#/workout', L('30-day challenge', '30-Tage-Challenge'), `<button class="link-btn" data-end>${L('Cancel', 'Abbrechen')}</button>`)}
    <div><p class="eyebrow" style="color:var(--accent)">${over ? L('Your result', 'Dein Ergebnis') : L('Day {n} of 30', 'Tag {n} von 30', { n: today })}</p>
      <h1 class="h1 mt-sm">${L('30 days', '30 Tage')} ${e.name}</h1></div>
    ${main}
    <div><div class="between"><p class="eyebrow">${L('Calendar', 'Kalender')}</p><p class="tiny muted">${L('{a} of {b} done', '{a} von {b} geschafft', { a: count, b: DAYS_TOTAL })}</p></div>
      <div class="bar mt-sm"><i style="display:block;height:100%;width:${(count / DAYS_TOTAL) * 100}%;background:var(--accent)"></i></div>
      ${calendar(c, over ? DAYS_TOTAL : today)}
      <p class="note mt-sm">${L('Forgot to tick off a day? Tap it in the calendar.', 'Einen Tag vergessen abzuhaken? Tipp ihn im Kalender an.')}</p></div>
    <div><div class="between"><p class="eyebrow">${L('How to', 'Anleitung')}</p><a class="link-btn" href="#/exercises/${c.exId}">${L('Details', 'Details')} ${icon('right', 'ic-sm')}</a></div>
      <div class="media mt-sm">${figureSvg(c.exId)}</div></div>
    <button class="btn btn-ghost btn-block" data-end>${icon('x', 'ic-sm')} ${L('Cancel challenge', 'Challenge abbrechen')}</button>`;
}

export function render() {
  const c = active();
  if (!c) stopTimer();
  return {
    html: c ? running(c) : choose(),
    mount(view) {
      animateFigures(view);
      if (timer) {
        clearInterval(timer.iv);
        timer.iv = setInterval(() => {
          if (!view.isConnected) return stopTimer();
          const left = Math.ceil((timer.end - Date.now()) / 1000);
          const el = view.querySelector('[data-cd]');
          if (el) el.textContent = Math.max(0, left);
          timer.cd.update(timer.end - Date.now());
          if (left <= 0) {
            const n = timer.n;
            stopTimer(); beep(2);
            if (active() && !doneOn(active(), n)) toggle(n);
            toast(L('Done! Day ticked off. 🔥', 'Geschafft! Tag abgehakt. 🔥'));
            refresh();
          }
        }, 250);
      }
      view.addEventListener('click', async ev => {
        const b = ev.target.closest('button');
        if (!b) return;
        if (b.dataset.pick) { choice = b.dataset.pick; refresh(); return; }
        if (b.matches('[data-start]') && choice) {
          start(choice); choice = null;
          toast(L('Challenge started. Day 1 – let’s go! 💪', 'Challenge gestartet. Tag 1 – los geht’s! 💪'));
          refresh(); return;
        }
        if (b.dataset.day) {
          const cur = active(), n = Number(b.dataset.day), was = doneOn(cur, n);
          toggle(n);
          if (!was) { beep(1); toast(L('Day {n} ticked off. Strong! 🔥', 'Tag {n} abgehakt. Stark! 🔥', { n })); }
          justTicked = was ? 0 : n;
          refresh();
          setTimeout(() => { justTicked = 0; }, 800);
          return;
        }
        if (b.matches('[data-timer]')) {
          const cur = active(), n = Math.min(dayNo(cur), DAYS_TOTAL);
          beep(1);
          primeVoice();
          timer = { n, end: Date.now() + targetOn(cur, n) * 1000, cd: countdown() };
          refresh(); return;
        }
        if (b.matches('[data-stop-timer]')) { stopTimer(); refresh(); return; }
        if (b.matches('[data-new]')) { end(); refresh(); return; }
        if (b.matches('[data-end]')) {
          if (await confirmEndChallenge()) go('workout');
        }
      });
    },
  };
}

// Card for home and workout tab: shows today's goal, or invites to start. Cancel is right there.
export function challengeRow() {
  const c = active();
  if (!c) {
    return `<a class="card card-tight row-flex" href="#/challenge">
      <div class="row-icon">${icon('flame')}</div>
      <div class="grow"><p class="row-title">${L('30-day challenge', '30-Tage-Challenge')}</p>
        <p class="row-sub wrap">${L('A little more every day', 'Jeden Tag ein bisschen mehr')}</p></div>
      ${icon('right', 'chev')}</a>`;
  }
  const n = Math.min(dayNo(c), DAYS_TOTAL), e = EX[c.exId];
  const sub = finished(c) ? L('Finished · {a} of 30 days', 'Beendet · {a} von 30 Tagen', { a: c.done.length })
    : doneOn(c, n) ? L('Today done ✓', 'Heute erledigt ✓')
    : L('Today: {v} {e}', 'Heute: {v} {e}', { v: amount(c.exId, targetOn(c, n)), e: e.name });
  return `<div class="card card-tight row-flex" style="border-color:var(--accent)">
    <a class="row-flex grow" href="#/challenge" style="min-width:0"><div class="row-icon">${icon('flame')}</div>
    <div class="grow"><p class="tiny muted">${L('Challenge · day {n} of 30', 'Challenge · Tag {n} von 30', { n })}</p>
      <p class="row-title wrap">${sub}</p></div></a>
    <button class="btn btn-ghost btn-sm" data-end-challenge>${L('Cancel', 'Abbrechen')}</button></div>`;
}
