// Invented library for work outside foobar2000. Method names and result shapes follow the host's.
const ALBUMS = [
  ['Night Train', 'Aoi Minato', '2019', ['Platform', '夜行列車', 'Window Seat', '遠い街の灯', 'Last Stop']],
  ['花の手紙', 'Haruna', '2021', ['花の手紙', 'April', '坂道', 'Blue Envelope', '約束', 'Reply']],
  ['Moon over Suruga', 'The Lantern Band', '2023', ['Moon over Suruga', 'Tea House', 'Ripples', 'A Very Long Title That Has To End In An Ellipsis Because The Column Is Too Narrow For It']],
  ['Single', 'Koharu', '2024', ['さくら色の帰り道']],
];
const tracks = [];
ALBUMS.forEach(([album, artist, date, titles], a) => titles.forEach((title, i) => tracks.push({
  handle: `mock://${a}/${i}`, absolutePath: `C:\\Mock\\${a}-${i}.flac`, title, artist, albumArtist: artist, album, date, trackNumber: i + 1, discNumber: 1,
  duration: 180 + ((a * 37 + i * 53) % 120), codec: 'FLAC', bitrate: 982, sampleRate: 44100 })));

// Files "dropped from Explorer": a folder of an album not in the library (tracks out of order), loose files.
const DROPPED = { 'D:\\Drop\\Album': ['Third', 'First', 'Second'].map((title, i) => ({
  handle: `file://D:\\Drop\\Album\\${i}.flac`, absolutePath: `D:\\Drop\\Album\\${i}.flac`, title, artist: 'Mio', albumArtist: 'Mio', album: 'Dropped Album',
  date: '2025', trackNumber: [3, 1, 2][i], discNumber: 1, duration: 200 + i * 7, codec: 'FLAC', bitrate: 900, sampleRate: 44100 })) };
DROPPED['D:\\Drop\\Single.mp3'] = [{ handle: 'file://D:\\Drop\\Single.mp3', absolutePath: 'D:\\Drop\\Single.mp3', title: 'Loose Single', artist: 'Mio',
  album: '', trackNumber: 0, discNumber: 0, duration: 150, codec: 'MP3', bitrate: 320, sampleRate: 44100 }];
