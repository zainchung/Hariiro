<#
Hariiro installer. Shipped at the top of the Hariiro ZIP, next to the Hariiro\ skin folder.
Double-click Install-Hariiro.cmd, or run:
  powershell -NoProfile -ExecutionPolicy Bypass -File Install-Hariiro.ps1 [-FoobarDir <folder with foobar2000.exe>] [-Yes] [-NoStart]
                                                                          [-ESLyric | -NoESLyric] [-Interface Web|Classic]
                                                                          [-LyricSettings Change|Keep]

What it does, and nothing else:
  1. finds foobar2000 (-FoobarDir, else the running foobar2000.exe, else the standard install folders);
  2. closes foobar2000 (asks first; playback stops);
  3. copies each component in .\components\<name>\ to <profile>\user-components-x64\<name>\
     when foobar2000 does not have it yet, or has an older version (the old DLL is kept as
     <name>.dll.backup-<time>); the same or a newer version is kept;
  3b. optional: when foobar2000 has no ESLyric, asks whether to download it (-ESLyric: yes,
     -NoESLyric: no; with -Yes alone it is not downloaded). ESLyric is a separate component by
     another author with no licence to pass it on, so it is not in the ZIP: the 64-bit DLL is taken
     from its official release (github.com/ESLyric/release), after the SHA-256 GitHub lists is
     checked. If that fails, the rest of the installation goes on;
  4. copies .\Hariiro\ to <profile>\foo_ui_panels-skins\Hariiro (an existing folder is first
     copied to Hariiro.backup-<time>), and notes Windows' display language in the copied
     foo_ui_panels.ini, for the skin's "Follow system";
  5. starts foobar2000 and says what to choose on its first start.
It never edits foobar2000's configuration or playlists (but see the lyric components below).

A ZIP with both interfaces (webview-ui\hariiro\ beside Hariiro\): the installer first asks which one
(-Interface: not asked; -Yes: the one already installed, else the Web UI) and installs only that one and
its components. The other one, when installed before, stays. For the Web UI, step 4 copies
webview-ui\hariiro\ to <profile>\webview-ui\hariiro (an existing one is first copied to
.hariiro.backup-<time>; pictures added to it stay).

Lyrics, with either interface: OpenLyrics is one of the components, and each lyric component (OpenLyrics,
ESLyric) that has no settings yet gets the ones in .\defaults\: OpenLyrics then finds lyrics online. Where OpenLyrics or ESLyric has settings already that differ from the
recommended ones, it asks once, for each, whether to replace them (-LyricSettings: not asked; -Yes: kept).
The whole file is replaced, the old one is kept as <name>.backup-<time>: foobar2000 refuses a file with
single values changed ("Corrupted configuration file", it holds a checksum).
Hariiro-lyric-settings.txt, copied into the interface's folder, says how to set them by hand.
#>
param([string]$FoobarDir, [switch]$Yes, [switch]$NoStart, [switch]$ESLyric, [switch]$NoESLyric, [ValidateSet('', 'Web', 'Classic')][string]$Interface = '',
  [ValidateSet('', 'Change', 'Keep')][string]$LyricSettings = '')
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
$hasWeb = Test-Path (Join-Path $here 'webview-ui\hariiro\index.html')
$hasClassic = Test-Path (Join-Path $here 'Hariiro\main.txt')

