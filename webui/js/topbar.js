import { api, findCommand, TOOL_COMMANDS } from './api.js';
import { TONE_MODES } from './look.js';
import { showMenu } from './menu.js';
import { mainMenuItems } from './menus.js';
import { t } from './util.js';

// js/hariiro_top_chrome.js: languages in the owner's order, the two pages at the end.
const LANGUAGES = ['auto', 'en', 'es', 'pt', 'zh-CN', 'zh-TW', 'ja', 'fr', 'de', 'ru'];
const RELEASES_URL = 'https://github.com/zainchung/Hariiro/releases', SUPPORT_URL = 'https://github.com/sponsors/zainchung';
const TONE_KEYS = { auto: 'toneAuto', dark: 'toneDark', light: 'toneLight' };
const report = e => console.warn('Hariiro: ' + (e?.message || e));

// The skin's ☰ menu. Its title bar / menu bar entries have no counterpart: the Web UI has neither.
export async function settingsItems(app) {
  const I18n = window.HariiroI18n, look = app.look;
  const [tree] = await Promise.all([api.mainMenu().catch(e => { report(e); return []; }), look.scan().catch(report)]);
  const tools = TOOL_COMMANDS.filter(p => p !== 'File/Preferences').map(p => findCommand(tree, p)).filter(Boolean);
  const accent = look.accent().toLowerCase(), wall = look.wallpaper().toLowerCase(), mode = look.mode(), lang = I18n.mode();
  const SEP = { sep: true }, openFolder = kind => ({ label: t('webOpenFolder'), run: () => look.openFolder(kind).catch(report) });
  return [
    { label: t('preferences'), run: () => api.preferences().catch(report) },
    ...(tree.length ? [{ label: t('foobarMenu'), items: mainMenuItems(tree, (c, path) => app.nativeCommand(c, path)) }] : []),
    ...tools.map(c => ({ label: c.path.replace(/^View\//, '').replace('/', ': '), checked: !!c.checked, run: () => api.run(c.path).catch(report) })),
    SEP,
    { label: t('language'), items: LANGUAGES.map(l => ({ label: l === 'auto' ? t('auto') : I18n.nativeName(l), checked: lang === l, run: () => app.setLanguage(l) })) },
    { label: t('theme'), items: [...look.accents.map(a => ({ label: a.label, checked: a.id.toLowerCase() === accent, run: () => look.setAccent(a.id).catch(report) })), SEP, { label: t('themeHint'), disabled: true }, openFolder('controls')] },
    { label: t('wallpaper'), items: [...look.wallpapers.map(f => ({ label: f.replace(/^wallpapers\//, '').replace(/\.[^.]+$/, ''), checked: f.toLowerCase() === wall, run: () => look.setWallpaper(f).catch(report) })), SEP, { label: t('wallpaperHint'), disabled: true }, openFolder('wallpapers')] },
    { label: t('tone'), items: TONE_MODES.map(m => ({ label: t(TONE_KEYS[m]), checked: mode === m, run: () => look.setMode(m).catch(report) })) },
    { label: t('webPowerSaving'), toggle: true, checked: app.power.enabled(), run: () => app.power.toggle() },
    SEP,
    { label: t('githubReleases'), run: () => api.openUrl(RELEASES_URL).catch(report) },
    { label: t('supportAuthor'), run: () => api.openUrl(SUPPORT_URL).catch(report) },
  ];
}

const ICONS = [
  '<path d="M19 12v13M27 9v13M19 12l8-3" stroke-width="2"/><ellipse cx="16.5" cy="24.5" rx="3.5" ry="2.5" class="f"/><ellipse cx="24.5" cy="21.500" rx="3.5" ry="2.500" class="f"/>',
  '<g stroke-width="1.6"><path d="M15 14h13M15 21h13M15 28h13"/></g><circle cx="10.5" cy="13.5" r="1.5" class="f"/><circle cx="10.5" cy="20.500" r="1.5" class="f"/><circle cx="10.5" cy="27.500" r="1.5" class="f"/>',
  [6, 12, 17, 10, 14, 7].map((h, k) => `<rect x="${7 + k * 4}" y="${28 - h}" width="3" height="${h}" rx="1" class="f"/>`).join(''),
];
const TABS = [['artists', 0, 117], ['playlists', 119, 123], ['nowplaying', 244, 106]];
const CHROME = [
  ['menu', 8, 38, '<path d="M12 11h14M12 16h14M12 21h14" stroke-width="1.2"/>'],
  ['mini', 53, 38, '<rect x="11" y="10" width="16" height="12" rx="2" stroke-width="1.1"/><rect x="19" y="16" width="6" height="4" rx="1" class="f"/>'],
  ['min', 98, 38, '<path d="M12 16h14" stroke-width="1.2"/>'],
  ['max', 143, 38, '<rect x="12" y="10" width="14" height="12" rx="2" stroke-width="1.1"/>'],
  ['close', 190, 35, '<rect x="1" y="4" width="32" height="25" rx="8" class="rim"/><path d="M11.98 11.690a7 7 0 1 0 11.03 0M17.5 6v9" stroke-width="2"/>'],
];

export function mount(root, app) {
  root.innerHTML = `<nav>${TABS.map(([k, x, w], i) => `<button data-tab="${k}" style="left:${x}px;width:${w}px"><svg viewBox="0 0 36 38">${ICONS[i]}</svg><span>${t(k)}</span></button>`).join('')}</nav>
<label id="search"><span>⌕</span><input type="text" spellcheck="false" maxlength="200" placeholder="${t('searchHint')}"><button class="clear" tabindex="-1" hidden>×</button></label>
<div id="chrome">${CHROME.map(([k, x, w, s]) => `<button data-do="${k}"${k === 'mini' ? ` title="${t('miniPlayer')}"` : ''} style="left:${x}px;width:${w}px"><svg viewBox="0 0 ${w} 32">${s}</svg></button>`).join('')}</div>`;
  const mark = () => root.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === app.view));
  const menu = b => {
    const r = b.getBoundingClientRect();
    settingsItems(app).then(items => showMenu(r.left, r.bottom + 2, items)).catch(report);
  };
  root.addEventListener('contextmenu', e => { const b = e.target.closest('[data-do=menu]'); if (b) menu(b); });
  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b?.dataset.do === 'menu') menu(b);
    else if (b?.dataset.do === 'mini') app.setMini(true);
    else if (b?.dataset.do === 'min') api.minimize();
    else if (b?.dataset.do === 'max') api.toggleMaximize();
    else if (b?.dataset.do === 'close') api.close();
    else if (b?.dataset.tab === 'nowplaying') app.showPlaying();
    else if (b?.dataset.tab) app.setView(b.dataset.tab).catch(report);
  });
  const input = root.querySelector('input'), clear = root.querySelector('.clear');
  let timer = 0;
  const search = wait => {
    clearTimeout(timer);
    clear.hidden = !input.value;
    timer = setTimeout(() => app.search(input.value), wait);
  };
  // Not while an input method is still composing.
  input.addEventListener('input', e => { if (!e.isComposing) search(250); });
  input.addEventListener('compositionend', () => search(250));
  input.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'Enter') search(0);
    else if (e.key === 'Escape') { input.value = ''; search(0); input.blur(); }
  });
  app.on('view', mark);
  clear.addEventListener('click', e => { e.preventDefault(); input.value = ''; search(0); input.focus(); });
  mark();
}
