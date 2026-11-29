// Shimmering placeholders in the shape of the content that is still loading.
// Hidden from screen readers (the surrounding text says what is loading).
const box = (cls, style = '') => `<span class="sk ${cls}"${style ? ` style="${style}"` : ''} aria-hidden="true"></span>`;

export const skLine = (width = '100%', height = 14) => box('sk-line', `width:${width};height:${height}px`);
export const skBlock = (height, extra = '') => box('sk-block', `height:${height}${typeof height === 'number' ? 'px' : ''};${extra}`);

// a list row: picture on the left, two text lines
export const skRow = () => `<div class="sk-row" aria-hidden="true">${box('sk-thumb')}<div class="sk-lines">${skLine('72%', 15)}${skLine('46%', 12)}</div>${box('sk-dot')}</div>`;
export const skList = (n = 4) => `<div class="card list-card sk-list">${Array.from({ length: n }, skRow).join('')}</div>`;

// product page: photo, brand + title, nutrition blocks
export const skProduct = () => `<div class="stack sk-product" aria-hidden="true">
  ${skBlock('auto', 'aspect-ratio:4/3;border-radius:var(--r)')}
  <div>${skLine('34%', 11)}<div class="mt-sm">${skLine('80%', 26)}</div><div class="mt-sm">${skLine('30%', 11)}</div></div>
  <div class="grid2">${skBlock(74)}${skBlock(74)}${skBlock(74)}${skBlock(74)}</div></div>`;

// video area (fills its parent, same size as the video – nothing jumps)
export const skVideo = () => box('sk-fill');

// fade real content in once it is there
export function reveal(el) {
  if (!el) return;
  el.classList.remove('sk-reveal'); void el.offsetWidth; el.classList.add('sk-reveal');
}
