// The skin's undo (js/hariiro_undo.js): every destructive action stays undoable (LIMIT per panel), Ctrl+Z
// undoes the newest action of the whole window in its own panel, and the newest one is shown for
// DURATION ms at the bottom of its panel with an Undo button.
import { esc, t } from './util.js';

export const DURATION = 8000, LIMIT = 20;

export function createUndo(clock = globalThis, changed = () => {}) {
  const order = []; // { owner, text, restore }, newest last
  let shown = null, timer = 0, message = null, messageTimer = 0;
  const hide = () => { if (timer) clock.clearTimeout(timer); timer = 0; shown = null; };
  const run = item => {
    const i = order.indexOf(item);
    if (i >= 0) order.splice(i, 1);
    if (shown === item) hide();
    changed();
    return item.restore();
  };
  return {
    // restore() puts it back; it may throw or reject (the page reports it).
    offer(owner, text, restore) {
      hide();
      const item = { owner, text: String(text), restore };
      order.push(item);
      const mine = order.filter(x => x.owner === owner);
      if (mine.length > LIMIT) order.splice(order.indexOf(mine[0]), 1);
      shown = item;
      timer = clock.setTimeout(() => { timer = 0; shown = null; changed(); }, DURATION);
      changed();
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
