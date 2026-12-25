// foobar2000's keyboard shortcuts do not reach a Web UI page and the host does not tell which ones are set, so the
// page runs foobar2000's defaults itself (as its own menus show them; Ctrl+A, Ctrl+Z and Delete are the page's).
const CTRL = { KeyO: 'File/Open...', KeyU: 'File/Add location...', KeyN: 'File/New playlist', KeyS: 'File/Save playlist...', KeyP: 'File/Preferences', KeyF: 'Edit/Search' };
const ALT = { KeyA: 'View/Always on Top' };
// Undo and redo (js/hariiro_undo.js), or ''.
export const pageKey = e => (e.altKey || e.metaKey || e.shiftKey || !e.ctrlKey ? '' : { KeyZ: 'undo', KeyY: 'redo' }[e.code] || '');
// Commands of foobar2000's Edit menu that change the playlist.
export const changesPlaylist = path => /^Edit\/(Clear$|Sort\/|Remove )/.test(path);
export const shortcutPath = e => (e.repeat || e.shiftKey || e.metaKey || e.ctrlKey === e.altKey ? '' : (e.ctrlKey ? CTRL : ALT)[e.code] || '');
