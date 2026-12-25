Hariiro — version 1.0.6 (2026-12-25) — 简体中文说明

foobar2000 的透明“玻璃”风格皮肤。本文件说明经典皮肤；
同一个压缩包里的 Web UI 见 Hariiro-WebUI-README.zh-CN.txt。

许可：MIT 许可证（见本包中的 LICENSE）。Copyright (c) 2026 zainchung。
适用于脚本、布局以及包内全部图片（含壁纸）。

运行要求
- foobar2000 v2，64 位（已在 2.26.3 和 2.26.5 测试），普通安装版或便携版均可：
  https://www.foobar2000.org/（不随包提供：其许可只允许分发未经修改的安装程序）
- Panels UI (reborn) 1.36.2、JS Panel (foo_js_panel) 1.21.0 和 OpenLyrics 1.14：已放在
  components\ 中（MIT 许可，见 THIRD-PARTY-NOTICES.txt），安装程序会自动安装
- 可选：ESLyric (x64)，用于桌面歌词，也可搜索歌词。它不在压缩包里（作者没有给出允许
  再分发的许可），安装程序会询问是否从其官方发布页 github.com/ESLyric/release 下载

压缩包内容
- Hariiro\                 经典皮肤（本文件说明的版本）
- webview-ui\              Web UI，见 Hariiro-WebUI-README.zh-CN.txt
- Install-Hariiro.cmd      安装程序（实际工作由 Install-Hariiro.ps1 完成）
- components\              Panels UI (reborn)、JS Panel 和 OpenLyrics 及其许可证
- defaults\                歌词设置，只在 OpenLyrics 或 ESLyric 还没有设置时使用
- Hariiro-lyric-settings.txt  同样的设置，供手动设置时参考
- preview\                 效果图
- switch-page\             备用网页，见下

备用网页（只装经典皮肤时）
- foobar2000 的界面列表里会同时出现 “Web UI (JS Panel)”。没有装 Web UI 却误选了它，窗口里不会有
  菜单，很难切换回来。所以安装程序会在 <profile>\webview-ui\zz-hariiro-switch 放一个很小的网页，
  上面有打开 foobar2000 设置的按钮，可以换回原来的界面。平时不会显示，也不联网。
- 不需要的话，可以直接删除这个文件夹。已经有其他网页界面时不会安装它。

安装
1. 安装 foobar2000 并启动一次。（如果你已经在使用 foobar2000，请先备份
   profile 文件夹，尤其是其中的 playlists-v2.0。）
2. 把整个压缩包解压到任意文件夹，双击 Install-Hariiro.cmd，
   勾选“经典皮肤”（也可以同时勾选 Web UI），点“安装”。它会：找到 foobar2000（没有时可以从官网下载）；正在运行时先把它关闭；若 foobar2000 还没有
   Panels UI (reborn)、JS Panel 和 OpenLyrics 则自动添加，Panels UI 和 JS Panel 版本较旧时
   自动更新（旧 DLL 保留为备份）；
   没有 ESLyric 时询问是否下载；把 Hariiro\
   复制到 <profile>\foo_ui_panels-skins\Hariiro（已有的 Hariiro 文件夹会先复制为
   Hariiro.backup-<时间>）；然后启动 foobar2000。除歌词设置外（见下面的“歌词”），
   它不会修改 foobar2000 的任何设置和播放列表。
   foobar2000 装在特殊位置时：先启动 foobar2000 再运行安装程序，或运行：
   powershell -ExecutionPolicy Bypass -File Install-Hariiro.ps1 -FoobarDir "<文件夹>"
   加上 -ESLyric 可不经询问直接下载 ESLyric，加上 -NoESLyric 则跳过。
3. 添加组件后首次启动，需要点两下：
   a. 出现 “New user interface module(s) found” 时，选择 “Panels UI (reborn)”，点 OK。
   b. Panels UI 会先打开它自己的布局向导，点它的“关闭”按钮，然后使用菜单
      View > Panels UI > Skins（靠近末尾）> Hariiro。foobar2000 会记住这个选择。

