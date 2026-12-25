<#
The installer's window: Windows' own controls (WPF) in the look of Windows 11, light or dark as set in Windows.
It only asks; Install-Hariiro.ps1 beside it looks (-Status) and installs. Started by Install-Hariiro.cmd.
Where this window cannot open, the installer runs in a console instead.
For tests: HARIIRO_LANG (zh, ja, en), HARIIRO_THEME (light, dark), HARIIRO_NOSTART (1: do not start foobar2000).
#>
param([string]$FoobarDir = '')
$ErrorActionPreference = 'Stop'
$engine = Join-Path $PSScriptRoot 'Install-Hariiro.ps1'
try {
Add-Type -AssemblyName PresentationFramework, PresentationCore, WindowsBase, System.Xaml
Add-Type -Namespace Hariiro -Name Native -MemberDefinition @'
[DllImport("kernel32.dll")] public static extern ushort GetUserDefaultUILanguage();
[DllImport("dwmapi.dll")] public static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int value, int size);
[DllImport("shell32.dll", CharSet = CharSet.Unicode)] public static extern int SetCurrentProcessExplicitAppUserModelID(string id);
'@
$null = [Hariiro.Native]::SetCurrentProcessExplicitAppUserModelID('Hariiro.Installer')

$lang = if ($env:HARIIRO_LANG) { $env:HARIIRO_LANG } else { (New-Object System.Globalization.CultureInfo ([int][Hariiro.Native]::GetUserDefaultUILanguage())).Name }
$T = if ($lang -like 'zh*') { @{
  title = '安装 Hariiro'; version = 'foobar2000 皮肤 · 版本 {0}'; ui = '界面'; uiHint = '可以两个都选，以后在 foobar2000 的设置里切换。'
  web = 'Web UI（推荐）'; webHint = 'CPU 占用更低，长列表滚动更流畅。内存占用较多，不能把曲目拖到其他程序。'
  noRuntime = '这台电脑没有 Microsoft WebView2 Runtime，Web UI 需要它才能显示。'
  classic = '经典皮肤（Panels UI）'; classicHint = '内存占用较少，可以把曲目拖到其他程序。CPU 占用较高。'; installed = '已安装，将会更新。'
  options = '选项'
  online = '自动上网查找歌词'; onlineHint = '播放没有歌词的歌曲时，把歌手、专辑和歌名发送给 OpenLyrics 里启用的在线歌词源，默认是 QQ 音乐和网易云音乐。取消勾选就不会自动联网查找。以后可以在 foobar2000 的设置里更改：Preferences → Tools → OpenLyrics → Searching。'
  replace = '改用推荐的歌词设置'; replaceHint = '{0} 已有你自己的设置，不勾选就保持不变。勾选后，它的全部设置（包括字体和颜色）会被替换，旧设置会备份。推荐设置会自动上网查找歌词。'
  eslyric = '下载 ESLyric'; eslyricHint = '用于显示桌面歌词。它是另一位作者的组件，会从它的 GitHub 发布页下载。'
  start = '安装完成后打开 foobar2000'
  foobar = '安装到'; change = '更改…'; none = '没有找到 64 位的 foobar2000'
  noneHint = '可以从官网下载。如果已经有了，请选择它所在的文件夹。'; get = '下载 foobar2000'; pick = '选择文件夹…'
  getting = '正在下载并打开 foobar2000 的安装程序，请按它的提示完成安装。'; gotNone = '安装后仍没有找到 foobar2000。如果装在别的位置，请选择它所在的文件夹。'
  bad = '这个文件夹里没有 64 位的 foobar2000。'; running = 'foobar2000 正在运行，安装时会关闭它，播放会停止。'
  install = '安装'; cancel = '取消'; close = '关闭'; back = '返回'; switchUi = '切换 foobar2000 的界面'; switchHint = '打开 foobar2000 的设置。当前界面没有菜单时也能用。'
  working = '正在安装…'; done = '安装完成'; failed = '安装没有完成'; details = '详细信息'; eslFailed = 'ESLyric 没有装上，其他部分不受影响：{0}'
  steps = '还需要在 foobar2000 里操作'
  webQuestion = '出现 “New user interface module(s) found” 时，选择 “Web UI (JS Panel)”，点 OK。\n没有出现时：File → Preferences → Display → User interface module。'
  webPreferences = 'foobar2000 会打开设置。在 Display 页的 “User interface module” 里选择 “Web UI (JS Panel)”，点 OK，然后让 foobar2000 重新启动。'
  webUpdated = 'Web UI 已更新。'
  classicQuestion = '1. 出现 “New user interface module(s) found” 时，选择 “Panels UI (reborn)”，点 OK。\n2. Panels UI 会打开布局向导，点它的“关闭”按钮。\n3. 在菜单里选择 View → Panels UI → Skins → Hariiro。'
  classicLater = '想换成经典皮肤时：File → Preferences → Display → User interface module，选择 “Panels UI (reborn)”，关闭布局向导，再选择 View → Panels UI → Skins → Hariiro。'
  classicComponents = '经典皮肤已更新。出现 “New user interface module(s) found” 时，保持选择 “Panels UI (reborn)”，点 OK。'
  classicUpdated = '经典皮肤已更新。'
} } elseif ($lang -like 'ja*') { @{
  title = 'Hariiro のインストール'; version = 'foobar2000 スキン · バージョン {0}'; ui = '画面'; uiHint = '両方選ぶこともできます。後で foobar2000 の設定から切り替えられます。'
  web = 'Web UI（おすすめ）'; webHint = 'CPU 使用率が低く、長いリストもなめらかにスクロールします。メモリは多めで、曲をほかのプログラムへドラッグできません。'
  noRuntime = 'この PC には Microsoft WebView2 Runtime がありません。Web UI の表示に必要です。'
  classic = 'クラシックスキン（Panels UI）'; classicHint = 'メモリは少なめで、曲をほかのプログラムへドラッグできます。CPU 使用率は高めです。'; installed = 'インストール済み。更新します。'
  options = 'オプション'
  online = '歌詞を自動でオンライン検索'; onlineHint = '歌詞のない曲を再生すると、アーティスト、アルバム、曲名を OpenLyrics で有効なオンラインの歌詞検索先に送信します。初期設定は QQ Music と NetEase です。チェックを外すと自動では検索しません。後から foobar2000 の設定で変更できます：Preferences → Tools → OpenLyrics → Searching。'
  replace = 'おすすめの歌詞設定に変更'; replaceHint = '{0} には自分の設定があります。チェックしなければそのまま残ります。チェックすると、フォントや色も含めて設定がすべて置き換わり、古い設定はバックアップされます。おすすめの設定では歌詞を自動でオンライン検索します。'
  eslyric = 'ESLyric をダウンロード'; eslyricHint = 'デスクトップ歌詞の表示に使います。別の作者のコンポーネントで、GitHub のリリースページからダウンロードします。'
  start = '完了後に foobar2000 を開く'
  foobar = 'インストール先'; change = '変更…'; none = '64 ビットの foobar2000 が見つかりません'
  noneHint = '公式サイトからダウンロードできます。すでにある場合は、そのフォルダーを選んでください。'; get = 'foobar2000 をダウンロード'; pick = 'フォルダーを選ぶ…'
  getting = 'foobar2000 のインストーラーをダウンロードして開きます。画面の案内に従ってください。'; gotNone = 'foobar2000 がまだ見つかりません。別の場所に入れた場合は、そのフォルダーを選んでください。'
  bad = 'このフォルダーには 64 ビットの foobar2000 がありません。'; running = 'foobar2000 が起動中です。インストール時に終了し、再生は止まります。'
  install = 'インストール'; cancel = 'キャンセル'; close = '閉じる'; back = '戻る'; switchUi = 'foobar2000 の画面を切り替える'; switchHint = 'foobar2000 の設定を開きます。今の画面にメニューがなくても使えます。'
  working = 'インストールしています…'; done = 'インストールが完了しました'; failed = 'インストールを完了できませんでした'; details = '詳細'; eslFailed = 'ESLyric は追加できませんでした。ほかの部分には影響ありません：{0}'
  steps = 'foobar2000 での残りの操作'
  webQuestion = '「New user interface module(s) found」で「Web UI (JS Panel)」を選び、OK をクリックします。\n表示されない場合：File → Preferences → Display → User interface module。'
  webPreferences = 'foobar2000 が設定を開きます。Display ページの「User interface module」で「Web UI (JS Panel)」を選んで OK をクリックし、foobar2000 を再起動させてください。'
  webUpdated = 'Web UI を更新しました。'
  classicQuestion = '1. 「New user interface module(s) found」で「Panels UI (reborn)」を選び、OK をクリックします。\n2. Panels UI のレイアウトウィザードを「閉じる」で閉じます。\n3. メニューの View → Panels UI → スキン（Skins）→ Hariiro を選びます。'
  classicLater = 'クラシックスキンに変えるとき：File → Preferences → Display → User interface module で「Panels UI (reborn)」を選び、レイアウトウィザードを閉じて、View → Panels UI → スキン（Skins）→ Hariiro を選びます。'
  classicComponents = 'クラシックスキンを更新しました。「New user interface module(s) found」では「Panels UI (reborn)」のまま OK をクリックします。'
  classicUpdated = 'クラシックスキンを更新しました。'
} } else { @{
  title = 'Install Hariiro'; version = 'Skin for foobar2000 · Version {0}'; ui = 'Interface'; uiHint = 'You can choose both and switch later in the Preferences of foobar2000.'
  web = 'Web UI (recommended)'; webHint = 'Lower CPU load, smoother scrolling in long lists. Uses more memory; tracks cannot be dragged into other programs.'
  noRuntime = "Microsoft's WebView2 Runtime is not on this PC. The Web UI needs it to show anything."
  classic = 'Classic skin (Panels UI)'; classicHint = 'Uses less memory; tracks can be dragged into other programs. Higher CPU load.'; installed = 'Installed, will be updated.'
  options = 'Options'
  online = 'Find lyrics online automatically'; onlineHint = 'For tracks without lyrics, the artist, album and title are sent to the online lyric sources switched on in OpenLyrics, by default QQ Music and NetEase. Untick this and nothing is searched online automatically. You can change it later in foobar2000: Preferences → Tools → OpenLyrics → Searching.'
  replace = 'Use the recommended lyric settings'; replaceHint = '{0}: there are settings of your own. Unticked, they stay as they are. Ticked, all of them (fonts and colours too) are replaced and the old ones backed up. The recommended ones find lyrics online automatically.'
  eslyric = 'Download ESLyric'; eslyricHint = 'Shows desktop lyrics. A component by another author, downloaded from its release page on GitHub.'
  start = 'Open foobar2000 when finished'
  foobar = 'Install into'; change = 'Change…'; none = 'No 64-bit foobar2000 found'
  noneHint = 'It can be downloaded from its official site. If you have it already, choose its folder.'; get = 'Download foobar2000'; pick = 'Choose folder…'
  getting = 'Downloading and opening the installer of foobar2000. Please follow its steps.'; gotNone = 'foobar2000 was still not found. If it is in another place, choose its folder.'
  bad = 'There is no 64-bit foobar2000 in this folder.'; running = 'foobar2000 is running. It will be closed for the installation, and playback stops.'
  install = 'Install'; cancel = 'Cancel'; close = 'Close'; back = 'Back'; switchUi = 'Switch the interface of foobar2000'; switchHint = 'Opens the Preferences of foobar2000, also when the current interface has no menu.'
  working = 'Installing…'; done = 'Hariiro is installed'; failed = 'The installation did not finish'; details = 'Details'; eslFailed = 'ESLyric was not installed, everything else was: {0}'
  steps = 'Still to do in foobar2000'
  webQuestion = 'In "New user interface module(s) found", choose "Web UI (JS Panel)" and click OK.\nIf it does not appear: File → Preferences → Display → User interface module.'
  webPreferences = 'foobar2000 opens its Preferences. On the Display page, choose "Web UI (JS Panel)" at "User interface module", click OK and let foobar2000 restart.'
  webUpdated = 'The Web UI is up to date.'
  classicQuestion = '1. In "New user interface module(s) found", choose "Panels UI (reborn)" and click OK.\n2. Panels UI opens its layout wizard: click its Close button.\n3. In the menu, choose View → Panels UI → Skins → Hariiro.'
  classicLater = 'For the classic skin instead: File → Preferences → Display → User interface module, choose "Panels UI (reborn)", close its layout wizard, then View → Panels UI → Skins → Hariiro.'
  classicComponents = 'The classic skin is up to date. In "New user interface module(s) found", keep "Panels UI (reborn)" and click OK.'
  classicUpdated = 'The classic skin is up to date.'
} }
foreach ($k in @($T.Keys)) { $T[$k] = $T[$k].Replace('\n', "`n") }
$readme = Join-Path $PSScriptRoot 'Hariiro-README.txt'
$version = if ((Test-Path $readme) -and (Get-Content $readme -TotalCount 1 -Encoding UTF8) -match 'version ([\d.]+)') { $Matches[1] } else { '' }

