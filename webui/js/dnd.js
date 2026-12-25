// Drag and drop on the page. Rows of the track list are dragged inside the page (HTML5 drag, the rows
// themselves travel in `current`); files come from Explorer as "Files". The host's bridge script hands the
// dropped files to foobar2000 by itself (a capture listener on `drop`), so a drop handler only asks for their
// paths with dnd.getPathsAsync. The rules are in drops.js.
import { decide } from './drops.js';

const TYPE = 'application/x-hariiro-tracks';
let current = null; // {kind: 'tracks', from, tracks} while rows of the list are dragged

export function startTracks(e, from, tracks) {
  current = { kind: 'tracks', from, tracks };
  e.dataTransfer.effectAllowed = 'copy';
  e.dataTransfer.setData(TYPE, String(tracks.length));
}
export const endTracks = () => { current = null; };
// By the drag's own data types, not by `current` alone: a row redrawn during the drag takes its dragend with
// it, and a stale `current` must not turn the next drag of files into a drag of rows.
export function sourceOf(types, rows) {
  const list = [...(types || [])];
  if (list.includes(TYPE)) return rows;
  return list.includes('Files') ? { kind: 'files' } : null;
}
const sourceOfEvent = e => sourceOf(e.dataTransfer?.types, current);

// card: the element that takes drops; targetAt(e): what is under the pointer (drops.js decide);
// mark(target, decision): show it (null: nothing any more).
export function dropZone(card, app, targetAt, mark = () => {}) {
  const tip = document.createElement('div');
  tip.className = 'droptip';
  tip.hidden = true;
  card.append(tip);
  const clear = () => { delete card.dataset.drop; tip.hidden = true; mark(null); };
  card.addEventListener('dragover', e => {
    const source = sourceOfEvent(e);
    if (!source) return;
    const target = targetAt(e), d = decide(source, target, app.dropContext());
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = d.ok ? 'copy' : 'none';
    card.dataset.drop = d.ok ? 'ok' : 'no';
    tip.textContent = d.msg;
    tip.hidden = !d.msg;
    mark(target, d);
  });
  card.addEventListener('dragleave', e => { if (!card.contains(e.relatedTarget)) clear(); });
  card.addEventListener('drop', e => {
    const source = sourceOfEvent(e);
    clear();
    endTracks();
    if (!source) return;
    e.preventDefault();
    e.stopPropagation();
    const target = targetAt(e), d = decide(source, target, app.dropContext());
    if (d.ok) app.dropped(source, target, d);
  });
}
// Files let go anywhere else must not open in the page.
export function guardPage() {
  addEventListener('dragover', e => { if (!e.defaultPrevented) { e.preventDefault(); e.dataTransfer.dropEffect = 'none'; } });
  addEventListener('drop', e => { e.preventDefault(); endTracks(); });
  addEventListener('dragend', endTracks, true);
}
