// The share button (js/hariiro_share.js): a picture of the playing track (cover, title, artist, album), its
// streaming link, or both, on the clipboard. The picture is also saved as %profile%\hariiro-share.png. Layout
// and link search are the skin's scripts (HariiroShareCard.layout, HariiroShareLinks); here the page draws
// the card on a canvas and copies it itself. Nothing is sent unless an item with a link is picked.
import { api, nextCover } from './api.js';
import { t } from './util.js';

export const SOURCE_KEY = 'hariiro.share.link'; // HariiroShared.PVAR.shareLinkSource
const PICTURE = '%profile%\\hariiro-share.png';
const SOURCES = { netease: 'shareNetease', qq: 'shareQq', apple: 'shareApple', youtube: 'shareYoutube', spotify: 'shareSpotify', amazon: 'shareAmazon' };
const CARD_LABEL = { spotify: 'Spotify', amazon: 'Amazon Music' }; // the menu says "search results" for these
const TIMEOUT_MS = 10000, STATUS_MS = 4500, MARK_MS = 2500;
const language = () => window.HariiroI18n.current();
const links = () => window.HariiroShareLinks;

const clean = s => String(s || '').replace(/[\r\n\t]+/g, ' ').trim();
export const trackOf = n => ({ title: clean(n.title), artist: clean(n.artist || n.albumArtist), album: clean(n.album), ms: Math.round((n.duration || 0) * 1000) });
export const withTimeout = (p, ms) => {
  let timer;
  return Promise.race([p, new Promise((_, no) => { timer = setTimeout(() => no(new Error('timeout')), ms); })]).finally(() => clearTimeout(timer));
};

// --- the picture: HariiroShareCard.render on a canvas ---------------------------------------------
const css = c => `rgb(${c >>> 16 & 255} ${c >>> 8 & 255} ${c & 255} / ${((c >>> 24) / 255).toFixed(3)})`;
function loadCover(handle) {
  return new Promise(done => {
    const img = new Image();
    img.crossOrigin = 'anonymous'; // else the canvas could not be read back
    img.onload = () => done(img);
    img.onerror = () => nextCover(img) || done(null);
    img.src = api.cover(handle, 1000);
  });
}
function drawFill(g, img, x, y, w, h) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.max(w / iw, h / ih);
  g.drawImage(img, (iw - w / s) / 2, (ih - h / s) / 2, w / s, h / s, x, y, w, h);
}
export async function renderCard(meta, handle, link) {
  const { W, H, PAD, TOP, COVER, FONTS, COLORS, layout } = window.HariiroShareCard;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d'), cover = await loadCover(handle);
  const font = k => `${FONTS[k][2] ? 700 : 400} ${FONTS[k][1]}px "${FONTS[k][0]}", sans-serif`;
  const gradient = (x, y, x2, y2) => { const f = g.createLinearGradient(x, y, x2, y2); f.addColorStop(0, css(COLORS.blank1)); f.addColorStop(1, css(COLORS.blank2)); return f; };
  g.imageSmoothingQuality = 'high';
  g.fillStyle = css(COLORS.blank2);
  g.fillRect(0, 0, W, H);
  if (cover) {
    g.filter = 'blur(90px)';
    drawFill(g, cover, -200, -200, W + 400, H + 400);
    g.filter = 'none';
    g.fillStyle = css(COLORS.shade);
    g.fillRect(0, 0, W, H);
    drawFill(g, cover, PAD, TOP, COVER, COVER);
  } else {
    g.fillStyle = gradient(0, 0, 0, H);
    g.fillRect(0, 0, W, H);
    g.fillStyle = gradient(PAD, TOP, PAD + COVER, TOP + COVER);
    g.fillRect(PAD, TOP, COVER, COVER);
    g.fillStyle = css(COLORS.note);
    g.font = '300px "Segoe UI Symbol"';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('♪', PAD + COVER / 2, TOP + COVER / 2);
  }
  g.strokeStyle = css(COLORS.frame);
  g.lineWidth = 2;
  g.strokeRect(PAD, TOP, COVER, COVER);
  g.textBaseline = 'middle';
  const measure = (text, kind) => { g.font = font(kind); return g.measureText(text).width; };
  for (const r of layout(meta, link, measure)) {
    const right = r.kind === 'brand';
    g.font = font(r.kind);
    g.fillStyle = css(COLORS[r.kind]);
    g.textAlign = right ? 'right' : 'left';
    g.fillText(r.text, right ? r.x + r.w : r.x, r.y + r.h / 2);
  }
  return new Promise((ok, no) => canvas.toBlob(b => (b ? ok(b) : no(new Error('PNG'))), 'image/png'));
}
async function savePicture(blob) {
  const url = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
  await api.writeBase64(PICTURE, url.slice(url.indexOf(',') + 1));
}
// One clipboard item: a chat takes the picture, a text field the link.
const copyAll = (blob, text) => navigator.clipboard.write([new ClipboardItem({
  ...(blob ? { 'image/png': blob } : {}), ...(text ? { 'text/plain': new Blob([text], { type: 'text/plain' }) } : {}) })]);

