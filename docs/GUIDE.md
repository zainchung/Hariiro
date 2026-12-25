# Hariiro guide

What each part of the window does, the keyboard and mouse shortcuts, and how to change the look.
To install Hariiro, see the [README](../README.md#install).

![Hariiro demo: multi-select, shortcuts, drag and drop, accent colours, mini player](guide/hariiro-demo.gif)

- [The window](#the-window)
- [Mini player](#mini-player)
- [Desk button and ESLyric (experimental)](#desk-button-and-eslyric-experimental)
- [Shortcuts and multi-select](#shortcuts-and-multi-select)
- [Drag and drop](#drag-and-drop)
- [The ☰ menu](#the--menu)
- [Change the look](#change-the-look)

## The window

![The Hariiro window with its six areas numbered](guide/overview.png)

**1. Top bar.** **Artists** and **Playlists** switch the sidebar; **Now playing** jumps to the playing
track. Type in the search box and press Enter to search your Music Library. On the right are the
☰ menu, the mini player, minimise, maximise and the power button, which closes foobar2000.

**2. Sidebar.** Music Library, Favorites and Search Result stay at the top, followed by your playlists.
Right-click a playlist to rename, duplicate or remove it. Right-click Music Library and choose
**Music folders...** to tell foobar2000 where your music is.

**3. Track list.** Tracks are grouped by album. Double-click to play. The heart adds a track to
Favorites; **…** or a right-click opens the track menu.

**4. Now playing.** Cover and track details. The button under the heart copies a picture of the
track to the clipboard, ready to paste into a chat, with a streaming link if you want one.

**5. Lyrics or queue.** The **QUEUE** switch at the bottom right changes between them.
- Lyrics: click a line, or drag the lyrics, to jump there. If the timing is off, right-click to
  move the lyrics 0.5 s earlier or later; the setting is kept for that track. Lyrics come from
  files OpenLyrics or ESLyric has saved, the track's folder, a folder you choose, or the tags.
- Queue: drag a row to reorder it, or onto the bin to remove it.

**6. Bottom bar.** Playback order, 5 seconds back and forward, previous, play / pause, next, output
device, seek bar and volume. The mouse wheel works on the seek bar (5 s) and the volume (2.5 dB).
**Desk** turns ESLyric's desktop lyrics on or off; see
[Desk button and ESLyric](#desk-button-and-eslyric-experimental).

## Mini player

![The mini player, light and dark](preview/hariiro-mini-player.png)

The button to the right of ☰ shrinks Hariiro to a small card: cover, title, playback order, previous,
play / pause, next, output device and seek bar. The heart and the share button are there too.

- Drag the card anywhere on the screen, by any part except the buttons and the seek bar.
- Click the button at its top right, or double-click the card, to go back to the full window at its
  old size.

It follows the light or dark interface.

## Desk button and ESLyric (experimental)

**This feature is experimental.** It needs the optional ESLyric component (x64). Hariiro only runs
ESLyric's own menu commands, so it may stop working when an ESLyric version names them differently.

**Desk**, at the bottom right, shows or hides ESLyric's desktop lyrics. The switch follows ESLyric's
own state, also when you change it elsewhere. **Desk —** means that ESLyric is not installed.
Right-click it to refresh the state, or to set the menu command if ESLyric uses another name.

Right-click the lyrics panel for the rest:

- open ESLyric's lyric search window, or request lyrics in the background;
- reload ESLyric's lyric display;
- open the foobar2000 preferences, where ESLyric has its page;
- open the folder of the lyric file, if the lyrics come from a file;
- choose a folder of your own for lyrics (**Specify lyric folder**), if none were found.

Hariiro reads lyrics from where ESLyric saves them, then from the other usual places and your folder.

OpenLyrics, which the installer adds, looks for missing lyrics online when a track starts and saves
synced ones (it sends the track's artist, album and title). To turn that off: Preferences > Tools >
OpenLyrics > Searching.

Lyrics you find appear in Hariiro's panel once they have been saved. The look of the desktop lyrics
is set in ESLyric, and its own panel cannot be embedded in Hariiro.

## Shortcuts and multi-select

Click a panel first so that it has the keyboard focus.

| Keys | Track list | Sidebar playlists | Queue |
|---|---|---|---|
| Ctrl + click | Add or remove one track | Add or remove one playlist | |
| Shift + click | Select a range | Select a range | |
| Ctrl + A | Select all | | |
| ↑ ↓ Home End PgUp PgDn | Move the selection; hold Shift to extend it | | |
| Enter | Play the focused track | | |
| Esc | Clear the selection | | |
| Delete | Remove from the playlist | Remove the playlists | |
| Ctrl + Z | Undo | Undo | Undo |
| Ctrl + Y | Redo | Redo | Redo |
| Ctrl + C, Ctrl + X, Ctrl + V | Copy, cut, paste tracks | | |

Undo and redo go back and forth in the order things happened, across all your playlists and the queue: also sorting, added
tracks and changes made from foobar2000's own menus. Inside a playlist foobar2000's own history is used.

foobar2000's own keyboard shortcuts (Preferences > Keyboard Shortcuts) work in both interfaces, its defaults and the ones
you assign. When one is also in this table, yours wins; remove it there to get the table's back. A key you give to
foobar2000's Edit > Undo or Redo runs this undo / redo.

Delete never deletes your music files. Each panel can undo its last 50 changes, and a notice with
an **Undo** button appears for 8 seconds.

## Drag and drop

| Drag | Drop it on | Result |
|---|---|---|
| Selected tracks | A playlist in the sidebar | Adds them all to that playlist |
| Selected tracks | The queue | Adds them to the end of the queue |
| Files or folders from File Explorer | The track list or a playlist | Adds them there |
| Files or folders from File Explorer | The empty space below the playlists | Makes a new playlist |
| Files or folders from File Explorer | The queue | Queues them |

Imported tracks are sorted, and duplicates are skipped.

## The ☰ menu

| Item | What it does |
|---|---|
| Show / hide Windows title bar, foobar2000 menu bar | Brings back the standard bars |
| foobar2000 preferences, main menu | foobar2000's own settings and menus |
| Skin language | Nine languages, or follow Windows |
| Accent color | Six colours, plus any you add |
| Wallpaper | Two pictures, plus any you add |
| Interface colours | Dark, light, or automatic to match the wallpaper |

## Change the look

The positions of the panels are fixed. Colours, wallpapers and icons are yours to change.

The files are in the skin folder, `<profile>\foo_ui_panels-skins\Hariiro`. `<profile>` is the `profile`
folder next to `foobar2000.exe` in a portable install, otherwise `%APPDATA%\foobar2000-v2`.

> Updating Hariiro overwrites the files that come with it and leaves files you added alone. Put your
> changes in a new colour folder rather than in a bundled one, and they survive updates. The
> installer also copies the old skin folder to `Hariiro.backup-<time>` first.

### Use your own wallpaper

1. Copy a JPG, PNG or BMP into `images\wallpapers\`.
2. Choose it in ☰ → Wallpaper.

With ☰ → Interface colours → Automatic, a bright picture gives you the light interface and a dark
one the dark interface.

### Make your own accent colour

1. In `images\controls\`, copy a colour folder, for example `pink`, and rename the copy. The folder
   name is the name shown in the menu.
2. Open `theme.json` in the new folder and set your colour:

   ```json
   {"hue": 200, "accent": "120-190-240"}
   ```

   `hue` (0–359) recolours frames, highlights and labels. `accent` is a red-green-blue value for the
   parts that foobar2000 and Panels UI draw themselves.
3. Choose it in ☰ → Accent color.

The buttons are pictures, so they keep the colour of the folder you copied until you replace them.

### Replace the icons

Replace the PNG files in your colour folder, and in its `light\` subfolder for the light interface.
Keep the file names and the transparent background. The file list and sizes are in
[images/controls/README.md](../images/controls/README.md).

Made a colour or a setup you like? Share it in
[Discussions](https://github.com/zainchung/Hariiro/discussions).
