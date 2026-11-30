// Spoken countdown "ten, nine … one, zero" – two real recorded voices (Freesound, CC BY).
// Each file is 11 s long: the number for "N seconds left" sounds at second 10 − N.
// Played with Web Audio, so it is only sound – nothing is shown.
import { db } from './store.js';

export const VOICES = [
  { id: 'v1', file: 'media/countdown-1.mp3', by: 'dbosst (Remix) · tim.kahn', license: 'CC BY 3.0', url: 'https://freesound.org/people/dbosst/sounds/464145/' },
  { id: 'v2', file: 'media/countdown-2.mp3', by: 'drotzruhn', license: 'CC BY 4.0', url: 'https://freesound.org/people/drotzruhn/sounds/407640/' },
];
const LEN = 10; // seconds from "ten" to "zero"

let ctx;
export function audioCtx() {
  try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  return ctx;
}

export const voiceOn = () => db.settings.voiceCount !== false && !!audioCtx();
const current = () => VOICES.find(v => v.id === db.settings.voice) || VOICES[0];

// decoded recordings, loaded once
const buffers = {};
function load(v) {
  if (!buffers[v.id]) {
    buffers[v.id] = fetch(v.file)
      .then(r => r.arrayBuffer())
      .then(b => new Promise((ok, no) => audioCtx().decodeAudioData(b, ok, no)))
      .catch(() => { delete buffers[v.id]; return null; });
  }
  return buffers[v.id];
}
const ready = {}; // id -> AudioBuffer once decoded (play must not wait)
function preload(v = current()) {
  if (!audioCtx()) return;
  load(v).then(b => { if (b) ready[v.id] = b; });
}

// iPhone only plays sound after a tap – the first tap in the app unlocks it.
let primed = false;
export function primeVoice() {
  const c = audioCtx();
  if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  if (db.settings.voiceCount !== false) preload(); // cached after the first time
  if (primed) return;
  primed = true;
  try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch { /* ignore */ }
}

// ---------- one playing countdown at a time ----------
let playing = null; // { src, t0, offset }
// offset < 0 = start that many seconds from now (so "ten" is never cut off)
function start(buf, offset) {
  stop(true);
  const c = audioCtx();
  if (!c || !buf) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const src = c.createBufferSource();
  src.buffer = buf; src.connect(c.destination);
  const delay = Math.max(0, -offset);
  src.start(c.currentTime + delay, Math.max(0, offset));
  playing = { src, t0: c.currentTime + delay, offset: Math.max(0, offset) };
  src.onended = () => { if (playing?.src === src) playing = null; };
}
const position = () => (playing ? playing.offset + (ctx.currentTime - playing.t0) : null);
function stop(force) {
  if (!playing) return;
  if (!force && position() > LEN - 0.4) return; // let the last word ("zero") finish
  try { playing.src.stop(); } catch { /* already stopped */ }
  playing = null;
}
export const stopVoice = () => stop(true);

// Follows a timer. Call update() with the milliseconds left (several times per second).
export function countdown() {
  let active = false;
  return {
    update(ms) {
      if (!voiceOn()) return;
      const want = LEN - ms / 1000; // where in the recording we should be
      const buf = ready[current().id];
      if (!buf) { preload(); return; }
      // just before "ten": schedule it exactly (the timer only checks a few times per second)
      if (ms > LEN * 1000) {
        if (ms <= LEN * 1000 + 400) { if (!active) { start(buf, want); active = true; } return; }
        if (active) { stop(true); active = false; }
        return;
      }
      if (ms <= 0) return;
      const pos = position();
      if (!active || pos == null || Math.abs(pos - want) > 0.3) {
        if (want > LEN - 0.3) return; // too late to start – the timer is about to end
        start(buf, want);
        active = true;
      }
    },
    reset() { if (active) stop(false); active = false; },
  };
}

// "Probe hören": the last three numbers of a voice
export async function sample(id) {
  primeVoice();
  const v = VOICES.find(x => x.id === id) || current();
  const buf = await load(v);
  if (buf) { ready[v.id] = buf; start(buf, LEN - 3.3); }
}
