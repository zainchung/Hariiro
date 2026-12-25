Hariiro Web UI — 版本 1.0.6（2026-12-25）

把 Hariiro 做成铺满 foobar2000 窗口的网页，由 JS Panel 的 “Web UI (JS Panel)” 运行。
压缩包里也有经典版 Hariiro（Panels UI 皮肤），安装时可以选一种或两种都选。
经典版的说明见 Hariiro-README.zh-CN.txt。

为什么推荐 Web UI（同一台电脑，播放时显示歌词和频谱）
+ CPU：约占一个核心的 10%，经典版 27%
+ 长列表快速滚动：每秒 144 帧，经典版约 28 帧
这些情况请继续用经典版
- 想少占内存：经典版 106 MB，Web UI 140 MB，连续播放 3 小时的测试中慢慢升到 230 MB
- 需要把列表里的歌曲拖到其他程序
- Windows 10 上没有 WebView2 Runtime

运行要求
- foobar2000 v2，64 位（已在 2.26.3 和 2.26.5 测试）：https://www.foobar2000.org/
  没有时，安装程序可以从官网下载。
- Windows 11，或装有 Microsoft WebView2 Runtime 的 Windows 10（通常已自带）
- 压缩包内含 JS Panel 1.21.0 和 OpenLyrics 1.14（均为 MIT 许可），没有时自动安装
- 可选：ESLyric（桌面歌词）。安装程序会询问是否下载。

安装
1. 如果你已经在使用 foobar2000，请先备份 profile 文件夹。
2. 解压整个压缩包，双击 Install-Hariiro.cmd，勾选 Web UI（也可以同时勾选经典皮肤），点“安装”。
   foobar2000 正在运行时会被关闭。
3. foobar2000 启动后会问 “New user interface module(s) found”：选 “Web UI (JS Panel)”，点 OK。
   没有出现？File > Preferences > Display > User interface module，选 Web UI (JS Panel)。
   如果打开的是别的网页模板：View > JS Panel > Web UI template...，选 “hariiro”。

从经典版换过来：不会出现上面的提问，foobar2000 会直接打开 Preferences > Display。在
“User interface module” 选 Web UI (JS Panel)，点 OK，让它重启即可。经典版会保留。
播放列表和收藏两边共用，颜色、壁纸等外观请在 ☰ 菜单里重新选择。

换回原来的界面：File > Preferences > Display > User interface module，选原来的那个。
当前界面没有菜单、切不回来时：运行安装程序，点左下角的“切换 foobar2000 的界面”。
要删除 Hariiro Web UI，再删掉 <profile>\webview-ui\hariiro 即可。
（<profile>：foobar2000.exe 旁边的 profile 文件夹，或 %APPDATA%\foobar2000-v2。）

歌词
- 换歌时，如果标签、歌曲文件夹和 <profile>\lyrics 里都没有歌词，OpenLyrics 会自动上网搜索
  （QQ 音乐、网易云），并把带时间轴的歌词存到 <profile>\lyrics。搜索时会把歌手、专辑和歌名
  发送给这些服务。不想要的话：Preferences > Tools > OpenLyrics > Searching，取消勾选
  “Automatically search remote sources...”。
- ESLyric 只读取已保存的歌词并显示桌面歌词，它自己的在线来源默认关闭。需要时可在
  Preferences > Tools > ESLyric > Lyric Options > Lyric Sources 里打开。
- 想从一开始就不联网：安装时取消勾选“自动上网查找歌词”。
- 如果你已经在用 OpenLyrics 或 ESLyric，它们的设置会保持不变；勾选“改用推荐的歌词设置”才会整份替换
  （包括字体和颜色；旧文件会备份）。只想改需要的几项，请看 Hariiro-lyric-settings.txt
  （在 ZIP 和 <profile>\webview-ui\hariiro 里）。

已知限制
- 不能把列表里的歌曲拖到其他程序。
- 歌名里有 ? : / 等符号时，歌词可能无法同步到 ESLyric 的桌面歌词。
- 只在 Windows 11、150% 显示缩放下测试过。

遇到问题请反馈（注明 foobar2000 和 JS Panel 的版本）：
https://github.com/zainchung/Hariiro/issues

许可：MIT（见 LICENSE）。Copyright (c) 2026 zainchung。
