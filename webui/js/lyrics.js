import { api, findCommand } from './api.js';
import { showMenu } from './menu.js';
import { currentIndex, lineGlyphs, lyricFiles, newestFirst, parseLrc, profileFolder, wideLyricFiles } from './lrc.js';
import { CORNERS, esc, t, time } from './util.js';

const tools = () => globalThis.HariiroLyricTools;
const ESLYRIC_CFG = '%profile%\\configuration\\foo_uie_eslyric.dll.cfg';
const BROAD_TAGS = ['SYNCED LYRICS', 'LYRICS', 'UNSYNCED LYRICS', 'SYNCEDLYRICS', 'UNSYNCEDLYRICS', 'LRC'];
const MARK = '', SEP = '\u0001';
export const FOLDER_KEY = 'hariiro.lyrics.folder'; // a folder the user chose, searched besides the usual ones
const chosenFolder = () => localStorage.getItem(FOLDER_KEY) || '';
const WATCH_MS = 4000, SETTLE_MS = 175;

let settingsCache = { time: -1, value: null };
async function eslyricSettings() {
  const info = await api.fileInfo(ESLYRIC_CFG);
  if (!info) return null;
  if (info.time !== settingsCache.time) settingsCache = { time: info.time, value: tools().eslyricSettings(await api.readText(ESLYRIC_CFG)) };
  return settingsCache.value;
}
async function fromTags(track, names) {
  const wanted = (names && names.length ? names : BROAD_TAGS).map(n => String(n).replace(/_/g, ' ').trim());
  const values = (await api.format(track.handle, wanted.map(n => `$meta(${n},0)`).join(SEP))).split(SEP).filter(v => v.trim());
  for (const kind of ['synced', null]) {
    for (const v of values) {
      const p = parseLrc(v);
      if (kind ? p.kind === kind : p.kind !== 'empty') return { ...p, source: 'tags' };
    }
  }
  return null;
}
async function firstReadable(files) {
  const found = await Promise.all(files.map(async path => ({ path, time: (await api.fileInfo(path))?.time ?? null })));
  for (const path of newestFirst(found)) {
    const p = parseLrc(await api.readText(path).catch(() => ''));
    if (p.kind !== 'empty') return { ...p, source: path };
  }
  return null;
}
async function fileFields(track, settings) {
  const loc = settings ? settings.location.replace(/%fb2k_profile_path%/gi, MARK) : '', name = settings?.filename || '';
  const f = (await api.format(track.handle, ['$if2(%title%,)', '$if2(%artist%,$if2(%album artist%,))', '[$meta(album)]',
    '[$meta(album artist)]', '[$num(%tracknumber%,2)]', loc, name, '%path%'].join(SEP))).split(SEP);
  // %path%: the host's own is relative (file-relative://) when a portable foobar2000 and the music share a drive.
  return { path: f[7] || track.absolutePath || track.handle, title: f[0], artist: f[1], album: f[2], albumArtist: f[3],
    track: f[4], eslDir: profileFolder(f[5], MARK), eslName: f[6] };
}
async function fromFiles(track, settings) {
  const files = lyricFiles(await fileFields(track, settings), tools()), found = await firstReadable(files);
  if (found) return { ...found, watch: [...files.slice(0, files.own), found.source], eslyric: files.slice(0, files.eslyric) };
  // Nothing yet: also the files next to the track, where a lyric file may be put by hand.
  return { kind: 'empty', lines: [], watch: files.slice(0, files.own + 5) };
}
// The skin's default "Follow ESLyric settings": ESLyric's own sources in its order. The skin's other choices are
// not asked for: the sources unticked in ESLyric and the other folders are tried before giving up.
export function lyricSources(sources) {
  const { TAGS, LOCAL_FILE } = tools().ESLYRIC_SOURCES;
  return [...new Set([...(sources || []).filter(s => s.on).map(s => s.id), LOCAL_FILE, TAGS])].filter(id => id === TAGS || id === LOCAL_FILE);
}
export async function findLyrics(track) {
  if (!track) return { kind: 'empty', lines: [], message: t('lyricsNoPlaying') };
  const S = tools().ESLYRIC_SOURCES, settings = await eslyricSettings().catch(() => null);
  let watch = [];
  for (const id of lyricSources(settings && (settings.sources || [S.TAGS, S.LOCAL_FILE].map(id => ({ id, on: true }))))) {
    const found = id === S.TAGS ? { ...await fromTags(track, settings?.tags), eslyric: settings && [] } : await fromFiles(track, settings);
    if (found?.watch) watch = found.watch;
    if (found?.kind && found.kind !== 'empty') return { ...found, watch };
  }
  const wide = await firstReadable(wideLyricFiles(await fileFields(track, settings), [chosenFolder()], tools()));
  if (wide) return { ...wide, watch: [...watch, wide.source] };
  return { kind: 'empty', lines: [], message: t('lyricsNoLocal'), hint: true, watch };
}
// ESLyric reads a track's lyrics once; after a change here (OpenLyrics saved some) it has to be told. Only when it
// reads the same ones: else it would search online and save its own over them.
export const eslyricFollows = (found, changed) => !!changed && found.kind !== 'empty' && !!found.eslyric
  && (found.source === 'tags' || found.eslyric.some(p => p.toLowerCase() === found.source.toLowerCase()));