手动安装（不使用安装程序）：安装三个组件（把 components\<名称>\<名称>.dll 复制到
<profile>\user-components-x64\<名称>\，或使用官方的 .fb2k-component 文件），
把 Hariiro 文件夹复制到 <profile>\foo_ui_panels-skins\，然后执行第 3 步。
便携版的 <profile> 是 foobar2000.exe 旁边的 profile 文件夹，普通安装版是
%APPDATA%\foobar2000-v2。

回退：删除 <profile>\foo_ui_panels-skins\Hariiro，把 Hariiro.backup-<时间>
改名回 Hariiro（如有需要，再还原 profile 备份）。

歌词
- 换歌时如果没有已保存的歌词，OpenLyrics 会自动上网搜索（QQ 音乐、网易云），并把带时间轴的
  歌词存到 <profile>\lyrics。搜索时会把歌手、专辑和歌名发送给这些服务。不想要的话：
  Preferences > Tools > OpenLyrics > Searching，取消勾选 “Automatically search remote
  sources...”。
- 如果装了 ESLyric，它只读取已保存的歌词并显示桌面歌词，它自己的在线来源默认关闭。
- 想从一开始就不联网：安装时取消勾选“自动上网查找歌词”。
- 如果 OpenLyrics 或 ESLyric 已有你自己的设置，会保持不变；勾选“改用推荐的歌词设置”才会
  整份替换（包括字体和颜色；旧文件会备份）。只想改需要的几项，请看
  Hariiro-lyric-settings.txt（安装后的皮肤文件夹里也有）。

切换语言
- 点击菜单按钮 ☰（右上角，窗口按钮旁边）> 皮肤语言，选择 English、Español、
  Português、简体中文、繁體中文、日本語、Français、Deutsch 或 Русский。
  “跟随系统（默认）”使用 Windows 的显示语言
  （由安装程序记下；手动安装时界面为英语）。
- 切换立即生效，作用于 Hariiro 的所有标签、提示和菜单，重启后保留。
- 属于 foobar2000、Panels UI 或 ESLyric 的菜单（foobar2000 菜单栏、中间列表菜单里的
  曲目命令、首选项）沿用 foobar2000 自身的语言。

操作说明
顶栏
- 艺术家 / 播放列表：把左侧栏切换为媒体库中的艺术家或你的播放列表。
  正在播放：跳到正在播放的曲目。
- 搜索框：输入后按 Enter 搜索媒体库，结果放在左侧栏的 “Search Result”。
  框内支持 Ctrl+A / Ctrl+C / Ctrl+V；右键可选 立即搜索、从剪贴板粘贴、清空搜索、将搜索保存为自动播放列表。
- ☰：Hariiro 设置：显示或隐藏 Windows 标题栏和 foobar2000 菜单栏、foobar2000
  首选项、foobar2000 主菜单（File、Edit、View、Playback、Library、Help 逐级展开，
  和菜单栏一样）、皮肤语言、主题色调、壁纸、界面配色，最后两项会在浏览器中
  打开网页：“访问作者的 GitHub 项目（发布页）”是项目公开的发布页面，“支持作者”是作者的
  GitHub Sponsors 页面。右侧依次是迷你播放器按钮
  （见下文）、最小化、最大化和电源按钮（关闭 foobar2000）。
- 移动窗口：按住窗口四周拖动，即标题栏的空白处和左、右、下三边的窄边距。双击标题栏
  最大化 / 还原。拖动边框调整窗口大小时只显示主题色调的底色和一条居中提示，松开鼠标后界面立即恢复。
迷你播放器
- 迷你播放器按钮（☰ 右边）：窗口缩成屏幕右上角的小播放器，有封面、曲名、艺术家、播放
  顺序、上一首、播放 / 暂停、下一首、输出设备和进度条。按住卡片上按钮和进度条以外
  的任何地方都能拖动窗口；心形按钮把曲目加入 Favorites，下面的分享按钮
  和完整窗口里的一样。右上角的按钮（或双击卡片）
  回到原来大小的完整窗口。它同样
  跟随浅色 / 深色界面。