const DEPS = {
  render: renderCard, save: savePicture, copy: copyAll, clock: globalThis,
  lookup: (meta, list) => links().lookup(meta, list, language(), (url, headers, body) => withTimeout(api.fetchText(url, headers, body), TIMEOUT_MS)),
  saved: () => api.fileExists(PICTURE), show: () => api.showFile(PICTURE),
};

// --- the button's state and menu ------------------------------------------------------------------
export function createShare(app, deps = DEPS) {
  const { clock } = deps;
  let statusTimer = 0, markTimer = 0;
  const changed = () => app.emit('share');
  const sources = () => links().prefs(window.panelsui.GetVariable(SOURCE_KEY, ''), language());
  const store = list => window.panelsui.SetVariable(SOURCE_KEY, list ? links().serialize(list) : '');
  const self = { busy: false, mark: '', status: '' };
  const say = text => {
    self.status = text;
    clock.clearTimeout(statusTimer);
    statusTimer = clock.setTimeout(() => { self.status = ''; changed(); }, STATUS_MS);
    changed();
  };
  const setMark = m => {
    self.mark = m;
    clock.clearTimeout(markTimer);
    markTimer = clock.setTimeout(() => { self.mark = ''; changed(); }, MARK_MS);
  };
  // picture / link: what is wanted.
  async function run(picture, link) {
    const now = app.now;
    if (self.busy) return;
    if (!now) { say(t('shareNothing')); return; }
    const meta = trackOf(now);
    self.busy = true;
    if (link) say(t('shareBusy')); else changed();
    try {
      const found = link ? await deps.lookup(meta, sources()).catch(e => { console.warn('Hariiro share link: ' + e.message); return null; }) : null;
      if (!picture && !found) { setMark('!'); say(t('shareLinkNone')); return; }
      let blob = null;
      if (picture) {
        blob = await deps.render(meta, now.handle, found && { label: CARD_LABEL[found.platform] || t(SOURCES[found.platform]), text: links().display(found.url) });
        await deps.save(blob);
      }
      await deps.copy(blob, !found ? '' : picture ? [meta.title, meta.artist].filter(Boolean).join(' - ') + '\r\n' + found.url : found.url);
      setMark('✓');
      say(!picture ? `${t('shareLinkCopied')} · ${t(SOURCES[found.platform])}\n${found.url}`
        : found ? `${t(found.search ? 'shareCopiedSearch' : 'shareCopied')}\n${found.url}` : t(link ? 'shareNoLink' : 'shareCopied'));
    } catch (e) {
      console.warn('Hariiro share: ' + (e?.message || e));
      setMark('!');
      say(t(picture ? 'shareFailed' : 'shareLinkFailed') + ' ' + (e?.message || e));
    } finally { self.busy = false; changed(); }
  }
  return Object.assign(self, {
    async items() {
      const list = sources(), off = !app.now || self.busy, noLink = off || !list.some(s => s.on);
      const saved = await Promise.resolve(deps.saved()).catch(() => false);
      const swap = (i, j) => () => { [list[i], list[j]] = [list[j], list[i]]; store(list); };
      return [
        { label: t('shareImage'), disabled: off, run: () => run(true, false) },
        { label: t('shareLink'), disabled: noLink, run: () => run(false, true) },
        { label: t('shareWithLink'), disabled: noLink, run: () => run(true, true) },
        { label: t('shareLinkSource'), items: [
          ...list.map((s, i) => ({ label: `${i + 1}. ${t(SOURCES[s.platform])}`, checked: s.on, items: [
            { label: t('shareUseSource'), checked: s.on, run: () => { s.on = !s.on; store(list); } },
            { sep: true },
            { label: '↑ ' + t('shareMoveUp'), disabled: i === 0, run: swap(i, i - 1) },
            { label: '↓ ' + t('shareMoveDown'), disabled: i === list.length - 1, run: swap(i, i + 1) },
            { label: '⤒ ' + t('shareMoveTop'), disabled: i === 0, run: () => { list.unshift(list.splice(i, 1)[0]); store(list); } },
          ] })),
          { sep: true },
          { label: t('shareDefaultOrder'), run: () => store(null) },
        ] },
        { sep: true },
        { label: t('shareShowFile'), disabled: !saved, run: () => Promise.resolve(deps.show()).catch(e => say(String(e?.message || e))) },
      ];
    },
  });
}

// The button itself, in the now-playing card and in the mini player.
export function bindShare(button, app, showMenu) {
  const paint = () => {
    const s = app.share;
    button.textContent = s.busy ? '…' : s.mark || '\uE72D';
    button.classList.toggle('mark', s.busy || !!s.mark);
    button.title = s.status;
  };
  button.addEventListener('click', async () => {
    const r = button.getBoundingClientRect();
    showMenu(r.left, r.bottom + 2, await app.share.items());
  });
  app.on('share', paint);
}
