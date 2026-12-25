// The only file that talks to foobar2000 (window.fb2k, JS Panel's Web UI). Without it the page runs on
// invented data, so the interface can be built and tested in a browser.
import { mock } from './mock.js';

export const isHost = typeof window.fb2k?.invoke === 'function';
const raw = isHost ? (m, p) => window.fb2k.invoke(m, p) : mock.invoke;

export async function call(method, params = {}) {
  const r = await raw(method, params);
  if (r && r.success === false) throw new Error(`${method}: ${r.code || ''} ${r.error || r.message || ''}`.trim());
  return r;
}
export const on = (event, fn) => (isHost ? window.fb2k.on(event, fn) : mock.on(event, fn));

// The order of SORT_EXPR in js/playlist_browser.js; the path settles ties, so untagged files keep their places.
const LIBRARY_SORT = '$lower($if2(%album%,~Singles))|$num(%discnumber%,4)|$num(%tracknumber%,5)|$lower($if2(%album artist%,$if2(%artist%,Unknown Artist)))|%path%|%subsong%';
const listOf = (r, key) => (Array.isArray(r) ? r : r?.[key]) || [];
// The host returns the bare tags; %title% of the skin falls back to the file name.
export const named = t => (t.title ? t : { ...t, title: String(t.absolutePath || t.handle || '').split(/[\\/]/).pop().replace(/\|subsong:\d+$/, '').replace(/\.[^.]+$/, '') });
// A radio station's running title is not in its track; the host's title formatting without a track has it.
export const isStream = path => /^(https?|mms|mmsh|mmst|rtsp|rtmp|icy):\/\//i.test(String(path || ''));
export const liveTrack = (track, text) => {
  const [artist, title] = String(text || '').split('\u0001').map(v => (v.trim() === '?' ? '' : v.trim()));
  if (!title || title === track.title) return track;
  return { ...track, title, artist: artist || track.artist, album: track.album || track.title };
};
const DESK = ['View/ESLyric/Desktop Lyric/Show', 'View/ESLyric/Show desktop lyric'];
// The ☰ menu: these main-menu commands, when the components that add them are installed.
export const TOOL_COMMANDS = ['View/OpenLyrics Panel', 'File/Preferences']; // ESLyric's search is in the lyrics' menu
export const findCommand = (o, path) => {
  if (!o || typeof o !== 'object') return null;
  if (o.path === path) return o;
  for (const v of Object.values(o)) { const f = findCommand(v, path); if (f) return f; }
  return null;
};

// Many MP3s have their only picture tagged as the disc. Called when a cover failed to load: shows that one
// instead and remembers it; false when there is nothing left to try.
const discCovers = new Set();
export function nextCover(img) {
  const src = img.getAttribute('src') || '', path = /[?&]path=([^&]*)&type=front&/.exec(src);
  if (!path) return false;
  discCovers.add(decodeURIComponent(path[1]));
  img.src = src.replace('&type=front&', '&type=disc&');
  return true;
}