[xml]$xaml = @'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation" xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Width="620" SizeToContent="Height" WindowStartupLocation="CenterScreen" ResizeMode="CanMinimize" UseLayoutRounding="True"
        Background="{DynamicResource Bg}" Foreground="{DynamicResource Fg}" FontFamily="Segoe UI Variable Text, Segoe UI, Microsoft YaHei UI, Yu Gothic UI" FontSize="14">
  <Window.Resources>
    <Style x:Key="Focus"><Setter Property="Control.Template"><Setter.Value><ControlTemplate>
      <Rectangle Margin="-3" RadiusX="7" RadiusY="7" Stroke="{DynamicResource Fg}" StrokeThickness="2"/>
    </ControlTemplate></Setter.Value></Setter></Style>
    <Style TargetType="TextBlock"><Setter Property="TextWrapping" Value="Wrap"/></Style>
    <Style x:Key="Head" TargetType="TextBlock"><Setter Property="FontWeight" Value="SemiBold"/><Setter Property="Margin" Value="0,18,0,6"/><Setter Property="TextWrapping" Value="Wrap"/></Style>
    <Style x:Key="Hint" TargetType="TextBlock"><Setter Property="FontSize" Value="12"/><Setter Property="Foreground" Value="{DynamicResource Fg2}"/><Setter Property="TextWrapping" Value="Wrap"/></Style>
    <Style x:Key="Card" TargetType="Border"><Setter Property="Background" Value="{DynamicResource CardBg}"/><Setter Property="BorderBrush" Value="{DynamicResource Line}"/>
      <Setter Property="BorderThickness" Value="1"/><Setter Property="CornerRadius" Value="6"/><Setter Property="Padding" Value="16,12"/></Style>
    <Style TargetType="Button">
      <Setter Property="MinHeight" Value="32"/><Setter Property="MinWidth" Value="110"/><Setter Property="Padding" Value="14,5"/><Setter Property="Foreground" Value="{DynamicResource Fg}"/>
      <Setter Property="Background" Value="{DynamicResource Btn}"/><Setter Property="BorderBrush" Value="{DynamicResource Edge}"/><Setter Property="FocusVisualStyle" Value="{StaticResource Focus}"/>
      <Setter Property="Template"><Setter.Value><ControlTemplate TargetType="Button">
        <Border x:Name="b" Background="{TemplateBinding Background}" BorderBrush="{TemplateBinding BorderBrush}" BorderThickness="1" CornerRadius="4" Padding="{TemplateBinding Padding}">
          <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/></Border>
        <ControlTemplate.Triggers>
          <Trigger Property="IsMouseOver" Value="True"><Setter TargetName="b" Property="Opacity" Value="0.88"/></Trigger>
          <Trigger Property="IsPressed" Value="True"><Setter TargetName="b" Property="Opacity" Value="0.75"/></Trigger>
          <Trigger Property="IsEnabled" Value="False"><Setter TargetName="b" Property="Opacity" Value="0.45"/></Trigger>
        </ControlTemplate.Triggers>
      </ControlTemplate></Setter.Value></Setter>
    </Style>
    <Style x:Key="Main" TargetType="Button" BasedOn="{StaticResource {x:Type Button}}">
      <Setter Property="Background" Value="{DynamicResource Accent}"/><Setter Property="BorderBrush" Value="{DynamicResource Accent}"/><Setter Property="Foreground" Value="{DynamicResource OnAccent}"/></Style>
    <Style TargetType="CheckBox">
      <Setter Property="Foreground" Value="{DynamicResource Fg}"/><Setter Property="FocusVisualStyle" Value="{StaticResource Focus}"/><Setter Property="Margin" Value="0,0,0,4"/>
      <Setter Property="Template"><Setter.Value><ControlTemplate TargetType="CheckBox">
        <Border Style="{StaticResource Card}">
          <Grid Background="Transparent"><Grid.ColumnDefinitions><ColumnDefinition Width="32"/><ColumnDefinition/></Grid.ColumnDefinitions>
            <Border x:Name="box" Width="20" Height="20" CornerRadius="4" BorderThickness="1" BorderBrush="{DynamicResource Fg2}" Background="Transparent" HorizontalAlignment="Left" VerticalAlignment="Top">
              <Path x:Name="tick" Data="M4,9.5 L8,13.5 L15,5.5" Stroke="{DynamicResource OnAccent}" StrokeThickness="1.6" Visibility="Hidden"/></Border>
            <ContentPresenter Grid.Column="1"/></Grid></Border>
        <ControlTemplate.Triggers>
          <Trigger Property="IsChecked" Value="True"><Setter TargetName="box" Property="Background" Value="{DynamicResource Accent}"/><Setter TargetName="box" Property="BorderBrush" Value="{DynamicResource Accent}"/>
            <Setter TargetName="tick" Property="Visibility" Value="Visible"/></Trigger>
          <Trigger Property="IsMouseOver" Value="True"><Setter TargetName="box" Property="BorderBrush" Value="{DynamicResource Fg}"/></Trigger>
        </ControlTemplate.Triggers>
      </ControlTemplate></Setter.Value></Setter>
    </Style>
  </Window.Resources>
  <DockPanel>
    <Border DockPanel.Dock="Bottom" Background="{DynamicResource Foot}" BorderBrush="{DynamicResource Line}" BorderThickness="0,1,0,0" Padding="24,16">
      <DockPanel LastChildFill="False">
        <StackPanel DockPanel.Dock="Right" Orientation="Horizontal"><Button x:Name="Go" Style="{StaticResource Main}" IsDefault="True"/><Button x:Name="No" IsCancel="True" Margin="8,0,0,0"/></StackPanel>
        <Button x:Name="Switch" DockPanel.Dock="Left"/>
      </DockPanel>
    </Border>
    <ScrollViewer x:Name="Scroll" VerticalScrollBarVisibility="Auto" Focusable="False">
      <StackPanel Margin="24,20,24,20">
        <DockPanel>
          <Border x:Name="Logo" Width="52" Height="52" CornerRadius="12" Margin="0,0,16,0"><Border.Background>
            <LinearGradientBrush StartPoint="0,0" EndPoint="1,1"><GradientStop Color="#F9A5D2" Offset="0"/><GradientStop Color="#5C6BC0" Offset="1"/></LinearGradientBrush></Border.Background>
            <Path Data="M9,24 V7 L23,4 V21 M9,11 L23,8 M9,24 A4,3.2 0 1 1 8.99,23.9 M23,21 A4,3.2 0 1 1 22.99,20.9" Stroke="White" StrokeThickness="2.4" HorizontalAlignment="Center" VerticalAlignment="Center"/></Border>
          <StackPanel VerticalAlignment="Center"><TextBlock x:Name="Title" FontSize="22" FontWeight="SemiBold" Focusable="True" FocusVisualStyle="{x:Null}" AutomationProperties.HeadingLevel="Level1"/><TextBlock x:Name="Version" Style="{StaticResource Hint}"/></StackPanel>
        </DockPanel>
        <StackPanel x:Name="Ask">
          <Border Style="{StaticResource Card}" Margin="0,18,0,0"><StackPanel>
            <DockPanel><Button x:Name="Change" DockPanel.Dock="Right" VerticalAlignment="Center" Margin="12,0,0,0"/>
              <StackPanel VerticalAlignment="Center"><TextBlock x:Name="FoobarHead"/><TextBlock x:Name="Foobar" Style="{StaticResource Hint}"/></StackPanel></DockPanel>
            <Button x:Name="Get" HorizontalAlignment="Left" Margin="0,10,0,0" Style="{StaticResource Main}"/>
            <TextBlock x:Name="Note" Style="{StaticResource Hint}" Margin="0,8,0,0" AutomationProperties.LiveSetting="Polite"/>
          </StackPanel></Border>
          <StackPanel x:Name="Choices">
            <TextBlock x:Name="UiHead" Style="{StaticResource Head}" AutomationProperties.HeadingLevel="Level2"/>
            <CheckBox x:Name="Web"><StackPanel><TextBlock x:Name="WebName"/><TextBlock x:Name="WebHint" Style="{StaticResource Hint}"/></StackPanel></CheckBox>
            <CheckBox x:Name="Classic"><StackPanel><TextBlock x:Name="ClassicName"/><TextBlock x:Name="ClassicHint" Style="{StaticResource Hint}"/></StackPanel></CheckBox>
            <TextBlock x:Name="UiHint" Style="{StaticResource Hint}"/>
            <TextBlock x:Name="OptHead" Style="{StaticResource Head}" AutomationProperties.HeadingLevel="Level2"/>
            <CheckBox x:Name="Online"><StackPanel><TextBlock x:Name="OnlineName"/><TextBlock x:Name="OnlineHint" Style="{StaticResource Hint}"/></StackPanel></CheckBox>
            <CheckBox x:Name="Replace"><StackPanel><TextBlock x:Name="ReplaceName"/><TextBlock x:Name="ReplaceHint" Style="{StaticResource Hint}"/></StackPanel></CheckBox>
            <CheckBox x:Name="Esl"><StackPanel><TextBlock x:Name="EslName"/><TextBlock x:Name="EslHint" Style="{StaticResource Hint}"/></StackPanel></CheckBox>
            <CheckBox x:Name="Start"><TextBlock x:Name="StartName"/></CheckBox>
          </StackPanel>
        </StackPanel>
        <StackPanel x:Name="Result" Visibility="Collapsed" Margin="0,18,0,0">
          <ProgressBar x:Name="Bar" Height="4" IsIndeterminate="True" Foreground="{DynamicResource Accent}" Background="{DynamicResource Line}" BorderThickness="0"/>
          <TextBlock x:Name="Status" Margin="0,8,0,0" AutomationProperties.LiveSetting="Polite"/>
          <StackPanel x:Name="Steps" Visibility="Collapsed"><TextBlock x:Name="StepsHead" Style="{StaticResource Head}" AutomationProperties.HeadingLevel="Level2"/>
            <Border Style="{StaticResource Card}"><TextBlock x:Name="StepsText" LineHeight="22"/></Border></StackPanel>
          <Expander x:Name="More" Margin="0,14,0,0" Foreground="{DynamicResource Fg}"><TextBox x:Name="Log" IsReadOnly="True" MaxHeight="220" TextWrapping="Wrap" VerticalScrollBarVisibility="Auto" FontFamily="Cascadia Mono, Consolas" FontSize="12"
            Background="{DynamicResource CardBg}" Foreground="{DynamicResource Fg}" BorderBrush="{DynamicResource Line}" Padding="8" Margin="0,8,0,0"/></Expander>
        </StackPanel>
      </StackPanel>
    </ScrollViewer>
  </DockPanel>