function Find-Foobar {
  if ($FoobarDir) { return $FoobarDir }
  $p = Get-Process foobar2000 -ErrorAction SilentlyContinue | Where-Object { $_.Path } | Select-Object -First 1
  if ($p) { return Split-Path -Parent $p.Path }
  foreach ($d in "$env:ProgramFiles\foobar2000", "${env:ProgramFiles(x86)}\foobar2000", "$env:LOCALAPPDATA\Programs\foobar2000") {
    if ($d -and (Test-Path (Join-Path $d 'foobar2000.exe'))) { return $d }
  }
  return $null
}
# A backup name that does not exist yet (two runs in the same second used to collide).
function New-BackupPath([string]$path) {
  $base = "$path.backup-$(Get-Date -Format yyyyMMdd-HHmmss)"
  $candidate = $base; $n = 2
  while (Test-Path $candidate) { $candidate = "$base-$n"; $n++ }
  return $candidate
}
# Windows' display language. Get-UICulture says en-US when the console uses another code page (UTF-8), so ask Windows itself.
function Get-DisplayLanguage {
  try {
    $k = Add-Type -PassThru -Namespace Hariiro -Name Kernel -MemberDefinition '[DllImport("kernel32.dll")] public static extern ushort GetUserDefaultUILanguage();'
    return (New-Object System.Globalization.CultureInfo ([int]$k::GetUserDefaultUILanguage())).Name
  } catch { return (Get-UICulture).Name }
}
function Confirm-Step([string]$question) {
  if ($Yes) { return $true }
  return (Read-Host "$question [y/N]") -match '^(y|yes)$'
}

# Microsoft's WebView2 Runtime, which draws the Web UI. HARIIRO_WEBVIEW2 (0 or 1) replaces the check in the offline tests.
function Test-WebView2 {
  if ($env:HARIIRO_WEBVIEW2) { return $env:HARIIRO_WEBVIEW2 -eq '1' }
  foreach ($k in 'HKLM:\SOFTWARE\WOW6432Node', 'HKLM:\SOFTWARE', 'HKCU:\Software') {
    $pv = (Get-ItemProperty "$k\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" -ErrorAction SilentlyContinue).pv
    if ($pv -and $pv -ne '0.0.0.0') { return $true }
  }
  return $false
}
# Which interface, from a ZIP with both: $true = Web UI.
function Select-Web {
  if (-not $hasWeb) { return $false }
  if (-not $hasClassic) { return $true }
  if ($Interface) { return $Interface -eq 'Web' }
  $runtime = Test-WebView2
  if ($Yes) {
    if (Test-Path (Join-Path $profileDir 'webview-ui\hariiro\index.html')) { return $true }
    return $runtime -and -not (Test-Path (Join-Path $profileDir 'foo_ui_panels-skins\Hariiro\main.txt'))
  }
  $default = if ($runtime) { '1' } else { '2' }
  $lang = (Get-UICulture).Name
  $text = if ($lang -like 'zh*') { @(
    '选择 Hariiro 的界面（以后重新运行安装程序可以换另一种）：'
    ''
    '  1  Web UI（推荐，测试版）'
    '     + 播放时 CPU 占用约为经典版的三分之一，长列表滚动流畅得多'
    '     - 内存多约 35 MB，长时间播放会再增加；不能把歌曲拖到其他程序'
    '  2  经典皮肤（Panels UI，稳定版）'
    ''
    '  两者都自带 OpenLyrics，自动上网查找歌词（发送歌手、专辑和歌名）。'
    '  两者共用播放列表和收藏；颜色、壁纸等外观设置要在 Web UI 里重新选择。'
    '没有找到 Microsoft WebView2 Runtime，Web UI 需要它，所以默认选经典皮肤。'
    '输入 1 或 2，直接回车选') } elseif ($lang -like 'ja*') { @(
    'Hariiro の画面を選んでください（後でインストーラーをもう一度実行すれば変更できます）：'
    ''
    '  1  Web UI（おすすめ、ベータ版）'
    '     + 再生中の CPU 使用率がクラシックの約 3 分の 1、長いリストのスクロールもなめらか'
    '     - メモリが約 35 MB 多く、長時間の再生でさらに増加。曲をほかのプログラムへドラッグ不可'
    '  2  クラシック（Panels UI スキン、安定版）'
    ''
    '  どちらも OpenLyrics 付きで、歌詞を自動でオンライン検索します（アーティスト、アルバム、曲名を送信）。'
    '  プレイリストとお気に入りは共通です。色や壁紙などの外観は Web UI で選び直します。'
    'Microsoft WebView2 Runtime が見つかりません。Web UI に必要なため、クラシックを既定にします。'
    '1 か 2 を入力、Enter だけなら') } else { @(
    'Which Hariiro interface? (Run the installer again later to get the other one.)'
    ''
    '  1  Web UI (recommended, beta)'
    '     + about a third of the CPU load of the classic skin while playing, much smoother long lists'
    '     - about 35 MB more memory, growing in long sessions; no dragging of tracks into other'
    '       programs'
    '  2  Classic skin (Panels UI, stable)'
    ''
    '  Both include OpenLyrics, which finds lyrics online by itself (sends artist, album and title).'
    '  Both share playlists and favourites; colours, wallpaper and other looks are chosen anew in the Web UI.'
    "Microsoft's WebView2 Runtime was not found. The Web UI needs it, so the classic skin is the default."
    '1 or 2, Enter for') }
  $n = $text.Count
  Write-Host ''
  $text[0..($n - 3)] | ForEach-Object { Write-Host $_ }
  if (-not $runtime) { Write-Host $text[$n - 2] }
  while ($true) {
    $a = ([string](Read-Host "$($text[$n - 1]) $default")).Trim()
    if (-not $a) { $a = $default }
    if ($a -eq '1') { return $true }
    if ($a -eq '2') { return $false }
  }
}

