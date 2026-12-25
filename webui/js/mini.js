// The mini player (js/hariiro_mini.js, main.txt's MINI PLAYER block): the same window shrinks to a
// 440 x 140 card, its right top corner kept; the button at its top right or a double click brings back
// the full window at its old size. Cover, title, artist, playback order, previous, play / pause, next,
// output device, seek bar, the heart and the share button. The whole card except its controls moves the window.
import { api, nextCover } from './api.js';
import { orderPicture, railValue } from './footer.js';
import { showMenu } from './menu.js';
import { bindShare } from './share.js';
import { CORNERS, t, time } from './util.js';

export const MINI_W = 440, MINI_H = 140;
const KEY = 'hariiro.mini', FULL_MIN = [950, 600];
const DOUBLE_MS = 500, DOUBLE_PX = 4;

// Window bounds are device px. The full window's include its invisible resize border (edge, left and right); the
// mini player has no border, so its visible right edge is where the full window's was.
export const edgeOf = (bounds, innerW, dpr) => Math.max(0, Math.round((bounds.width - innerW * dpr) / 2));
export const miniBounds = (full, dpr, edge = 0) => {
  const width = Math.round(MINI_W * dpr), height = Math.round(MINI_H * dpr);
  return { x: full.x + full.width - edge - width, y: full.y, width, height };
};
export const fullBounds = (saved, now) => (saved ? { x: now.x + now.width + (saved.edge || 0) - saved.width, y: now.y, width: saved.width, height: saved.height } : null);
export const isDoubleClick = (a, b) => !!a && b.t - a.t <= DOUBLE_MS && Math.abs(b.x - a.x) <= DOUBLE_PX && Math.abs(b.y - a.y) <= DOUBLE_PX;
export function readState(text) {
  try {
    const s = JSON.parse(text);
    if (s && typeof s === 'object') return { on: !!s.on, full: s.full && typeof s.full === 'object' ? s.full : null };
  } catch {}
  return { on: false, full: null };
}

const BUTTONS = ['order_default', 'previous', 'play', 'next', 'headphones'];
let folder = 'images/controls/pink/';
const pic = n => `${folder}${n}.png`;
const setPic = (el, n) => { el.dataset.pic = n; const src = pic(n); if (el.getAttribute('src') !== src) el.src = src; };
// SVG in the skin's line style: a frame with an arrow to its upper right corner.
const BACK = '<svg viewBox="0 0 34 30"><rect x="9" y="7" width="16" height="16" rx="3"/><path d="M15 17l9-9M19 8h5v5"/></svg>';

