<#
Hariiro installer. Shipped at the top of the Hariiro ZIP, next to the Hariiro\ skin folder.
Double-click Install-Hariiro.cmd, or run:
  powershell -NoProfile -ExecutionPolicy Bypass -File Install-Hariiro.ps1 [-FoobarDir <folder with foobar2000.exe>] [-Yes] [-NoStart]
                                                                          [-ESLyric | -NoESLyric]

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
#>
param([string]$FoobarDir, [switch]$Yes, [switch]$NoStart, [switch]$ESLyric, [switch]$NoESLyric)
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
$source = Join-Path $here 'Hariiro'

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

if (-not (Test-Path (Join-Path $source 'main.txt'))) {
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
$compSrc = Join-Path $here 'components'
if (Test-Path $compSrc) {
  foreach ($c in Get-ChildItem $compSrc -Directory) {
    $target = Join-Path $compDst $c.Name
    $dll = Join-Path $target "$($c.Name).dll"
    $versionFile = Join-Path $c.FullName 'VERSION.txt'
    $bundled = if (Test-Path $versionFile) { [version](Get-Content $versionFile -TotalCount 1).Trim() } else { $null }
    if (Test-Path $dll) {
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

# Skin.
$skin = Join-Path (Join-Path $profileDir 'foo_ui_panels-skins') 'Hariiro'
$fresh = -not (Test-Path (Join-Path $skin 'main.txt'))
if (Test-Path $skin) {
  $backup = New-BackupPath $skin
  Copy-Item $skin $backup -Recurse
  "existing skin copied to $backup"
}
$null = New-Item -ItemType Directory -Force $skin
Copy-Item (Join-Path $source '*') $skin -Recurse -Force
"skin:       $skin"

''
if ($fresh) {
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
if (-not $NoStart) { Start-Process $exe; 'foobar2000 started.' }