// The card without lyrics: a button for each installed manual search, or the folder when there is none.
export const emptyCard = searches => `<p>${t('webNoLyrics')}</p>` + (searches.length
  ? `<small>${t('webManualSearch')}</small><div>${searches.map((s, i) => `<button data-n="${i}">${esc(s.name)}</button>`).join('')}</div>`
  : `<div><button data-n="-1">${esc(t('lyricsFolderTitle'))}…</button></div>`);
// The file commands of the menu: only those that help with what is shown.
export const lyricMenu = ({ kind, source, folder }) => [
  ...(kind !== 'empty' && source && source !== 'tags' ? [{ id: 'locate' }] : []),
  ...(kind === 'empty' || folder ? [{ id: 'folder', checked: !!folder }] : []),
];
// The skin's per-track timing offset (Round 18): the key is the file path and subsong, + shows lyrics earlier.
export const trackKey = track => (track ? String(track.absolutePath ?? track.handle ?? '') + '#' + String(track.subsong ?? 0) : '');
export const offsetLabel = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + ' s';
// Dragging the lyrics: up by n lines shows the line n later; released, it plays from there.
export const dragTarget = (first, deltaPx, lineH, count) => Math.max(0, Math.min(count - 1, first + Math.round(deltaPx / lineH)));
const DRAG_PX = 6, ESLYRIC_SEARCH = 'View/ESLyric/Search...', ESLYRIC_RELOAD = 'View/ESLyric/Reload lyric', OPENLYRICS_SEARCH = 'OpenLyrics/Search for lyrics (manually)';
// The manual searches that are installed: ESLyric's window (a main-menu command) and OpenLyrics' (a command of
// the track's own menu, by its id there).
export function lyricSearches(main, context) {
  const inTree = (nodes, path) => { for (const n of nodes || []) { if (n.path === path) return n; const f = inTree(n.children, path); if (f) return f; } return null; };
  const ol = inTree(context, OPENLYRICS_SEARCH);
  return { eslyric: findCommand(main, ESLYRIC_SEARCH) ? ESLYRIC_SEARCH : null, openlyrics: ol && ol.enabled !== false ? ol.commandId : -1 };
}
const fingerprint = r => r.kind + '|' + (r.source || '') + '|' + r.lines.map(v => (v.time ?? '') + '~' + v.text + '~' + (v.karaoke || []).map(k => k.time + ':' + k.text).join('|')).join('\n');

