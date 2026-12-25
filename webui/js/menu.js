// Popup menu: items are { label, checked, toggle, disabled, run } (toggle: an on / off choice) or { label, items } (a submenu) or { sep: true }.
// Submenus open beside their row on hover or click, as the skin's native menus do. In the mini player's small
// window a menu has five rows and as many columns as it needs, and a submenu takes its parent's place.
import { esc, t } from './util.js';

let open = []; // one panel per level
export function closeMenu() { open.forEach(p => p.remove()); open = []; }
export const menuOpen = () => open.length > 0;

const small = () => document.body.classList.contains('mini');
export const menuRows = count => Math.max(5, Math.ceil(count / 2));

function panel(items, level, parent) {
  const p = document.createElement('div');
  p.className = 'menu';
  p.innerHTML = items.map((m, i) => (m.sep ? '<hr>'
    : `<button data-i="${i}"${m.disabled ? ' disabled' : ''}${m.items ? ' class="sub"' : ''}${m.toggle ? ` role="switch" aria-checked="${!!m.checked}"` : ''}><i${m.toggle ? ' aria-hidden="true"' : ''}>${m.checked ? '✓' : ''}</i>${esc(m.label)}${m.items ? '<u>›</u>' : ''}</button>`)).join('');
  if (small()) {
    if (parent) p.insertAdjacentHTML('afterbegin', `<button class="up"><i>‹</i>${esc(parent)}</button>`);
    p.style.setProperty('--rows', menuRows(p.querySelectorAll('button').length));
  }
  document.body.append(p);
  const child = b => {
    open.slice(level + 1).forEach(x => x.remove());
    open = open.slice(0, level + 1);
    const m = b && items[b.dataset.i];
    if (!m?.items || m.disabled) return;
    const r = b.getBoundingClientRect(), c = panel(m.items, level + 1, m.label);
    if (small()) { p.hidden = true; place(c, parseFloat(p.style.left) + p.shownWidth - c.offsetWidth, 4); return; }
    c.leftward = place(c, r.right - 2, r.top - 5, r.left + 2, p.leftward);
  };
  p.addEventListener('pointerover', e => {
    const b = e.target.closest('button');
    if (b && b !== p.hot && !small()) { p.hot = b; child(b); }
  });
  p.addEventListener('click', e => {
    const b = e.target.closest('button'), m = b && items[b.dataset.i];
    if (b?.classList.contains('up')) { open.pop().remove(); open.at(-1).hidden = false; return; }
    if (!m || m.disabled) return;
    if (m.items) { p.hot = b; child(b); return; }
    closeMenu();
    m.run?.();
  });
  open.push(p);
  return p;
}
// Inside the window. A submenu opens on the right of its row (left = the row's left edge), or on the left
// when it does not fit; once one level has gone left, the deeper ones keep going left while they fit, as
// Windows' menus do. Returns whether it went left.
function place(p, x, y, left, leftward = false) {
  const w = p.offsetWidth, h = p.offsetHeight;
  let toLeft = false;
  if (left !== undefined) {
    toLeft = leftward ? left - w >= 4 : x + w > innerWidth - 4;
    if (toLeft) x = left - w;
  }
  p.style.left = Math.max(4, Math.min(x, innerWidth - w - 4)) + 'px';
  p.style.top = Math.max(4, Math.min(y, innerHeight - h - 4)) + 'px';
  p.shownWidth = w;
  return toLeft;
}

export function showMenu(x, y, items) {
  closeMenu();
  if (!items.length) return;
  place(panel(items, 0), x, y);
}

// The skin asks for names with utils.InputBox; here a small dialog. Resolves to the trimmed text, '' when cancelled.
export function askText(title, label, initial = '') {
  closeMenu();
  return new Promise(done => {
    const box = document.createElement('div');
    box.className = 'ask';
    box.innerHTML = `<form><h3>${esc(title)}</h3><label>${esc(label)}<input type="text" spellcheck="false" maxlength="200"></label><p><button type="submit">${esc(t('webOk'))}</button><button type="button">${esc(t('webCancel'))}</button></p></form>`;
    document.body.append(box);
    const input = box.querySelector('input'), end = v => { box.remove(); done(v); };
    input.value = initial;
    input.focus();
    input.select();
    box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); end(input.value.trim()); });
    box.querySelector('[type=button]').addEventListener('click', () => end(''));
    box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); end(''); } });
  });
}

globalThis.addEventListener?.('pointerdown', e => { if (open.length && !open.some(p => p.contains(e.target))) closeMenu(); }, true);
globalThis.addEventListener?.('keydown', e => { if (e.key === 'Escape' && open.length) { e.stopPropagation(); closeMenu(); } }, true);
globalThis.addEventListener?.('blur', closeMenu);
globalThis.addEventListener?.('contextmenu', e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