左侧栏
- 点击一行，在中间列表中显示它。Music Library、Favorites 和 Search Result 固定在
  顶部，下面是你的播放列表。
- Ctrl + 点击选中或取消一个播放列表，Shift + 点击选中一段（中间显示的列表不会变）；
  按 Delete 删除选中的播放列表，没有多选时删除当前列表。普通点击结束多选。
  正在播放、已锁定或被队列引用的列表不会被删除。
- 右键：新建播放列表、重命名播放列表、复制播放列表、移除播放列表、导入音乐文件夹。
- 右键 Music Library：“音乐文件夹设置…”打开 foobar2000 自带的媒体库页面，在那里
  添加或移除媒体库的文件夹。
- 从资源管理器把文件或文件夹拖到某个播放列表行上即可加入该列表；拖到列表下方的
  空白处会新建一个播放列表。
中间列表（GLASS）
- 单击选中，Ctrl + 单击 / Shift + 单击多选，双击播放。
- 行上的心形按钮把曲目加入或移出 Favorites；“…”（或右键）打开菜单：
  将选中曲目加入播放队列、从播放列表移除选中曲目（保留源文件），以及
  foobar2000 自带的曲目命令。
- Delete 从播放列表移除选中的曲目（不会删除文件）。
- 把曲目拖到左侧栏的播放列表或队列上；从资源管理器拖入文件即可添加。鼠标滚轮滚动。
右侧
- 顶部卡片显示正在播放的曲目：封面、标题、艺术家、专辑。
- 歌词：当前行高亮。上下拖动歌词后松开（或直接点击某一行）即可跳到该处；
  无时间轴的歌词可用滚轮滚动。右键：歌词提前 / 延后 0.5 秒（仅当前曲目）、重置歌词
  偏移、重新加载、打开歌词文件所在位置（歌词来自文件时）以及 ESLyric 相关命令（其中
  “打开设置”会打开 foobar2000 首选项，停在上次看过的页面）。歌词跟随
  ESLyric 的设置：按 ESLyric 的歌词来源顺序读取，使用它的标签名、保存位置和文件名，
  同时也查找曲目所在文件夹。都找不到时，再查找 ESLyric 里未勾选的来源、
  profile\lyrics（OpenLyrics 的文件夹）和指定文件夹。没有歌词时，会为已安装的
  搜索工具（ESLyric、OpenLyrics）各显示一个按钮。歌词在其他文件夹时，在没有歌词的曲目上
  右键选择“指定歌词目录”；清空输入框即可取消。指定文件夹可以写成
  %fb2k_profile_path%\lyrics 或 %fb2k_path%\lyrics，移动 foobar2000 后仍然有效；位于 foobar2000 内的文件夹会
  自动这样保存。
- QUEUE（右下角）在歌词位置显示播放队列。把一行拖到另一行上可调整顺序，拖到垃圾桶
  上可移除；队列右上角的按钮清空队列；右键可选 上移 / 下移 / 从队列移除 /
  清空播放队列。把曲目或文件拖到队列上即可加入队列。
- Desk（右下角）开关 ESLyric 桌面歌词（需要 ESLyric）；右键可设置 ESLyric 命令。
  此功能为实验性功能。
底栏
- 从左到右：播放顺序（默认、列表循环、单曲循环、随机播放、曲目洗牌、专辑洗牌）、
  后退 5 秒、上一首、播放 / 暂停、下一首、前进 5 秒、输出设备。
- 进度条和音量条：点击或拖动；鼠标滚轮每次调整 5 秒 / 2.5 dB。
撤销与快捷键
- 删除播放列表、曲目或队列项后，会显示 8 秒的撤销提示。
- Ctrl+Z 撤销、Ctrl+Y 重做，按操作发生的先后顺序进行，跨播放列表和队列都有效（删除、
  添加、排序曲目，删除播放列表）。焦点需在侧栏、中间列表或队列，在搜索框中无效。
