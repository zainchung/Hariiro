# Hariiro for developers

Technical reference for Hariiro **1.0.6**: the Web UI and the classic skin.
To install and use Hariiro, see the [README](../README.md) and the [Guide](GUIDE.md).

- [Tested configuration](#tested-configuration)
- [Known limits](#known-limits)
- [What the installer changes](#what-the-installer-changes)
- [Repository layout](#repository-layout)
- [Build the release ZIP](#build-the-release-zip)
- [Licences](#licences)

## Tested configuration

| Component | Version | In the ZIP |
|---|---|---|
| foobar2000 (64-bit) | 2.26.3, 2.26.5 | No, its licence allows sharing only the unmodified installer |
| Panels UI (reborn), `foo_ui_panels` | 1.36.2 | Yes |
| JS Panel, `foo_js_panel` | 1.21.0 | Yes |
| OpenLyrics, `foo_openlyrics` | 1.14 | Yes |
| ESLyric (x64), optional | 1.0.7 | No, the installer offers to download the latest release |

| Area | Status |
|---|---|
| 100 % and 150 % display scaling | Used on Windows, mainly 150 % |
| 125 % and other scales | Offline tests only |
| Moving between monitors with different scaling | Offline tests only |
| Japanese IME pre-edit text in the search box | Offline tests only |
| Expiry of the undo notice after 8 seconds | Offline tests only |


## Known limits

- Web UI: tracks cannot be dragged into other programs, and titles with characters such as `? : /` may not reach ESLyric's desktop lyrics. It needs Microsoft's WebView2 Runtime.
- The layout is fixed; only colours, wallpapers and icons can be changed.
- ESLyric's own panel cannot be embedded in a Panels UI panel. Hariiro reads the lyrics that OpenLyrics or ESLyric has saved.
- The **Desk** button runs ESLyric's menu commands by name and is experimental.
- The path of the foobar2000 folder must use only characters of the Windows code page. Otherwise JS Panel cannot read the scripts and the skin stays blank.
- NetEase Cloud Music, QQ Music and YouTube Music links use the search of their web pages, which can change without notice. Title and artist are sent only when you ask for a streaming link.

## What the installer changes

- `Install-Hariiro.cmd` opens [`Install-Hariiro-Window.ps1`](../tools/installer/Install-Hariiro-Window.ps1) (WPF): it asks, and hands the answers to `Install-Hariiro.ps1` as options. With any option of its own, the `.cmd` runs that script in the console instead.
- [`Install-Hariiro.ps1`](../tools/installer/Install-Hariiro.ps1) does the work; its header lists the options (`-Interface Web|Classic|Both`, `-GetFoobar`, `-OfflineLyrics`, `-Status`, …).
- foobar2000 is downloaded from www.foobar2000.org only on request; its installer is started only with a valid signature of foobar2000's publisher.
- `switch-page/`: goes to `webview-ui\zz-hariiro-switch` with the classic skin alone. JS Panel's "Web UI" without a page has no menu and no way back; this page opens Preferences. `webui/js/rescue.js` does the same in the Web UI when it does not load.

It looks for foobar2000 in this order: `-FoobarDir`, the running `foobar2000.exe`, the standard install folders. A folder that contains `portable_mode_enabled` is a portable install. `<profile>` is then the `profile` folder next to `foobar2000.exe`, otherwise `%APPDATA%\foobar2000-v2`.

| Path | Change |
|---|---|
| `<profile>\user-components-x64\foo_ui_panels\`, `foo_js_panel\` | Added when missing (Panels UI only for the classic skin), updated when older. The old DLL is kept as `<name>.dll.backup-<time>`. The same or a newer version is left alone |
| `<profile>\user-components-x64\foo_openlyrics\` | Added when missing, otherwise left alone |
| `<profile>\user-components-x64\`, ESLyric | Only if you agree. Downloaded from `github.com/ESLyric/release` and checked against the SHA-256 that GitHub lists |
| `<profile>\configuration\foo_openlyrics.dll.cfg`, `foo_uie_eslyric.dll.cfg` | Lyric settings, when the component has none yet. Your own are replaced only if you agree, and kept as `<name>.backup-<time>`. The values: [LYRIC_SETTINGS.txt](LYRIC_SETTINGS.txt) |
| `<profile>\webview-ui\hariiro\` | Web UI files copied. An existing folder is first copied to `.hariiro.backup-<time>` |
| `<profile>\foo_ui_panels-skins\Hariiro\` | Classic skin files copied. An existing folder is first copied to `Hariiro.backup-<time>` |

The ZIP has both interfaces; only the one you choose is installed. Apart from the lyric settings, it does not edit foobar2000's configuration or playlists. It asks before closing foobar2000 and starts it again at the end.

| Option | Effect |
|---|---|
| `-FoobarDir "<folder>"` | Use this foobar2000 |
| `-Yes` | Close foobar2000 without asking. ESLyric is not downloaded, your own lyric settings stay |
| `-ESLyric` / `-NoESLyric` | Download or skip ESLyric without asking |
| `-Interface Web` / `Classic` | Choose the interface without being asked |
| `-LyricSettings Change` / `Keep` | Replace or keep your own lyric settings without asking |
| `-NoStart` | Do not start foobar2000 at the end |

For a manual install and rollback, see [USER_README.txt](USER_README.txt), shipped in the ZIP as `Hariiro-README.txt`.

## Repository layout

| Path | Content |
|---|---|
| `main.txt`, `foo_ui_panels.ini` | Panels UI skin layout and panel registration |
| `js/` | JS Panel scripts, see below |
| `images/` | `wallpapers/`, and `controls/` with one folder per accent colour ([file list and sizes](../images/controls/README.md)) |
| `webui/` | Hariiro as a page for JS Panel's Web UI. `node tools/build_webui.mjs --serve` shows it in a browser with invented data |
| `tools/` | `package_webui.py` builds the release ZIP; `package_skin.py` collects and verifies the classic skin for it; `build_webui.mjs` builds the page; `installer/`; `generate_controls.py`, `make_accent_palette.py` and `make_light_controls.py` make the control images |
| `docs/` | Guide, this page, the readme files shipped in the ZIP, and screenshots |
| `third_party/` | Licences and versions of the bundled components |

Most files in `js/` are one panel each: `hariiro_*.js`, and `playlist_browser.js` for the sidebar. The shared code is in:

| Script | Purpose |
|---|---|
| `hariiro_shared.js` | Panel variable keys, reserved playlist names, drag-origin markers |
| `hariiro_theme.js` | Accents, shared colours, pill switch |
| `hariiro_i18n.js` | Interface texts in nine languages |
| `hariiro_dpi.js` | Display scaling |
| `hariiro_drop_fix.js` | Drop handling for panels that accept files or tracks |
| `hariiro_paint_cache.js` | Reused row, icon and frame bitmaps |
| `hariiro_playlist_dedup.js`, `hariiro_dedup_tracker.js` | Skipping duplicate tracks |
| `hariiro_glass_drop.js`, `hariiro_sidebar_drop.js`, `hariiro_scratch_views.js`, `hariiro_import_staging.js` | Logic split out of the track list and the sidebar |

## Build the release ZIP

You need Python 3, Node.js and the three components, for example from an installed foobar2000. In PowerShell:

```powershell
$env:HARIIRO_COMPONENTS_DIR='<profile>\user-components-x64'
npm run package   # -> dist/Hariiro.zip
```

`python tools/package_skin.py` builds a ZIP of the classic skin only. It also works without the components, for testing.

The build fails if:

- an `include()`d script, a panel script or an `images/...` file used by the sources is missing;
- an image has an invalid header;
- the first line of `docs/USER_README.txt` or `docs/WEBUI_README.txt` does not name the version in `package.json`.

## Licences

Hariiro is released under the [MIT License](../LICENSE), Copyright (c) 2026 zainchung. It covers the scripts, layout, documentation and all bundled images. It grants no right to the name "Hariiro" for modified versions.

Panels UI (reborn), foo_js_panel and OpenLyrics are bundled unmodified under their own MIT licences ([notices](../third_party/THIRD-PARTY-NOTICES.txt)). foobar2000 and ESLyric are not included and have their own licences.

