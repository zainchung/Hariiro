// What plays when a row is started. The library and search results are views, not playlists: their rows are
// written into one playlist of our own, known by its GUID, so a list of the owner's is never overwritten.
const KEY = 'hariiro.queue.guid';
// The same kind of own playlist, under another key, holds files dropped from Explorer for a moment (dnd.js).
export const VIEWS = ['library', 'search'];
// The Artists view (js/playlist_browser.js loadArtists): one row per $if2(%album artist%,$if2(%artist%,Unknown
// Artist)), in code-point order as the skin sorts; an artist's tracks keep the library's order.
const ARTIST = 'artist:';
export const artistKey = name => ARTIST + name;
export const artistName = guid => (String(guid).startsWith(ARTIST) ? String(guid).slice(ARTIST.length) : null);
export const artistOf = t => t.albumArtist || t.artist || 'Unknown Artist';
export const isView = guid => VIEWS.includes(guid) || artistName(guid) !== null;
export function artistsOf(tracks) {
  const byName = new Map();
  for (const t of tracks) { const n = artistOf(t); byName.set(n, (byName.get(n) || 0) + 1); }
  return [...byName].map(([name, count]) => ({ name, count })).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}
export const artistTracks = (tracks, name) => tracks.filter(t => artistOf(t) === name);
export const sameArtist = (a, b) => String(a || '').trim().toLocaleLowerCase() === String(b || '').trim().toLocaleLowerCase();

export function createQueue(api, store, name = 'Hariiro queue', key = KEY) {
  const known = () => store.getItem(key) || '';
  async function ready() {
    const guid = known();
    if (guid && (await api.playlists()).some(p => p.guid === guid)) return guid;
    const made = await api.createPlaylist(name);
    store.setItem(key, made);
    return made;
  }
  return {
    known,
    ready,
    async play(tracks, index) {
      const guid = await ready();
      await api.clear(guid);
      const r = await api.add(guid, tracks.map(t => t.handle));
      let at = index, same = true;
      // A file that is gone is skipped by the host: look the wanted row up again.
      if ((r.addedCount ?? tracks.length) !== tracks.length) {
        same = false;
        at = (await api.playlistTracks(guid)).findIndex(t => t.handle === tracks[index].handle);
      }
      if (at < 0) throw new Error('track not available');
      await api.playTrack(guid, at);
      return same; // our playlist has the same rows
    },
  };
}

// Is this row the playing one? A playlist can hold a track twice, so there its place counts.
export const isPlayingRow = (selected, location, now, track, index) => {
  if (!now) return false;
  if (isView(selected)) return now.handle === track.handle;
  return !!location && location.guid === selected && location.index === index;
};

// Click / Ctrl / Shift selection, as in foobar2000's own lists.
export function select(state, index, { ctrl = false, shift = false } = {}) {
  const rows = new Set(ctrl ? state.rows : []);
  let anchor = state.anchor;
  if (shift && anchor >= 0) {
    for (let i = Math.min(anchor, index); i <= Math.max(anchor, index); i++) rows.add(i);
  } else {
    if (ctrl && rows.has(index)) rows.delete(index); else rows.add(index);
    anchor = index;
  }
  return { rows, anchor, focus: index };
}

// PgUp / PgDn: a page of rows up or down among the rows shown (folded albums are skipped), as the skin's
// list moves its focus; without a focus from the first row. -1 when nothing is shown.
export function pageTarget(visible, focus, key, page) {
  if (!visible.length) return -1;
  const at = Math.max(0, visible.indexOf(focus));
  return visible[Math.max(0, Math.min(visible.length - 1, at + (key === 'PageUp' ? -page : page)))];
}