- 中间列表：Ctrl+C / Ctrl+X / Ctrl+V 复制、剪切、粘贴曲目。
- foobar2000 自己的快捷键有效，包括默认的和你设置的（首选项 > Keyboard Shortcuts）；
  与皮肤的按键冲突时，以你设置的为准。
- 让列表跟随播放：☰ > foobar2000 主菜单 > Playback > Cursor follows playback。
- Delete：删除选中的播放列表（左侧栏）或选中的曲目（中间列表）。

功能
- GLASS 列表：按专辑分组的透明播放列表，带封面、倒影和每首曲目的心形按钮。
- 迷你播放器：带封面、曲目信息、播放控制和进度条的小窗口（☰ 右边的按钮）。
- 分享（正在播放卡片上心形按钮下面的按钮）：生成当前曲目的分享图片（封面、标题、
  艺术家、专辑）并复制到剪贴板，可直接粘贴到聊天中（同时保存为
  profile\hariiro-share.png）。选“分享图片并附带流媒体链接”时，会从网易云音乐、
  QQ 音乐、Apple Music 或 YouTube Music 找到这首歌的链接加到图片上。在“流媒体链接来源”
  中勾选要用的平台并调整顺序：各平台按顺序列出，每一项都有自己的小菜单（“使用此来源”
  “提高优先级”“降低优先级”“设为最优先”；“恢复默认顺序”重置列表）。按顺序第一个找到这首歌的
  平台提供链接。只有这时才会把曲名和艺术家发给勾选的服务；都找不到时不加链接。也可以
  勾选 Spotify 或 Amazon Music：附带的是该曲在它们那里的搜索结果链接（打开链接之前不会
  发送任何内容），放在其他平台后面就是找不到时的备选。附带链接时，剪贴板里同时有图片和文字
  “曲名 - 艺术家”加链接：粘贴到聊天中得到图片，粘贴到文字框中得到文字。“分享当前歌曲
  的网络链接”用同样的方式查找，只复制链接，不生成图片。
- 左侧栏：艺术家（按媒体库归类）或播放列表，Music Library、Favorites 和
  Search Result 固定在顶部。可新建、重命名、复制、移除播放列表，导入文件夹，
  一次选中多个播放列表。
- 处处可拖放：曲目拖到播放列表或队列；文件和文件夹从资源管理器拖到播放列表、
  中间列表、队列或新播放列表。导入的曲目会自动排序并跳过重复项。
- 在顶栏搜索媒体库，结果放在 Search Result。
- 收藏：曲目或正在播放卡片上的心形按钮。
- 播放队列面板：拖动排序、拖到垃圾桶移除、清空，拖入曲目或文件即可加入队列。
- 正在播放卡片：封面、标题、艺术家、专辑、年份、流派和格式。
- 歌词：支持带时间轴和纯文本歌词，来源可以是 OpenLyrics 或 ESLyric 保存的文件、曲目所在文件夹、
  指定文件夹或标签；拖动跳转到某一行；按曲目提前或延后 0.5 秒；开关 ESLyric 桌面
  歌词（Desk）。
- 底栏：播放顺序、前进 / 后退 5 秒、上一首、播放 / 暂停、下一首、输出设备、进度条
  和音量。
- 撤销：被删除的播放列表、曲目和队列项可通过 8 秒提示或 Ctrl+Z 恢复。
- 菜单 ☰ → 主题色调：images\controls 中的每个文件夹都是一种颜色，以文件夹名显示
  （自带六种：amber、blue、mint、pink、teal、violet）。复制一个文件夹，改掉其中的
  图片和 theme.json，就会出现在菜单里。边角、边框、按钮和文字都会跟随所选颜色。
