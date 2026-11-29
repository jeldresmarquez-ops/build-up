// Meine Ausrüstung / My equipment – photograph your sports gear, confirm what's on it,
// and BUILD UP builds or improves your workouts with it. Recognition runs on the phone only.
import { db, save, uid } from '../store.js';
import { esc, icon, backBar, toast, confirmDialog } from '../ui.js';
import { L } from '../i18n.js';
import { refresh } from '../router.js';
import { GEAR, GEAR_BY_ID } from '../data/equipment.js';
import * as Gr from '../logic/gear.js';

const MAX_PHOTOS = 12;
// photo being checked: { data, status: 'loading' | 'done' | 'error', found: [{id, score}], picked: Set }
let pending = null;

const names = ids => ids.map(id => GEAR_BY_ID[id]?.name).filter(Boolean).join(', ');

// Card for the workout tab
export function gearRow() {
  const items = db.equipment.items;
  return `<a class="card card-tight row-flex" href="#/equipment">
    <div class="row-icon">${icon('scan')}</div>
    <div class="grow" style="min-width:0"><p class="row-title">${L('My equipment', 'Meine Ausrüstung')}</p>
      <p class="row-sub wrap">${items.length ? names(items) : L('Photograph your sports gear – your workouts use it', 'Fotografiere deine Sportsachen – deine Trainings nutzen sie')}</p></div>
    ${icon('right', 'chev')}</a>`;
}

// shrink the photo (storage) – max 640 px, JPEG
function shrink(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, 640 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res({ canvas: c, data: c.toDataURL('image/jpeg', 0.72) });
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('image')); };
    img.src = url;
  });
}

async function analyse(file) {
  let shot;
  try { shot = await shrink(file); } catch { toast(L('This photo could not be opened.', 'Dieses Foto konnte nicht geöffnet werden.')); return; }
  pending = { data: shot.data, status: 'loading', found: [], picked: new Set() };
  refresh();
  try {
    const { recognise } = await import('../logic/gear-ai.js');
    const found = await recognise(shot.canvas);
    if (!pending || pending.data !== shot.data) return;
    pending.found = found;
    pending.picked = new Set(found.map(f => f.id));
    pending.status = 'done';
  } catch {
    if (!pending) return;
    pending.status = 'error';
  }
  refresh();
}

function pendingCard() {
  if (!pending) return '';
  const p = pending;
  const status = p.status === 'loading'
    ? `<p class="muted small row-flex" style="gap:8px"><span class="spinner"></span>${L('Looking at your photo … (the first time takes a little longer)', 'Ich schaue mir dein Foto an … (beim ersten Mal dauert es etwas länger)')}</p>`
    : p.status === 'error'
      ? `<p class="small" style="color:var(--mid)">${L('Automatic recognition is not available right now (offline?). Just tap what is on the photo.', 'Die automatische Erkennung geht gerade nicht (offline?). Tippe einfach an, was auf dem Foto ist.')}</p>`
      : p.found.length
        ? `<p class="small"><b>${L('Recognised:', 'Erkannt:')}</b> ${p.found.map(f => `${GEAR_BY_ID[f.id].emoji} ${GEAR_BY_ID[f.id].name} <span class="muted">(${Math.round(Math.min(1, f.score) * 100)} %)</span>`).join(', ')}</p>
           <p class="muted small">${L('Correct? Tap to add or remove items.', 'Stimmt das? Tippe an, um etwas hinzuzufügen oder zu entfernen.')}</p>`
        : `<p class="small">${L('I couldn’t recognise anything for sure. Tap what is on the photo.', 'Ich konnte nichts sicher erkennen. Tippe an, was auf dem Foto ist.')}</p>`;
  return `<div class="card stack gear-new">
    <div class="row-flex" style="align-items:flex-start;gap:14px"><img class="gear-shot" src="${p.data}" alt="">
      <div class="grow" style="min-width:0"><p class="eyebrow">${L('New photo', 'Neues Foto')}</p><div class="mt-sm">${status}</div></div></div>
    <div class="gear-chips">${GEAR.map(g => `<button class="chip ${p.picked.has(g.id) ? 'on' : ''}" data-pick="${g.id}">${g.emoji} ${g.name}</button>`).join('')}</div>
    <div class="grid2"><button class="btn btn-ghost" data-discard>${L('Discard', 'Verwerfen')}</button>
      <button class="btn btn-primary" data-save ${p.status === 'loading' ? 'disabled' : ''}>${L('Save', 'Speichern')}</button></div>
  </div>`;
}

