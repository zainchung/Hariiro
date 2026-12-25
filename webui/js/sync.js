// foobar2000's active playlist, selection and cursor follow the page, so its own commands ("Edit/Clear", "Playback
// follows cursor") act on what is shown. The host can set the selection but not read it: the page's counts.
import { isView } from './library.js';

// Do the rows shown stand at the same places in the playlist foobar2000 has? A view has none of its own; it plays
// through ours, which holds the same rows only while the view is as it was when it was started (`played`).
export const nativePlace = (shown, played, tracks) => ({ rows: !isView(shown)
  || (!!played && played.from === shown && played.tracks.length === tracks.length && played.tracks.every((x, i) => x.handle === tracks[i].handle)) });

// show({ guid, rows, focus, list }): list = the rows when they count for a view, else null.
export function createSync(api, { queue, hidden, shown, go, report }) {
  let want = null, sent = { active: '', rows: '' }, timer = 0, chain = Promise.resolve();
  const push = async () => {
    const w = want;
    if (!w) return;
    want = null;
    try {
      const view = isView(w.guid), guid = view ? queue.known() || await queue.ready() : w.guid;
      const rows = view ? w.list || [] : w.rows, focus = !view || w.list ? w.focus : -1;
      if (sent.active !== guid) { await api.setActive(guid); sent = { active: guid, rows: '' }; }
      const key = JSON.stringify([rows, focus]);
      if (sent.rows !== key) {
        await api.setSelection(guid, rows);
        if (focus >= 0) await api.setFocus(guid, focus);
        sent.rows = key;
      }
    } catch (e) { sent = { active: '', rows: '' }; report(e); }
  };
  const flush = () => { clearTimeout(timer); return (chain = chain.then(push)); };
  return {
    show(w) { want = w; clearTimeout(timer); timer = setTimeout(flush, 30); },
    flush,
    changed(guid) { if (sent.active === guid) sent.rows = ''; },
    // foobar2000 says another playlist is active: when that was not us, the page shows it.
    async activated() {
      await flush();
      const guid = await api.active();
      if (want || !guid || guid === sent.active) return;
      sent = { active: guid, rows: '' };
      if (!hidden(guid) && guid !== shown()) go(guid);
    },
  };
}