export const api = {
  // Device px in the host, layout px here.
  setMinSize: (w, h) => call('window.setMinSize', { width: w * devicePixelRatio, height: h * devicePixelRatio }),
  frameless: () => call('window.setFrameless', { frameless: true }),
  minimize: () => call('window.minimize'),
  maximize: () => call('window.maximize'),
  restore: () => call('window.restore'),
  windowState: () => call('window.getState'),
  bounds: () => call('window.getBounds'),
  setBounds: b => call('window.setBounds', b),
  setLocked: on => call('window.setFullscreen', { enabled: on }), // no resize border (mini.js)
  startDrag: () => call('window.startDrag'),
  close: () => call('window.close'),
  async toggleMaximize() {
    const s = await call('window.getState');
    return call(s.maximized ? 'window.restore' : 'window.maximize');
  },

  async playlists() {
    return listOf(await call('playlist.getAll'), 'playlists')
      .map(p => ({ guid: p.guid, name: p.name, count: p.trackCount ?? p.count ?? 0, index: p.index, locked: !!p.isLocked, playing: !!p.isPlaying }));
  },
  async playlistTracks(guid) {
    return listOf(await call('playlist.getTracks', { playlistGuid: guid, start: 0, count: 100000 }), 'tracks').map(named);
  },
  playlistHandles: async guid => listOf(await call('playlist.getTracks', { playlistGuid: guid, start: 0, count: 100000, fields: ['handle'] }), 'tracks').map(x => x.handle),
  // foobar2000's settings file (shortcuts.js).
  config: async () => (await call('file.read', { path: '%profile%\\config.sqlite', encoding: 'binary' })).content,
  library: () => api.query('ALL'),
  async query(query) { return listOf(await call('library.query', { query, sort: LIBRARY_SORT }), 'tracks').map(named); },
  createPlaylist: async (name, position) => (await call('playlist.create', position === undefined ? { name } : { name, position })).guid,
  createAutoplaylist: async query => (await call('playlist.createAutoplaylist', { name: query, query, sort: LIBRARY_SORT, keepSorted: true })).guid,
  renamePlaylist: (guid, name) => call('playlist.rename', { playlistGuid: guid, name }),
  duplicatePlaylist: async (guid, name) => (await call('playlist.duplicate', { playlistGuid: guid, name })).guid,
  removePlaylist: guid => call('playlist.remove', { playlistGuid: guid }),
  setActive: guid => call('playlist.setActive', { playlistGuid: guid }),
  active: async () => { const r = await call('playlist.getActive'); return r?.found ? r.guid : ''; },
  setSelection: (guid, indices) => call('playlist.setSelection', { playlistGuid: guid, indices, clearOthers: true }),
  setFocus: (guid, index) => call('playlist.focusTrack', { playlistGuid: guid, index }),
  insert: (guid, position, handles) => call('playlist.insertTracks', { playlistGuid: guid, position, handles }),
  // Playlists the playback queue points into.
  async queuedLists() { return new Set(listOf(await call('queue.get'), 'items').map(q => q.playlistGuid).filter(Boolean)); },
  clear: guid => call('playlist.clear', { playlistGuid: guid }),
  // Files dropped from Explorer (the host's bridge sends them on `drop`), then added: folders are searched.
  dropPaths: async () => listOf(await call('dnd.getPathsAsync'), 'paths'),
  addPaths: (guid, paths) => call('playlist.addPaths', { playlistGuid: guid, paths }),
  reorder: (guid, newOrder) => call('playlist.reorder', { playlistGuid: guid, newOrder }),
  add: (guid, handles) => call('playlist.addHandles', { playlistGuid: guid, handles }),
  remove: (guid, items) => call('playlist.removeTracks', { playlistGuid: guid, items }),
  undo: guid => call('playlist.undo', { playlistGuid: guid }),
  redo: guid => call('playlist.redo', { playlistGuid: guid }),
  playTrack: (guid, index) => call('playlist.playTrack', { playlistGuid: guid, index }),

  async nowPlaying() {
    const r = await call('playback.getCurrentTrack');
    if (!r?.track || r.found === false) return null;
    const track = named(r.track);
    return isStream(track.handle) ? liveTrack(track, await api.format('', '[%artist%]\u0001[%title%]').catch(() => '')) : track;
  },
  async location() {
    const r = await call('playback.getCurrentTrackIndex');
    return r?.found ? { guid: r.playlistGuid, index: r.index } : null;
  },
  state: () => call('playback.getState'),
  position: () => call('playback.getPosition'),
  seek: position => call('playback.setPosition', { position }),
  playOrPause: () => call('playback.playOrPause'),
  next: () => call('playback.next'),
  previous: () => call('playback.previous'),
  volume: () => call('playback.getVolume'),
  setVolume: volume => call('playback.setVolume', { volume }),
  outputDevices: async () => listOf(await call('config.getOutputDevices'), 'devices'),
  setOutputDevice: (outputId, deviceId) => call('config.setOutputDevice', { outputId, deviceId }),
  queue: async () => listOf(await call('queue.get'), 'items').map(named),
  queueClear: () => call('queue.clear'),
  toggleMute: () => call('playback.toggleMute'),
  stopAfter: async () => !!(await call('playback.getStopAfterCurrent')).enabled,
  toggleStopAfter: () => call('playback.toggleStopAfterCurrent'),
  followsPlayback: async () => !!(await call('config.getCursorFollowPlayback')).enabled,
  order: async () => (await call('playback.getPlaybackOrder')).order,
  setOrder: order => call('playback.setPlaybackOrder', { order }),

  // null: ESLyric is not installed.
  async desktopLyrics() {
    const menu = await call('menu.getMainMenu');
    for (const path of DESK) { const c = findCommand(menu, path); if (c) return { path, on: !!c.checked }; }
    return null;
  },
  run: command => call('menu.runMainMenuCommand', { command }),
  // { command, subGuid? } from menus.js mainMenuItems.
  runMain: c => call('menu.runMainMenuCommand', c),
  mainMenu: async () => listOf(await call('menu.getMainMenu'), 'items'),
  // foobar2000's context menu for these tracks; ids are valid for the same handles.
  contextMenu: async handles => listOf(await call('menu.getContextMenu', { mode: 'handles', handles }), 'items'),
  runContext: (handles, id) => call('menu.runContextCommandById', { mode: 'handles', handles, id }),
  nativeMenu: handles => call('menu.showNativePopup', { mode: 'handles', handles }),
  preferences: () => call('misc.showPreferences'),
  openUrl: url => call('shell.openExternal', { url }),
  templateDir: async () => (await call('webview.getSource')).directory || '',
  async listFolder(path) { const r = await call('file.list', { path }); return { files: r.files || [], directories: r.directories || [] }; },

  // Paths may start with %profile%. Read as UTF-8, as utils.ReadTextFile does (ESLyric's settings too:
  // HariiroLyricTools.eslyricSettings counts their lengths in UTF-8 bytes).
  async fileInfo(path) {
    const r = await call('file.getInfo', { path }).catch(() => null);
    return r?.exists && r.isFile ? { time: Number(r.modified ?? r.modifiedTime ?? r.mtime ?? 0) || 0 } : null;
  },
  async readText(path) {
    const r = await call('file.read', { path, encoding: 'binary' });
    const bytes = Uint8Array.from(atob(r.content), c => c.charCodeAt(0));
    return new TextDecoder('utf-8').decode(bytes);
  },
  fileExists: async path => !!(await call('file.exists', { path })).isFile,
  writeBase64: (path, data) => call('file.write', { path, content: 'base64:' + data, encoding: 'binary', atomic: true }),
  // '' when the dialog is cancelled.
  chooseFolder: async title => { const r = await call('dialog.openFolder', { title }); return r.canceled ? '' : r.folderPath; },
  showFile: path => call('shell.showInExplorer', { path }),
  // GET, or POST when there is a body; the host sends it (no CORS, the headers a page may not set).
  async fetchText(url, headers, body) {
    const r = await (body === undefined ? call('http.get', { url, headers, async: false }) : call('http.post', { url, headers, body, async: false }));
    if (r.status < 200 || r.status > 299) throw new Error('HTTP ' + r.status);
    return r.body;
  },
  format: async (handle, pattern) => (await call('titleformat.eval', { path: handle, pattern })).result || '',
  // request: spectrum.js; null stops it.
  spectrum: request => (request ? call('audio.subscribeSpectrum', { ...request, subscriptionId: 'hariiro' }) : call('audio.unsubscribeSpectrum', { subscriptionId: 'hariiro' })),

  cover: (handle, size) => (isHost
    ? `fb2k://artwork/?path=${encodeURIComponent(handle)}&type=${discCovers.has(handle) ? 'disc' : 'front'}&maxSize=${size}`
    : mock.cover(handle)),
};
