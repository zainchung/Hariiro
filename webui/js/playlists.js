// Sidebar playlist rules, ported from js/playlist_browser.js. Lists are known by GUID here (the skin uses
// names because its indices move; GUIDs do not).
const FIXED = ['Favorites'];

// Lists the owner may rename, remove and select several of: not Favorites, not the page's own queue.
export const editableRows = (playlists, queueGuid) => playlists.filter(p => !FIXED.includes(p.name) && p.guid !== queueGuid);

// The skin's names: duplicate "<name> - Copy", "<name> - Copy (2)"...; a restored list "<name> (2)"...
export function freeName(base, taken) {
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base} (${n})`)) n++;
  return `${base} (${n})`;
}

// Ctrl / Shift + click on an own list (extendSelection). The first one also takes the list shown now.
// state: { names: Set of GUIDs, anchor }; rows: editable GUIDs in sidebar order. null: not an own list.
export function multiSelect(state, rows, guid, { ctrl = false, shift = false } = {}, active = '') {
  const i = rows.indexOf(guid);
  if (i < 0) return null;
  let names = new Set(state?.names), anchor = state?.anchor || '';
  if (!state) {
    names = new Set();
    if (rows.includes(active)) { names.add(active); anchor = active; }
  }
  if (shift) {
    let from = rows.indexOf(anchor);
    if (from < 0) from = i;
    if (!ctrl) names.clear();
    for (let k = Math.min(from, i); k <= Math.max(from, i); k++) names.add(rows[k]);
  } else {
    if (names.has(guid)) names.delete(guid); else names.add(guid);
    anchor = guid;
  }
  return { names, anchor };
}

// What may be removed (deletable): not the playing list, not a locked one, not one the queue points into.
export function removable(lists, { playing = '', queued = new Set() } = {}) {
  const ok = lists.filter(p => p.guid !== playing && !p.locked && !queued.has(p.guid));
  return { ok, kept: lists.length - ok.length };
}

// Removed entries [{ i, h }] (old index, handle) as runs to insert in ascending order (restoreTracks
// inserts one at a time; consecutive ones go together, with the same result).
export function restoreRuns(removed) {
  const runs = [];
  for (const r of [...removed].sort((a, b) => a.i - b.i)) {
    const last = runs.at(-1);
    if (last && last.at + last.handles.length === r.i) last.handles.push(r.h);
    else runs.push({ at: r.i, handles: [r.h] });
  }
  return runs;
}
