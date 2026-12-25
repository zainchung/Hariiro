// The skin's undo (js/hariiro_undo.js): every destructive action stays undoable (LIMIT per panel), Ctrl+Z
// undoes the newest action of the whole window in its own panel, and the newest one is shown for
// DURATION ms at the bottom of its panel with an Undo button.
import { esc, t } from './util.js';

export const DURATION = 8000, LIMIT = 50;

// gone(redo): that action had nothing to undo any more (its restore / redo returned false).
export function createUndo(clock = globalThis, changed = () => {}, gone = () => {}) {
  const order = []; // { owner, text, restore, redo }, newest last
  let redone = []; // undone actions that can be done again, newest last
  let shown = null, timer = 0, message = null, messageTimer = 0;
  const hide = () => { if (timer) clock.clearTimeout(timer); timer = 0; shown = null; };
  const run = item => {
    const i = order.indexOf(item);
    if (i >= 0) order.splice(i, 1);
    if (shown === item) hide();
    changed();
    const done = v => { if (v === false) gone(false); else if (item.redo) redone.push(item); };
    const r = item.restore();
    if (r?.then) return r.then(v => { done(v); return v; });
    done(r);
    return r;
  };
  return {
    // restore() puts it back; it may throw or reject (the page reports it).
    // redo() does it again after an undo, with an offer(..., true); any other new action ends what could be redone.
    offer(owner, text, restore, redo, again = false, entry = null) {
      hide();
      if (!again) redone = [];
      const item = { owner, text: String(text), restore, redo, entry };
      order.push(item);
      const mine = order.filter(x => x.owner === owner);
      if (mine.length > LIMIT) order.splice(order.indexOf(mine[0]), 1);
      shown = item;
      timer = clock.setTimeout(() => { timer = 0; shown = null; changed(); }, DURATION);
      changed();
    },
    // A change without a notice (history.js). The notice of an older action goes.
    record(owner, restore, redo, again, entry) { this.offer(owner, '', restore, redo, again, entry); hide(); changed(); },
    peek: redo => (redo ? redone : order).at(-1),
    // foobar2000 itself undid / redid the newest one.
    moved(redo) {
      const item = (redo ? redone : order).pop();
      if (!item) return;
      if (shown === item) { hide(); changed(); }
      if (!redo) redone.push(item);
    },
    // A failure, shown the same way without a button.
    say(owner, text) {
      if (messageTimer) clock.clearTimeout(messageTimer);
      message = { owner, text: String(text) };
      messageTimer = clock.setTimeout(() => { messageTimer = 0; message = null; changed(); }, DURATION);
      changed();
    },
    notice(owner) {
      if (message?.owner === owner) return { text: message.text, button: false };
      return shown?.owner === owner ? { text: shown.text, button: true } : null;
    },
    // The notice's button. False when that panel shows none.
    undoNotice(owner) {
      if (shown?.owner !== owner) return false;
      run(shown);
      return true;
    },
    keyUndo() {
      const item = order.at(-1);
      if (!item) return false;
      run(item);
      return true;
    },
    keyRedo() {
      const item = redone.pop();
      if (!item) return false;
      const back = v => { if (v === false) gone(true); }, r = item.redo();
      if (r?.then) r.then(back, () => {}); else back(r);
      return true;
    },
    depth: owner => order.filter(x => x.owner === owner).length,
  };
}

// The notice inside a card (position: absolute in the card's lower edge).
export function mountNotice(card, owner, undo, onError) {
  const box = document.createElement('div');
  box.className = 'notice';
  box.hidden = true;
  card.append(box);
  box.addEventListener('click', e => {
    if (e.target.closest('button')) Promise.resolve().then(() => undo.undoNotice(owner)).catch(onError);
  });
  return () => {
    const n = undo.notice(owner);
    box.hidden = !n;
    if (n) box.innerHTML = `<span>${esc(n.text)}</span>${n.button ? `<button>${esc(t('undo'))}</button>` : ''}`;
  };
}