export function mount(root, app) {
  root.innerHTML = `<div class="cover"><img alt=""></div><div class="title"></div><div class="artist"></div>
<div class="transport">${BUTTONS.map(n => `<button data-key="${n}" class="${n === 'play' ? 'big' : ''}"><img data-pic="${n}" src="${pic(n)}" alt=""></button>`).join('')}</div>
<time class="pos"></time><div class="rail seek"><div></div><img data-pic="butterfly" src="${pic('butterfly')}" alt=""></div><time class="len"></time>
<button class="back" title="${t('webMiniBack')}">${BACK}</button><button class="heart">♡</button><button class="share">&#xE72D;</button>${CORNERS}`;
  const $ = s => root.querySelector(s), cover = $('.cover img');
  cover.onerror = () => { if (!nextCover(cover)) cover.hidden = true; };
  cover.onload = () => { cover.hidden = false; };
  bindShare($('.share'), app, showMenu);
  const like = () => { $('.heart').textContent = app.now && app.favorites.has(app.now.handle) ? '♥' : '♡'; };
  app.on('favorites', like);
  app.on('now', () => {
    const n = app.now, src = n && api.cover(n.handle, 200);
    if (n) { if (cover.getAttribute('src') !== src) cover.src = src; } else { cover.removeAttribute('src'); cover.hidden = true; }
    $('.title').textContent = n ? n.title : 'Hariiro';
    $('.artist').textContent = n ? n.artist : t('webStopped');
    $('.len').textContent = time(n?.duration);
    like();
  });
  let seeking = null;
  const show = position => {
    $('.pos').textContent = time(position);
    $('.seek').style.setProperty('--v', app.now?.duration ? Math.min(1, position / app.now.duration) : 0);
  };
  app.on('playback', () => {
    setPic($('[data-key=play] img'), app.playing ? 'pause' : 'play');
    setPic($('[data-key=order_default] img'), orderPicture(app.order));
    $('[data-key=order_default]').classList.toggle('stop', !!app.stopAfter);
    if (seeking === null) show(app.position);
  });
  app.on('look', () => {
    folder = app.look.controls();
    root.querySelectorAll('img[data-pic]').forEach(el => setPic(el, el.dataset.pic));
  });
  // The footer's own buttons do the work (order menu, device menu): one behaviour in both places.
  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b?.dataset.key) document.querySelector(`#footer [data-key=${b.dataset.key}]`)?.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: e.clientX, clientY: e.clientY }));
    else if (b?.classList.contains('back')) app.setMini(false);
    else if (b?.classList.contains('heart')) app.toggleFavorite(app.now?.handle);
  });
  const seek = $('.seek');
  const at = e => { const r = seek.getBoundingClientRect(); return railValue(e.clientX - r.left, r.width); };
  let held = false;
  seek.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault();
    held = true;
    try { seek.setPointerCapture(e.pointerId); } catch {}
    if (app.now && app.canSeek) { seeking = at(e) * app.now.duration; show(seeking); }
  });
  seek.addEventListener('pointermove', e => { if (held && app.now && app.canSeek) { seeking = at(e) * app.now.duration; show(seeking); } });
  const release = ok => () => {
    if (!held) return;
    held = false;
    const to = seeking;
    seeking = null;
    if (ok && to !== null) app.seek(to); else show(app.position);
  };
  seek.addEventListener('pointerup', release(true));
  seek.addEventListener('pointercancel', release(false));
  // Anywhere else: move the window; a second press soon after on the same spot goes back.
  let last = null;
  root.addEventListener('mousedown', e => {
    if (e.button !== 0 || e.target.closest('button, .seek')) return;
    const now = { t: e.timeStamp, x: e.screenX, y: e.screenY };
    if (isDoubleClick(last, now)) { last = null; app.setMini(false); return; }
    last = now;
    api.startDrag().catch(() => {});
  });
}

// Entering and leaving: the window's bounds and minimum size; the full bounds are kept in localStorage.
// The host has no largest size. Its full-screen state takes the resize border away, so the mini player is that
// state at 440 x 140: no edge to drag. Both calls go out together, so the screen-sized window is not seen.
export function createMini(storage = localStorage) {
  let state = readState(storage.getItem(KEY));
  const save = () => storage.setItem(KEY, JSON.stringify(state));
  return {
    get on() { return state.on; },
    async enter() {
      // A maximised window is restored first: its normal size is the one to keep.
      const s = await api.windowState();
      if (s.maximized) await api.restore();
      const b = await api.bounds();
      const edge = state.on ? 0 : edgeOf(b, innerWidth, devicePixelRatio); // on already: b is the mini player's
      if (!state.on) state = { on: true, full: { x: b.x, y: b.y, width: b.width, height: b.height, edge, maximized: !!s.maximized } };
      save();
      await api.setMinSize(MINI_W, MINI_H);
      await Promise.all([api.setLocked(true), api.setBounds(miniBounds(b, devicePixelRatio, edge))]);
    },
    async leave() {
      const full = state.full, b = await api.bounds();
      state = { on: false, full: null };
      save();
      const to = fullBounds(full, b);
      await Promise.all([api.setLocked(false), to && api.setBounds(to)]);
      await api.setMinSize(...FULL_MIN);
      if (full?.maximized) await api.maximize();
    },
    FULL_MIN,
  };
}
