import { api, isHost, on } from './api.js';
import { artistName, artistsOf, artistTracks, createQueue, isView } from './library.js';
import { createLook } from './look.js';
import { askText } from './menu.js';
import { editableRows, freeName, multiSelect, removable } from './playlists.js';
import { createUndo } from './undo.js';
import { placesOf, sortOrder, uniqueNew } from './drops.js';
import { guardPage } from './dnd.js';
import { t } from './util.js';
import * as topbar from './topbar.js';
import * as sidebar from './sidebar.js';
import * as tracklist from './tracklist.js';
import { changesPlaylist, pageKey, shortcutPath } from './keys.js';
import { createSync, nativePlace } from './sync.js';
import { createHistory } from './history.js';
import { CONTEXT_DEFAULTS, fromBase64, isCommand, parseShortcuts, shortcutFor, whileTyping } from './shortcuts.js';
import * as nowplaying from './nowplaying.js';
import * as lyrics from './lyrics.js';
import * as footer from './footer.js';
import * as queueView from './queue.js';
import * as miniView from './mini.js';
import { createShare } from './share.js';
import { createPower, RATES } from './power.js';
import { spectrumLevels, spectrumLook, spectrumRequest } from './spectrum.js';
import { dbToPercent, dbToRail, railToDb } from './footer.js';

document.documentElement.lang = window.HariiroI18n.current(); // the right Chinese or Japanese glyphs
const MODULES = { topbar, sidebar, tracklist, nowplaying, lyrics, footer, queue: queueView, mini: miniView };
const mini = miniView.createMini();
const QUEUE_OPEN = 'hariiro.queue.open';
const FAVORITES = 'Favorites';
const listeners = {};
const queue = createQueue(api, localStorage);
const staging = createQueue(api, localStorage, 'Hariiro import', 'hariiro.import.guid');
const hidden = guid => guid === queue.known() || guid === staging.known();

const report = e => console.warn('Hariiro: ' + (e?.message || e));
const message = e => String(e?.message || e).replace(/^[\w.]+: [A-Z_]+ /, '');
const later = (fn, ms) => { let id = 0; return () => { clearTimeout(id); id = setTimeout(() => fn().catch(report), ms); }; };
// Changes run one after another: a fast second click must not meet a half-filled queue.
let chain = Promise.resolve();
const change = fn => (chain = chain.then(fn).catch(report));
// The same chain, but the caller sees the failure.
const changeOrFail = fn => { const p = chain.then(fn); chain = p.catch(() => {}); return p; };

