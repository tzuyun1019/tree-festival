# 簡易靜態檔案伺服器（示範預覽用，無需安裝 Node/Python）
# 用法: powershell -ExecutionPolicy Bypass -File serve.ps1 [port]
# 繫結所有網路介面，因此同一個 Wi-Fi 的手機也能連進來
param([int]$Port = 8123)

$root = $PSScriptRoot
$mime = @{
  '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'
  '.js'='text/javascript; charset=utf-8'; '.png'='image/png'
  '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.svg'='image/svg+xml'
  '.json'='application/json'; '.woff2'='font/woff2'; '.ico'='image/x-icon'
}

try {
  $listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $Port)
  $listener.Start()
} catch {
  Write-Host "無法啟動伺服器（連接埠 $Port 可能已被占用）：$($_.Exception.Message)" -ForegroundColor Red
  exit 1
}

# 列出可用網址
$ips = Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } |
  Select-Object -ExpandProperty IPAddress
Write-Host ""
Write-Host "  校慶生命樹 預覽伺服器已啟動" -ForegroundColor Green
Write-Host ""
Write-Host "  本機："
Write-Host "    http://localhost:$Port/index.html"
Write-Host "    http://localhost:$Port/screen.html"
foreach ($ip in $ips) {
  Write-Host "  手機（同一個 Wi-Fi）："
  Write-Host "    http://${ip}:$Port/index.html"
}
Write-Host ""
Write-Host "  按 Ctrl+C 或關閉視窗即可停止" -ForegroundColor DarkGray
Write-Host ""

while ($true) {
  $client = $null
  try {
    $client = $listener.AcceptTcpClient()
    $client.ReceiveTimeout = 5000
    $client.SendTimeout = 20000
    $stream = $client.GetStream()
    $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII)

    $requestLine = $reader.ReadLine()
    if (-not $requestLine) { $client.Close(); continue }
    # 讀完標頭（GET 無 body）
    while ($true) { $line = $reader.ReadLine(); if ([string]::IsNullOrEmpty($line)) { break } }

    $parts = $requestLine -split ' '
    $rawPath = if ($parts.Length -ge 2) { $parts[1] } else { '/' }
    $rawPath = ($rawPath -split '\?')[0]            # 去掉查詢字串
    $rawPath = [System.Uri]::UnescapeDataString($rawPath)
    if ($rawPath -eq '/') { $rawPath = '/index.html' }

    $file = Join-Path $root ($rawPath -replace '/', '\')
    $ok = $false
    try {
      $full = [System.IO.Path]::GetFullPath($file)
      $ok = $full.StartsWith($root) -and (Test-Path -LiteralPath $full -PathType Leaf)
    } catch { $ok = $false }

    if ($ok) {
      $bytes = [System.IO.File]::ReadAllBytes($full)
      $ext = [System.IO.Path]::GetExtension($full).ToLower()
      $ct = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
      $head = "HTTP/1.1 200 OK`r`nContent-Type: $ct`r`nContent-Length: $($bytes.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n"
    } else {
      $bytes = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
      $head = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($bytes.Length)`r`nConnection: close`r`n`r`n"
    }

    $hb = [System.Text.Encoding]::ASCII.GetBytes($head)
    $stream.Write($hb, 0, $hb.Length)
    $stream.Write($bytes, 0, $bytes.Length)
    $stream.Flush()
  } catch {
    # 單一連線失敗不影響伺服器繼續服務
  } finally {
    if ($client) { try { $client.Close() } catch {} }
  }
}