const known = new Map(); // dropped tracks the page has seen
const byHandle = h => tracks.find(t => t.handle === h) || known.get(h);
const located = path => DROPPED[path] || tracks.filter(x => x.absolutePath.toLowerCase() === String(path).toLowerCase());
const HUES = [['#2b3f86', '#ff9fd0'], ['#8f3d68', '#ffd3a6'], ['#123a5c', '#f5d58a'], ['#6b2f5f', '#ffc4e0']];
const LISTS = [
  { guid: '{1}', name: 'Favorites', tracks: [tracks[1]] },
  { guid: '{2}', name: 'Search Result', tracks: [] },
  { guid: '{3}', name: 'Default Playlist', tracks: tracks.slice(0, 5) },
  { guid: '{4}', name: '作业用', tracks: tracks.slice(5, 12) },
];
const ORDER_COUNT = 7;
// foobar2000's menus as the host describes them (menu.getMainMenu / getContextMenu).
const cmd = (label, path, more = {}) => ({ type: 'command', label, path, enabled: true, ...more });
const sub = (label, path, children) => ({ type: 'submenu', label, path, enabled: true, children });
const SEP = { type: 'separator' };
const mainMenu = () => [
  sub('File', 'File', [cmd('Open...', 'File/Open...', { guid: '{guid-open}' }), cmd('Add folder...', 'File/Add folder...', { guid: '{guid-addfolder}' }), SEP,
    cmd('Preferences', 'File/Preferences', { guid: '{guid-prefs}' }), cmd('Hidden', 'File/Hidden', { hidden: true, guid: '{guid-h}' }), SEP, cmd('Exit', 'File/Exit', { guid: '{guid-exit}' })]),
  sub('Edit', 'Edit', [cmd('Undo', 'Edit/Undo', { enabled: false, guid: '{guid-undo}' }), SEP,
    sub('Sort', 'Edit/Sort', [cmd('Sort by artist', 'Edit/Sort/Sort by artist', { guid: '{guid-sort}', subGuid: '{sub-artist}' })])]),
  sub('View', 'View', [cmd('No id', 'View/No id'), cmd('OpenLyrics Panel', 'View/OpenLyrics Panel', { guid: '{guid-ol}' }),
    sub('ESLyric', 'View/ESLyric', [cmd('Search...', 'View/ESLyric/Search...', { guid: '{guid-esl-search}' }), cmd('Reload lyric', 'View/ESLyric/Reload lyric', { guid: '{guid-esl-reload}' }), sub('Desktop Lyric', 'View/ESLyric/Desktop Lyric', [cmd('Show', 'View/ESLyric/Desktop Lyric/Show', { guid: '{guid-desk}', checked: P.desk })])])]),
  sub('Playback', 'Playback', [cmd('Stop after current', 'Playback/Stop after current', { guid: '{guid-sac}', checked: true })]),
  sub('Library', 'Library', [cmd('Configure', 'Library/Configure', { guid: '{guid-libcfg}' })]),
  sub('Help', 'Help', [cmd('About', 'Help/About', { guid: '{guid-about}' })]),
];
const CONTEXT = [cmd('Add to playback queue', 'Add to playback queue', { commandId: 1 }), cmd('Remove from playback queue', 'Remove from playback queue', { commandId: 2 }), SEP,
  sub('Utilities', 'Utilities', [cmd('Open containing folder', 'Utilities/Open containing folder', { commandId: 4 })]),
  sub('OpenLyrics', 'OpenLyrics', [cmd('Show lyrics', 'OpenLyrics/Show lyrics', { commandId: 34 }), cmd('Search for lyrics (manually)', 'OpenLyrics/Search for lyrics (manually)', { commandId: 36 })]),
  cmd('Properties', 'Properties', { commandId: 3 })];
const QUEUE = [];
const WRITTEN = new Set();
const DEVICES = [{ name: 'Primary Sound Driver', deviceId: '{dev-0}' }, { name: 'Speakers (USB DAC)', deviceId: '{dev-1}' }, { name: 'WASAPI (shared): Headphones', deviceId: '{dev-2}' }];
// The template's folders (the build copies these).
const ACCENTS = ['amber', 'blue', 'mint', 'pink', 'teal', 'violet'];
const FOLDERS = {
  wallpapers: { files: ['Hariiro_UI2_2560x1440.png', 'Hariiro_UI_2560x1440.png', 'README.md'], directories: [] },
  controls: { files: ['README.md'], directories: ACCENTS },
  ...Object.fromEntries(ACCENTS.flatMap(a => [['controls/' + a, { files: ['play.png', 'theme.json'], directories: ['light'] }], ['controls/' + a + '/light', { files: ['play.png'], directories: [] }]])),
};
// One song with lyrics: line stamps, and one line with word stamps.
const FILES = { 'C:\\Mock\\0-1.lrc': [
  '[ti:夜行列車]', '[00:00.00]窓の外に流れる灯り', '[00:04.00]遠い街の名前を数えて', '[00:08.50]眠れない夜を越えて行く',
  '[00:13.00]<00:13.00>まだ<00:13.60>見ぬ<00:14.30>朝へ<00:15.10>続く<00:15.90>レール', '[00:18.00]手のひらの切符ひとつ',
  '[00:22.00]あなたに会いに行く', '[00:26.50]汽笛がひとつ響いたら', '[00:31.00]夢の続きを話そう', '[00:36.00]春はすぐそこにいる'].join('\n') };