// State shared by the modules. A module reads it and listens; only `app` changes it.
const app = {
  view: 'playlists', demo: !isHost, artists: [], rates: RATES.full,
  playlists: [], libraryCount: 0, searchCount: 0, selected: 'library', tracks: [], query: '',
  followsPlayback: false, playedFrom: '', // "Cursor follows playback"; the view the playing list was started from
  now: null, location: null, state: 'stopped', position: 0, canSeek: false,
  volume: 0, volumeDb: -100, muted: false, queueOpen: localStorage.getItem(QUEUE_OPEN) === '1', order: 0, desk: null, favorites: new Set(),
  get playing() { return app.state === 'playing'; },
  // The mini player: the same window, 440 x 140 (mini.js). The class first on the way in, last on the way out.
  async setMini(on) {
    if (!isHost) { document.body.classList.toggle('mini', on); return; }
    try {
      if (on) { document.body.classList.add('mini'); await mini.enter(); } else { await mini.leave(); document.body.classList.remove('mini'); }
    } catch (e) { report(e); }
  },
  // The host sends the time once a second; between, it runs on while playing.
  positionAt: 0,
  positionNow() { return app.position + (app.playing ? Math.min(1.5, (performance.now() - app.positionAt) / 1000) : 0); },
  on(name, fn) { (listeners[name] ||= []).push(fn); },
  emit(name, data) { (listeners[name] || []).forEach(f => f(data)); },

  async select(guid, keep = false) {
    app.selected = guid;
    app.emit('selected');
    const query = app.query;
    const artist = artistName(guid);
    const option = api.followsPlayback().catch(() => false);
    const tracks = guid === 'library' ? await api.library()
      : guid === 'search' ? (query ? await api.query(query) : [])
        : artist !== null ? artistTracks(await api.library(), artist)
          : await api.playlistTracks(guid);
    app.followsPlayback = await option;
    if (app.selected !== guid || (guid === 'search' && app.query !== query)) return; // something newer was chosen
    app.tracks = tracks;
    app.tracksOf = guid;
    if (guid === 'library') app.libraryCount = tracks.length;
    if (guid === 'search') app.searchCount = tracks.length;
    app.emit('lists');
    app.emit('tracks', { keep });
  },
  async search(text) {
    const query = text.trim(), before = app.selected;
    if (query === app.query && (before === 'search' || !query)) return;
    app.query = query;
    if (!query) {
      app.searchCount = 0;
      if (before === 'search') await app.select(app.beforeSearch || 'library').catch(report);
      else app.emit('lists');
      return;
    }
    if (before !== 'search') app.beforeSearch = before;
    try { await app.select('search'); } catch (e) { // half-typed query syntax is an error, not a crash
      report(e);
      if (app.query !== query || app.selected !== 'search') return;
      app.tracks = [];
      app.tracksOf = 'search';
      app.searchCount = 0;
      app.emit('lists');
      app.emit('tracks', {});
    }
  },

  play(index) {
    const guid = app.selected, tracks = app.tracks;
    if (!tracks[index]) return;
    app.playedFrom = guid;
    return change(async () => {
      if (!isView(guid)) { await api.playTrack(guid, index); return; }
      app.played = null;
      if (await queue.play(tracks, index)) app.played = { from: guid, tracks };
    });
  },
  // removeFromCurrentPlaylist: the removed rows are kept with their places for the notice and Ctrl+Z.
  remove(rows) {
    const guid = app.selected;
    if (!rows.length || app.refused()) return;
    const removed = [...rows].sort((a, b) => a - b).filter(i => app.tracks[i]).map(i => ({ i, h: app.tracks[i].handle }));
    return change(() => removeTracks(guid, removed));
  },
  // The list on screen cannot be changed (a view of the library, a locked list): says so.
  refused() {
    const key = isView(app.selected) ? 'viewNotEditable' : app.playlists.find(p => p.guid === app.selected)?.locked ? 'playlistLocked' : '';
    if (key) app.undo.say('tracks', t(key));
    return !!key;
  },
  // Ctrl+C / X / V of the list. Pasted tracks come in as dropped ones do (sorted, no duplicates).
  clip: [],
  copy(rows, cut) {
    if (!rows.length || (cut && app.refused())) return;
    app.clip = rows.map(i => app.tracks[i]).filter(Boolean);
    if (cut) app.remove(rows);
  },
  paste() {
    const guid = app.selected, tracks = app.clip;
    if (tracks.length && !app.refused()) guarded('tracks', () => importInto(guid, tracks))();
  },
  // The newest change of the whole window; then what foobar2000 still has of the playlist on screen (from before the start).
  async undoRedo(redo) {
    const guid = app.selected, own = !isView(guid) && !app.playlists.find(p => p.guid === guid)?.locked;
    if (own) await change(() => history.look(guid, onTracks)); // its event may still be on the way
    if (redo ? app.undo.keyRedo() : app.undo.keyUndo()) return;
    if (own && history.nativeOnly(guid)) await change(async () => {
      try { await (redo ? api.redo(guid) : api.undo(guid)); } catch { return; } // nothing to undo
      await history.note(guid);
    });
  },
  undo: createUndo(globalThis, () => app.emit('undo'), redo => app.undoRedo(redo)),
  say: (owner, e) => { report(e); app.undo.say(owner, t('playlistFailed') + ': ' + message(e)); },
  look: createLook(api, localStorage, () => app.emit('look')),
  setLanguage(l) { window.HariiroI18n.change(l); location.reload(); },

  // Sidebar: several own lists (Ctrl / Shift + click), and the actions of its menu.
  multi: null,
  queueGuid: () => queue.known(),
  // The rows selected in the list, for foobar2000 (sync.js).
  tracksOf: '', played: null,
  rows: [],
  chosen(rows, focus) {
    app.rows = rows;
    const guid = app.tracksOf;
    if (guid) sync.show({ guid, rows, focus, list: isView(guid) && nativePlace(guid, app.played, app.tracks).rows ? rows : null });
  },
  // A command of foobar2000's own menu: it must meet what is shown.
  async nativeCommand(c, path) {
    if (path === 'Edit/Undo' || path === 'Edit/Redo') return app.undoRedo(path === 'Edit/Redo');
    if (changesPlaylist(path) && app.refused()) return;
    try {
      await sync.flush();
      await api.runMain(c);
      if (path === 'Edit/Select all') app.emit('select-all');
    } catch (e) { report(e); }
  },
  editable: () => editableRows(app.playlists, queue.known()),
  multiSelect(guid, mods) {
    const s = multiSelect(app.multi, app.editable().map(p => p.guid), guid, mods, app.selected);
    if (!s) return false;
    app.multi = s;
    app.emit('selected');
    return true;
  },
  clearMulti() { if (app.multi) { app.multi = null; app.emit('selected'); } },
  restored: null,
  // Rows an undo put back, for the reloads that follow it (the skin's undoRestore marker lasts 3 s).
  takeRestored: guid => (app.restored?.guid === guid && performance.now() < app.restored.until ? app.restored.rows : []),
  toggleFavorite(handle) {
    if (!handle) return;
    return change(async () => {
      const guid = (await api.playlists()).find(p => p.name === FAVORITES)?.guid || await api.createPlaylist(FAVORITES);
      const at = (await api.playlistTracks(guid)).flatMap((t, i) => (t.handle === handle ? [i] : []));
      await (at.length ? api.remove(guid, at) : api.add(guid, [handle]));
      await refreshLists();
    });
  },
  // Drag and drop (dnd.js, drops.js): what a drop may do here, then doing it.
  dropContext: () => ({ view: app.view, selected: app.selected, editable: g => app.editable().some(p => p.guid === g && !p.locked) }),
  async dropped(source, target, d) {
    const owner = target.kind === 'queue' ? 'queue' : target.kind === 'list' ? 'tracks' : 'sidebar';
    let paths = [];
    try { if (source.kind === 'files') paths = await api.dropPaths(); } catch (e) { return app.say(owner, e); }
    return guarded(owner, async () => {
      const incoming = source.kind === 'tracks' ? source.tracks : await staged(paths);
      try {
        if (!incoming.length) return;
        if (target.kind === 'queue') await queueTracks(incoming);
        else if (target.kind === 'blank') await importAsNew(incoming);
        else await importInto(d.to, incoming);
      } finally { if (source.kind === 'files') await clearStaging(); }
    })();
  },
  // Show the playing track where it plays; a queue filled from a view is shown as that view.
  async showPlaying() {
    if (!app.now) return;
    const guid = app.location?.guid;
    const own = guid && guid !== queue.known();
    const here = isView(app.selected) && app.tracks.some(t => t.handle === app.now.handle);
    const target = own ? guid : here ? app.selected : 'library';
    if (target !== app.selected) await app.select(target).catch(report);
    app.emit('reveal');
  },

  seek(position) {
    if (!app.now || !app.canSeek) return;
    app.position = Math.max(0, Math.min(app.now.duration || 0, position));
    app.positionAt = performance.now();
    app.emit('playback');
    return api.seek(app.position).catch(report);
  },
  async seekBy(d) {
    if (!app.now) return;
    try { await app.seek(((await api.position()).position || 0) + d); } catch (e) { report(e); }
  },
  // v: the place on the skin's volume rail (0..1), see footer.js railToDb.
  async setVolume(v) {
    app.volume = Math.max(0, Math.min(1, v));
    app.volumeDb = railToDb(app.volume);
    const muted = app.muted;
    app.muted = false;
    app.emit('playback');
    try {
      if (muted) await api.toggleMute();
      await api.setVolume(dbToPercent(app.volumeDb));
    } catch (e) { report(e); }
  },
  // The top bar's Artists / Playlists: what the sidebar lists (the track list stays until a row is chosen).
  async setView(view) {
    if (view === 'artists') await app.loadArtists();
    app.view = view;
    app.clearMulti();
    app.emit('view');
  },
  async loadArtists() {
    const tracks = await api.library();
    app.libraryCount = tracks.length;
    app.artists = artistsOf(tracks);
  },
  // The QUEUE switch: the queue takes the lyrics' place (main.txt, hariiro.queue.open).
  toggleQueue() {
    app.queueOpen = !app.queueOpen;
    localStorage.setItem(QUEUE_OPEN, app.queueOpen ? '1' : '0');
    app.emit('queueOpen');
  },
  queueChange: changeOrFail,
  playOrPause: () => api.playOrPause().catch(report),
  next: () => api.next().catch(report),
  previous: () => api.previous().catch(report),
  toggleStopAfter: () => api.toggleStopAfter().then(refreshStopAfter).catch(report),
  setOrder: n => api.setOrder(n).catch(report),
  async toggleDesk() {
    if (!app.desk) return;
    await api.run(app.desk.path).catch(report);
    setTimeout(refreshDesk, 300);
  },
};

