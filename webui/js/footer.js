import { api, nextCover } from './api.js';
import { showMenu } from './menu.js';
import { CORNERS, time, t } from './util.js';

// foobar2000's order numbers. 6 is the second "random" some versions have.
export const ORDERS = [['order_default', 'orderDefault'], ['order_repeat_playlist', 'orderRepeatPlaylist'], ['order_repeat_track', 'orderRepeatTrack'],
  ['order_random', 'orderRandom'], ['order_shuffle_tracks', 'orderShuffleTracks'], ['order_shuffle_albums', 'orderShuffleAlbums']];
export const orderPicture = n => (n === 6 ? 'order_random' : (ORDERS[n] || ORDERS[0])[0]);
// Place on a rail (6 px of it on each side are the knob's) -> 0..1.
export const railValue = (x, width) => Math.max(0, Math.min(1, (x - 6) / Math.max(1, width - 12)));
// The skin's volume rail (js/hariiro_footer_slider.js): dB = 50·log10(0.99·f + 0.01), so the left half is not silent.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const railToDb = f => clamp(50 * Math.log10(0.99 * clamp(f, 0, 1) + 0.01), -100, 0);
export const dbToRail = db => (db <= -100 ? 0 : clamp((10 ** (db / 50) - 0.01) / 0.99, 0, 1));
// The host's playback.setVolume takes a percentage of the amplitude: dB = 20·log10(p / 100).
export const dbToPercent = db => (db <= -100 ? 0 : 100 * 10 ** (db / 20));
// The wheel: 2.5 dB on the volume, 5 s on the seek bar (up = louder / later).
export const volumeStep = (db, deltaY) => clamp(db - Math.sign(deltaY) * 2.5, -100, 0);
export const seekStep = (position, length, deltaY) => clamp(position - Math.sign(deltaY) * 5, 0, length);
// The headphones button: foobar2000's output devices, the current one ticked (js/hariiro_transport.js).
export const deviceItems = (devices, pick) => devices.slice(0, 60).map(d => ({ label: d.name, checked: !!d.isCurrent, run: () => pick(d) }));

const BUTTONS = [['order_default', 25], ['seek_backward_5', 88], ['previous', 151], ['play', 214], ['next', 277], ['seek_forward_5', 340], ['headphones', 403]];
// The accent's pictures (look.controls(): images/controls/<colour>/[light/]); every <img> names its picture.
let folder = 'images/controls/pink/';
const pic = n => `${folder}${n}.png`;
const img = n => `<img data-pic="${n}" src="${pic(n)}" alt="">`;
const setPic = (el, n) => { el.dataset.pic = n; const src = pic(n); if (el.getAttribute('src') !== src) el.src = src; };

// The order button's menu: the playback orders, then "Stop after current" (js/hariiro_transport.js showPlaybackOrder).
export const orderItems = app => [...ORDERS.map(([name, key], i) => (
  { label: t(key), checked: orderPicture(app.order) === name, run: () => app.setOrder(i) })),
{ sep: true }, { label: t('stopAfterCurrent'), checked: !!app.stopAfter, run: () => app.toggleStopAfter() }];

