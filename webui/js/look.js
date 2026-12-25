// Accent colour, interface colours (dark / light / automatic) and wallpaper, as the skin's ☰ menu sets
// them (js/hariiro_top_chrome.js). Colours are recoloured with the skin's own rule (HariiroTheme.recolor,
// js/hariiro_theme.js, copied at build time): the page's stylesheet is written in the pink base palette,
// like the skin's scripts, and every colour in it goes through that rule.
const BS = '\\';
export const DEFAULT_WALLPAPER = 'wallpapers/Hariiro_UI_2560x1440.png';
export const TONE_MODES = ['auto', 'dark', 'light'];
const KEY = { wallpaper: 'hariiro.wallpaper', mode: 'hariiro.tone.mode', auto: 'hariiro.tone.auto', tone: 'hariiro.tone', light: 'hariiro.controls.light' };
const VALID = /^[^\\/:*?"<>|.][^\\/:*?"<>|]{0,63}$/;
export const imageFile = n => /^[^\\/:*?"<>|]+\.(jpe?g|png|bmp)$/i.test(n);

// '#rgb', '#rrggbb', 'rgb(r g b / a)', 'rgba(r, g, b, a)' -> 0xAARRGGBB.
const COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\([^)]*\)/gi;
export function parseColor(s) {
  s = String(s).trim();
  if (s[0] === '#') {
    let h = s.slice(1);
    if (h.length === 3) h = [...h].map(c => c + c).join('');
    const a = h.length === 8 ? parseInt(h.slice(6), 16) : 255;
    return ((a << 24) | parseInt(h.slice(0, 6), 16)) >>> 0;
  }
  const n = s.replace(/^rgba?\(|\)$/g, '').split(/[\s,/]+/).filter(Boolean).map(Number);
  if (n.length < 3 || n.some(x => !isFinite(x))) return null;
  const a = n.length > 3 ? Math.round(Math.max(0, Math.min(1, n[3])) * 255) : 255;
  return ((a << 24) | (n[0] << 16) | (n[1] << 8) | n[2]) >>> 0;
}
export function formatColor(argb) {
  const a = argb >>> 24, rgb = `${(argb >>> 16) & 255} ${(argb >>> 8) & 255} ${argb & 255}`;
  return a === 255 ? `rgb(${rgb})` : `rgb(${rgb} / ${Math.round(a / 255 * 1000) / 1000})`;
}

