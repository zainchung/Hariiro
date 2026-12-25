// Every change of the user's playlists in the order it happened, whoever made it: the page, foobar2000's menus or another
// component (js/hariiro_history.js). With createUndo's one order Ctrl+Z goes back in time across playlists. A change is
// the list before and after it; undo asks foobar2000's own undo of that list first and fills the list itself otherwise.
const STEPS = 4;
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

// All functions run inside the page's chain of changes: what one action does is seen as one change.
// tracked(guid): a list of the user's; shown(guid, rows): after an undo / redo, rows = the tracks that came back.
export function createHistory(api, { undo, tracked, shown, locked }) {
  const known = new Map(), renamed = new Map(), rebuilt = new Set();
  const now = guid => { while (renamed.has(guid)) guid = renamed.get(guid); return guid; };
  const take = guid => api.playlistHandles(guid);
  function push(e, again, quiet) {
    const restore = () => apply(e, e.after, e.before, api.undo);
    const redo = async () => { const done = await apply(e, e.before, e.after, api.redo); if (done !== false) push(e, true); return done; };
    if (e.text && !quiet) undo.offer('tracks', e.text, e.wrap(restore), e.wrap(redo), again, e); else undo.record('tracks', e.wrap(restore), e.wrap(redo), again, e);
  }
  // False: the list is gone or was changed unnoticed; the next older action is taken.
  async function apply(e, from, want, native) {
    const guid = now(e.guid), list = (await api.playlists()).find(p => p.guid === guid);
    if (!list) return false;
    if (list.locked) throw new Error(locked());
    if (!same(await take(guid), from)) return false;
    let have = from;
    for (let i = 0; i < STEPS && !rebuilt.has(guid) && !same(have, want); i++) {
      const was = have;
      try { await native(guid); } catch { break; } // nothing to undo
      have = await take(guid);
      if (same(have, was)) break;
    }
    if (!same(have, want)) {
      rebuilt.add(guid);
      await api.clear(guid);
      if (want.length) await api.add(guid, want);
    }
    known.set(guid, want);
    const had = new Map(), rows = [];
    for (const h of from) had.set(h, (had.get(h) || 0) + 1);
    want.forEach((h, i) => { const n = had.get(h) || 0; if (n) had.set(h, n - 1); else rows.push(i); });
    await shown(guid, rows);
  }
  return {
    // The list may have changed: notes how. wrap: how the page runs an undo (its chain, its notice for a failure).
    async look(guid, wrap) {
      if (!tracked(guid)) { known.delete(guid); return; }
      const old = known.get(guid), list = await take(guid);
      known.set(guid, list);
      if (!old || same(old, list)) return;
      const u = undo.peek()?.entry, r = undo.peek(true)?.entry; // foobar2000's own menu undid or redid our newest one
      if (u && now(u.guid) === guid && same(u.after, old) && same(u.before, list)) return void undo.moved();
      if (r && now(r.guid) === guid && same(r.before, old) && same(r.after, list)) { undo.moved(true); return push(r, true, true); }
      push({ guid, before: old, after: list, wrap }, false);
    },
    // A change the page makes itself, with a notice.
    async own(guid, text, wrap, action) {
      await this.look(guid, wrap);
      const before = await take(guid);
      await action();
      const after = await take(guid);
      known.set(guid, after);
      if (!same(before, after)) push({ guid, before, after, text, wrap }, false);
    },
    // Not a change to undo: foobar2000's own older history, a playlist put back (then `was` is its old GUID).
    async note(guid, was = '') { if (was && was !== guid) renamed.set(was, guid); known.set(guid, await take(guid)); },
    nativeOnly: guid => !rebuilt.has(guid),
  };
}