- 菜单 ☰ → 壁纸：皮肤文件夹 images\wallpapers 中的每个 .jpg / .png / .bmp 文件，
  以文件名显示（自带两张 Hariiro_UI 壁纸）。删除文件后它会从菜单中消失；如果正在
  使用，会自动换成另一张。
- 菜单 ☰ → 界面配色：“自动”（默认）在选择壁纸时读取它的明暗：浅色壁纸使用浅色界面
  （浅色磨砂玻璃、深色文字和图标），深色壁纸使用原来的深色玻璃。选“深色”或“浅色”则
  不论壁纸如何都固定使用该样式。
- 九种语言：English、Español、Português、简体中文、繁體中文、日本語、Français、
  Deutsch、Русский（菜单 ☰ → 皮肤语言）。
- 显示或隐藏 Windows 标题栏和 foobar2000 菜单栏（菜单 ☰）。
- 播放音乐时 CPU 和内存占用低。
- 安装程序，附带 Panels UI (reborn)、JS Panel 和 OpenLyrics。

已知限制
- 流媒体链接：网易云音乐和 QQ 音乐没有公开的搜索接口，皮肤使用的是它们网页自己用的
  搜索接口，以后可能变化或被限制；YouTube Music 同样如此。Apple Music 使用 Apple 公开的
  iTunes 搜索接口。Spotify 和 Amazon Music 搜索需要登录，所以只提供搜索结果链接。
- 无法嵌入 ESLyric 自己的面板；皮肤显示的是已保存的歌词（或标签中的歌词）。
  在线搜索由 OpenLyrics 和 ESLyric 进行。在 ESLyric 搜索窗口里选的歌词，要等 ESLyric 保存后才会
  显示（请把 ESLyric 设为自动保存歌词）。皮肤会读取 ESLyric 的保存位置和文件名设置；
  一首歌有多个歌词文件时显示最新保存的那个。
- 浅色界面需要色调文件夹里有 light\ 子文件夹（自带的色调都有；可用
  tools/make_light_controls.py 生成）。没有时，控件使用原来的图片。
- foobar2000 所在文件夹的路径只能包含 Windows 当前代码页支持的字符（英文字母、数字
  和空格总是安全的，例如 D:\Program\foobar2000）。否则 JS Panel 无法读取皮肤脚本，
  皮肤会显示空白，例如在日文 Windows 上使用简体中文文件夹名。
- 已在 Windows 上以 100 % 和 150 % 显示缩放测试。尚未测试：125 % 等其他缩放比例、
  在缩放比例不同的显示器之间移动窗口、搜索框中日文输入法的未确定文字。

更新
- 再次运行 Install-Hariiro.cmd（或在关闭 foobar2000 后把 Hariiro 文件夹复制到
  皮肤文件夹上覆盖）。设置、播放列表和皮肤自己的列表都会保留。
- 如果你的 Hariiro 皮肤不在 <profile>\foo_ui_panels-skins 中，请在
  View > Panels UI > Skins 中选择一次新的位置。
- 如果移动过 foobar2000 文件夹，Panels UI 会显示一次欢迎页：请重新选择皮肤文件夹
  （foo_ui_panels-skins\Hariiro）。

从测试版升级
- 1.0.0 是以 Hariiro 为名的第一个正式版。早期测试版（使用另一个名字）的设置、窗口
  属性和皮肤自有的播放列表不会沿用：皮肤以默认设置启动，并创建自己的播放列表
  “Favorites”、“Queue Buffer”、“Search Results”、“Sorted Library View”、
  “Artist View” 和 “Import Staging”。如果你已有同名的播放列表，皮肤会直接把它当作
  对应的列表使用。
- 测试版的旧播放列表会作为普通播放列表保留在 foobar2000 中。要保留收藏，请把旧
  Favorites 列表中的曲目复制到 “Favorites”，再删除不再需要的旧列表。
- 请安装到一个新的空皮肤文件夹（例如 foo_ui_panels-skins\Hariiro）并在 Panels UI
  中选择它，不要覆盖在测试版上。