const sync = createSync(api, { queue, hidden, shown: () => app.selected, go: guid => app.select(guid).catch(report), report });
// In the same chain as change(), but a failure is shown in the panel's notice.
const guarded = (owner, fn) => () => {
  const p = chain.then(fn);
  chain = p.catch(() => {});
  return p.catch(e => app.say(owner, e));
};
// Dropped files: added to our own hidden list first (folders searched, other files skipped by foobar2000).
// While the playback queue points into it, it is never emptied (as the skin's Queue Buffer): new files go after.
async function staged(paths) {
  if (!paths.length) return [];
  const guid = await staging.ready();
  await clearStaging();
  const before = (await api.playlistTracks(guid)).length;
  await api.addPaths(guid, paths);
  return (await api.playlistTracks(guid)).slice(before);
}
async function clearStaging() {
  const guid = staging.known();
  if (guid && !(await api.queuedLists().catch(() => new Set([guid]))).has(guid)) await api.clear(guid).catch(report);
}
// The queue takes them as they come, each on its own (foobar2000's "Add to playback queue").
async function queueTracks(list) {
  const handles = list.map(x => x.handle), id = queueView.queueCommand(await api.contextMenu(handles));
  if (id < 0) throw new Error(t('queueDropFailed'));
  await api.runContext(handles, id);
}
// The skin's import into an ordinary playlist: files it has are skipped, then the whole list is sorted
// (album, disc, track, artist) and the first new row is selected and shown.
async function importInto(guid, incoming) {
  const before = await api.playlistTracks(guid), add = uniqueNew(before, incoming);
  if (add.length) {
    await api.add(guid, add.map(x => x.handle));
    const after = await api.playlistTracks(guid), order = sortOrder(after);
    if (order.some((v, i) => v !== i)) await api.reorder(guid, order);
    const fresh = placesOf(order, after.map((_, i) => i).slice(before.length));
    if (fresh.length) app.restored = { guid, rows: [Math.min(...fresh)], until: performance.now() + 1500 };
  }
  await api.setActive(guid).catch(report);
  await refreshLists();
  await app.select(guid);
  app.emit('reveal-selection');
}
// Files on the empty sidebar space: a new playlist, only when there is something to put in it.
async function importAsNew(incoming) {
  const add = uniqueNew([], incoming);
  if (!add.length) return;
  const guid = await api.createPlaylist(freeName(t('importedPlaylistName'), await takenNames()));
  await api.add(guid, sortOrder(add).map(i => add[i].handle));
  app.restored = { guid, rows: [0], until: performance.now() + 1500 };
  await api.setActive(guid).catch(report);
  await refreshLists();
  await app.select(guid);
  app.emit('reveal-selection');
}
const takenNames = async () => new Set((await api.playlists()).map(p => p.name));

