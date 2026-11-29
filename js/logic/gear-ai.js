// Recognises training equipment on a photo – entirely on the phone (TensorFlow.js + MobileNet v1,
// vendored in /vendor). The photo never leaves the device. Returns suggestions the user confirms.
import { GEAR } from '../data/equipment.js';

let ready = null;
function loadScript(src) {
  return new Promise((res, rej) => {
    if (window.tf) return res();
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = () => rej(new Error('script'));
    document.head.appendChild(s);
  });
}
export function loadModel() {
  ready = ready || loadScript(new URL('../../vendor/tf.min.js', import.meta.url).href)
    .then(() => window.tf.loadLayersModel(new URL('../../vendor/mobilenet/model.json', import.meta.url).href))
    .catch(e => { ready = null; throw e; });
  return ready;
}

// Classify one image: centre crop + whole picture, take the higher score per class.
async function probs(model, img) {
  const tf = window.tf;
  return tf.tidy(() => {
    const px = tf.browser.fromPixels(img).toFloat();
    const [h, w] = px.shape;
    const s = Math.min(h, w);
    const crop = px.slice([Math.floor((h - s) / 2), Math.floor((w - s) / 2), 0], [s, s, 3]);
    const batch = tf.stack([crop, px].map(t => tf.image.resizeBilinear(t, [224, 224]).div(127.5).sub(1)));
    return model.predict(batch).max(0);
  }).data();
}

// → [{ id, score }] sorted, only items above the threshold
export async function recognise(img) {
  const model = await loadModel();
  const p = await probs(model, img);
  const out = GEAR.filter(g => g.net.length).map(g => ({ id: g.id, score: g.net.reduce((t, i) => t + p[i], 0) }));
  return out.filter(x => x.score >= 0.2).sort((a, b) => b.score - a.score);
}

// top ImageNet classes – only for checks
export async function topClasses(img, n = 5) {
  const model = await loadModel();
  const p = await probs(model, img);
  return [...p].map((v, i) => [i, v]).sort((a, b) => b[1] - a[1]).slice(0, n);
}