export function mount(root, app) {
  root.innerHTML = `<div class="shine"></div><div class="cover"><img alt=""></div><div class="title"></div><div class="artist"></div><div class="tech"></div>
<div id="transport">${BUTTONS.map(([n, x]) => `<button data-key="${n}" class="${n === 'play' ? 'big' : ''}" style="left:${x}px">${img(n)}</button>`).join('')}</div>
<button class="pill" id="desk"><span>Desk —</span></button><button class="pill" id="queue"><span>QUEUE</span></button>
<img class="speaker" data-pic="speaker" src="${pic('speaker')}" alt=""><div class="rail" id="volume"><div></div>${img('volume_thumb')}</div>
<time id="pos"></time><div class="rail" id="seek"><div></div>${img('butterfly')}</div><time id="len"></time>${CORNERS}`;
  const $ = s => root.querySelector(s), cover = $('.cover img');
  cover.onerror = () => { if (!nextCover(cover)) cover.hidden = true; };
  cover.onload = () => { cover.hidden = false; };
  app.on('now', () => {
    const n = app.now;
    const src = n && api.cover(n.handle, 200);
    if (n) { if (cover.getAttribute('src') !== src) cover.src = src; } else { cover.removeAttribute('src'); cover.hidden = true; }
    $('.title').textContent = n ? n.title : 'Hariiro';
    $('.artist').textContent = n ? n.artist : t('webStopped');
    $('.tech').textContent = n ? [n.codec, n.bitrate && n.bitrate + ' kbps'].filter(Boolean).join(' · ') : '';
    $('#len').textContent = time(n?.duration);
  });
  app.on('playback', () => {
    setPic($('[data-key=play] img'), app.playing ? 'pause' : 'play');
    setPic($('[data-key=order_default] img'), orderPicture(app.order));
    $('[data-key=order_default]').classList.toggle('stop', !!app.stopAfter);
    if (seeking === null) show(app.position);
    $('#volume').style.setProperty('--v', app.muted ? 0 : app.volume);
  });
  app.on('look', () => {
    folder = app.look.controls();
    root.querySelectorAll('img[data-pic]').forEach(el => setPic(el, el.dataset.pic));
  });
  app.on('queueOpen', () => $('#queue').classList.toggle('on', app.queueOpen));
  app.on('desk', () => {
    $('#desk').classList.toggle('on', !!app.desk?.on);
    $('#desk span').textContent = app.desk ? (app.desk.on ? 'Desk ON' : 'Desk OFF') : 'Desk —';
  });

  let seeking = null; // place under the pointer while the butterfly is dragged
  const show = position => {
    $('#pos').textContent = time(position);
    $('#seek').style.setProperty('--v', app.now?.duration ? Math.min(1, position / app.now.duration) : 0);
  };
  const orderMenu = e => showMenu(e.clientX, e.clientY - 226, orderItems(app));
  const DO = {
    order_default: orderMenu, seek_backward_5: () => app.seekBy(-5), seek_forward_5: () => app.seekBy(5),
    previous: () => app.previous(), next: () => app.next(), play: () => app.playOrPause(),
    headphones: async e => {
      const b = e.target.closest('button').getBoundingClientRect();
      let items;
      try { items = deviceItems(await api.outputDevices(), d => api.setOutputDevice(d.outputId, d.deviceId).catch(err => app.undo.say('tracks', t('deviceFailed') + (err?.message || err)))); } catch { items = []; }
      if (!items.length) items = [{ label: t('deviceMissing'), disabled: true }];
      showMenu(b.left, b.top - 8 - Math.min(items.length, 16) * 27, items);
    },
  };
  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b?.dataset.key) DO[b.dataset.key]?.(e);
    else if (b?.id === 'desk') app.toggleDesk();
    else if (b?.id === 'queue') app.toggleQueue();
  });

  const rail = (el, move, done) => {
    const at = e => { const r = el.getBoundingClientRect(); return railValue(e.clientX - r.left, r.width); };
    let held = false;
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      e.preventDefault(); // no dragging of the knob's picture
      held = true; el.setPointerCapture(e.pointerId); move(at(e));
    });
    el.addEventListener('pointermove', e => { if (held) move(at(e)); });
    el.addEventListener('pointerup', () => { if (held) { held = false; done(true); } });
    el.addEventListener('pointercancel', () => { if (held) { held = false; done(false); } });
  };
  // The place is only previewed while dragging; foobar2000 seeks once, on release.
  rail($('#seek'), v => { if (app.now && app.canSeek) { seeking = v * app.now.duration; show(seeking); } }, ok => {
    const to = seeking;
    seeking = null;
    if (ok && to !== null) app.seek(to); else show(app.position);
  });
  let frame = 0, wanted = 0;
  const volume = v => { wanted = v; frame ||= requestAnimationFrame(() => { frame = 0; app.setVolume(wanted); }); };
  rail($('#volume'), volume, () => {});
  $('#volume').addEventListener('wheel', e => { e.preventDefault(); volume(dbToRail(volumeStep(railToDb(frame ? wanted : app.volume), e.deltaY))); }, { passive: false });
  $('#seek').addEventListener('wheel', e => {
    e.preventDefault();
    if (app.now?.duration > 0 && app.canSeek && seeking === null) app.seek(seekStep(app.positionNow(), app.now.duration, e.deltaY));
  }, { passive: false });
}
