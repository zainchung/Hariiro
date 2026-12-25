// The playback queue behind the QUEUE switch (js/hariiro_queue.js): rows to drag into a new order or onto the
// bin, a right-click menu, "clear" with undo. The host can only clear the queue and append to it, so a new order
// is the queue rebuilt (clear, then append the tracks in their new order, each on its own, as the skin's
// AddItemToPlaybackQueue does). Playback goes on meanwhile.
import { api } from './api.js';
import { showMenu } from './menu.js';
import { mountNotice } from './undo.js';
import { dropZone } from './dnd.js';
import { CORNERS, esc, t } from './util.js';

const ROW = 35, MOVE_PX = 6;
export function moveItem(list, from, to) {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return null;
  const next = [...list], [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
export const removeItem = (list, i) => list.filter((_, k) => k !== i);
export const insertItem = (list, i, item) => { const next = [...list]; next.splice(Math.min(i, next.length), 0, item); return next; };
// foobar2000's context command "Add to playback queue" (it has no GUID in the host's tree): its id, or -1.
export function queueCommand(tree) {
  for (const n of tree || []) {
    if (n.type !== 'separator' && !n.children && /^add to playback queue$/i.test(String(n.label).trim())) return n.commandId;
    const inner = queueCommand(n.children);
    if (inner >= 0) return inner;
  }
  return -1;
}
// TF_TITLE of the skin: "[disc-]track. title", the file name when there is no title.
export function queueTitle(q) {
  const title = q.title || String(q.absolutePath || q.handle || '').split(/[\\/]/).pop().replace(/\.[^.]+$/, '') || 'Untitled';
  const n = Number(q.trackNumber) || 0, d = Number(q.discNumber) || 0;
  return n ? `${d > 1 ? d + '-' : ''}${String(n).padStart(2, '0')}. ${title}` : title;
}

export function mount(root, app) {
  root.innerHTML = `<h2>${t('webQueueTitle')}</h2><div class="head"><b></b><button class="bin" title="${esc(t('removeQueue'))}">🗑</button><button class="clear">${esc(t('clearQueue'))}</button></div><div class="rows"><div class="space"></div></div><div class="hint" hidden></div>${CORNERS}`;
  const $ = s => root.querySelector(s), list = $('.space'), bin = $('.bin'), hint = $('.hint');
  let rows = [], drag = null;
  const report = (e, key = 'queueUnavailable') => { console.warn('Hariiro queue: ' + (e?.message || e)); app.undo.say('queue', t(key) + ': ' + String(e?.message || e).replace(/^[\w.]+: [A-Z_]+ /, '')); };

  // Clear, then append in this order (one context command for all of them).
  async function rebuild(handles) {
    await api.queueClear();
    if (!handles.length) return;
    const id = queueCommand(await api.contextMenu(handles));
    if (id < 0) throw new Error(t('queueUnavailable'));
    await api.runContext(handles, id);
  }
  const handles = () => rows.map(r => r.handle);
  // A failed new order puts the old one back (the skin's reorder).
  const change = (fn, text, undo, redo, again) => app.queueChange(async () => {
    const before = handles();
    try { await fn(); } catch (e) { await rebuild(before).catch(() => {}); throw e; }
    if (text) app.undo.offer('queue', text, () => app.queueChange(undo).catch(e => report(e, 'undoFailed')), redo, again);
  }).catch(e => report(e, 'queueReorderFailed'));

  function clear(again = false) {
    const old = handles();
    if (!old.length) return;
    change(() => api.queueClear(), t('queueCleared') + ' ' + old.length, async () => rebuild([...old, ...(await api.queue()).map(q => q.handle)]), () => clear(true), again === true);
  }
  function remove(i, again = false) {
    const h = rows[i]?.handle, title = rows[i] && queueTitle(rows[i]);
    if (!h) return;
    const next = removeItem(handles(), i);
    change(() => rebuild(next), t('queueItemRemoved') + ' ' + title, async () => rebuild(insertItem((await api.queue()).map(q => q.handle), i, h)), () => { if (rows[i]?.handle === h) remove(i, true); }, again);
  }
  function move(from, to) {
    const next = moveItem(handles(), from, to);
    if (next) change(() => rebuild(next));
  }

  const draw = () => {
    $('.head b').textContent = '♫ QUEUE · ' + rows.length;
    $('.clear').hidden = !rows.length;
    hint.hidden = !!rows.length;
    if (!rows.length) hint.innerHTML = `<p>${esc(t('queueEmpty'))}</p><small>${esc(t('dropQueue'))}</small>`;
    list.innerHTML = rows.map((r, i) => `<div class="row q" data-i="${i}" style="top:${i * ROW}px"><i>${String(i + 1).padStart(2, '0')}</i><span>${esc(queueTitle(r))}</span><em>${esc(r.artist || 'Unknown Artist')}</em></div>`).join('');
    list.style.height = rows.length * ROW + 'px';
  };
  const refresh = async () => {
    try { rows = await api.queue(); } catch (e) { rows = []; report(e); }
    draw();
  };

  // Drag a row: onto another row to move it there, onto the bin to remove it.
  const rowAt = y => { const r = list.getBoundingClientRect(), i = Math.floor((y - r.top) / ROW); return y >= r.top && i >= 0 && i < rows.length ? i : -1; };
  const overBin = e => { const r = bin.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom; };
  list.addEventListener('pointerdown', e => {
    const r = e.target.closest('.q');
    if (e.button !== 0 || !r) return;
    drag = { from: Number(r.dataset.i), y: e.clientY, moving: false };
    try { list.setPointerCapture(e.pointerId); } catch { /* not a live pointer: the drag still works inside the element */ }
  });
  list.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.moving && Math.abs(e.clientY - drag.y) > MOVE_PX) { drag.moving = true; root.classList.add('moving'); }
    if (!drag.moving) return;
    const to = rowAt(e.clientY), trash = overBin(e);
    bin.classList.toggle('hot', trash);
    list.querySelectorAll('.q').forEach(x => { const i = Number(x.dataset.i); x.classList.toggle('target', !trash && i === to && i !== drag.from); x.classList.toggle('source', i === drag.from); });
    hint.hidden = !trash;
    if (trash) hint.innerHTML = `<p>${esc(t('queueRemoving'))}</p>`;
  });
  const end = (e, ok) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    root.classList.remove('moving');
    bin.classList.remove('hot');
    if (ok && d.moving) {
      if (overBin(e)) remove(d.from);
      else { const to = rowAt(e.clientY); if (to >= 0) move(d.from, to); }
    }
    draw();
  };
  list.addEventListener('pointerup', e => end(e, true));
  list.addEventListener('pointercancel', e => end(e, false));
  $('.clear').addEventListener('click', clear);
  root.addEventListener('contextmenu', e => {
    const r = e.target.closest('.q'), i = r ? Number(r.dataset.i) : -1, items = [];
    if (i >= 0) items.push({ label: t('moveUp'), disabled: i === 0, run: () => move(i, i - 1) }, { label: t('moveDown'), disabled: i === rows.length - 1, run: () => move(i, i + 1) }, { label: t('removeQueue'), run: () => remove(i) }, { sep: true });
    if (rows.length) items.push({ label: t('clearQueue'), run: clear });
    showMenu(e.clientX, e.clientY, items);
  });
  // Tracks of the list and files from Explorer are queued (js/hariiro_queue.js on_drag_drop).
  dropZone(root, app, () => ({ kind: 'queue' }));
  const notice = mountNotice(root, 'queue', app.undo, report);
  app.on('undo', notice);
  app.on('queue', refresh);
  refresh();
}