// Every change of the user's playlists, for Ctrl+Z / Ctrl+Y (history.js).
const onTracks = fn => guarded('tracks', fn);
const history = createHistory(api, { undo: app.undo, locked: () => t('playlistLocked'),
  tracked: guid => !hidden(guid) && !app.playlists.find(p => p.guid === guid)?.locked,
  // The list is shown, the tracks that came back are selected.
  async shown(guid, rows) {
    if (rows.length) app.restored = { guid, rows, until: performance.now() + 1500 };
    await refreshLists();
    if (app.selected === guid) await app.select(guid, true); else await app.select(guid);
  } });
const removeTracks = (guid, removed) => history.own(guid, t('tracksRemoved') + ' ' + removed.length, onTracks, async () => {
  const now = await api.playlistHandles(guid);
  if (removed.every(r => now[r.i] === r.h)) await api.remove(guid, removed.map(r => r.i));
});
// js/playlist_browser.js: create, rename, duplicate, remove (one undoable action), import, music folders.
app.lists = {
  // The name is asked first: the dialog must not hold up other changes.
  create: async () => {
    const name = await askText(t('createPlaylist'), t('newPlaylistName'));
    if (name) await guarded('sidebar', async () => {
    if ((await takenNames()).has(name)) throw new Error(t('playlistExists'));
    const guid = await api.createPlaylist(name);
    await refreshLists();
    await app.select(guid);
    })();
  },
  rename: async p => {
    const name = await askText(t('renamePlaylist'), t('newName'), p.name);
    if (name && name !== p.name) await guarded('sidebar', async () => {
    if ((await takenNames()).has(name)) throw new Error(t('playlistExists'));
    await api.renamePlaylist(p.guid, name);
    await refreshLists();
    })();
  },
  // The search as an autoplaylist: foobar2000 keeps it up to date with the library.
  saveSearch: () => guarded('sidebar', async () => {
    if (!app.query) return;
    const guid = await api.createAutoplaylist(app.query);
    await refreshLists();
    await app.select(guid);
  })(),
  duplicate: p => guarded('sidebar', async () => {
    const guid = await api.duplicatePlaylist(p.guid, freeName(p.name + ' - Copy', await takenNames()));
    await refreshLists();
    await app.select(guid);
  })(),
  remove: (targets, again = false) => guarded('sidebar', async () => {
    const [all, queued] = await Promise.all([api.playlists(), api.queuedLists().catch(() => new Set())]);
    const want = new Set(targets.map(p => p.guid));
    const { ok, kept } = removable(all.filter(p => want.has(p.guid)), { playing: all.find(p => p.playing)?.guid, queued });
    const removed = [];
    let back = [];
    for (const p of ok.sort((a, b) => b.index - a.index)) {
      const handles = (await api.playlistTracks(p.guid)).map(x => x.handle);
      await api.removePlaylist(p.guid);
      removed.push({ guid: p.guid, name: p.name, index: p.index, handles });
    }
    app.multi = null;
    await refreshLists();
    if (removed.length) {
      const text = removed.length === 1 ? t('playlistDeleted') + ' ' + removed[0].name : t('playlistsDeleted') + ' ' + removed.length;
      app.undo.offer('sidebar', text, guarded('sidebar', async () => { back = await restorePlaylists(removed); }), () => app.lists.remove(app.playlists.filter(p => back.includes(p.guid)), true), again);
    }
    if (kept) app.undo.say('sidebar', t('cannotDeletePlaylist'));
  })(),
  importFolder: p => guarded('sidebar', async () => {
    await api.setActive(p.guid);
    await api.run('File/Add folder...');
  })(),
  musicFolders: guarded('sidebar', async () => {
    for (const run of [() => api.run('Library/Configure'), () => api.preferences()]) {
      try { await run(); return; } catch (e) { report(e); }
    }
  }),
};
// Ascending old places put every list back where it was, under a free name if it is taken now.
async function restorePlaylists(list) {
  const back = [];
  for (const s of [...list].sort((a, b) => a.index - b.index)) {
    const guid = await api.createPlaylist(freeName(s.name, await takenNames()), Math.min(s.index, (await api.playlists()).length));
    if (s.handles.length) await api.add(guid, s.handles);
    await history.note(guid, s.guid);
    back.push(guid);
  }
  await refreshLists();
  if (back.length > 1) { app.multi = { names: new Set(back), anchor: back[0] }; app.emit('selected'); }
  await app.select(back[0]);
  return back;
}

