# Hariiro

English | [简体中文](README.zh-CN.md) | [日本語](README.ja.md)

A glass-style skin for foobar2000, with album art, synchronised lyrics, a playback queue and a mini player.

![Hariiro demo: multi-select, drag and drop, accent colours and the mini player](docs/guide/hariiro-demo.gif)

**[Download Hariiro.zip](https://github.com/zainchung/Hariiro/releases/latest)** · [Guide](docs/GUIDE.md) · [Report a problem](https://github.com/zainchung/Hariiro/issues)

Needs Windows and [foobar2000](https://www.foobar2000.org/) v2, 64-bit. Works with **standard and portable** installs.

## Install

1. **Start foobar2000** and leave it open, so that the installer can find it. If you have more than one, open only the one you want to use.
2. **Download `Hariiro.zip`**, extract the whole ZIP and double-click **`Install-Hariiro.cmd`**. It asks before closing foobar2000 and adds everything Hariiro needs.
3. **Choose Hariiro** when foobar2000 starts again:
   - In "New user interface module(s) found", choose **Panels UI (reborn)** and click OK.
   - Panels UI opens its layout wizard. Click its **Close** button, then choose **View → Panels UI → Skins → Hariiro** in the menu.

Already using foobar2000? Back up your profile folder first.

To update, run the new version's installer. Your settings and playlists stay.

> **Want to try something new?** The [Web UI beta](https://github.com/zainchung/Hariiro/releases/tag/webui-beta-2) has the same look, with a lower CPU load and smoother scrolling. It is a test version.

## What you get

- **Playlist** grouped by album, with cover art
- **Drag and drop** between the track list, playlists and queue, or straight from File Explorer
- **Keyboard shortcuts and multi-select**, with Ctrl+Z to undo a removal
- **Lyrics** that follow the music, from files or tags, found online when you have none
- **Mini player**, one click away
- **Your own look**: six accent colours, light or dark, plus any wallpapers, colours and icons you add
- **Share** a picture of the playing track, with a streaming link if you want one
- **Nine languages**: English, Español, Português, Français, Deutsch, Русский, 简体中文, 繁體中文, 日本語

![Hariiro with a light wallpaper and blue accent](docs/preview/hariiro-light-sakura.png)
![The mini player, light and dark](docs/preview/hariiro-mini-player.png)

The [Guide](docs/GUIDE.md) explains every panel and shortcut, and [how to change the look](docs/GUIDE.md#change-the-look).

## Questions

**Can I use it with a portable foobar2000?**
Yes. Open your portable foobar2000 before you run the installer. Everything goes into its own `profile` folder.

**Is there a foobar2000 with Hariiro already installed?**
No. foobar2000's licence allows sharing only its original installer.

**Does it change my playlists or settings?**
The installer does not touch your playlists. The only settings it writes are those of the lyric components, and it asks before replacing any you already have. Hariiro adds a few playlists of its own, such as Favorites. Removing a track from a playlist never deletes the music file.

**Why are there no lyrics?**
When a track has no lyrics, OpenLyrics, which the installer adds, looks for them online and saves them. Not every track is found. Then:
1. Click **OpenLyrics** or **ESLyric** in the empty lyrics panel to search by hand. Hariiro shows lyrics once they have been saved.
2. If your lyrics are in another folder, right-click the empty lyrics panel and choose **Specify lyric folder**.
3. If you kept your own OpenLyrics or ESLyric settings, compare them with the [recommended ones](docs/LYRIC_SETTINGS.txt).

**Does it send anything online?**
To find lyrics, OpenLyrics sends the track's artist, album and title to QQ Music and NetEase. To turn that off, untick the automatic search in File → Preferences → Tools → OpenLyrics → Searching. Streaming links are looked up only when you ask for one.

**Can I move the panels?**
No, the layout is fixed. Colours, wallpapers and icons are yours to change.

**How do I go back?**
Choose your old interface in File → Preferences → Display → User interface module. You can then delete the folder `foo_ui_panels-skins\Hariiro` in your foobar2000 profile.

Something else? Ask in [Discussions](https://github.com/zainchung/Hariiro/discussions).

## For developers

Tested versions, known limits, what the installer changes, the code layout and how to build the ZIP: **[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)**.

## Support and licence

Hariiro is free and open source under the [MIT License](LICENSE). If you enjoy it, you can support it on [GitHub Sponsors](https://github.com/sponsors/zainchung). Entirely optional, always appreciated.

Bundled components: Panels UI (reborn) 1.31.0 and foo_js_panel 1.17.3 by Santiago Rodriguez, and OpenLyrics 1.14 by Jacques Heunis, under their own [MIT licences](third_party/THIRD-PARTY-NOTICES.txt).