# Whether a lyric component's settings file has other values than the recommended ones; a file that is not
# understood counts as none. Only read, see above.
function Test-LyricsDiffer([string]$name, [byte[]]$bytes) {
  $latin = [System.Text.Encoding]::GetEncoding(28591) # one character per byte
  $text = $latin.GetString($bytes)
  if ($name -eq 'foo_openlyrics') {
    # GUID, size 4, value (names: OpenLyrics' src/config/ui_preferences_*.cpp).
    $want = [ordered]@{
      '3d29b9eb-4454-4798-9b33-4bb5bf444a7f' = 1 # search without a visible panel
      'f25be2d9-4442-4602-a0f1-810d8eab6a02' = 2 # autosave: only synced lyrics
      'df39b51c-ec55-41aa-93d3-32b6c05d4fcc' = 1 # save to text file
      'cf49878d-e2ea-4682-980b-8fc1f380467b' = 1 # in foobar2000's configuration directory
    }
    $differ = $false
    foreach ($id in $want.Keys) {
      $at = $text.IndexOf($latin.GetString(([guid]$id).ToByteArray() + [byte[]](4, 0, 0, 0)), [StringComparison]::Ordinal)
      if ($at -lt 0 -or $at + 24 -gt $bytes.Length) { return $false }
      if ([BitConverter]::ToInt32($bytes, $at + 20) -ne $want[$id]) { $differ = $true }
    }
    return $differ
  }
  # A lyric source: ticked (0 or 1), then its id. Wanted: online ones off, Local File on; Tags and associations: any.
  $local = '8D9F9578-CE52-46C5-BEFC-505B5CBBDAB3'
  $any = 'D74A0EEF-FA49-41CD-9049-EC237085F277', '376B7154-C21D-45E8-B6F2-06ED94CBCACF'
  foreach ($m in [regex]::Matches($text, '\x28\x08([\x00\x01])\x12\x24([0-9A-Fa-f]{8}(?:-[0-9A-Fa-f]{4}){3}-[0-9A-Fa-f]{12})')) {
    $id = $m.Groups[2].Value
    if ($any -notcontains $id -and $bytes[$m.Groups[1].Index] -ne [int]($id -eq $local)) { return $true }
  }
  return $false
}
function Confirm-LyricSettings([string]$name) {
  $title = $lyricNames[$name]
  $ol = $name -eq 'foo_openlyrics'
  $lang = (Get-UICulture).Name
  $text = if ($lang -like 'zh*') { @(
    "$title 已有你自己的设置，和 Hariiro 推荐的不同。推荐设置："
    $(if ($ol) { '  换歌时自动上网查找歌词（发送歌手、专辑和歌名），把带时间轴的歌词存到 foobar2000 的 lyrics 文件夹' } else { '  只读取已保存的歌词并显示桌面歌词，关闭它自己的在线来源' })
    "使用推荐设置会替换 $title 的全部设置，包括它自己的字体和颜色；旧设置文件会备份。"
    '想保留现有设置就直接回车，之后可以照说明文件只改需要的几项。'
    "替换 $title 的设置吗？") } elseif ($lang -like 'ja*') { @(
    "$title にはすでに設定があり、Hariiro のおすすめと異なります。おすすめの設定："
    $(if ($ol) { '  曲が変わると歌詞を自動でオンライン検索（アーティスト、アルバム、曲名を送信）、同期歌詞を foobar2000 の lyrics フォルダーに保存' } else { '  保存済みの歌詞を読んでデスクトップ歌詞を表示するだけ。自身のオンライン検索は無効' })
    "おすすめにすると、$title 自身のフォントや色も含めて設定がすべて置き換わります。古い設定ファイルは残します。"
    '今の設定を残すなら Enter だけ。後で説明ファイルを見て、必要な項目だけ変更できます。'
    "$title の設定を置き換えますか？") } else { @(
    "$title has settings of your own that differ from Hariiro's recommended ones. Recommended:"
    $(if ($ol) { "  finds lyrics online when a track starts (sends artist, album and title), saves synced ones in foobar2000's lyrics folder" } else { '  only reads the saved lyrics and shows its desktop lyrics; its own online sources are off' })
    "This replaces all settings of $title, its own fonts and colours too; the old settings file is kept."
    'To keep yours just press Enter; a text file says how to change only what is needed later.'
    "Replace the settings of $title?") }
  Write-Host ''
  $text[0..($text.Count - 2)] | ForEach-Object { Write-Host $_ }
  return (Read-Host "$($text[-1]) [y/N]") -match '^(y|yes)$'
}

