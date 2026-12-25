// Drag and drop rules of the skin, without the page: where a drag may land (js/hariiro_sidebar_drop.js,
// hariiro_glass_drop.js), one file = one canonical path (hariiro_playlist_dedup.js) and the import sort
// (playlist_browser.js SORT_EXPR).
import { artistName, isView } from './library.js';
import { t } from './util.js';

// Windows file names ignore case and slash style; streams have no file identity.
export function fileKey(track) {
  const path = String(track?.absolutePath ?? '');
  if (!path || /^(?:https?|ftp|rtsp|mms):\/\//i.test(path)) return '';
  return path.replace(/\//g, '\\').toLowerCase();
}
// The incoming tracks whose file is neither in the list nor earlier in the same import. Duplicates the
// user already has stay where they are.
export function uniqueNew(existing, incoming) {
  const seen = new Set(existing.map(fileKey).filter(Boolean));
  return incoming.filter(x => {
    const k = fileKey(x);
    if (!k) return true;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
// $lower($if2(%album%,~Singles))|$num(%discnumber%,4)|$num(%tracknumber%,5)|$lower($if2(%album artist%,$if2(%artist%,Unknown Artist)))
const num = (v, n) => String(Math.max(0, Math.trunc(Number(v) || 0))).padStart(n, '0');
export const sortKey = x => [String(x.album || '~Singles').toLowerCase(), num(x.discNumber, 4), num(x.trackNumber, 5),
  String(x.albumArtist || x.artist || 'Unknown Artist').toLowerCase()].join('|');
// The new order of the rows (old row numbers), stable for equal keys.
export function sortOrder(list) {
  const keys = list.map(sortKey);
  return list.map((_, i) => i).sort((a, b) => (keys[a] < keys[b] ? -1 : keys[a] > keys[b] ? 1 : a - b));
}
// Where the given old rows are after the order is applied.
export const placesOf = (order, rows) => rows.map(r => order.indexOf(r));

// source: {kind: 'tracks', from} (rows of the track list) | {kind: 'files'} (from another program).
// target: {kind: 'row', guid, name} | {kind: 'blank'} (sidebar below the rows) | {kind: 'list'} | {kind: 'queue'}.
// ctx: {view, selected, editable(guid)}. Returns {ok, msg[, to]}: `to` is the playlist that receives.
export function decide(source, target, ctx) {
  const no = msg => ({ ok: false, msg });
  if (!source || !target) return no('');
  if (target.kind === 'queue') return { ok: true, msg: t('dropQueue') };
  if (target.kind === 'list') {
    if (source.kind !== 'files') return no(''); // tracks never go back onto the list
    if (artistName(ctx.selected) !== null || ctx.view === 'artists' && isView(ctx.selected)) return no(t('artistHint'));
    return ctx.editable(ctx.selected) ? { ok: true, msg: t('dropToImport'), to: ctx.selected } : no(t('chooseRegularPlaylist'));
  }
  if (ctx.view === 'artists') return no(t('artistHint'));
  if (target.kind === 'blank') return source.kind === 'files' ? { ok: true, msg: t('dropNewPlaylist') } : no(t('dropEditable'));
  if (!ctx.editable(target.guid)) return no(t('listReadOnlyDrop'));
  if (source.kind === 'tracks' && source.from === target.guid) return no(t('sameListDenied'));
  return { ok: true, msg: t('dropTo') + ' ' + target.name, to: target.guid };
}
