<#
Hariiro installer. Shipped at the top of the Hariiro ZIP, next to the Hariiro\ skin folder.
Double-click Install-Hariiro.cmd, or run:
  powershell -NoProfile -ExecutionPolicy Bypass -File Install-Hariiro.ps1 [-FoobarDir <folder with foobar2000.exe>] [-Yes] [-NoStart]
                                                                          [-ESLyric | -NoESLyric] [-Interface Web|Classic]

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
     copied to Hariiro.backup-<time>);
  5. starts foobar2000 and says what to choose on its first start.
It never edits foobar2000's configuration or playlists.

A ZIP with both interfaces (webview-ui\hariiro\ beside Hariiro\): the installer first asks which one
(-Interface: not asked; -Yes: the one already installed, else the Web UI) and installs only that one and
its components. The other one, when installed before, stays. For the Web UI, step 4 copies
webview-ui\hariiro\ to <profile>\webview-ui\hariiro (an existing one is first copied to
.hariiro.backup-<time>; pictures added to it stay), and each lyric component that has no settings yet
gets the ones in .\defaults\.
#>
param([string]$FoobarDir, [switch]$Yes, [switch]$NoStart, [switch]$ESLyric, [switch]$NoESLyric, [ValidateSet('', 'Web', 'Classic')][string]$Interface = '')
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
    '     + 自带 OpenLyrics，自动上网查找歌词（发送歌手、专辑和歌名）'
    '     - 内存多约 35 MB，长时间播放会再增加；不能把歌曲拖到其他程序'
    '  2  经典皮肤（Panels UI，稳定版）'
    ''
    '  两者共用播放列表和收藏；颜色、壁纸等外观设置要在 Web UI 里重新选择。'
    '没有找到 Microsoft WebView2 Runtime，Web UI 需要它，所以默认选经典皮肤。'
    '输入 1 或 2，直接回车选') } elseif ($lang -like 'ja*') { @(
    'Hariiro の画面を選んでください（後でインストーラーをもう一度実行すれば変更できます）：'
    ''
    '  1  Web UI（おすすめ、ベータ版）'
    '     + 再生中の CPU 使用率がクラシックの約 3 分の 1、長いリストのスクロールもなめらか'
    '     + OpenLyrics 付きで、歌詞を自動でオンライン検索（アーティスト、アルバム、曲名を送信）'
    '     - メモリが約 35 MB 多く、長時間の再生でさらに増加。曲をほかのプログラムへドラッグ不可'
    '  2  クラシック（Panels UI スキン、安定版）'
    ''
    '  プレイリストとお気に入りは共通です。色や壁紙などの外観は Web UI で選び直します。'
    'Microsoft WebView2 Runtime が見つかりません。Web UI に必要なため、クラシックを既定にします。'
    '1 か 2 を入力、Enter だけなら') } else { @(
    'Which Hariiro interface? (Run the installer again later to get the other one.)'
    ''
    '  1  Web UI (recommended, beta)'
    '     + about a third of the CPU load of the classic skin while playing, much smoother long lists'
    '     + OpenLyrics included: finds lyrics online by itself (sends artist, album and title)'
    '     - about 35 MB more memory, growing in long sessions; no dragging of tracks into other'
    '       programs'
    '  2  Classic skin (Panels UI, stable)'
    ''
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
  $skip = if ($web) { 'foo_ui_panels' } else { 'foo_openlyrics' }
  foreach ($c in Get-ChildItem $compSrc -Directory | Where-Object { $_.Name -ne $skip }) {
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
    $newComponents++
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

# Web UI: lyric settings for a component that has none yet. Existing settings are never touched.
$defaults = Join-Path $here 'defaults'
if ($web -and (Test-Path $defaults)) {
  $cfgDir = Join-Path $profileDir 'configuration'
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
  '  2. Menu View > Panels UI > Skins (the last entry): choose "Hariiro".'
  '     (Panels UI first opens its own layout wizard; Hariiro replaces it.)'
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
