import { showMenu } from './menu.js';
import { mountNotice } from './undo.js';
import { dropZone } from './dnd.js';
import { artistKey, artistOf, sameArtist } from './library.js';
import { CORNERS, esc, t } from './util.js';

const PINNED = ['Favorites', 'Search Result'];
const GLYPH = { library: '♫', Favorites: '☆', 'Search Result': '⌕' };

// Media Library first, then the two fixed lists, then the rest in foobar2000's order.
// Search Result is a view of the page, not the skin's playlist of that name.
export function entries(playlists, libraryCount, searchCount = 0) {
  const fixed = [playlists.find(p => p.name === PINNED[0]) || { guid: '', name: PINNED[0], count: 0 },
    { guid: 'search', name: PINNED[1], count: searchCount }];
  return [{ guid: 'library', name: 'Music Library', count: libraryCount, icon: GLYPH.library },
    ...fixed.map(p => ({ ...p, icon: GLYPH[p.name] })),
    ...playlists.filter(p => !PINNED.includes(p.name)).map(p => ({ ...p, icon: '≡' }))];
}

export function mount(root, app) {
  root.innerHTML = `<h2>${t('webSidebarTitle')}</h2><div class="rows" tabindex="0"></div>${CORNERS}`;
  const rows = root.querySelector('.rows');
  const draw = () => {
    const multi = app.multi?.names;
    if (app.view === 'artists') {
      const playing = app.now && artistOf(app.now);
      rows.innerHTML = app.artists.length ? app.artists.map(a => `<div class="row side artist${artistKey(a.name) === app.selected ? ' selected' : ''}${sameArtist(a.name, playing) ? ' playing' : ''}" data-guid="${esc(artistKey(a.name))}"><i>♪</i><span>${esc(a.name)}</span><b>${a.count}</b></div>`).join('')
        : `<p class="empty">No library items</p>`;
      return;
    }
    rows.innerHTML = entries(app.playlists, app.libraryCount, app.searchCount).map(p => `<div class="row side${p.guid === app.selected ? ' selected' : ''}${multi?.has(p.guid) ? ' multi' : ''}" data-guid="${esc(p.guid)}"><i>${p.icon}</i><span>${esc(p.name)}</span><b>${Number(p.count)}</b></div>`).join('');
  };
  rows.addEventListener('click', e => {
    const r = e.target.closest('.row');
    if (!r?.dataset.guid) return;
    // Ctrl / Shift + click on an own list selects several (does not change the list shown).
    if ((e.ctrlKey || e.shiftKey) && app.multiSelect(r.dataset.guid, { ctrl: e.ctrlKey, shift: e.shiftKey })) return;
    app.clearMulti();
    app.select(r.dataset.guid);
  });
  // js/playlist_browser.js on_mouse_rbtn_up.
  rows.addEventListener('contextmenu', e => {
    const r = e.target.closest('.row'), guid = r?.dataset.guid || '';
    if (app.view === 'artists') { showMenu(e.clientX, e.clientY, [{ label: t('artistHint'), disabled: true }]); return; }
    const own = app.editable().find(p => p.guid === guid), L = app.lists;
    const items = [];
    if (guid === 'library') items.push({ label: t('musicFolders'), run: () => L.musicFolders() }, { sep: true });
    items.push({ label: t('createPlaylist'), run: () => L.create() });
    if (guid === 'search') items.push({ label: t('saveAutoPlaylist'), disabled: !app.query, run: () => L.saveSearch() });
    if (own) {
      items.push({ sep: true },
        { label: t('renamePlaylist'), run: () => L.rename(own) },
        { label: t('removePlaylist'), run: () => L.remove(app.multi?.names.has(guid) ? app.editable().filter(p => app.multi.names.has(p.guid)) : [own]) },
        { label: t('importFolder'), run: () => L.importFolder(own) },
        { label: t('duplicatePlaylist'), run: () => L.duplicate(own) });
    }
    showMenu(e.clientX, e.clientY, items);
  });
  // Delete: the selected lists, else the one shown.
  rows.addEventListener('keydown', e => {
    if (e.key !== 'Delete') return;
    const own = app.editable(), targets = app.multi ? own.filter(p => app.multi.names.has(p.guid)) : own.filter(p => p.guid === app.selected);
    if (targets.length) { e.preventDefault(); app.lists.remove(targets); }
  });
  // Drops: a playlist row, or the space below the rows (a new playlist from files).
  dropZone(root, app, e => {
    const r = e.target.closest('.row');
    return r?.dataset.guid ? { kind: 'row', guid: r.dataset.guid, name: r.querySelector('span')?.textContent || '' } : { kind: 'blank' };
  }, (target, d) => rows.querySelectorAll('.row').forEach(r => r.classList.toggle('droptarget', !!target && target.kind === 'row' && r.dataset.guid === target.guid && !!d?.ok)));
  const notice = mountNotice(root, 'sidebar', app.undo, e => app.say('sidebar', e));
  app.on('undo', notice);
  app.on('lists', draw);
  app.on('selected', draw);
  app.on('view', draw);
  app.on('now', () => { if (app.view === 'artists') draw(); });
}