if (-not $hasWeb -and -not $hasClassic) {
  throw "Hariiro\main.txt not found next to this script. Extract the whole ZIP first, then run the installer from the extracted folder."
}
$dir = Find-Foobar
if (-not $dir -or -not (Test-Path (Join-Path $dir 'foobar2000.exe'))) {
  throw 'foobar2000 not found. Start foobar2000 and run the installer again, or pass -FoobarDir "<folder with foobar2000.exe>".'
}
$exe = Join-Path $dir 'foobar2000.exe'
$portable = Test-Path (Join-Path $dir 'portable_mode_enabled')
$profileDir = if ($portable) { Join-Path $dir 'profile' } else { Join-Path $env:APPDATA 'foobar2000-v2' }
"foobar2000: $dir ($(if ($portable) { 'portable' } else { 'installed' }))"
"profile:    $profileDir"
$web = Select-Web
$source = Join-Path $here $(if ($web) { 'webview-ui\hariiro' } else { 'Hariiro' })
if ($hasWeb -and $hasClassic) { "interface:  $(if ($web) { 'Web UI' } else { 'classic skin (Panels UI)' })" }

# ESLyric (optional): decided before foobar2000 is closed, downloaded after.
$compDst = Join-Path $profileDir 'user-components-x64'
$eslDll = Join-Path (Join-Path $compDst 'foo_uie_eslyric') 'foo_uie_eslyric.dll'
$getESLyric = $false
if ((Test-Path $eslDll) -or (Test-Path (Join-Path (Join-Path $dir 'components') 'foo_uie_eslyric.dll'))) {
  if (-not $NoESLyric) { 'ESLyric: installed, kept' }
} elseif ($ESLyric) {
  $getESLyric = $true
} elseif (-not $NoESLyric) {
  if ($Yes) {
    'ESLyric (optional): not installed; to add it, run the installer again with -ESLyric.'
  } else {
    $eslQuestion = 'ESLyric (optional: lyric search and download, desktop lyrics) is not installed. It is a separate component by another author, not part of Hariiro. Download it now from its official release page github.com/ESLyric/release?'
    $getESLyric = (Read-Host "$eslQuestion [y/N]") -match '^(y|yes)$'
  }
}

