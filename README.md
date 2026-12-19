# Hariiro

English | [简体中文](README.zh-CN.md) | [日本語](README.ja.md)

A transparent "glass" skin for foobar2000 built on **Panels UI (reborn)** and JS Panels:
Glass playlist with album art and reflections, Artist/Library/Playlist navigation,
playback Queue with undo, local lyrics (ESLyric-saved files and tags, per-track offset),
image-based transport controls, accent colours as folders in `images/controls/` (six bundled; add your own),
a wallpaper selector (`images/wallpapers/`) with a light or dark interface to match it, and nine UI languages
(English, Español, Português, 简体中文, 繁體中文, 日本語, Français, Deutsch, Русский). New installs start in GLASS mode.

![Hariiro — now playing, with lyrics](docs/preview/hariiro-glass-now-playing.png)
![Hariiro — light interface on a light wallpaper, blue accent](docs/preview/hariiro-light-sakura.png)
![Hariiro — mini player, light and dark](docs/preview/hariiro-mini-player.png)

**New: Hariiro Web UI (beta, recommended).** The same look with about a third of the CPU load and much smoother lists.
[One download with both interfaces](https://github.com/zainchung/Hariiro/releases/tag/webui-beta-1); the installer asks which one, and your classic skin, playlists and favourites stay.

Current release: **1.0.4** (2026-12-15): share the streaming link alone, foobar2000's main menu as submenus, optional ESLyric download in the installer, portable lyrics folder, updated components. Tested with foobar2000 2.26.3, foo_js_panel 1.17.3 and Panels UI (reborn) 1.31.0.

**Windows status.** Every change is checked in a real foobar2000 on Windows.
Display scaling: used at 100 % and, mainly, 150 %.
Covered offline only: 125 % and other scales, moving between monitors with different
scaling, Japanese IME pre-edit, and the undo notice's 8-second expiry. Known
limit: ESLyric cannot be embedded in a Panels UI panel (the skin reads saved lyrics only).

**[Guide](docs/GUIDE.md)**: what each panel does, shortcuts and multi-select, drag and drop, and how to change the look.

Questions and ideas: [Discussions](https://github.com/zainchung/Hariiro/discussions); bugs: [Issues](https://github.com/zainchung/Hariiro/issues).

## Make it yours

The layout is fixed by design; the look is yours. In the skin folder (`<profile>\foo_ui_panels-skins\Hariiro`):
- **Accent colour** — copy a folder in `images/controls/` (six bundled), rename it, then edit its PNGs and `theme.json`; select it in ☰ → Accent colour
- **Wallpaper** — add a JPG, PNG or BMP to `images/wallpapers/`, then select it in ☰ → Wallpaper; light/dark follows it by default
- **Control icons** — replace the PNGs in your accent folder and its `light/` subfolder, keeping file names and transparency

## Support

Hariiro is free and open source under the [MIT License](LICENSE).
If you enjoy it and would like to support continued development,
you can sponsor it on [GitHub Sponsors](https://github.com/sponsors/zainchung) —
entirely optional, always appreciated.

## License

Released under the [MIT License](LICENSE), Copyright (c) 2026 zainchung. This covers the
scripts, layout, documentation and all bundled images (controls, corners and the two
wallpapers). The licence grants no right to the name "Hariiro" for modified versions.
The release ZIP bundles Panels UI (reborn) and foo_js_panel unmodified under their own MIT
licences (`components\`, `THIRD-PARTY-NOTICES.txt`). Not included: foobar2000 and ESLyric,
installed separately under their own licences.

## Install

1. Install [foobar2000](https://www.foobar2000.org/) v2 (64-bit) and start it once. Not bundled:
   its licence allows sharing only the unmodified installer.
2. Download `Hariiro.zip` from the [latest release](https://github.com/zainchung/Hariiro/releases/latest),
   extract it and double-click **`Install-Hariiro.cmd`**. It finds foobar2000, asks
   before closing it, adds Panels UI (reborn) and JS Panel from `components\` when missing
   (installed ones are kept), copies `Hariiro\` to `<profile>\foo_ui_panels-skins\Hariiro`
   (an existing one is backed up first) and starts foobar2000. No settings or playlists are edited.
3. First start, two clicks: choose **Panels UI (reborn)** in "New user interface module(s) found",
   then **View → Panels UI → Skins → Hariiro** (Panels UI opens its layout wizard first).

Details, manual install and rollback: `docs/USER_README.txt` (shipped as `Hariiro-README.txt`);
Simplified Chinese and Japanese: `docs/USER_README.zh-CN.txt`, `docs/USER_README.ja.txt`
(shipped as `Hariiro-README.zh-CN.txt`, `Hariiro-README.ja.txt`).

Building the release ZIP (needs the two components, e.g. from an installed foobar2000):
```
$env:HARIIRO_COMPONENTS_DIR='<foobar2000 profile>\user-components-x64'; npm run package   # -> dist/Hariiro.zip
```
Without the components the ZIP is built for testing only (the script says so).
Bundled components: Panels UI (reborn) 1.31.0 and foo_js_panel 1.17.3 by Santiago Rodriguez,
MIT (`third_party/`).

## Repository layout

| Path | Content |
|---|---|
| `main.txt`, `foo_ui_panels.ini` | Panels UI skin layout and panel registration |
| `js/` | One JS Panel per file (`hariiro_*.js`) plus `playlist_browser.js` (sidebar). Shared modules: `hariiro_i18n.js`, `hariiro_theme.js` (accents, shared colours, pill switch), `hariiro_shared.js` (pvar keys, reserved playlist names, drag-origin markers), `hariiro_paint_cache.js` (reused row/icon/frame bitmaps), `hariiro_playlist_dedup.js`, `hariiro_dpi.js`, `hariiro_drop_fix.js`. Logic split out of the two lists: `hariiro_glass_drop.js`, `hariiro_sidebar_drop.js`, `hariiro_scratch_views.js`, `hariiro_dedup_tracker.js`, `hariiro_import_staging.js` |
| `images/` | Wallpapers (`images/wallpapers/`) and one folder per accent colour with its control and corner PNGs and `theme.json` (`images/controls/README.md`) |
| `tools/` | `package_skin.py` (builds and verifies the release ZIP), `installer/` (`Install-Hariiro.cmd` / `.ps1`), `generate_controls.py`, `make_accent_palette.py`, `make_light_controls.py` (control images) |
| `docs/` | `USER_README.txt` (packaged as `Hariiro-README.txt`) and its Chinese / Japanese versions, `preview/` (screenshots) |
| `webui/` | Hariiro as a page for JS Panel's Web UI (beta). `node tools/build_webui.mjs --serve` shows it in a browser with invented data; `python tools/package_webui.py --components <folder>` builds the ZIP with both interfaces |
| `third_party/` | Licences and versions of the bundled components |

`npm run package` fails if any `include()`d script, panel script, or `images/...`
file referenced by the sources is missing, an image has an invalid header, or the first
line of `docs/USER_README.txt` does not name the version in `package.json`.

