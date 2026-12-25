Hariiro — version 1.0.6 (2026-12-25)

A transparent "glass" skin for foobar2000. This file describes the classic skin;
the Web UI in the same ZIP has its own: Hariiro-WebUI-README.txt.
简体中文说明：Hariiro-README.zh-CN.txt　日本語の説明：Hariiro-README.ja.txt

License: MIT License (see LICENSE in this package). Copyright (c) 2026 zainchung.
Covers the scripts, layout and all bundled images, including the wallpapers.

Requirements
- foobar2000 v2, 64-bit (tested with 2.26.3 and 2.26.5), standard or portable install:
  https://www.foobar2000.org/ (not included: its licence allows sharing only the
  unmodified installer)
- Panels UI (reborn) 1.36.2, JS Panel (foo_js_panel) 1.21.0 and OpenLyrics 1.14:
  included in components\ (MIT, see THIRD-PARTY-NOTICES.txt); the installer adds them
- Optional: ESLyric (x64) for the desktop lyrics overlay and one more lyric search.
  It is not in the ZIP (its author gives no licence to pass it on); the installer
  offers to download it from its official release page github.com/ESLyric/release

What is in this ZIP
- Hariiro\                 the classic skin (this file)
- webview-ui\              the Web UI, see Hariiro-WebUI-README.txt
- Install-Hariiro.cmd      the installer (Install-Hariiro.ps1 does the work)
- components\              Panels UI (reborn), JS Panel and OpenLyrics, with their licences
- defaults\                lyric settings, used where OpenLyrics or ESLyric has none yet
- Hariiro-lyric-settings.txt  the same settings, to set by hand
- preview\                 screenshots
- switch-page\             a help page, see below

The help page (when only the classic skin is installed)
- foobar2000 then also lists "Web UI (JS Panel)" as an interface. Chosen without the Web UI
  installed, its window has no menu, and it is hard to get back. So the installer puts a very
  small web page into <profile>\webview-ui\zz-hariiro-switch, with a button that opens the
  Preferences of foobar2000, where you can switch back. It is not shown otherwise and does
  not go online.
- You can delete this folder. It is not installed when you have another web page interface.

Install
1. Install foobar2000 and start it once. (Back up your profile first if you
   already use foobar2000, especially the playlists-v2.0 folder.)
2. Extract the whole ZIP to any folder and double-click Install-Hariiro.cmd.
   Tick "Classic skin" (and the Web UI too, if you like) and click Install. It finds
   foobar2000 (or downloads it from the official site), closes it if it is running, adds Panels UI (reborn), JS Panel
   and OpenLyrics if foobar2000 does not have them yet (an older Panels UI or
   JS Panel is updated, the old DLL is kept as a backup), asks whether to download ESLyric when it is missing,
   copies Hariiro\ to <profile>\foo_ui_panels-skins\Hariiro (an existing
   Hariiro folder is first copied to Hariiro.backup-<time>) and starts
   foobar2000. Except for the lyric settings (see Lyrics below) it changes no
   foobar2000 settings and no playlists.
   foobar2000 in an unusual folder: start it before running the installer, or
   run: powershell -ExecutionPolicy Bypass -File Install-Hariiro.ps1 -FoobarDir "<folder>"
   Add -ESLyric to download ESLyric without being asked, -NoESLyric to skip it.
3. First start after adding the components, two clicks:
   a. "New user interface module(s) found": choose "Panels UI (reborn)", OK.
   b. Panels UI opens its own layout wizard: click its Close button. Use the menu
      View > Panels UI > Skins (near the end) > Hariiro. foobar2000 keeps it.

Manual install (without the installer): install the three components (copy
components\<name>\<name>.dll to <profile>\user-components-x64\<name>\, or use the
official .fb2k-component files), copy the Hariiro folder into
<profile>\foo_ui_panels-skins\, then step 3. <profile> is the "profile" folder
next to foobar2000.exe for a portable install, else %APPDATA%\foobar2000-v2.

Rollback: delete <profile>\foo_ui_panels-skins\Hariiro and rename
Hariiro.backup-<time> back to Hariiro (and restore the profile backup, if needed).

