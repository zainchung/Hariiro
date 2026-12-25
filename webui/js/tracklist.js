import { api, nextCover } from './api.js';
import { isPlayingRow, isView, pageTarget, select } from './library.js';
import { showMenu } from './menu.js';
import { contextItems } from './menus.js';
import { dropZone, endTracks, startTracks } from './dnd.js';
import { mountNotice } from './undo.js';
import { CORNERS, esc, scrollbar, t, time } from './util.js';

export const HEADER_H = 132, GAP = 4, ROW_H = 39;

// One node per album run and per track, with its place: only the visible ones are drawn.
export function layout(tracks, collapsed = new Set()) {
  const nodes = [];
  let y = 0, group = null;
  tracks.forEach((track, index) => {
    const artist = track.albumArtist || track.artist || 'Unknown Artist', album = track.album || 'Singles / Unknown Album';
    const key = artist + '\n' + album;
    if (!group || group.key !== key) {
      group = { kind: 'group', key, id: key + '\n' + index, artist, album, date: track.date || '', handle: track.handle, count: 0, y, h: HEADER_H + GAP };
      nodes.push(group);
      y += group.h;
    }
    group.count++;
    if (collapsed.has(group.id)) return;
    nodes.push({ kind: 'track', index, track, y, h: ROW_H });
    y += ROW_H;
  });
  return { nodes, height: y };
}
// First node whose lower edge is below `top`.
export function firstVisible(nodes, top) {
  let a = 0, b = nodes.length;
  while (a < b) { const m = (a + b) >> 1; if (nodes[m].y + nodes[m].h > top) b = m; else a = m + 1; }
  return a;
}
// foobar2000's own "Cursor follows playback": a track in view does not move the list (null), one out of view comes to
// the middle (the browser keeps it inside the list).
export const followScroll = (n, top, height) => (n.y >= top && n.y + n.h <= top + height ? null : n.y - (height - n.h) / 2);
// Does the playing track belong to what is shown? The views play through one playlist of ours (`queue`).
export const follows = (app, queue) => !!app.followsPlayback && !!app.now && (!isView(app.selected) ? app.location?.guid === app.selected
  : app.location?.guid === queue && (!app.playedFrom || app.playedFrom === app.selected));
export const trackNumber = t => (t.trackNumber ? (t.discNumber > 1 ? t.discNumber + '-' : '') + String(t.trackNumber).padStart(2, '0') : '');