async function refreshLists() {
  const lists = await api.playlists();
  app.playlists = lists.filter(p => !hidden(p.guid));
  const fav = lists.find(p => p.name === FAVORITES);
  app.favorites = new Set(fav ? (await api.playlistTracks(fav.guid)).map(t => t.handle) : []);
  app.emit('lists');
  app.emit('favorites');
  if (!isView(app.selected) && !lists.some(p => p.guid === app.selected)) await app.select('library');
}
let trackChanged = false;
async function refreshPlayback() {
  const fresh = trackChanged;
  trackChanged = false;
  const [now, location, state, pos, option] = await Promise.all([api.nowPlaying(), api.location(), api.state(), api.position(), api.followsPlayback().catch(() => false)]);
  app.followsPlayback = option;
  app.now = state.state === 'stopped' ? null : now;
  app.location = app.now && location;
  app.state = state.state;
  app.canSeek = !!state.canSeek;
  app.position = app.now ? pos.position || 0 : 0;
  app.positionAt = performance.now();
  spectrum();
  app.emit('now');
  if (fresh && app.now) app.emit('newtrack');
  app.emit('playback');
}
const takeVolume = v => {
  const percent = Number(v.volume) || 0;
  app.volumeDb = Number.isFinite(v.volumeDb) ? v.volumeDb : percent > 0 ? 20 * Math.log10(percent / 100) : -100;
  app.volume = dbToRail(app.volumeDb);
  app.muted = !!v.isMuted;
  app.emit('playback');
};
const refreshStopAfter = async () => { app.stopAfter = await api.stopAfter().catch(() => false); app.emit('playback'); };
const refreshDesk = async () => { app.desk = await api.desktopLyrics().catch(() => null); app.emit('desk'); };