Lyrics
- When a track starts and has no saved lyrics, OpenLyrics looks for them online
  (QQ Music, NetEase) and saves synced ones in <profile>\lyrics. For that it sends
  the track's artist, album and title to those services. To turn it off:
  Preferences > Tools > OpenLyrics > Searching, untick "Automatically search
  remote sources...".
- ESLyric, if installed, then only reads the saved lyrics and shows its desktop
  lyrics; its own online sources are off.
- To have nothing searched online from the start, untick "Find lyrics online
  automatically" in the installer.
- Settings of your own for OpenLyrics or ESLyric stay unless you tick "Use the
  recommended lyric settings" (replaces all of them, fonts and colours too; the old
  file is kept). To change only what is needed, see Hariiro-lyric-settings.txt (also in
  the installed skin folder).

Switching the language
- Click the menu button ☰ (top right, next to the window buttons) > Skin language,
  and pick English, Español, Português, 简体中文, 繁體中文, 日本語, Français, Deutsch
  or Русский. "Follow system (default)" uses the Windows display language
  (noted by the installer; after a manual installation the interface is English).
- The change applies at once to all of Hariiro's labels, notices and menus and is
  kept after a restart.
- Menus that belong to foobar2000, Panels UI or ESLyric (the foobar2000 menu bar,
  the track commands in the middle list's menu, Preferences) keep foobar2000's
  own language.

Using Hariiro
Top bar
- Artists / Playlists: switch the sidebar between artists of the Music Library and
  your playlists. Now playing: jumps to the playing track.
- Search box: type and press Enter to search the Music Library; the results go to
  "Search Result" in the sidebar. Ctrl+A / Ctrl+C / Ctrl+V work in the box;
  right-click for Search now, Paste from clipboard and Clear search.
- ☰: Hariiro settings: show or hide the Windows title bar
  and the foobar2000 menu bar, foobar2000 preferences, foobar2000 main menu (File, Edit, View, Playback,
  Library and Help as submenus, like the menu bar), Skin language, Accent colour,
  Wallpaper, Interface colours, and last two links that open in your browser:
  Hariiro on GitHub (releases), the project's public releases page, and Support the
  author, the author's GitHub Sponsors page. Then the mini player button
  (see below), minimise, maximise and the power button (closes foobar2000).
- Move the window by dragging its edges: the empty part of the title bar and the
  narrow margins on the left, right and bottom. A double-click on the title bar
  maximises / restores. While the window border is dragged to resize it, only a background
  in the accent colour and a short notice are drawn; the layout comes back when the mouse button is released.
Mini player
- The mini player button (right of ☰) shrinks the window to a small player at the top right of the
  screen: cover, title, artist, playback order, previous, play / pause, next,
  output device and the seek bar. Drag it anywhere on the card except the buttons
  and the seek bar; the heart adds the track to Favorites, the share button under it
  works as in the full window. The button at the top
  right (or a double-click on the card) goes
  back to the full window at its old size. It follows the light / dark interface.
Sidebar (left)
- Click a row to show it in the middle list. Music Library, Favorites and Search
  Result are pinned at the top; your playlists follow.
- Ctrl + click adds or removes one playlist, Shift + click selects a range (the
  list on screen does not change); Delete removes the selected playlists, or the
  current one. A plain click ends the selection. Playing, locked and queued lists
  are kept.
- Right-click: Create new playlist, Rename, Duplicate, Remove, Import audio folder.
- Right-click Music Library: "Music folders..." opens foobar2000's own Media
  Library page, where the folders of the library are added and removed.
- Drop files or folders from File Explorer on a playlist row to add them there, or
  on the empty space below the rows to make a new playlist.
Middle list (GLASS mode)
- Click selects, Ctrl + click / Shift + click select more, double-click plays.
- The heart on a row adds the track to Favorites or takes it out; "…" (or a
  right-click) opens the menu: Add selected tracks to playback queue, Remove selected tracks from playlist (the files are kept), and
  foobar2000's own track commands.
- Delete removes the selected tracks from the playlist (never the files).
- Drag tracks onto a sidebar playlist or onto the Queue; drop files from File
  Explorer to add them. The mouse wheel scrolls.
Right side
- The card at the top shows the playing track: cover, title, artist, album.
- Lyrics: the current line is highlighted. Drag the lyrics up or down and release
  (or click a line) to jump there; the wheel scrolls unsynchronised lyrics.
  Right-click: move the lyrics 0.5 s earlier or later for this track, reset the
  offset, reload, open the lyric file's folder (lyrics from a file), and the
  ESLyric commands (including "Open settings", which opens foobar2000's
  Preferences at the page shown last). The panel follows ESLyric's
  settings: its lyric sources in their order, its tag names, its save location
  and file name; the track's folder is searched as well. Before giving up it also
  tries the sources unticked there, profile\lyrics (OpenLyrics' folder) and the
  folder you chose. Without lyrics there is a button for each installed search
  (ESLyric, OpenLyrics).
  Lyrics in another folder: right-click a track without lyrics, "Specify lyric
  folder". Empty the field to stop using it.
  The chosen folder can be written as %fb2k_profile_path%\lyrics or
  %fb2k_path%\lyrics, which keeps working when foobar2000 is moved; a folder
  inside foobar2000 is stored that way by itself.
- QUEUE (bottom right) shows the playback Queue in place of the lyrics. Drag a row
  onto another to reorder it, onto the bin to remove it; the button at the top
  right of the Queue clears it; right-click for Move up / Move down / Remove from
  queue / Clear playback queue. Drop tracks or files on it to queue them.
- Desk (bottom right) turns ESLyric's desktop lyrics on or off (needs ESLyric);
  right-click it to set the ESLyric command. This feature is experimental.
Bottom bar
- From left to right: playback order (Default, Repeat playlist / track, Random,
  Shuffle tracks / albums), 5 s back, previous, play / pause, next, 5 s forward,
  output device.
- Seek bar and volume: click or drag; the mouse wheel moves 5 s / 2.5 dB.
Undo and keyboard
- Removing playlists, tracks or Queue entries shows an Undo notice for 8 seconds.
- Ctrl+Z undoes the last change and Ctrl+Y redoes it, in the order things happened,
  across playlists and the Queue (removed, added and sorted tracks, deleted
  playlists), with the focus in the sidebar, the middle list or the Queue - not
  in the search box.
- Ctrl+C / Ctrl+X / Ctrl+V copy, cut and paste tracks in the middle list.
- foobar2000's own shortcuts work, its defaults and the ones you assign
  (Preferences > Keyboard Shortcuts); yours come before the skin's.
- To let the list follow the music: ☰ > foobar2000 main menu > Playback > Cursor
  follows playback.
- Delete: selected playlists (sidebar) or selected tracks (middle list).

Features
- GLASS list: a transparent playlist grouped by album, with cover art, reflections
  and a heart per track.
- Mini player: a small window with cover, track, controls and seek bar (button right of ☰).
- Share (the button under the heart on the now-playing card): a picture of the
  playing track - cover, title, artist, album - copied to the clipboard, ready to
  paste into a chat (also saved as profile\hariiro-share.png). "Share picture with a
  streaming link" adds a link to the track from NetEase Cloud Music, QQ Music, Apple
  Music or YouTube Music. Under "Streaming link from", tick the services to use and
  put them in order: each service, listed in its order, opens a small menu with
  "Use this service", "Move up", "Move down" and "Move to the top" ("Default order"
  resets the list). The first ticked one that has the
  track gives the link. Only then are the title and artist sent, to the ticked
  services; no link is added when none matches. Spotify and Amazon Music can be
  ticked too: they give a link to their search results for the track (nothing is
  sent until it is opened), so below the others they are a fallback.
  With a link, the clipboard holds the picture and the text "title - artist" plus
  the link: a chat pastes the picture, a text field the text. "Share the link to
  this track" looks the link up the same way and copies the link alone, no picture.
- Sidebar: Artists (grouped from the Music Library) or Playlists with Music
  Library, Favorites and Search Result pinned on top. Create, rename, duplicate
  and remove playlists, import a folder, select several playlists at once.
- Drag and drop everywhere: tracks to playlists or the Queue, files and folders
  from File Explorer to a playlist, the middle list, the Queue or a new playlist.
  Imported tracks are sorted and duplicates are skipped.
- Library search from the top bar; results go to Search Result.
- Favorites: the heart on a track or on the now-playing card.
- Playback Queue panel: reorder by dragging, remove with the bin, clear, queue
  tracks or files by dropping them.
- Now-playing card with cover, title, artist, album, year, genre and format.
- Lyrics: synchronised or plain, from files saved by OpenLyrics or ESLyric, the track's folder,
  a folder of your choice or the tags; drag to jump to a line; move them 0.5 s
  earlier or later per track; ESLyric desktop lyrics on / off (Desk).
- Bottom bar: playback order, 5 s back / forward, previous, play / pause, next,
  output device, seek bar and volume.
- Undo for removed playlists, tracks and Queue entries: an 8-second notice and
  Ctrl+Z.
- Menu ☰ → Accent colour: every folder in images\controls, by folder name (six
  bundled: amber, blue, mint, pink, teal, violet). Copy a folder, change its
  pictures and theme.json, and it appears. Corners, frames, buttons and texts
  follow the colour.
- Menu ☰ → Wallpaper: every .jpg / .png / .bmp file in images\wallpapers in the
  skin folder, listed by file name (two Hariiro_UI pictures are bundled). Delete a
  file and it leaves the menu; if it was in use, another one is chosen.
- Menu ☰ → Interface colours: Automatic (default) reads the wallpaper's brightness
  when you choose it: a light wallpaper gets the light interface (pale frosted
  glass, dark text and icons), a dark one the original dark glass. Dark and Light
  keep one look whatever the wallpaper.
- Nine languages: English, Español, Português, 简体中文, 繁體中文, 日本語,
  Français, Deutsch, Русский (menu ☰ → Skin language).
- Show or hide the Windows title bar and the foobar2000 menu bar (menu ☰).
- Low CPU and memory use while music plays.
- Installer with Panels UI (reborn), JS Panel and OpenLyrics included.

Known limits
- Streaming links: NetEase Cloud Music and QQ Music have no public search API;
  the skin uses the search their web pages use, which they may change or block.
  The same holds for YouTube Music. Apple Music uses Apple's public iTunes Search
  API. Spotify and Amazon Music need a sign-in to search, so they only get a
  search-results link.
- ESLyric's own panel cannot be embedded; the skin shows saved lyrics
  (or lyrics in tags). OpenLyrics and ESLyric search online, not the skin. Lyrics chosen in
  ESLyric's search window appear once ESLyric saves them (set ESLyric to save
  lyrics automatically); the skin reads ESLyric's save location and file name,
  and when several files fit a track, the newest is shown.
- The light interface needs a colour folder with a light\ subfolder (all bundled
  colours have one; tools/make_light_controls.py makes it). Without it the
  controls keep their normal images.
- The foobar2000 folder path must use only characters of your Windows code page
  (letters, digits and spaces are always safe, e.g. D:\Program\foobar2000).
  Otherwise JS Panel cannot read the skin's scripts and the skin stays blank,
  for example a Simplified Chinese folder name on a Japanese Windows.
- Tested on Windows at 100 % and 150 % display scaling. Not yet tested: 125 % and
  other scales, moving the window between monitors with different scaling, Japanese
  IME pre-edit text in the search box.

Updating
- Run Install-Hariiro.cmd again (or copy the Hariiro folder over your skin folder
  with foobar2000 closed). Settings, playlists and the skin's own lists are kept.
- If your Hariiro skin lives in another folder than <profile>\foo_ui_panels-skins,
  choose the new one once in View > Panels UI > Skins.
- If you moved the foobar2000 folder, Panels UI shows its welcome page once:
  choose the skin folder (foo_ui_panels-skins\Hariiro) again.

Updating from a test build
- 1.0.0 is the first release under the name Hariiro. Settings, window
  properties and the skin's own playlists of earlier test builds (which used
  another name) are not carried over: the skin starts with its defaults and
  creates its own playlists "Favorites", "Queue Buffer", "Search Results",
  "Sorted Library View", "Artist View" and "Import Staging". A playlist of yours
  with one of these names is used by the skin as that list.
- The old playlists of a test build stay in foobar2000 as normal playlists.
  To keep your favourites, copy the tracks of the old Favorites playlist into
  "Favorites", then delete the old playlists you no longer need.
- Install into a new, empty skin folder (for example foo_ui_panels-skins\Hariiro)
  and choose it in Panels UI, rather than over a test build.
