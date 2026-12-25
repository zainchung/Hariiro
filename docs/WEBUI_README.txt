Hariiro Web UI — version 1.0.6 (2026-12-25)

Hariiro as a web page that fills foobar2000's window, run by JS Panel's "Web UI (JS Panel)".
The ZIP also has the classic Hariiro (Panels UI skin): the installer lets you
choose one or both. The classic skin is described in Hariiro-README.txt.

Why we recommend the Web UI (measured on one PC, playing with lyrics and spectrum)
+ CPU: about 10 % of one core; the classic skin 27 %
+ Fast scrolling in a long list: 144 frames a second; the classic skin about 28
Stay with the classic skin if you want
- less memory: 106 MB instead of 140 MB; in a 3-hour test the Web UI rose slowly to 230 MB
- to drag tracks from the list into other programs
- to do without the WebView2 Runtime on Windows 10

Requirements
- foobar2000 v2, 64-bit (tested with 2.26.3 and 2.26.5): https://www.foobar2000.org/
  The installer can download it from there.
- Windows 11, or Windows 10 with Microsoft's WebView2 Runtime (usually already there)
- In the ZIP, installed when missing: JS Panel 1.21.0 and OpenLyrics 1.14 (both MIT licensed)
- Optional: ESLyric (desktop lyrics). The installer asks whether to download it.

Install
1. If you already use foobar2000, back up its profile folder first.
2. Extract the whole ZIP and double-click Install-Hariiro.cmd. Tick the Web UI (and the
   classic skin too, if you like) and click Install. A running foobar2000 is closed.
3. foobar2000 starts and asks "New user interface module(s) found": choose "Web UI (JS Panel)", OK.
   Not asked? File > Preferences > Display > User interface module > Web UI (JS Panel).
   If another web template opens, choose "hariiro" with View > JS Panel > Web UI template...

Coming from the classic skin: foobar2000 opens Preferences > Display instead of that question. At
"User interface module" choose Web UI (JS Panel), click OK and let it restart. The classic skin stays. Playlists and favourites are shared; choose colours,
wallpaper and other looks again in the ☰ menu.

Back to your old interface: File > Preferences > Display > User interface module, choose the one you
had. No menu in the current interface? Run the installer and click "Switch the interface of
foobar2000" at the bottom left. To remove Hariiro Web UI, also delete <profile>\webview-ui\hariiro.
(<profile>: the "profile" folder beside foobar2000.exe, or %APPDATA%\foobar2000-v2.)

Lyrics
- When a track starts and has no lyrics in its tags, its folder or <profile>\lyrics, OpenLyrics looks
  for them online (QQ Music, NetEase) and saves synced ones in <profile>\lyrics. For that it sends
  the track's artist, album and title to those services. To turn it off: Preferences > Tools >
  OpenLyrics > Searching, untick "Automatically search remote sources...".
- ESLyric then only reads the saved lyrics and shows its desktop lyrics; its own online sources are
  off. Preferences > Tools > ESLyric > Lyric Options > Lyric Sources turns them on.
- To have nothing searched online from the start, untick "Find lyrics online automatically" in the installer.
- If you already use OpenLyrics or ESLyric, their settings stay unless you tick "Use the recommended lyric
  settings" (replaces all of them, fonts and colours too; the old file is kept). To change only what is
  needed, see Hariiro-lyric-settings.txt (in the ZIP and in <profile>\webview-ui\hariiro).

Known limits
- Tracks cannot be dragged from the list into other programs.
- Lyrics of tracks with characters such as ? : / in the title may not reach ESLyric's desktop lyrics.
- Tested on Windows 11 at 150 % display scale only.

Please report problems (with your foobar2000 and JS Panel versions):
https://github.com/zainchung/Hariiro/issues

Licence: MIT (see LICENSE). Copyright (c) 2026 zainchung.