// One layout px as Panels UI draws it: 2 device px at 150 %. The fraction keeps it from rounding down.
const line = () => document.documentElement.style.setProperty('--line', Math.round(devicePixelRatio) / devicePixelRatio + 0.01 + 'px');
line();
addEventListener('resize', line);
app.share = createShare(app);
for (const el of document.querySelectorAll('[data-module]')) MODULES[el.dataset.module].mount(el, app);
guardPage();

const playbackSoon = later(refreshPlayback, 30);
const listsSoon = later(refreshLists, 80);
const tracksSoon = later(() => app.select(app.selected, true), 100);
const librarySoon = later(async () => {
  if (app.view === 'artists') { await app.loadArtists(); app.emit('view'); }
  if (isView(app.selected)) await app.select(app.selected, true);
  else { app.libraryCount = (await api.library()).length; app.emit('lists'); }
}, 800);
on('playback:trackChanged', () => { trackChanged = true; });
for (const e of ['trackChanged', 'stateChanged', 'stopped', 'paused', 'edited', 'dynamicInfoTrack']) on('playback:' + e, playbackSoon);
for (const e of ['seeked', 'time']) on('playback:' + e, d => { app.position = d.position; app.positionAt = performance.now(); app.emit('playback'); });
// Spectrum frames only while something plays and the window is visible.
let spectrumOn = '';
function spectrum() {
  const want = app.playing && !document.hidden ? spectrumRequest(spectrumLook(localStorage), app.rates.fps) : null, key = want ? JSON.stringify(want) : '';
  if (key !== spectrumOn) { spectrumOn = key; api.spectrum(want).catch(report); }
  if (!want) app.emit('spectrum', null);
}
on('audio:spectrum', d => { const v = spectrumLevels(d, spectrumLook(localStorage)); if (v) app.emit('spectrum', v); });
app.on('spectrumLook', spectrum);
app.power = createPower(async () => navigator.getBattery(), localStorage, saving => { app.rates = saving ? RATES.saving : RATES.full; spectrum(); app.emit('power'); });
document.addEventListener('visibilitychange', spectrum);
on('playback:volumeChanged', takeVolume);
on('playback:queueChanged', () => app.emit('queue'));
app.on('queueOpen', () => document.body.classList.toggle('queue-open', app.queueOpen));
on('playback:stopAfterCurrentChanged', d => { app.stopAfter = !!d.enabled; app.emit('playback'); });
on('playback:orderChanged', d => { app.order = d.order; app.emit('playback'); });
for (const e of ['itemsAdded', 'itemsRemoved', 'itemsReordered', 'itemsReplaced']) {
  on('playlist:' + e, d => {
    sync.changed(d.playlistGuid);
    if (hidden(d.playlistGuid)) return;
    change(() => history.look(d.playlistGuid, onTracks));
    listsSoon();
    if (d.playlistGuid === app.selected) tracksSoon();
  });
}
for (const e of ['created', 'removed', 'renamed', 'reordered']) on('playlist:' + e, listsSoon);
on('playlist:created', d => change(async () => {
  const guid = d?.playlistGuid || d?.guid;
  if (guid && !hidden(guid)) await history.look(guid, onTracks);
}));
for (const e of ['itemsAdded', 'itemsRemoved', 'itemsModified', 'initialized']) on('library:' + e, librarySoon);
on('playlist:activated', later(sync.activated, 100));
on('metadb:changed', () => app.emit('tags'));
// Ctrl+Z anywhere: the newest action of the whole window (HariiroUndo.keyUndo); not while typing.
const KEYS = { undo: () => app.undoRedo(false), redo: () => app.undoRedo(true) };
addEventListener('keydown', e => {
  const key = e.target.tagName === 'INPUT' || document.querySelector('.menu, .ask') ? '' : pageKey(e);
  if (!key) return;
  e.preventDefault();
  if (!e.repeat) KEYS[key]();
});
// The keys assigned in foobar2000 come before all of the page's own (the panels' too: capture).
let assigned = null;
const readShortcuts = () => api.config().then(c => { assigned = parseShortcuts(fromBase64(c)); }).catch(e => { assigned = null; report(e); });
const flat = nodes => (nodes || []).flatMap(n => [n, ...flat(n.children)]);
async function runAssigned(s) {
  const is = isCommand(s);
  if (s.kind === 0) {
    const path = flat(await api.mainMenu().catch(() => [])).find(is)?.path || '';
    return app.nativeCommand(s.sub ? { command: s.guid, subGuid: s.sub } : { command: s.guid }, path);
  }
  const handles = s.kind === 3 ? [app.now?.handle].filter(Boolean) : s.kind === 2 ? app.tracks.map(x => x.handle) : app.rows.map(i => app.tracks[i]?.handle).filter(Boolean);
  const item = handles.length ? flat(await api.contextMenu(handles)).find(is) : null;
  if (item) await api.runContext(handles, item.commandId);
}
addEventListener('keydown', e => {
  const s = shortcutFor(assigned || CONTEXT_DEFAULTS, e);
  if (!s || document.querySelector('.menu, .ask') || (e.target.tagName === 'INPUT' && !whileTyping(e))) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  runAssigned(s).catch(report);
}, true);
addEventListener('keydown', e => {
  const path = assigned ? '' : shortcutPath(e); // foobar2000's defaults, until any key was changed there
  if (!path) return;
  e.preventDefault(); // not the browser's print, find or save
  app.nativeCommand({ command: path }, path);
});
addEventListener('focus', () => { refreshDesk(); readShortcuts(); }); // back from the Preferences window

if (isHost) {
  await api.frameless();
  if (mini.on) await app.setMini(true); // it opens where it was left, as the skin's mini mode
  else await api.setMinSize(...mini.FULL_MIN);
}
await app.look.scan().catch(report);
await app.look.apply().catch(report);
await Promise.all([refreshLists(), refreshPlayback(), refreshStopAfter(), api.volume().then(takeVolume), api.order().then(n => { app.order = n; })]);
app.emit('playback');
app.emit('queueOpen');
await app.select('library');
refreshDesk();
readShortcuts();
document.body.dataset.ready = '1';
for (const p of app.playlists) change(() => history.look(p.guid, onTracks));
