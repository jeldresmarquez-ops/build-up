// Spoken countdown ("zehn, neun … eins") with the phone's own built-in voice.
// Nothing is downloaded and nothing is shown – it is only sound.
import { db } from './store.js';
import { lang, locale } from './i18n.js';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
export const voiceSupported = () => !!synth && typeof window.SpeechSynthesisUtterance !== 'undefined';
export const voiceOn = () => voiceSupported() && db.settings.voiceCount !== false;

const WORDS = {
  de: ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'],
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
};

// Known female voices on iPhone, Android, Windows and Mac (German first).
const FEMALE = /anna|helena|petra|marlene|katja|hedda|vicki|steffi|google deutsch|samantha|karen|moira|tessa|serena|kate|susan|zira|hazel|libby|sonia|female|weiblich|frau/i;
// Joke and robot voices (iPhone/Mac) – never picked automatically, not offered.
const ODD = /bubbles|bells|boing|jester|organ|whisper|zarvox|trinoids|cellos|bad news|good news|albert|wobble|superstar|ralph|junior|bahh|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|oma|opa/i;
const GOOD = /premium|enhanced|erweitert|natural|neural|online/i;

let voices = [];
const listeners = new Set();
let key = '';
function load() {
  const next = synth?.getVoices?.() || [];
  const k = next.map(v => v.name).join('|');
  if (k === key) return; // only react when the list really changed
  key = k; voices = next;
  [...listeners].forEach(fn => fn()); // copy: a listener may re-render and register a new one
}
if (synth) {
  load();
  synth.addEventListener?.('voiceschanged', load);
}
export function onVoicesChanged(fn) { listeners.add(fn); return () => listeners.delete(fn); }

const score = v => (FEMALE.test(v.name) ? 10 : 0) + (GOOD.test(v.name) ? 3 : 0) + (v.localService ? 1 : 0);

// voices for the app language, best (female, good quality) first
export function langVoices() {
  const pre = lang === 'de' ? 'de' : 'en';
  return voices
    .filter(v => String(v.lang || '').toLowerCase().startsWith(pre) && !ODD.test(v.name))
    .sort((a, b) => score(b) - score(a));
}

export function pickVoice() {
  const list = langVoices();
  return list.find(v => v.name === db.settings.voiceName) || list[0] || null;
}

// iPhone only allows speech after a tap – the first tap in the app unlocks it.
let primed = false;
export function primeVoice() {
  if (primed || !voiceSupported()) return;
  primed = true;
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch { /* ignore */ }
}

export function say(text, { force = false } = {}) {
  if (!(force ? voiceSupported() : voiceOn())) return;
  try {
    if (synth.speaking || synth.pending) synth.cancel(); // never lag behind the clock
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = locale;
    u.rate = 1.05; u.pitch = 1; u.volume = 1;
    synth.speak(u);
  } catch { /* speech not available */ }
}

export const numberWord = n => (WORDS[lang] || WORDS.en)[n] ?? String(n);

export function stopVoice() {
  try { if (synth?.speaking || synth?.pending) synth.cancel(); } catch { /* ignore */ }
}

// Says each of the last 10 seconds once. Call update() with the whole seconds left.
export function countdown() {
  let last = null;
  return {
    update(sec) {
      if (sec > 10 || sec < 1) { if (sec > 10) last = null; return; }
      if (sec === last) return;
      last = sec;
      say(numberWord(sec));
    },
    reset() { last = null; stopVoice(); },
  };
}

// "Probe hören": three, two, one
export function sample() {
  primeVoice();
  [3, 2, 1].forEach((n, i) => setTimeout(() => say(numberWord(n), { force: true }), i * 1000));
}