// Colours inside declarations only (not "#now" in a selector); a colour the rule leaves alone keeps its text.
export function recolorCss(css, { recolor, controls, wallpaper }) {
  let out = css.replace(/\{[^{}]*\}/g, block => block.replace(COLOR, s => {
    const c = parseColor(s);
    if (c === null || !(c & 0xffffff)) return s; // black: only shadows and masks, the same in both tones
    const r = recolor(c);
    return r === c ? s : formatColor(r);
  }));
  if (controls !== 'pink/') out = out.split('controls/pink/').join('controls/' + encodeURI(controls).replace(/[()'"]/g, escape));
  if (wallpaper && wallpaper !== DEFAULT_WALLPAPER) out = out.split(`url(../images/${DEFAULT_WALLPAPER})`).join(`url("../images/${encodeURI(wallpaper).replace(/[()'"]/g, escape)}")`);
  return out;
}

// RGBA bytes of a small copy of the wallpaper -> 'light' / 'dark' (HariiroTheme.wallpaperTone: mean luma >= 0.5).
export function toneOf(data) {
  let sum = 0, weight = 0;
  for (let i = 0; i + 3 < data.length; i += 4) {
    const w = data[i + 3] / 255;
    sum += w * (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
    weight += w;
  }
  return weight > 0 ? (sum / weight >= 0.5 ? 'light' : 'dark') : null;
}

// ensureWallpaper: a deleted choice moves to the default picture, else to the first one.
export function pickWallpaper(saved, files) {
  if (!files.length) return saved;
  const low = String(saved).toLowerCase();
  return files.find(f => f.toLowerCase() === low) || files.find(f => f === DEFAULT_WALLPAPER) || files[0];
}

// Colour folders (with play.png), sorted; hue from theme.json, else the bundled preset, else pink's.
export function accents(dirs, meta = {}) {
  const T = globalThis.HariiroTheme, preset = Object.fromEntries(T.PRESETS.map(p => [p.id, p]));
  const base = preset[T.BASE];
  return dirs.filter(d => VALID.test(d)).map(id => {
    const m = meta[id] || preset[id] || base;
    return { id, label: id, hue: ((Math.round(Number(m.hue)) % 360) + 360) % 360, accent: /^\d{1,3}-\d{1,3}-\d{1,3}$/.test(String(m.accent)) ? m.accent : base.accent };
  }).sort((a, b) => a.id.toLowerCase().localeCompare(b.id.toLowerCase()));
}

// The page's look. store: localStorage (read by HariiroTheme through host_shim.js).
export function createLook(api, store, changed = () => {}) {
  const T = () => globalThis.HariiroTheme;
  const get = (k, f = '') => store.getItem(k) ?? f;
  let baseCss = '', style = null, dir = '', light = {};
  const look = {
    wallpapers: [], accents: [],
    wallpaper: () => get(KEY.wallpaper, DEFAULT_WALLPAPER),
    mode: () => (TONE_MODES.includes(get(KEY.mode)) ? get(KEY.mode) : 'auto'),
    tone: () => T().tone(),
    accent: () => T().selected(),
    // Folder of the control pictures for <img> (the stylesheet's are rewritten).
    controls: () => encodeURI(T().controlsFolder().replace(/^\.\.\//, '')),
    color: css => { const c = parseColor(css); return c === null ? css : formatColor(T().recolor(c)); },

    // Lists what the folders hold now (files may come and go while foobar2000 runs), keeps the choices valid.
    async scan() {
      dir ||= await api.templateDir().catch(() => '');
      if (!dir) return;
      const root = dir.replace(/[\\/]+$/, '') + BS + 'images' + BS;
      const walls = await api.listFolder(root + 'wallpapers').catch(() => null);
      if (walls) look.wallpapers = walls.files.filter(imageFile).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())).map(n => 'wallpapers/' + n);
      const controls = await api.listFolder(root + 'controls').catch(() => null);
      if (controls) {
        const dirs = [], meta = {};
        await Promise.all(controls.directories.map(async d => {
          const inside = await api.listFolder(root + 'controls' + BS + d).catch(() => null);
          if (!inside?.files.includes('play.png')) return;
          dirs.push(d);
          light[d] = !!(await api.listFolder(root + 'controls' + BS + d + BS + 'light').catch(() => null))?.files.includes('play.png');
          if (inside.files.includes('theme.json')) meta[d] = await fetch(`images/controls/${encodeURIComponent(d)}/theme.json`).then(r => r.json()).catch(() => undefined);
        }));
        look.accents = accents(dirs, meta);
      }
      const wall = pickWallpaper(look.wallpaper(), look.wallpapers);
      if (wall !== look.wallpaper()) store.setItem(KEY.wallpaper, wall);
      if (look.accents.length) {
        const now = T().selected().toLowerCase();
        const pick = look.accents.find(a => a.id.toLowerCase() === now) || look.accents.find(a => a.id === T().BASE) || look.accents[0];
        if (pick.id !== get('hariiro.theme.hue') || String(pick.hue) !== get('hariiro.theme.degree')) T().set(pick);
      }
    },
    // 'controls' / 'wallpapers' in Explorer, with the one in use selected: that opens the folder itself.
    async openFolder(kind) {
      dir ||= await api.templateDir();
      const item = kind === 'controls' ? 'controls/' + T().selected() : look.wallpaper();
      await api.showFile([dir.replace(/[\\/]+$/, ''), 'images', ...item.split('/')].join(BS));
    },
    // Automatic: the wallpaper's brightness, measured once per file.
    async autoTone() {
      const file = look.wallpaper(), cached = get(KEY.auto), bar = cached.lastIndexOf('|');
      if (bar > 0 && cached.slice(0, bar) === file && /^(light|dark)$/.test(cached.slice(bar + 1))) return cached.slice(bar + 1);
      const tone = await new Promise(done => {
        const img = new Image();
        img.onload = () => {
          try {
            const c = document.createElement('canvas');
            c.width = 64; c.height = 36;
            const g = c.getContext('2d');
            g.drawImage(img, 0, 0, 64, 36);
            done(toneOf(g.getImageData(0, 0, 64, 36).data));
          } catch { done(null); }
        };
        img.onerror = () => done(null);
        img.src = 'images/' + encodeURI(file);
      });
      if (!tone) return 'dark';
      store.setItem(KEY.auto, file + '|' + tone);
      return tone;
    },
    async apply() {
      const tone = look.mode() === 'auto' ? await look.autoTone() : look.mode();
      store.setItem(KEY.tone, tone);
      store.setItem(KEY.light, tone === 'light' && light[T().folder()] ? 'light/' : '');
      if (typeof document === 'undefined') return;
      if (!baseCss) {
        const link = document.querySelector('link[rel=stylesheet]');
        baseCss = await fetch(link.href).then(r => r.text());
        style = document.createElement('style');
        link.after(style);
        style.textContent = '';
        link.dataset.base = '1';
      }
      style.textContent = recolorCss(baseCss, { recolor: T().recolor, controls: T().controlsFolder().replace(/^\.\.\/images\/controls\//, ''), wallpaper: look.wallpaper() });
      document.querySelector('link[data-base]')?.setAttribute('media', 'not all');
      document.documentElement.dataset.tone = tone;
      changed();
    },
    async setWallpaper(file) { if (look.wallpapers.includes(file)) { store.setItem(KEY.wallpaper, file); await look.apply(); } },
    async setAccent(id) { const a = look.accents.find(x => x.id === id); if (a && T().set(a)) await look.apply(); },
    async setMode(mode) { if (TONE_MODES.includes(mode)) { store.setItem(KEY.mode, mode); await look.apply(); } },
  };
  return look;
}
