# Hariiro

[English](README.md) | 简体中文 | [日本語](README.ja.md)

foobar2000 的玻璃风格皮肤，带专辑封面、同步歌词、播放队列和迷你播放器。

![Hariiro 演示：多选、拖放、主题色调和迷你播放器](docs/guide/hariiro-demo.gif)

**[下载 Hariiro.zip](https://github.com/zainchung/Hariiro/releases/latest)** · [使用指南（英文）](docs/GUIDE.md) · [操作说明](docs/USER_README.zh-CN.txt) · [报告问题](https://github.com/zainchung/Hariiro/issues)

需要 Windows 和 64 位的 [foobar2000](https://www.foobar2000.org/) v2，**普通安装版和便携版**都可以。

## 安装

1. **启动 foobar2000** 并保持打开，让安装程序能找到它。如果你有多个 foobar2000，只打开要用的那个。还没有 foobar2000？跳过这一步，安装程序可以从官网下载。
2. **下载 `Hariiro.zip`**，全部解压后双击 **`Install-Hariiro.cmd`**。在安装窗口里勾选 **Web UI**（推荐）、**经典皮肤**，或两个都选，然后点**安装**。需要的组件会自动装好。
3. foobar2000 重新启动后，**选择 Hariiro**：
   - **Web UI**：在 “New user interface module(s) found” 中选 **Web UI (JS Panel)**，点 OK。如果打开的是设置页，就在 “User interface module” 里选它。
   - **经典皮肤**：在同一处选 **Panels UI (reborn)**。Panels UI 会打开它自己的布局向导，点它的**关闭**按钮，再在菜单里选 **View → Panels UI → Skins → Hariiro**。

Windows 可能会显示两个提示：

- 双击安装程序时提示**未知发布者**：因为安装程序没有数字签名。确认文件是从 [Releases](https://github.com/zainchung/Hariiro/releases) 页下载的，再点**运行**。
- 第一次打开 foobar2000 时询问**是否允许访问网络**：这来自 foobar2000 自带的 UPnP 播放功能，不是 Hariiro。不使用网络播放设备的话，可以点**取消**。

已经在用 foobar2000？请先备份 profile 文件夹。

更新时，运行新版本的安装程序即可，已经装好的界面会自动勾选，设置和播放列表都会保留。

### Web UI 还是经典皮肤？

两种界面外观相同，共用播放列表和收藏。两个都装好后，可以随时切换：打开 File → Preferences → Display，在 User interface module 里选择。

| | Web UI | 经典皮肤 |
|---|---|---|
| CPU 占用和长列表 | 占用更低，滚动更流畅 | 占用较高 |
| 内存 | 较多，长时间播放会再增加 | 较少 |
| 把曲目拖到其他程序 | 不能 | 可以 |
| 需要 Microsoft WebView2 Runtime | 需要（Windows 11 自带） | 不需要 |

## 功能

- **播放列表**按专辑分组，带封面
- **拖放**：在曲目列表、播放列表和队列之间拖动，也可以直接从资源管理器拖入
- **快捷键和多选**，误删可以用 Ctrl+Z 撤销
- **歌词**随音乐滚动，来自文件或标签，没有时自动上网查找
- **迷你播放器**，点一下就能切换
- **外观随你换**：六种主题色调、浅色或深色界面，还可以添加自己的壁纸、色调和图标
- **分享**正在播放的歌曲图片，需要时可附上流媒体链接
- **九种语言**：English、Español、Português、Français、Deutsch、Русский、简体中文、繁體中文、日本語

![浅色壁纸和蓝色主题的 Hariiro](docs/preview/hariiro-light-sakura.png)
![迷你播放器，浅色和深色](docs/preview/hariiro-mini-player.png)

每个面板和快捷键的用法见[操作说明](docs/USER_README.zh-CN.txt)，更换外观的方法见[使用指南（英文）](docs/GUIDE.md#change-the-look)。

## 常见问题

**便携版 foobar2000 能用吗？**
能。运行安装程序前先打开你的便携版，所有文件都会装进它自己的 `profile` 文件夹。

**有没有已经装好 Hariiro 的 foobar2000？**
没有。foobar2000 的许可只允许分发它的原版安装程序。

**会改动我的播放列表或设置吗？**
安装程序不会动你的播放列表。它只写入歌词组件的设置，如果你已经有自己的设置，会先询问再替换。Hariiro 会添加几个自己的播放列表，例如 Favorites。从播放列表移除曲目不会删除音乐文件。

**为什么没有歌词？**
歌曲没有歌词时，随皮肤安装的 OpenLyrics 会自动上网查找并保存，但不是每首都能找到。这时可以：
1. 在空白的歌词面板里点 **OpenLyrics** 或 **ESLyric** 手动搜索。歌词保存后，Hariiro 才会显示。
2. 如果歌词在别的文件夹，右键点空白的歌词面板，选 **指定歌词目录**。
3. 如果你保留了自己的 OpenLyrics 或 ESLyric 设置，可以对照[推荐设置](docs/LYRIC_SETTINGS.txt)检查一下。

**会联网发送什么吗？**
查找歌词时，OpenLyrics 会把歌手、专辑和歌名发送给 QQ 音乐和网易云音乐。不需要的话，在 File → Preferences → Tools → OpenLyrics → Searching 里取消勾选自动搜索。流媒体链接只在你需要时才会查找。

**可以移动面板吗？**
不能，布局是固定的。色调、壁纸和图标都可以换。

**切换界面后没有菜单，怎么切回来？**
运行 Hariiro 的安装程序，点左下角的**切换 foobar2000 的界面**。foobar2000 的设置会打开，在 User interface module 里选择要用的界面，点 OK。

**怎么换回原来的界面？**
在 File → Preferences → Display → User interface module 里选原来的界面，之后可以删除 foobar2000 profile 中的 `webview-ui\hariiro`（Web UI）或 `foo_ui_panels-skins\Hariiro`（经典皮肤）文件夹。只装经典皮肤时，还有一个 `webview-ui\zz-hariiro-switch`：这是备用网页，没装 Web UI 却误选了 “Web UI (JS Panel)” 时才会显示，上面有切换界面的按钮，也可以删除。

还有其他问题？欢迎到[讨论区](https://github.com/zainchung/Hariiro/discussions)提问。

## 开发者

测试过的版本、已知限制、安装程序改动了什么、代码结构和打包方法：**[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)**（英文）。

## 支持与许可

Hariiro 免费开源，采用 [MIT 许可证](LICENSE)。如果你喜欢它，可以在 [GitHub Sponsors](https://github.com/sponsors/zainchung) 上赞助。完全自愿，感谢支持。

附带的组件：Santiago Rodriguez 的 Panels UI (reborn) 1.36.2 和 foo_js_panel 1.21.0，以及 Jacques Heunis 的 OpenLyrics 1.14，均按各自的 [MIT 许可](third_party/THIRD-PARTY-NOTICES.txt)提供。