// ESLyric and OpenLyrics save without telling anyone. Each call compares the files' stamps with those before the last
// search, and searches again when they differ: also the first time, as lyrics may have been saved since the page's own search.
export function watchFiles(stampsOf, search) {
  let seen = null;
  return async () => {
    const now = await stampsOf().catch(() => '');
    if (now !== seen) await search();
    seen = now;
  };
}

export function mount(root, app) {
  root.innerHTML = `<div class="lines"><div class="roll"></div></div><div class="offset" hidden></div><div class="scrub" hidden></div>${CORNERS}`;
  const box = root.querySelector('.lines'), roll = root.querySelector('.roll'), badge = root.querySelector('.offset'), scrub = root.querySelector('.scrub');
  const offsets = tools().createOffsets('Hariiro.Lyrics.TrackOffsets.v1');
  const offset = () => offsets.get(trackKey(app.now));
  const showOffset = () => { const v = state.kind === 'synced' ? offset() : 0; badge.hidden = !v; badge.textContent = v ? t('lyricOffset') + ' ' + offsetLabel(v) : ''; };
  let state = { kind: 'empty', lines: [], message: t('notPlaying') }, key = null, print = '', loading = 0;
  let drag = null, preview = -1; // a drag of the lyrics, the line it would play from
  let rows = [], focus = null, last = 0, shownIndex = -2, glyphs = [], plainTop = 0, timer = 0;

  const lineH = () => Math.min(44, Math.max(32, Math.floor((box.clientHeight) / 5)));
  const now = () => app.positionNow() + offset();
  const build = () => {
    focus = null; shownIndex = -2; plainTop = 0;
    roll.style.transform = '';
    if (state.kind === 'empty') {
      roll.innerHTML = `<div class="hint">${state.hint ? `<p>${t('webNoLyrics')}</p>` : `<p>${esc(state.message)}</p>`}</div>`;
      rows = [];
      if (state.hint) offerHelp(roll.querySelector('.hint'));
      showOffset();
      return;
    }
    const h = lineH();
    roll.style.setProperty('--h', h + 'px');
    roll.innerHTML = state.lines.map((l, i) => `<div class="line" data-i="${i}" style="top:${i * h}px">${esc(state.kind === 'plain' ? l : l.text)}</div>`).join('');
    rows = [...roll.children];
    showOffset();
    paint();
  };
  // No lyrics: one click opens a manual search, or chooses a folder when none is installed.
  const warn = err => console.warn('Hariiro lyrics: ' + err.message);
  const searches = async track => {
    const [main, context] = await Promise.all([api.mainMenu().catch(() => []), track ? api.contextMenu([track.handle]).catch(() => []) : []]);
    const s = lyricSearches(main, context);
    return [...(s.eslyric ? [{ name: 'ESLyric', label: t('webESLyricSearch'), disabled: !track, run: () => api.run(s.eslyric).catch(warn) }] : []),
      ...(s.openlyrics >= 0 ? [{ name: 'OpenLyrics', label: t('webOpenLyricsSearch'), run: () => api.runContext([track.handle], s.openlyrics).catch(warn) }] : [])];
  };
  const setFolder = path => { if (path) localStorage.setItem(FOLDER_KEY, path); else localStorage.removeItem(FOLDER_KEY); return load(true).then(run); };
  const chooseFolder = () => api.chooseFolder(t('lyricsFolderTitle')).then(p => p && setFolder(p)).catch(warn);
  async function offerHelp(hint) {
    const found = await searches(app.now);
    hint.innerHTML = emptyCard(found);
    hint.addEventListener('click', e => { const b = e.target.closest('button'); if (b) (found[b.dataset.n]?.run || chooseFolder)(); });
  }
  async function load(force) {
    const track = app.now, id = track ? track.handle : '';
    if (!force && id === key) return;
    const mine = ++loading;
    let next;
    try { next = await findLyrics(track); } catch (e) { console.warn('Hariiro lyrics: ' + e.message); next = { kind: 'empty', lines: [], message: t('noLyrics') }; }
    if (mine !== loading) return;
    const p = fingerprint(next);
    if (id === key && p === print) return;
    const changed = id === key && p !== print;
    key = id; print = p; state = next;
    build();
    if (eslyricFollows(next, changed)) api.mainMenu().then(m => findCommand(m, ESLYRIC_RELOAD) && api.run(ESLYRIC_RELOAD)).catch(warn);
  }

  // The skin's colours: played lines pink, the two around the current one brighter.
  function paint() {
    if (state.kind !== 'synced' || !rows.length || preview >= 0) return;
    const h = lineH(), time = now(), n = currentIndex(state.lines, time), target = Math.max(0, n), at = performance.now();
    if (focus === null || Math.abs(focus - target) > 12) focus = target;
    else focus += (target - focus) * (1 - Math.exp(-Math.max(1, Math.min(110, at - (last || at - 35))) / SETTLE_MS));
    if (Math.abs(target - focus) < 0.006) focus = target;
    last = at;
    const y = `translateY(${(box.clientHeight / 2 - focus * h - h / 2).toFixed(1)}px)`;
    if (roll.style.transform !== y) roll.style.transform = y;
    if (n !== shownIndex) {
      rows.forEach((r, i) => {
        const d = target - i;
        r.className = 'line' + (i === target ? ' current' : d > 0 && n >= 0 ? (d < 3 ? ' played near' : ' played') : (-d < 3 ? ' next near' : ''));
      });
      const old = rows[shownIndex];
      if (old) old.textContent = state.lines[shownIndex].text;
      glyphs = [];
      if (n >= 0) {
        glyphs = lineGlyphs(state.lines, n, app.now?.duration, tools().singSeconds);
        rows[n].innerHTML = glyphs.map(g => `<i>${esc(g.char)}</i>`).join('') + '<b></b>';
      }
      shownIndex = n;
    }
    if (n >= 0) {
      const marks = rows[n].children, karaoke = !!state.lines[n].karaoke?.length;
      glyphs.forEach((g, i) => {
        const c = time + (karaoke ? 0.02 : 0) >= g.end ? 'sung' : karaoke && time >= g.at ? 'singing' : '';
        if (marks[i].className !== c) marks[i].className = c;
      });
      const next = state.lines[n + 1], d = next ? next.time - state.lines[n].time : 0;
      const bar = `scaleX(${d > 0 ? Math.max(0, Math.min(1, (time - state.lines[n].time) / d)).toFixed(3) : 0})`;
      if (marks[glyphs.length].style.transform !== bar) marks[glyphs.length].style.transform = bar;
    }
  }
  // 20 frames a second while the lyrics move, as the skin (10 when saving power); nothing while paused.
  // A timer, not requestAnimationFrame: that one stops in a hidden or minimised window, and the lyrics must
  // be right the moment it shows again.
  const tick = () => { paint(); timer = app.playing ? setTimeout(tick, app.rates.lyrics) : 0; };
  const run = () => { clearTimeout(timer); tick(); };

  app.on('now', () => load(false).then(run));
  app.on('playback', run);
  addEventListener('resize', () => { if (rows.length) build(); });
  // Every few seconds only ESLyric's and OpenLyrics' own file(s), the file in use and its
  // settings are looked at; a change there means a full search again. Tags: on the host's metadb event.
  const stampsOf = async () => (await Promise.all([ESLYRIC_CFG, ...(state.watch || [])].map(p => api.fileInfo(p)))).map(i => i?.time ?? '-').join();
  const check = watchFiles(stampsOf, () => load(true));
  setInterval(() => { if (app.now && !document.hidden) check(); }, WATCH_MS);
  app.on('tags', () => { if (app.now) load(true); });
  // Click a line to play from it, or drag the lyrics and release on a line (js/hariiro_lyrics.js).
  const cueAt = y => { const r = box.getBoundingClientRect(); return Math.max(0, Math.min(state.lines.length - 1, Math.round((focus ?? 0) + (y - r.top - box.clientHeight / 2) / lineH()))); };
  const jump = i => { const l = state.lines[i]; if (l && Number.isFinite(l.time)) { focus = i; app.seek(Math.max(0, l.time - offset())); } };
  box.addEventListener('pointerdown', e => {
    if (e.button !== 0 || state.kind !== 'synced' || !rows.length || !app.now?.duration) return;
    drag = { y: e.clientY, first: cueAt(e.clientY), moved: false };
    try { box.setPointerCapture(e.pointerId); } catch { /* not a live pointer: the drag still works inside the element */ }
  });
  box.addEventListener('pointermove', e => {
    if (!drag) return;
    const delta = drag.y - e.clientY;
    if (Math.abs(delta) > DRAG_PX) drag.moved = true;
    if (!drag.moved) return;
    const next = dragTarget(drag.first, delta, lineH(), state.lines.length);
    if (next === preview) return;
    rows[preview]?.classList.remove('aim');
    preview = next;
    rows[preview].classList.add('aim');
    root.classList.add('scrubbing');
    roll.style.transform = `translateY(${(box.clientHeight / 2 - preview * lineH() - lineH() / 2).toFixed(1)}px)`;
    scrub.hidden = false;
    scrub.textContent = '↕ ' + time(state.lines[preview].time) + '  ·  ' + t('lyricReleaseJump');
  });
  const endDrag = (e, ok) => {
    if (!drag) return;
    const d = drag, target = d.moved ? dragTarget(d.first, d.y - e.clientY, lineH(), state.lines.length) : cueAt(e.clientY);
    drag = null;
    rows[preview]?.classList.remove('aim');
    preview = -1;
    root.classList.remove('scrubbing');
    scrub.hidden = true;
    if (ok) jump(target);
    paint();
  };
  box.addEventListener('pointerup', e => endDrag(e, true));
  box.addEventListener('pointercancel', e => endDrag(e, false));
  root.addEventListener('contextmenu', async e => {
    e.preventDefault();
    const key = trackKey(app.now), timed = state.kind === 'synced' && !!key;
    const nudge = fn => () => { fn(); showOffset(); shownIndex = -2; paint(); };
    const found = await searches(app.now), folder = chosenFolder();
    const files = app.now ? lyricMenu({ ...state, folder }).map(i => (i.id === 'locate'
      ? { label: t('lyricLocate'), run: () => api.showFile(state.source).catch(warn) }
      : { label: t('lyricsFolderTitle') + (folder ? ': ' + folder : '…'), checked: i.checked, run: () => (folder ? setFolder('') : chooseFolder()) })) : [];
    showMenu(e.clientX, e.clientY, [
      ...found, ...files,
      { label: t('lyricReload'), run: () => load(true).then(run) },
      { sep: true },
      { label: t('lyricEarlier'), disabled: !timed, run: nudge(() => offsets.nudge(key, 1)) },
      { label: t('lyricLater'), disabled: !timed, run: nudge(() => offsets.nudge(key, -1)) },
      { label: t('lyricOffsetReset') + ' (' + offsetLabel(offset()) + ')', disabled: !timed, run: nudge(() => offsets.reset(key)) },
    ]);
  });
  box.addEventListener('wheel', e => {
    if (state.kind !== 'plain') return;
    const h = lineH(), visible = Math.max(1, Math.floor(box.clientHeight / h));
    plainTop = Math.max(0, Math.min(Math.max(0, rows.length - visible), plainTop + Math.sign(e.deltaY) * 2));
    roll.style.transform = `translateY(${-plainTop * h}px)`;
  }, { passive: true });
}