export function mount(root, app) {
  root.innerHTML = `<h2>${t('webTracksTitle')}</h2><div class="list" tabindex="0"><div class="space"></div></div>${CORNERS}`;
  const list = root.querySelector('.list'), space = root.querySelector('.space');
  scrollbar(list, root);
  const collapsed = new Set();
  const NONE = { rows: new Set(), anchor: -1, focus: -1 };
  let nodes = [], sel = NONE, playingGroup = '';
  const isPlaying = i => isPlayingRow(app.selected, app.location, app.now, app.tracks[i], i);

  const album = n => `<div class="album${n.id === playingGroup ? ' active' : ''}" data-group="${esc(n.id)}" style="top:${n.y + 3}px"><div class="art"><img src="${esc(api.cover(n.handle, 270))}" alt=""></div><h3>${esc(n.album)}</h3><p>${esc(n.artist)}${n.date ? '  ·  ' + esc(n.date) : ''}</p><em>${n.count} tracks</em><u>${collapsed.has(n.id) ? '▸' : '▾'}</u></div>`;
  const row = n => {
    const playing = isPlaying(n.index), liked = app.favorites.has(n.track.handle);
    return `<div class="row track${sel.rows.has(n.index) ? ' selected' : ''}${playing ? ' playing' : ''}" draggable="true" data-index="${n.index}" style="top:${n.y + 2}px"><i>${trackNumber(n.track)}</i>${playing ? '<s><q></q><q></q><q></q></s>' : ''}<span>${esc(n.track.title || 'Untitled')}</span><a class="like${liked ? ' liked' : ''}">${liked ? '♥' : '♡'}</a><b>${time(n.track.duration)}</b><a class="more">⋯</a></div>`;
  };
  const findPlaying = () => {
    playingGroup = '';
    if (!app.now) return;
    let group = '';
    for (const n of layout(app.tracks).nodes) {
      if (n.kind === 'group') group = n.id;
      else if (isPlaying(n.index)) { playingGroup = group; return; }
    }
  };
  // Classes only: replacing the rows under the pointer would lose the second click of a double click.
  const tell = () => app.chosen([...sel.rows].sort((a, b) => a - b), sel.focus);
  const mark = () => { tell(); space.querySelectorAll('.track').forEach(r => r.classList.toggle('selected', sel.rows.has(Number(r.dataset.index)))); };
  const show = (index, centre) => {
    const n = nodes.find(x => x.index === index);
    if (!n) return;
    if (centre) list.scrollTop = n.y - (list.clientHeight - n.h) / 2;
    else if (n.y < list.scrollTop) list.scrollTop = n.y;
    else if (n.y + n.h > list.scrollTop + list.clientHeight) list.scrollTop = n.y + n.h - list.clientHeight;
  };
  // Before anything else decides the place: a reveal that comes later wins.
  const follow = pick => {
    if (!follows(app, app.queueGuid())) return;
    const i = app.tracks.findIndex((_, k) => isPlaying(k));
    if (i < 0) return;
    if (!nodes.some(x => x.index === i)) { collapsed.delete(playingGroup); rebuild(); }
    if (pick) { sel = select(NONE, i); tell(); }
    const n = nodes.find(x => x.index === i), to = n ? followScroll(n, list.scrollTop, list.clientHeight) : null;
    if (to !== null) list.scrollTop = to;
    draw();
  };
  const draw = () => {
    const top = list.scrollTop, bottom = top + list.clientHeight;
    let html = '';
    for (let i = firstVisible(nodes, top - 80); i < nodes.length && nodes[i].y < bottom + 80; i++) html += nodes[i].kind === 'group' ? album(nodes[i]) : row(nodes[i]);
    space.innerHTML = html || `<p class="empty">Empty playlist</p>`;
  };
  const rebuild = () => { const l = layout(app.tracks, collapsed); nodes = l.nodes; space.style.height = l.height + 'px'; draw(); };

  let queued = 0;
  list.addEventListener('scroll', () => { queued ||= requestAnimationFrame(() => { queued = 0; draw(); }); }, { passive: true });
  new ResizeObserver(draw).observe(list);
  // No cover: an empty glass square, not the browser's broken picture. `error` does not bubble.
  space.addEventListener('error', e => { if (e.target.tagName === 'IMG' && !nextCover(e.target)) e.target.remove(); }, true);
  space.addEventListener('click', e => {
    const g = e.target.closest('.album'), r = e.target.closest('.track');
    if (g && e.target.tagName === 'U') { const k = g.dataset.group; collapsed.has(k) ? collapsed.delete(k) : collapsed.add(k); rebuild(); }
    else if (r) {
      const i = Number(r.dataset.index);
      if (e.target.closest('.like')) app.toggleFavorite(app.tracks[i]?.handle);
      else if (e.target.closest('.more')) menu(i, e);
      else { sel = select(sel, i, { ctrl: e.ctrlKey, shift: e.shiftKey }); mark(); }
    }
  });
  // Dragging rows: the selection (or the row under the pointer) goes to a sidebar playlist or the queue.
  space.addEventListener('dragstart', e => {
    const r = e.target.closest('.track');
    if (!r) return;
    const i = Number(r.dataset.index);
    if (!sel.rows.has(i)) { sel = select(NONE, i); mark(); }
    startTracks(e, app.selected, [...sel.rows].sort((a, b) => a - b).map(k => app.tracks[k]).filter(Boolean));
  });
  space.addEventListener('dragend', endTracks);
  // Files from Explorer go into the playlist shown here, when it is an ordinary one of the owner's.
  dropZone(root, app, () => ({ kind: 'list' }));
  app.on('reveal-selection', () => { if (sel.focus >= 0) { show(sel.focus, true); draw(); } });
  space.addEventListener('dblclick', e => {
    const r = e.target.closest('.track');
    if (r && !e.target.closest('a') && !e.ctrlKey && !e.shiftKey) app.play(Number(r.dataset.index));
  });
  // As the skin's list (js/hariiro_glass_playlist.js on_mouse_rbtn_up): "remove" for a playlist of the
  // owner's, then foobar2000's own context menu for the selected tracks.
  const report = err => console.warn('Hariiro: ' + (err?.message || err));
  const menu = async (i, e) => {
    if (!sel.rows.has(i)) { sel = select(NONE, i); mark(); }
    const rows = [...sel.rows].sort((a, b) => a - b), handles = rows.map(r => app.tracks[r]?.handle).filter(Boolean), x = e.clientX, y = e.clientY;
    if (!handles.length) return;
    let native = [];
    try { native = contextItems(await api.contextMenu(handles), id => api.runContext(handles, id).catch(report)); } catch (err) { report(err); }
    const own = !isView(app.selected) ? [{ label: t('removeSelected'), run: () => app.remove(rows) }] : [];
    if (!native.length && !own.length) { api.nativeMenu(handles).catch(report); return; }
    showMenu(x, y, [...own, ...(own.length && native.length ? [{ sep: true }] : []), ...native]);
  };
  space.addEventListener('contextmenu', e => { const r = e.target.closest('.track'); if (r) menu(Number(r.dataset.index), e); });
  list.addEventListener('keydown', e => {
    const key = e.key, letter = e.ctrlKey ? key.toLowerCase() : '';
    const visible = () => nodes.filter(x => x.kind === 'track').map(x => x.index);
    if (letter === 'a') { sel = { ...sel, rows: new Set(app.tracks.keys()) }; mark(); }
    else if ('cxv'.includes(letter) && letter && !e.shiftKey && !e.altKey) {
      const rows = [...sel.rows].sort((a, b) => a - b);
      if (letter === 'v') app.paste(); else app.copy(rows, letter === 'x');
    } else if (key === 'Escape') { sel = NONE; mark(); }
    else if (key === 'PageUp' || key === 'PageDown') {
      const to = pageTarget(visible(), sel.focus, key, Math.max(1, Math.floor(list.clientHeight / ROW_H) - 2));
      if (to >= 0) { sel = select(sel, to, { shift: e.shiftKey }); show(to); mark(); }
    } else if (key === 'Enter') app.play(sel.focus);
    else if (key === 'Delete') app.remove([...sel.rows]);
    else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) {
      const shown = visible(), last = shown.length - 1, at = shown.indexOf(sel.focus);
      const to = key === 'Home' ? 0 : key === 'End' ? last : Math.max(0, Math.min(last, at + (key === 'ArrowDown' ? 1 : -1)));
      if (last >= 0) { sel = select(sel, shown[to], { shift: e.shiftKey }); show(shown[to]); mark(); }
    } else return;
    e.preventDefault();
  });
  app.on('tracks', ({ keep } = {}) => {
    sel = NONE; // row numbers of the old contents mean nothing now
    // Rows put back by an undo are selected again, as restoreTracks does.
    const back = app.takeRestored(app.selected);
    if (back.length) sel = { rows: new Set(back), anchor: back[0], focus: back[0] };
    if (!keep) { collapsed.clear(); list.scrollTop = 0; }
    tell();
    findPlaying();
    rebuild();
    if (!keep && !back.length) follow(false);
  });
  app.on('now', () => { findPlaying(); draw(); });
  app.on('newtrack', () => follow(true));
  app.on('favorites', draw);
  const notice = mountNotice(root, 'tracks', app.undo, err => app.say('tracks', err));
  app.on('undo', notice);
  // The skin's three-bar playing mark: a step every 160 ms (320 when saving power), only while it is playing and in view.
  let eq = 0;
  const bars = () => {
    if (!app.playing || document.hidden) return;
    const q = space.querySelectorAll('.track.playing q');
    if (!q.length) return;
    eq = (eq + 1) % 360;
    [7 + Math.round(4 * (1 + Math.sin(eq * 0.8))), 6 + Math.round(5 * (1 + Math.sin(eq * 0.8 + 2.0))), 5 + Math.round(5 * (1 + Math.sin(eq * 0.8 + 4.1)))]
      .forEach((h, k) => { q[k].style.height = h + 'px'; q[k].style.marginTop = -h / 2 + 'px'; });
  };
  let beat = setInterval(bars, app.rates.bars);
  app.on('power', () => { clearInterval(beat); beat = setInterval(bars, app.rates.bars); });
  app.on('select-all', () => { sel = { ...sel, rows: new Set(app.tracks.keys()) }; mark(); });
  app.on('reveal', () => {
    const i = app.tracks.findIndex((_, k) => isPlaying(k));
    if (i < 0) return;
    if (!nodes.some(x => x.index === i)) { collapsed.delete(playingGroup); rebuild(); }
    sel = select(NONE, i);
    tell();
    show(i, true);
    draw();
    list.focus();
  });
}