# Lyric settings of the user's own: asked now, replaced when foobar2000 is closed (it writes them on exit).
$lyricNames = [ordered]@{ foo_openlyrics = 'OpenLyrics'; foo_uie_eslyric = 'ESLyric' }
$cfgDir = Join-Path $profileDir 'configuration'
$defaults = Join-Path $here 'defaults'
$lyricNote = 'Hariiro-lyric-settings.txt'
$replaceLyrics = @{}
$asked = @('webview-ui\hariiro', 'foo_ui_panels-skins\Hariiro' | Where-Object { Test-Path (Join-Path $profileDir "$_\$lyricNote") })
$ask = -not $LyricSettings -and -not $Yes -and -not $asked
foreach ($name in $lyricNames.Keys) {
  $file = Join-Path $cfgDir "$name.dll.cfg"
  if (-not (Test-Path $file) -or -not (Test-Path (Join-Path $defaults "$name.dll.cfg"))) { continue }
  $differ = Test-LyricsDiffer $name ([System.IO.File]::ReadAllBytes($file))
  $replaceLyrics[$name] = $differ -and ($LyricSettings -eq 'Change' -or ($ask -and (Confirm-LyricSettings $name)))
}

$running = @(Get-Process foobar2000 -ErrorAction SilentlyContinue | Where-Object { $_.Path -and ((Split-Path -Parent $_.Path) -eq $dir) })
if ($running) {
  if (-not (Confirm-Step 'foobar2000 is running and has to close (playback stops). Close it now?')) { 'Cancelled, nothing changed.'; exit 1 }
  # foobar2000.exe /exit: with ESLyric's desktop lyrics open, the process's main window can be that window.
  foreach ($p in $running) {
    Start-Process -FilePath $p.Path -ArgumentList '/exit'
    if (-not $p.WaitForExit(15000)) { $null = $p.CloseMainWindow(); if (-not $p.WaitForExit(15000)) { throw 'foobar2000 did not close within 30 s; nothing changed.' } }
  }
}

# Components: the ones foobar2000 does not have yet, or has in an older version.
# These DLLs carry no file version; the version is read from the DLL's text: the highest x.y.z with
# the bundled version's major number (other x.y.z in the file belong to libraries and are lower).
function Get-DllVersion([string]$dll, [version]$like) {
  $text = [System.Text.Encoding]::ASCII.GetString([System.IO.File]::ReadAllBytes($dll))
  $found = [regex]::Matches($text, '(?<![\d.])\d+\.\d+\.\d+(?![\d.])') | ForEach-Object { [version]$_.Value } |
    Where-Object { $_.Major -eq $like.Major } | Sort-Object -Descending | Select-Object -First 1
  return $found
}
$newComponents = 0
# foobar2000 asks for the interface only when a new module appears; JS Panel has the Web UI since 1.16.
$jsDll = Join-Path (Join-Path $compDst 'foo_js_panel') 'foo_js_panel.dll'
$jsBefore = if (Test-Path $jsDll) { Get-DllVersion $jsDll ([version]'1.16.0') } else { $null }
$knowsWeb = $jsBefore -and $jsBefore -ge [version]'1.16.0'
$compSrc = Join-Path $here 'components'
if (Test-Path $compSrc) {
  # Only what the chosen interface uses.
  foreach ($c in Get-ChildItem $compSrc -Directory | Where-Object { -not $web -or $_.Name -ne 'foo_ui_panels' }) {
    $target = Join-Path $compDst $c.Name
    $dll = Join-Path $target "$($c.Name).dll"
    $versionFile = Join-Path $c.FullName 'VERSION.txt'
    $bundled = if (Test-Path $versionFile) { [version](Get-Content $versionFile -TotalCount 1).Trim() } else { $null }
    if (Test-Path $dll) {
      # A version of two numbers (OpenLyrics) cannot be told from those of libraries in the DLL: kept.
      if ($bundled -and $bundled.Build -lt 0) { "component $($c.Name): already installed, kept"; continue }
      $installed = if ($bundled) { Get-DllVersion $dll $bundled } else { $null }
      if (-not $bundled -or ($installed -and $installed -ge $bundled)) { "component $($c.Name): $(if ($installed) { $installed } else { 'already' }) installed, kept"; continue }
      $backup = New-BackupPath $dll
      Copy-Item $dll $backup
      Copy-Item (Join-Path $c.FullName "$($c.Name).dll") $target -Force
      "component $($c.Name): updated $(if ($installed) { $installed } else { '(unknown version)' }) -> $bundled (old DLL kept as $(Split-Path -Leaf $backup))"
      $newComponents++
      continue
    }
    $null = New-Item -ItemType Directory -Force $target
    Copy-Item (Join-Path $c.FullName "$($c.Name).dll") $target -Force
    "component $($c.Name): $bundled installed"
    if ($c.Name -eq 'foo_openlyrics') {
      'lyrics:     OpenLyrics finds lyrics online when a track starts (sends artist, album and title).'
      '            To turn it off: Preferences > Tools > OpenLyrics > Searching.'
    } else { $newComponents++ } # a user interface module
  }
}

