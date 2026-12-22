$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
$logDir = Join-Path (Split-Path -Parent $PSScriptRoot) 'logs'
$marker = '=== PET_SESSION_START'
$files = @('gsv.log', 'tts.log') | ForEach-Object { Join-Path $logDir $_ }
$offsets = @{}
$pending = @{}
$utf8Strict = [System.Text.Encoding]::GetEncoding(65001, [System.Text.EncoderFallback]::ExceptionFallback, [System.Text.DecoderFallback]::ExceptionFallback)
$gbk = [System.Text.Encoding]::GetEncoding(936)
$latin1 = [System.Text.Encoding]::GetEncoding(28591)

function Decode-LogLine([byte[]]$buf, [int]$start, [int]$count) {
  while ($count -gt 0 -and $buf[$start + $count - 1] -eq 13) { $count-- }
  if ($count -le 0) { return '' }
  try { return $utf8Strict.GetString($buf, $start, $count) }
  catch { return $gbk.GetString($buf, $start, $count) }
}

function Read-SharedBytes([string]$path, [int]$offset) {
  if (-not (Test-Path -LiteralPath $path)) { return $null }
  $fs = [System.IO.File]::Open($path, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
  try {
    $len = [int]$fs.Length
    if ($len -le $offset) { return $null }
    [void]$fs.Seek($offset, [System.IO.SeekOrigin]::Begin)
    $count = $len - $offset
    $buf = New-Object byte[] $count
    $read = 0
    while ($read -lt $count) {
      $n = $fs.Read($buf, $read, $count - $read)
      if ($n -le 0) { break }
      $read += $n
    }
    if ($read -le 0) { return $null }
    return [pscustomobject]@{ Bytes = $buf; Length = $read }
  } finally { $fs.Dispose() }
}

function Find-SessionStart([byte[]]$buf, [int]$len) {
  if ($len -le 0) { return 0 }
  $text = $latin1.GetString($buf, 0, $len)
  $idx = $text.LastIndexOf($marker)
  if ($idx -ge 0) { return $text.LastIndexOf("`n", $idx) + 1 }
  # 兼容缺少启动标记的旧日志；重启桌宠后改为显示本次启动起的完整日志。
  $pos = $len
  for ($k = 0; $k -lt 40; $k++) {
    if ($pos -le 0) { return 0 }
    $nl = $text.LastIndexOf("`n", $pos - 1)
    if ($nl -lt 0) { return 0 }
    $pos = $nl
  }
  return $pos + 1
}

foreach ($file in $files) {
  $pending[$file] = [byte[]]@()
  $offsets[$file] = 0
  try { $info = Read-SharedBytes $file 0 } catch { $info = $null }
  if ($null -eq $info) { continue }
  $buf = $info.Bytes
  $len = $info.Length
  $offsets[$file] = $len
  $pos = Find-SessionStart $buf $len
  while ($pos -lt $len) {
    $nl = [Array]::IndexOf($buf, [byte]10, $pos)
    $end = if ($nl -ge 0) { $nl } else { $len }
    [Console]::Out.WriteLine((Decode-LogLine $buf $pos ($end - $pos)))
    $pos = if ($nl -ge 0) { $nl + 1 } else { $len }
  }
}

while ($true) {
  foreach ($file in $files) {
    try { $info = Read-SharedBytes $file $offsets[$file] } catch { continue }
    if ($null -eq $info) { continue }
    $chunk = $info.Bytes
    $chunkLen = $info.Length
    $offsets[$file] += $chunkLen
    $prev = $pending[$file]
    $data = New-Object byte[] ($prev.Length + $chunkLen)
    if ($prev.Length -gt 0) { [Array]::Copy($prev, 0, $data, 0, $prev.Length) }
    [Array]::Copy($chunk, 0, $data, $prev.Length, $chunkLen)
    $pos = 0
    while ($true) {
      $nl = [Array]::IndexOf($data, [byte]10, $pos)
      if ($nl -lt 0) { break }
      [Console]::Out.WriteLine((Decode-LogLine $data $pos ($nl - $pos)))
      $pos = $nl + 1
    }
    if ($pos -lt $data.Length) {
      $rem = New-Object byte[] ($data.Length - $pos)
      [Array]::Copy($data, $pos, $rem, 0, $rem.Length)
      $pending[$file] = $rem
    } else {
      $pending[$file] = [byte[]]@()
    }
  }
  Start-Sleep -Milliseconds 200
}