export function render() {
  const eq = db.equipment;
  const unlocked = Gr.gearExercises();
  return {
    html: `${backBar('#/workout', L('My equipment', 'Meine Ausrüstung'), '', '🏋️')}
      <div><h1 class="h1">${L('My equipment', 'Meine Ausrüstung')}</h1>
        <p class="muted mt-sm">${L('Photograph what you have for sport – weights, cones, a ball … BUILD UP then builds your workouts with it.', 'Fotografiere, was du für Sport hast – Gewichte, Hütchen, einen Ball … BUILD UP baut dann deine Trainings damit.')}</p></div>
      <label class="btn btn-primary btn-block btn-xl" style="cursor:pointer">${icon('scan', 'ic-sm')} ${L('Take a photo', 'Foto machen')}
        <input type="file" accept="image/*" data-photo hidden></label>
      <p class="note">${L('You can also pick a photo from your gallery. Recognition runs only on your phone – the photo is not uploaded. It recognises dumbbells, barbells, balls, pull-up bars, chairs and mats best; please tick cones, bands and ropes yourself.', 'Du kannst auch ein Foto aus deiner Galerie wählen. Die Erkennung läuft nur auf deinem Handy – das Foto wird nicht hochgeladen. Am besten erkennt sie Kurz- und Langhanteln, Bälle, Klimmzugstangen, Stühle und Matten; Hütchen, Bänder und Seile bitte selbst antippen.')}</p>
      ${pendingCard()}
      <div><div class="between"><p class="eyebrow">${L('What I have', 'Das habe ich')}</p><p class="tiny muted">${L('Tap to change', 'Antippen zum Ändern')}</p></div>
        <div class="gear-grid mt-sm">${GEAR.map(g => `<button class="gear-tile ${Gr.has(g.id) ? 'on' : ''}" data-item="${g.id}" aria-pressed="${Gr.has(g.id)}">
          <span class="gear-emoji">${g.emoji}</span><span class="gear-name">${g.name}</span>${Gr.has(g.id) ? `<span class="gear-check">${icon('check', 'ic-sm')}</span>` : ''}</button>`).join('')}</div></div>
      ${eq.items.filter(id => GEAR_BY_ID[id]?.weight).length ? `<div class="card stack">${eq.items.filter(id => GEAR_BY_ID[id]?.weight).map(id => `
        <label class="field"><span>${GEAR_BY_ID[id].emoji} ${GEAR_BY_ID[id].name} – ${L('weight', 'Gewicht')}</span>
          <input class="input" data-note="${id}" placeholder="${L('e.g. 2 × 5 kg', 'z. B. 2 × 5 kg')}" value="${esc(eq.notes[id] || '')}" maxlength="40"></label>`).join('')}</div>` : ''}
      ${unlocked.length ? `<div><div class="between"><p class="eyebrow">${L('New exercises for you', 'Neue Übungen für dich')}</p><p class="tiny muted">${unlocked.length}</p></div>
        <div class="card list-card mt-sm">${unlocked.map(e => `<a class="row" href="#/exercises/${e.id}"><div class="row-icon">${(e.gear.map(id => GEAR_BY_ID[id]).find(g => Gr.has(g.id)) || {}).emoji || '💪'}</div>
          <div class="grow"><div class="row-title">${e.name}</div><div class="row-sub">${e.muscles.slice(0, 3).join(', ')}</div></div>${icon('right', 'chev')}</a>`).join('')}</div></div>
        <a class="btn btn-primary btn-block" href="#/workout/c/gear">${icon('play', 'ic-sm')} ${L('Workout with my equipment', 'Training mit meiner Ausrüstung')}</a>
        <div class="card list-card"><label class="row" for="g-plans" style="cursor:pointer">
          <div class="grow"><div class="row-title">${L('Use in my normal workouts', 'In meinen normalen Trainings nutzen')}</div>
            <div class="row-sub" style="white-space:normal">${L('Swaps some bodyweight exercises for exercises with your equipment (e.g. squats → goblet squats).', 'Tauscht einige Übungen gegen Übungen mit deiner Ausrüstung (z. B. Kniebeugen → Goblet Squats).')}</div></div>
          <span class="switch"><input type="checkbox" id="g-plans" ${eq.usePlans !== false ? 'checked' : ''}><i></i></span></label></div>`
        : eq.items.length ? `<p class="note">${L('Your items make floor exercises more comfortable – there are no extra exercises for them yet.', 'Deine Sachen machen Bodenübungen angenehmer – eigene Übungen gibt es dafür noch nicht.')}</p>` : ''}
      ${eq.photos.length ? `<div><p class="eyebrow">${L('My photos', 'Meine Fotos')}</p>
        <div class="gear-photos mt-sm">${eq.photos.map(ph => `<div class="gear-photo"><img src="${ph.data}" alt="">
          <span>${esc(names(ph.items) || L('Nothing ticked', 'Nichts markiert'))}</span>
          <button class="gear-del" data-del="${ph.id}" aria-label="${L('Delete photo', 'Foto löschen')}">${icon('trash', 'ic-sm')}</button></div>`).join('')}</div></div>` : ''}`,
    mount(view) {
      view.querySelector('[data-photo]').addEventListener('change', e => {
        const f = e.target.files?.[0];
        e.target.value = '';
        if (f) analyse(f);
      });
      view.querySelectorAll('[data-note]').forEach(inp => inp.addEventListener('change', () => {
        eq.notes[inp.dataset.note] = inp.value.trim(); save();
      }));
      view.querySelector('#g-plans')?.addEventListener('change', e => { eq.usePlans = e.target.checked; save(); });
      view.addEventListener('click', async e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.pick && pending) {
          const id = b.dataset.pick;
          pending.picked.has(id) ? pending.picked.delete(id) : pending.picked.add(id);
          b.classList.toggle('on');
          return;
        }
        if (b.matches('[data-discard]')) { pending = null; refresh(); return; }
        if (b.matches('[data-save]') && pending) {
          const picked = [...pending.picked];
          eq.photos.unshift({ id: uid(), data: pending.data, items: picked, at: Date.now() });
          eq.photos = eq.photos.slice(0, MAX_PHOTOS);
          Gr.setItems([...eq.items, ...picked]);
          pending = null;
          try { save(); } catch { /* storage full */ }
          if (!localStorage.getItem('buildup.v1')?.includes(eq.photos[0]?.id || '§')) {
            eq.photos.shift(); save();
            toast(L('Storage is full – the items were saved, the photo was not.', 'Speicher voll – die Sachen wurden gespeichert, das Foto nicht.'));
          } else toast(picked.length ? L('Saved: {n}', 'Gespeichert: {n}', { n: names(picked) }) : L('Photo saved.', 'Foto gespeichert.'));
          refresh(); return;
        }
        if (b.dataset.item) {
          const id = b.dataset.item;
          Gr.setItems(Gr.has(id) ? eq.items.filter(x => x !== id) : [...eq.items, id]);
          refresh(); return;
        }
        if (b.dataset.del) {
          if (!(await confirmDialog({ title: L('Delete photo?', 'Foto löschen?'), text: L('Your ticked equipment stays.', 'Deine markierte Ausrüstung bleibt erhalten.'), confirm: L('Delete', 'Löschen'), danger: true }))) return;
          eq.photos = eq.photos.filter(p => p.id !== b.dataset.del); save(); refresh();
        }
      });
    },
  };
}
