// The skin's dictionary (js/hariiro_i18n.js, copied at build time) asks Panels UI for the language.
// Here the choice lives in localStorage.
window.panelsui = {
  GetVariable: (key, fallback) => localStorage.getItem(key) ?? globalThis.HARIIRO_DEFAULTS?.[key] ?? fallback,
  SetVariable: (key, value) => localStorage.setItem(key, value),
};
// A panel's window properties (HariiroLyricTools.createOffsets keeps the lyric offsets there): localStorage too.
window.GetProperty ??= (key, fallback) => localStorage.getItem('hariiro.prop.' + key) ?? fallback;
window.SetProperty ??= (key, value) => localStorage.setItem('hariiro.prop.' + key, String(value));
window.utils ??= {};
