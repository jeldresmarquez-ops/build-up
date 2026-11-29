// Plays the exercise part of the original YouTube video in a muted loop (YouTube IFrame API,
// privacy-enhanced youtube-nocookie host). Calls onFail() when the video cannot be shown.
import { CLIPS, SOURCES } from './data/clips.js';
import { skVideo } from './skeleton.js';
import { icon } from './ui.js';

let api = null;
function loadApi() {
  if (api) return api;
  api = new Promise((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT); };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = () => { api = null; reject(new Error('YouTube not reachable')); };
    document.head.appendChild(s);
  });
  return api;
}

export const hasClip = id => !!CLIPS[id];
export const clipSource = id => CLIPS[id] && SOURCES[CLIPS[id].src];

export function clipHtml(id) {
  const c = CLIPS[id], src = SOURCES[c.src];
  return `<div class="clip" data-clip="${id}">${skVideo()}<div class="clip-player"></div>
    <a class="clip-src" href="https://www.youtube.com/watch?v=${src.id}&t=${c.s}s" target="_blank" rel="noopener">${icon('play', 'ic-xs')} YouTube · ${src.channel}</a></div>`;
}

export function mountClip(el, onFail) {
  const c = CLIPS[el.dataset.clip], src = SOURCES[c.src];
  let player = null, poll = null, failed = false;
  const fail = () => { if (failed) return; failed = true; cleanup(); onFail(); };
  const cleanup = () => { clearInterval(poll); clearTimeout(slow); try { player?.destroy(); } catch { /* gone */ } };
  // no picture after 12 s (offline, blocked) → show the picture card instead
  const slow = setTimeout(() => { if (!el.classList.contains('playing')) fail(); }, 12000);
  loadApi().then(YT => {
    if (!el.isConnected) return cleanup();
    player = new YT.Player(el.querySelector('.clip-player'), {
      host: 'https://www.youtube-nocookie.com',
      videoId: src.id,
      width: '100%', height: '100%',
      playerVars: {
        start: c.s, end: c.e, autoplay: 1, mute: 1, playsinline: 1, controls: 0, disablekb: 1,
        rel: 0, iv_load_policy: 3, fs: 0, modestbranding: 1, cc_load_policy: 0, origin: location.origin,
      },
      events: {
        onReady: e => { e.target.mute(); e.target.playVideo(); },
        onStateChange: e => {
          if (e.data === YT.PlayerState.PLAYING) el.classList.add('playing');
          // reached the end of the exercise part → back to its start (never show YouTube's end screen)
          if (e.data === YT.PlayerState.ENDED) { e.target.seekTo(c.s, true); e.target.playVideo(); }
        },
        onError: fail,
      },
    });
    el.__player = player;
    poll = setInterval(() => {
      if (!el.isConnected) return cleanup();
      try { if (player.getCurrentTime?.() >= c.e - 0.4) player.seekTo(c.s, true); } catch { /* not ready yet */ }
    }, 250);
  }).catch(fail);
}