# ESLyric: the official release's .fb2k-component, only its 64-bit DLL. HARIIRO_ESLYRIC_RELEASE
# replaces the release address in the offline tests.
function Install-ESLyric {
  $api = if ($env:HARIIRO_ESLYRIC_RELEASE) { $env:HARIIRO_ESLYRIC_RELEASE } else { 'https://api.github.com/repos/ESLyric/release/releases/latest' }
  $tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('hariiro-eslyric-' + [guid]::NewGuid().ToString('N'))
  try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $wc = New-Object System.Net.WebClient
    $wc.Encoding = [System.Text.Encoding]::UTF8
    $wc.Headers['User-Agent'] = 'Hariiro-installer'
    $rel = $wc.DownloadString($api) | ConvertFrom-Json
    $asset = @($rel.assets | Where-Object { $_.name -match '^foo_uie_eslyric_[\d.]+\.fb2k-component$' }) | Select-Object -First 1
    if (-not $asset) { throw 'the latest release has no .fb2k-component file' }
    $url = [string]$asset.browser_download_url
    if (-not $env:HARIIRO_ESLYRIC_RELEASE -and -not $url.StartsWith('https://github.com/ESLyric/release/releases/download/')) { throw "unexpected download address $url" }
    $null = New-Item -ItemType Directory -Force $tmp
    $file = Join-Path $tmp $asset.name
    $wc.Headers['User-Agent'] = 'Hariiro-installer'
    $wc.DownloadFile($url, $file)
    # GitHub lists a SHA-256 for each release file; without one, HTTPS from github.com is relied on.
    if ([string]$asset.digest -match '^sha256:([0-9a-fA-F]{64})$') {
      if ((Get-FileHash $file -Algorithm SHA256).Hash -ne $Matches[1].ToUpper()) { throw 'the download does not match the checksum GitHub lists' }
    }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $zip = [System.IO.Compression.ZipFile]::OpenRead($file)
    try {
      $entry = $zip.Entries | Where-Object { $_.FullName -eq 'x64/foo_uie_eslyric.dll' } | Select-Object -First 1
      if (-not $entry) { throw 'the component file has no 64-bit DLL (x64/foo_uie_eslyric.dll)' }
      $null = New-Item -ItemType Directory -Force (Split-Path -Parent $eslDll)
      [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $eslDll, $true)
    } finally { $zip.Dispose() }
    "component foo_uie_eslyric: ESLyric $($rel.tag_name) installed (downloaded from github.com/ESLyric/release)"
  } catch {
    "ESLyric was not installed: $($_.Exception.Message). Hariiro works without it; ESLyric can be installed later from github.com/ESLyric/release."
  } finally {
    Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
  }
}
if ($getESLyric) { Install-ESLyric }

# Lyric settings for a component that has none yet.
if (Test-Path $defaults) {
  foreach ($f in Get-ChildItem $defaults -Filter '*.dll.cfg') {
    $name = $f.Name -replace '\.dll\.cfg$', ''
    $to = Join-Path $cfgDir $f.Name
    if ((Test-Path (Join-Path (Join-Path $compDst $name) "$name.dll")) -and -not (Test-Path $to)) {
      $null = New-Item -ItemType Directory -Force $cfgDir
      Copy-Item $f.FullName $to
      "settings:   defaults for $name"
    }
  }
}