</Window>
'@
# Drawn without the graphics card: with it, the window stayed blank on a test computer (only the title bar showed).
[Windows.Media.RenderOptions]::ProcessRenderMode = 'SoftwareOnly'
$w = [Windows.Markup.XamlReader]::Load((New-Object System.Xml.XmlNodeReader $xaml))
$u = @{}
$xaml.SelectNodes('//*[@*[local-name()="Name"]]') | ForEach-Object { $n = $_.GetAttribute('Name', 'http://schemas.microsoft.com/winfx/2006/xaml'); if ($n) { $u[$n] = $w.FindName($n) } }

# --- look: Windows' colours, light or dark, high contrast, text size ---------------------------------
function Get-Reg([string]$key, [string]$name, $else) { $v = (Get-ItemProperty $key -ErrorAction SilentlyContinue).$name; if ($null -ne $v) { $v } else { $else } }
$dark = if ($env:HARIIRO_THEME) { $env:HARIIRO_THEME -eq 'dark' } else { (Get-Reg 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize' 'AppsUseLightTheme' 1) -eq 0 }
$contrast = [Windows.SystemParameters]::HighContrast
if ($contrast) {
  $S = [Windows.SystemColors]
  $colors = @{ Bg = $S::WindowBrush; Foot = $S::WindowBrush; CardBg = $S::WindowBrush; Fg = $S::WindowTextBrush; Fg2 = $S::WindowTextBrush; Line = $S::WindowTextBrush; Btn = $S::ControlBrush; Edge = $S::ControlTextBrush; Accent = $S::HighlightBrush; OnAccent = $S::HighlightTextBrush }
} else {
  $hex = if ($dark) { @{ Bg = '#202020'; Foot = '#1A1A1A'; CardBg = '#2B2B2B'; Fg = '#FFFFFF'; Fg2 = '#C8C8C8'; Line = '#3A3A3A'; Btn = '#373737'; Edge = '#4A4A4A'; Accent = '#4CC2FF'; OnAccent = '#000000' } }
    else { @{ Bg = '#F3F3F3'; Foot = '#EBEBEB'; CardBg = '#FFFFFF'; Fg = '#1A1A1A'; Fg2 = '#5A5A5A'; Line = '#DADADA'; Btn = '#FBFBFB'; Edge = '#C8C8C8'; Accent = '#005FB8'; OnAccent = '#FFFFFF' } }
  # The accent colour's shades: 8 x RGBA, light to dark; Windows 11 uses the second in dark, the fifth in light windows.
  $palette = Get-Reg 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Accent' 'AccentPalette' $null
  if ($palette -and $palette.Length -ge 32) { $i = if ($dark) { 4 } else { 16 }; $hex.Accent = '#{0:X2}{1:X2}{2:X2}' -f $palette[$i], $palette[$i + 1], $palette[$i + 2] }
  $colors = @{}
  foreach ($k in $hex.Keys) { $colors[$k] = (New-Object Windows.Media.BrushConverter).ConvertFromString($hex[$k]) }
}
foreach ($k in $colors.Keys) { $w.Resources[$k] = $colors[$k] }
$scale = [Math]::Min(2.25, [Math]::Max(1, (Get-Reg 'HKCU:\Software\Microsoft\Accessibility' 'TextScaleFactor' 100) / 100))
if ($scale -gt 1) { $w.Content.LayoutTransform = New-Object Windows.Media.ScaleTransform $scale, $scale; $w.Width = [Math]::Min(620 * $scale, [Windows.SystemParameters]::WorkArea.Width) }
$w.MaxHeight = [Windows.SystemParameters]::WorkArea.Height
$w.Add_SourceInitialized({
  $h = (New-Object Windows.Interop.WindowInteropHelper $w).Handle
  $on = [int]($dark -and -not $contrast)
  $null = [Hariiro.Native]::DwmSetWindowAttribute($h, 20, [ref]$on, 4)
})

# --- texts -------------------------------------------------------------------------------------------
$A = [Windows.Automation.AutomationProperties]
$w.Title = $T.title; $u.Title.Text = $T.title; $u.Version.Text = $T.version -f $version
$u.UiHead.Text = $T.ui; $u.UiHint.Text = $T.uiHint; $u.OptHead.Text = $T.options
$u.WebName.Text = $T.web; $u.ClassicName.Text = $T.classic; $u.OnlineName.Text = $T.online; $u.OnlineHint.Text = $T.onlineHint
$u.ReplaceName.Text = $T.replace; $u.EslName.Text = $T.eslyric; $u.EslHint.Text = $T.eslyricHint; $u.StartName.Text = $T.start
$u.Go.Content = $T.install; $u.No.Content = $T.cancel; $u.Get.Content = $T.get; $u.Switch.Content = $T.switchUi; $u.Switch.ToolTip = $T.switchHint
$u.StepsHead.Text = $T.steps; $u.More.Header = $T.details
$A::SetName($u.Log, $T.details); $A::SetName($u.Bar, $T.working); $A::SetHelpText($u.Switch, $T.switchHint)
function Set-Names { # a check box is read with its name and its explanation
  foreach ($k in 'Web', 'Classic', 'Online', 'Replace', 'Esl') { $A::SetName($u[$k], $u[$k + 'Name'].Text); $A::SetHelpText($u[$k], $u[$k + 'Hint'].Text) }
  $A::SetName($u.Start, $T.start)
}
function Show($element, [bool]$yes) { $element.Visibility = if ($yes) { 'Visible' } else { 'Collapsed' } }
function Say($block, [string]$text) {
  $block.Text = $text
  Show $block ([bool]$text)
  $peer = [Windows.Automation.Peers.UIElementAutomationPeer]::CreatePeerForElement($block)
  if ($peer -and $text) { $peer.RaiseAutomationEvent([Windows.Automation.Peers.AutomationEvents]::LiveRegionChanged) }
}

# --- the engine, in a hidden process; $then gets its exit code, output and result ---------------------
$script:job = $null
$script:state = $null
$timer = New-Object Windows.Threading.DispatcherTimer
$timer.Interval = [TimeSpan]::FromMilliseconds(120)
function Invoke-Engine([string[]]$options, [scriptblock]$then) {
  $base = Join-Path ([IO.Path]::GetTempPath()) ('hariiro-setup-' + [guid]::NewGuid().ToString('N'))
  $list = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$engine`"", '-ResultFile', "`"$base.json`"") + $options
  $p = Start-Process powershell -ArgumentList $list -WindowStyle Hidden -PassThru -RedirectStandardOutput "$base.out" -RedirectStandardError "$base.err"
  $null = $p.Handle # keeps the exit code readable
  $script:job = @{ process = $p; base = $base; then = $then; tries = 0 }
  $timer.Start()
}
$timer.Add_Tick({
  if (-not $script:job.process.HasExited) { return }
  $j = $script:job
  # The files can stay in use for a moment after the process has ended (a virus scanner): try again, for up to 3 s.
  $text = ''; $result = $null
  try {
    foreach ($e in 'out', 'err') { if (Test-Path "$($j.base).$e") { $text += [IO.File]::ReadAllText("$($j.base).$e", [Text.Encoding]::Default) } }
    if (Test-Path "$($j.base).json") { $result = [IO.File]::ReadAllText("$($j.base).json") | ConvertFrom-Json }
  } catch { $j.tries++; if ($j.tries -lt 25) { return } }
  $timer.Stop(); $script:job = $null
  foreach ($e in 'out', 'err', 'json') { try { [IO.File]::Delete("$($j.base).$e") } catch { } }
  & $j.then $j.process.ExitCode $text $result
})
function Quote([string]$path) { '"' + $path.TrimEnd('\') + '"' }

# --- the question page -------------------------------------------------------------------------------
function Update-Go { $u.Go.IsEnabled = -not $script:job -and $script:state -and $script:state.foobar -and ($u.Web.IsChecked -or $u.Classic.IsChecked) }
function Look([string]$folder, [string]$missing) {
  $u.Go.IsEnabled = $false
  $options = @('-Status'); if ($folder) { $options += '-FoobarDir', (Quote $folder) }
  $script:missing = $missing
  Invoke-Engine $options {
    param($code, $text, $s)
    if ($code -ne 0 -or -not $s) { # a folder without foobar2000: keep what was there
      Say $u.Note $T.bad
      if (-not $script:state) { $s = [pscustomobject]@{ foobar = $null; webview2 = $true } } else { Update-Go; return }
    } else { Say $u.Note $(if ($s.running) { $T.running } else { $script:missing }) }
    $script:state = $s
    $found = [bool]$s.foobar
    $u.FoobarHead.Text = if ($found) { $T.foobar } else { $T.none }
    $u.Foobar.Text = if ($found) { $s.foobar } else { $T.noneHint }
    $u.Change.Content = if ($found) { $T.change } else { $T.pick }
    Show $u.Get (-not $found); Show $u.Choices $found; Show $u.Switch $found
    if ($found) {
      $u.Web.IsChecked = $s.web -or (-not $s.classic -and $s.webview2)
      $u.Classic.IsChecked = $s.classic -or (-not $s.web -and -not $s.webview2)
      $u.WebHint.Text = (@($(if ($s.web) { $T.installed }), $T.webHint, $(if (-not $s.webview2) { $T.noRuntime })) | Where-Object { $_ }) -join ' '
      $u.ClassicHint.Text = (@($(if ($s.classic) { $T.installed }), $T.classicHint) | Where-Object { $_ }) -join ' '
      $own = @(if ($s.lyrics.foo_openlyrics -eq 'own') { 'OpenLyrics' }; if ($s.lyrics.foo_uie_eslyric -eq 'own') { 'ESLyric' })
      Show $u.Online ($s.lyrics.foo_openlyrics -eq 'new'); $u.Online.IsChecked = $true
      Show $u.Replace ([bool]$own); $u.Replace.IsChecked = $false; $u.ReplaceHint.Text = $T.replaceHint -f ($own -join ' + ')
      Show $u.Esl (-not $s.eslyric); $u.Esl.IsChecked = $false; $u.Start.IsChecked = $true
      Set-Names
    }
    $A::SetName($u.Change, "$($u.FoobarHead.Text): $($u.Change.Content)")
    $u.Change.IsEnabled = $true; $u.Get.IsEnabled = $true
    Update-Go
    if (-not $found) { $null = $u.Get.Focus() } elseif ($u.Go.IsEnabled) { $null = $u.Go.Focus() }
  }
}
foreach ($k in 'Web', 'Classic') { $u[$k].Add_Click({ Update-Go }) }
$u.Change.Add_Click({
  # The folder dialog of Windows, by way of a file dialog on foobar2000.exe itself.
  $d = New-Object Microsoft.Win32.OpenFileDialog
  $d.Title = $T.pick; $d.Filter = 'foobar2000.exe|foobar2000.exe'
  if ($script:state.foobar) { $d.InitialDirectory = $script:state.foobar }
  if ($d.ShowDialog($w)) { Look (Split-Path -Parent $d.FileName) '' }
})
$u.Get.Add_Click({
  $u.Get.IsEnabled = $false; $u.Change.IsEnabled = $false
  Say $u.Note $T.getting
  Invoke-Engine @('-Status', '-GetFoobar') {
    param($code, $text, $s)
    $why = if ($code -ne 0) { ($text -split "`n" | Where-Object { $_.Trim() } | Select-Object -First 3) -join ' ' } else { $T.gotNone }
    Look '' $(if ($s -and $s.foobar) { '' } else { $why })
  }
})
$u.Switch.Add_Click({ Start-Process (Join-Path $script:state.foobar 'foobar2000.exe') -ArgumentList '/command:Preferences' })

# --- installing ----------------------------------------------------------------------------------------
$u.Go.Add_Click({
  $ui = if ($u.Web.IsChecked -and $u.Classic.IsChecked) { 'Both' } elseif ($u.Web.IsChecked) { 'Web' } else { 'Classic' }
  $options = @('-Yes', '-FoobarDir', (Quote $script:state.foobar), '-Interface', $ui, $(if ($u.Esl.IsVisible -and $u.Esl.IsChecked) { '-ESLyric' } else { '-NoESLyric' }),
    '-LyricSettings', $(if ($u.Replace.IsVisible -and $u.Replace.IsChecked) { 'Change' } else { 'Keep' }))
  if ($u.Online.IsVisible -and -not $u.Online.IsChecked) { $options += '-OfflineLyrics' }
  if (-not $u.Start.IsChecked -or $env:HARIIRO_NOSTART) { $options += '-NoStart' }
  Show $u.Ask $false; Show $u.Result $true; Show $u.Bar $true; Show $u.Steps $false; Show $u.More $false
  Show $u.Go $false; Show $u.Switch $false; $u.No.IsEnabled = $false
  $u.Title.Text = $T.working; $null = $u.Title.Focus()
  Invoke-Engine $options {
    param($code, $text, $r)
    $u.Log.Text = $text.Trim()
    Show $u.Bar $false; Show $u.More $true; $u.No.IsEnabled = $true; $u.No.Content = $T.close
    $ok = $code -eq 0 -and $r
    $u.Title.Text = if ($ok) { $T.done } else { $T.failed }
    if ($ok) {
      $done = @($r.next | Where-Object { $_ -like '*Updated' } | ForEach-Object { $T[$_] })
      if ($r.eslyricError) { $done += $T.eslFailed -f $r.eslyricError }
      Say $u.Status ($done -join "`n")
      $todo = @($r.next | Where-Object { $_ -notlike '*Updated' } | ForEach-Object { $T[$_] })
      $u.StepsText.Text = $todo -join "`n`n"; Show $u.Steps ([bool]$todo)
      Show $u.Switch $true
    } else { Say $u.Status $T.failed; $u.More.IsExpanded = $true }
    $A::SetName($u.Title, (@($u.Title.Text, $u.Status.Text, $(if ($u.Steps.Visibility -eq 'Visible') { $T.steps + '. ' + $u.StepsText.Text })) | Where-Object { $_ }) -join ' ')
    $null = $u.Title.Focus()
  }
})
$w.Add_Closing({ param($s, $e) if ($script:job -and -not $u.No.IsEnabled) { $e.Cancel = $true } }) # not in the middle of copying
Say $u.Note ''
Show $u.Choices $false; Show $u.Get $false; Show $u.Switch $false
$u.FoobarHead.Text = $T.foobar; $u.Foobar.Text = '…'; $u.Change.Content = $T.change; $u.Change.IsEnabled = $false; $u.Go.IsEnabled = $false
$w.Add_ContentRendered({
  # The logo as the window's icon.
  $d = New-Object Windows.Media.DrawingVisual; $c = $d.RenderOpen()
  $c.DrawRectangle((New-Object Windows.Media.VisualBrush $u.Logo), $null, (New-Object Windows.Rect 0, 0, 64, 64)); $c.Close()
  $b = New-Object Windows.Media.Imaging.RenderTargetBitmap 64, 64, 96, 96, ([Windows.Media.PixelFormats]::Pbgra32)
  $b.Render($d); $w.Icon = [Windows.Media.Imaging.BitmapFrame]::Create($b)
  $null = $w.Activate()
  Look $FoobarDir ''
})
} catch {
  $reason = $_.Exception.Message
  Start-Process cmd -ArgumentList '/c', "`"echo The window could not open ($($reason -replace '[^\w .,:-]', '')). & powershell -NoProfile -ExecutionPolicy Bypass -File `"$engine`" & pause`""
  exit 1
}
$null = $w.ShowDialog()
