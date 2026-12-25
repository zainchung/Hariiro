import { api, nextCover } from './api.js';
import { showMenu } from './menu.js';
import { bindShare } from './share.js';
import { spectrumMenu } from './spectrum.js';
import { CORNERS, esc, t } from './util.js';

export function mount(root, app) {
  root.innerHTML = `<div class="cover"><img alt=""></div><div class="info"></div><button class="heart">♡</button><button class="share">&#xE72D;</button><hr><canvas></canvas><div class="status" hidden></div>${CORNERS}`;
  const img = root.querySelector('img'), info = root.querySelector('.info'), canvas = root.querySelector('canvas');
  const heart = root.querySelector('.heart');
  heart.onclick = () => app.toggleFavorite(app.now?.handle);
  bindShare(root.querySelector('.share'), app, showMenu);
  // The share button's result, under the details (or over the last rows when they fill the card).
  const status = root.querySelector('.status');
  app.on('share', () => {
    status.hidden = !app.share.status;
    status.textContent = app.share.status;
    if (status.hidden) return;
    const last = info.lastElementChild, end = last ? last.offsetTop + last.offsetHeight + 6 : 0;
    status.style.top = info.offsetTop + Math.max(0, Math.min(end, info.offsetHeight - status.offsetHeight)) + 'px';
  });
  const like = () => { heart.textContent = app.now && app.favorites.has(app.now.handle) ? '♥' : '♡'; };
  app.on('favorites', like);
  img.onerror = () => { if (!nextCover(img)) img.hidden = true; };
  img.onload = () => { img.hidden = false; };
  // Bars fall back slowly, as a spectrum analyser does; the same speed at any frame rate (power.js).
  let shown = [];
  canvas.addEventListener('contextmenu', e => {
    e.preventDefault();
    showMenu(e.clientX, e.clientY, spectrumMenu(localStorage, () => app.emit('spectrumLook')));
  });
  app.on('spectrum', v => {
    if (v && v.length !== shown.length) shown = [];
    shown = v ? v.map((x, i) => Math.max(x, (shown[i] || 0) - 1.8 / app.rates.fps)) : [];
    spectrum(canvas, shown, app.look.color(BAR));
  });
  app.on('now', () => {
    like();
    const n = app.now;
    const src = n && api.cover(n.handle, 540);
    if (n) { if (img.getAttribute('src') !== src) img.src = src; } else { img.removeAttribute('src'); img.hidden = true; }
    const codec = n && [n.codec, n.sampleRate && n.sampleRate + ' Hz'].filter(Boolean).join(' · ');
    info.innerHTML = n ? `<h3>${esc(n.title)}</h3><h4>${esc(n.artist)}</h4><p class="al">${esc(n.album)}</p><p>${esc(n.date)}</p><p class="co">${esc(codec)}</p>` : `<h3>${t('notPlaying')}</h3>`;
  });
}
// Segmented bars of Panels UI's spectrum; values 0..1 from the host (-60..-6 dB). 2 px pitch, 1.35 px
// segments from the bottom up. The canvas keeps its size between frames (setting it clears and
// reallocates); each bar is one fillRect with a striped pattern.
const SEG = 2, FILL = 1.35, GAP = 1.4, BAR = 'rgb(249 165 210 / .85)'; // pink base palette, recoloured for the accent
const pads = new WeakMap();
function pad(canvas, color) {
  let p = pads.get(canvas);
  const r = canvas.getBoundingClientRect(), d = devicePixelRatio;
  if (p && p.w === r.width && p.h === r.height && p.d === d && p.color === color) return p;
  canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d);
  const g = canvas.getContext('2d'), stripe = document.createElement('canvas');
  stripe.width = 1; stripe.height = Math.round(SEG * d * 4); // four periods: whole device px
  const sg = stripe.getContext('2d');
  sg.fillStyle = color;
  for (let k = 0; k < 4; k++) sg.fillRect(0, k * SEG * d, 1, FILL * d);
  const pattern = g.createPattern(stripe, 'repeat');
  // Segments start at h - GAP - 2k: shift the stripes to that phase.
  pattern.setTransform(new DOMMatrix().translate(0, (((r.height - GAP) % SEG) + SEG) % SEG * d));
  p = { w: r.width, h: r.height, d, g, pattern, color, last: '' };
  pads.set(canvas, p);
  return p;
}
export function spectrum(canvas, values, color = BAR) {
  const p = pad(canvas, color), key = values.map(v => Math.round(v * 200)).join();
  if (key === p.last) return;
  p.last = key;
  const { g, w: W, h: H, d } = p;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = p.pattern;
  const w = W / (values.length || 1), gap = Math.min(GAP, w * 0.35); // thin columns: a thinner gap
  values.forEach((v, i) => {
    const n = Math.ceil((H - GAP - H * (1 - v)) / SEG); // segments whose top is below the bar's top
    if (n <= 0) return;
    const top = H - GAP - SEG * (n - 1);
    g.fillRect(Math.round(i * w * d), Math.round(top * d), Math.max(1, Math.round((w - gap) * d)), Math.round((SEG * (n - 1) + FILL) * d));
  });
}