const P = { guid: '{3}', index: 1, state: 'playing', position: 109, volume: 62, muted: false, order: 0, desk: false, device: '{dev-1}', bounds: { x: 0, y: 0, width: 1600, height: 1000 }, maximized: false };
const list = guid => LISTS.find(l => l.guid === guid);
const now = () => (P.state === 'stopped' ? null : list(P.guid)?.tracks[P.index]);
const handlers = {}, undo = {};
const emit = (name, data = {}) => (handlers[name] || []).forEach(f => f(data));
const changed = guid => emit('playlist:itemsAdded', { playlistGuid: guid });
const start = (guid, index) => { Object.assign(P, { guid, index, state: 'playing', position: 0 }); emit('playback:trackChanged'); };
const step = d => { const n = list(P.guid)?.tracks.length; if (n && P.state !== 'stopped') start(P.guid, (P.index + d + n) % n); };
const find = q => tracks.filter(x => q === 'ALL' || [x.title, x.artist, x.album].join(' ').toLowerCase().includes(q.toLowerCase()));
let made = 10;
const HANDLERS = {
  'playlist.getAll': () => ({ playlists: LISTS.map((l, index) => ({ index, guid: l.guid, name: l.name, trackCount: l.tracks.length, isPlaying: l.guid === P.guid && P.state !== 'stopped', isLocked: !!l.locked })) }),
  'playlist.getTracks': p => ({ tracks: [...(list(p.playlistGuid)?.tracks || [])] }),
  'playlist.create': p => {
    const guid = `{${++made}}`;
    LISTS.splice(Math.min(p.position ?? LISTS.length, LISTS.length), 0, { guid, name: p.name || 'New Playlist', tracks: [] });
    emit('playlist:created', { guid });
    return { guid };
  },
  'playlist.rename': p => { list(p.playlistGuid).name = p.name; emit('playlist:renamed', { guid: p.playlistGuid }); },
  'playlist.duplicate': p => {
    const from = list(p.playlistGuid), guid = `{${++made}}`, name = p.name || from.name + ' (copy)';
    LISTS.splice(LISTS.indexOf(from) + 1, 0, { guid, name, tracks: [...from.tracks] });
    emit('playlist:created', { guid });
    return { guid, name, trackCount: from.tracks.length };
  },
  'playlist.remove': p => { LISTS.splice(LISTS.indexOf(list(p.playlistGuid)), 1); emit('playlist:removed', {}); },
  'playlist.setActive': p => { P.active = p.playlistGuid; },
  'playlist.getActive': () => ({ found: !!P.active, guid: P.active }),
  'playlist.setSelection': () => {},
  'playlist.focusTrack': () => {},
  'playlist.insertTracks': p => {
    const l = list(p.playlistGuid), add = p.handles.map(byHandle).filter(Boolean);
    l.tracks = [...l.tracks.slice(0, p.position), ...add, ...l.tracks.slice(p.position)];
    changed(p.playlistGuid);
    return { addedCount: add.length };
  },
  'playlist.addPaths': p => {
    const l = list(p.playlistGuid), add = p.paths.flatMap(located);
    for (const x of add) if (!tracks.includes(x) && !known.has(x.handle)) known.set(x.handle, x);
    undo[p.playlistGuid] = l.tracks;
    l.tracks = [...l.tracks, ...add];
    changed(p.playlistGuid);
    return { addedCount: add.length, requestedPaths: p.paths.length };
  },
  'playlist.reorder': p => {
    const l = list(p.playlistGuid);
    undo[p.playlistGuid] = l.tracks;
    l.tracks = p.newOrder.map(i => l.tracks[i]);
    emit('playlist:itemsReordered', { playlistGuid: p.playlistGuid });
  },
  'dnd.getPathsAsync': () => ({ sessionId: 'drag-mock', paths: [...mock.dropPaths], source: 'external' }),
  'playlist.clear': p => { list(p.playlistGuid).tracks = []; changed(p.playlistGuid); },
  'playlist.addHandles': p => {
    const l = list(p.playlistGuid), add = p.handles.map(byHandle).filter(Boolean);
    undo[p.playlistGuid] = l.tracks;
    l.tracks = [...l.tracks, ...add];
    changed(p.playlistGuid);
    return { addedCount: add.length };
  },
  'playlist.removeTracks': p => {
    const l = list(p.playlistGuid);
    undo[p.playlistGuid] = l.tracks;
    l.tracks = l.tracks.filter((_, i) => !p.items.includes(i));
    changed(p.playlistGuid);
  },
  'playlist.redo': () => ({ success: false, code: 'NOT_FOUND' }),
  'playlist.undo': p => {
    if (!undo[p.playlistGuid]) return { success: false, code: 'NOT_FOUND' };
    list(p.playlistGuid).tracks = undo[p.playlistGuid];
    delete undo[p.playlistGuid];
    changed(p.playlistGuid);
  },
  'playlist.playTrack': p => start(p.playlistGuid, p.index),
  'library.query': p => ({ tracks: find(p.query) }),
  'playback.getCurrentTrack': () => ({ found: !!now(), track: now() }),
  'playback.getCurrentTrackIndex': () => ({ found: !!now(), playlistGuid: P.guid, index: P.index }),
  'playback.getState': () => ({ state: P.state, canSeek: !!now() }),
  'playback.getPosition': () => ({ position: P.position, duration: now()?.duration || 0 }),
  'playback.setPosition': p => { P.position = Math.max(0, Math.min(now()?.duration || 0, p.position)); emit('playback:seeked', { position: P.position }); },
  'playback.playOrPause': () => { P.state = P.state === 'playing' ? 'paused' : 'playing'; emit('playback:stateChanged'); },
  'playback.next': () => step(1),
  'playback.previous': () => step(-1),
  'playback.getVolume': () => ({ volume: P.muted ? 0 : P.volume, volumeDb: P.volume > 0 ? 20 * Math.log10(P.volume / 100) : -100, isMuted: P.muted }),
  'playback.setVolume': p => { P.volume = p.volume; emit('playback:volumeChanged', { volume: P.volume, volumeDb: P.volume > 0 ? 20 * Math.log10(P.volume / 100) : -100, isMuted: P.muted }); },
  'playback.toggleMute': () => { P.muted = !P.muted; },
  'playback.getStopAfterCurrent': () => ({ enabled: !!P.stop }),
  'playback.toggleStopAfterCurrent': () => { P.stop = !P.stop; return { enabled: P.stop }; },
  'playlist.createAutoplaylist': p => { const guid = `{${++made}}`; LISTS.push({ guid, name: p.name, tracks: find(p.query), locked: true }); emit('playlist:created', { guid }); return { guid }; },
  'playback.getPlaybackOrder': () => ({ order: P.order }),
  'playback.setPlaybackOrder': p => { P.order = p.order % ORDER_COUNT; emit('playback:orderChanged', { order: P.order }); },
  'menu.getMainMenu': () => ({ items: mainMenu() }),
  'menu.runMainMenuCommand': ({ command } = {}) => { if (/Desktop Lyric|desktop lyric|guid-desk/.test(command)) P.desk = !P.desk; },
  'menu.getContextMenu': () => ({ items: CONTEXT }),
  'menu.runContextCommandById': p => { if (p.id === 1) { QUEUE.push(...(p.handles || [])); emit('playback:queueChanged'); } },
  'menu.showNativePopup': () => {},
  'misc.showPreferences': () => {},
  'shell.openExternal': () => {},
  'webview.getSource': () => ({ directory: 'C:\\Mock\\hariiro' }),
  'file.list': p => FOLDERS[p.path.replace(/^C:\\Mock\\hariiro\\images\\?/, '').replace(/\\/g, '/')] || { success: false, code: 'NOT_FOUND' },
  'queue.get': () => ({ count: QUEUE.length, items: QUEUE.map((handle, i) => ({ ...byHandle(handle), queueIndex: i, handle, playlistGuid: null })) }),
  'queue.clear': () => { const n = QUEUE.length; QUEUE.length = 0; emit('playback:queueChanged'); return { clearedCount: n }; },
  'config.getCursorFollowPlayback': () => ({ enabled: true }),
  'config.getOutputDevices': () => ({ devices: DEVICES.map(d => ({ ...d, outputId: '{out}', id: d.deviceId, isCurrent: d.deviceId === P.device })) }),
  'config.setOutputDevice': p => { P.device = p.deviceId; },
  'file.exists': p => ({ exists: WRITTEN.has(p.path), isFile: WRITTEN.has(p.path) }),
  'file.write': p => { WRITTEN.add(p.path); },
  'shell.showInExplorer': () => {},
  'dialog.openFolder': () => ({ canceled: false, folderPath: 'C:\\Mock\\Lyrics' }),
  // A link for every title, from NetEase only.
  'http.get': p => ({ status: 200, body: p.url.includes('music.163.com') ? JSON.stringify({ result: { songs: tracks.map((x, i) => ({ id: 1000 + i, name: x.title, ar: [{ name: x.artist }], al: { name: x.album } })) } }) : '{}' }),
  'http.post': () => ({ status: 200, body: '{}' }),
  'window.getState': () => ({ maximized: !!P.maximized }),
  'window.getBounds': () => ({ ...P.bounds }),
  'window.setBounds': p => { P.maximized = false; Object.assign(P.bounds, p); },
  'window.setMinSize': p => ({ width: p.width, height: p.height }),
  'window.setFrameless': () => {},
  'window.setFullscreen': p => ({ fullscreen: p.enabled }),
  'window.minimize': () => {},
  'window.maximize': () => { P.maximized = true; },
  'window.restore': () => { P.maximized = false; },
  'window.close': () => {},
  'window.startDrag': () => {},
  'file.getInfo': p => ({ exists: !!FILES[p.path], isFile: true, modified: 1 }),
  'file.read': p => ({ content: btoa(String.fromCharCode(...new TextEncoder().encode(FILES[p.path] || ''))) }),
  'titleformat.eval': p => ({ result: p.pattern.split('\u0001').map((x, i) => (i === 0 && x === '$if2(%title%,)' ? tracks.find(t => t.handle === p.path)?.title || '' : '')).join('\u0001') }),
  'audio.subscribeSpectrum': p => {
    const bins = p.output === 'bins', n = bins ? 256 : p.bands;
    const level = i => Math.max(0, 0.75 - i / n * 0.45 + 0.25 * Math.sin(Date.now() / 180 + i / n * 28));
    clearInterval(P.spectrum);
    P.spectrum = setInterval(() => emit('audio:spectrum', { output: bins ? 'bins' : 'bands', spectrum: Array.from({ length: n }, (_, i) => (bins ? level(i) * 54 - 60 : level(i))) }), 33);
  },
  'audio.unsubscribeSpectrum': () => { clearInterval(P.spectrum); },
};
export const mock = {
  dropPaths: ['D:\\Drop\\Album', 'D:\\Drop\\Single.mp3', 'C:\\Mock\\0-1.flac'],
  invoke: async (m, p) => ({ success: true, ...(HANDLERS[m]?.(p) || {}) }),
  on: (name, fn) => { (handlers[name] ||= []).push(fn); },
  cover(handle) {
    if (handle.startsWith('mock://3/')) return 'missing.png'; // an album without a cover
    const [a, b] = HUES[Number(handle.split('/')[2])] || HUES[0];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><circle cx="68" cy="32" r="15" fill="#fff" opacity=".75"/><path d="M0 82 35 48 60 72 78 58 100 80V100H0Z" fill="#0b1636" opacity=".55"/></svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  },
};