# Those the user has: replaced only after a yes.
foreach ($name in @($lyricNames.Keys | Where-Object { $replaceLyrics.ContainsKey($_) })) {
  if (-not $replaceLyrics[$name]) { "settings:   $($lyricNames[$name]): kept"; continue }
  $file = Join-Path $cfgDir "$name.dll.cfg"
  $backup = New-BackupPath $file
  Copy-Item $file $backup
  Copy-Item (Join-Path $defaults "$name.dll.cfg") $file -Force
  "settings:   $($lyricNames[$name]): recommended ones (old file kept as $(Split-Path -Leaf $backup))"
}

# Skin.
$skin = if ($web) { Join-Path (Join-Path $profileDir 'webview-ui') 'hariiro' } else { Join-Path (Join-Path $profileDir 'foo_ui_panels-skins') 'Hariiro' }
$fresh = -not (Test-Path (Join-Path $skin $(if ($web) { 'index.html' } else { 'main.txt' })))
if (Test-Path $skin) {
  # JS Panel offers every folder in webview-ui as a template, but not one whose name starts with a dot.
  $backup = New-BackupPath $(if ($web) { Join-Path (Split-Path -Parent $skin) '.hariiro' } else { $skin })
  Copy-Item $skin $backup -Recurse
  "existing skin copied to $backup"
}
$null = New-Item -ItemType Directory -Force $skin
Copy-Item (Join-Path $source '*') $skin -Recurse -Force
if (Test-Path (Join-Path $here $lyricNote)) {
  Copy-Item (Join-Path $here $lyricNote) $skin -Force
  "lyrics:     recommended settings: $(Join-Path $skin $lyricNote)"
}
if (-not $web) {
  # The skin's scripts cannot read Windows' display language ("Follow system"): noted in its ini, just copied.
  [System.IO.File]::AppendAllText((Join-Path $skin 'foo_ui_panels.ini'), "`r`n# Windows' display language, noted by the installer.`r`npvar.once.hariiro.language.system = $(Get-DisplayLanguage)`r`n")
}
"skin:       $skin"

''
$openPreferences = $false
if ($web -and $fresh -and $knowsWeb) {
  $openPreferences = $true
  'Last step: foobar2000 now opens Preferences > Display. At "User interface module" choose "Web UI (JS Panel)",'
  'click OK and let foobar2000 restart. (File > Preferences > Display, if another page is shown.)'
  'Back to the interface you had before: the same setting.'
} elseif ($web -and $fresh) {
  'On the next start of foobar2000, "New user interface module(s) found": choose "Web UI (JS Panel)" and click OK.'
  'If it is not asked: File > Preferences > Display > User interface module > "Web UI (JS Panel)".'
  'Back to the interface you had before: the same setting.'
} elseif ($web) {
  'Hariiro Web UI updated. If foobar2000 shows another interface: File > Preferences > Display > User interface module > "Web UI (JS Panel)".'
} elseif ($fresh) {
  'On the first start of foobar2000:'
  '  1. "New user interface module(s) found": choose "Panels UI (reborn)" and click OK.'
  '  2. Panels UI opens its own layout wizard: click its Close button.'
  '  3. Menu View > Panels UI > Skins: choose "Hariiro".'
} elseif ($newComponents) {
  'Hariiro updated. On the next start of foobar2000 (new components):'
  '  "New user interface module(s) found": keep "Panels UI (reborn)" selected and click OK.'
} else {
  'Hariiro updated. If foobar2000 does not show it, choose it in View > Panels UI > Skins.'
}
if (-not $web -and (Test-Path (Join-Path $profileDir 'webview-ui\hariiro\index.html'))) {
  'From the Web UI to this skin: File > Preferences > Display > User interface module > "Panels UI (reborn)".'
}
if (-not $NoStart) {
  if ($openPreferences) { Start-Process $exe -ArgumentList '/command:Preferences' } else { Start-Process $exe }
  'foobar2000 started.'
}
