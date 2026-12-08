$root = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $root) { $root = (Get-Location).Path }
$port = 8091
$prefix = "http://127.0.0.1:$port/"

$mime = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.json' = 'application/json'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.gif'  = 'image/gif'
  '.svg'  = 'image/svg+xml'
  '.ico'  = 'image/x-icon'
  '.webp' = 'image/webp'
  '.woff' = 'font/woff'
  '.woff2'= 'font/woff2'
  '.ttf'  = 'font/ttf'
  '.txt'  = 'text/plain'
  '.xml'  = 'application/xml'
  '.map'  = 'application/json'
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)

try {
  $listener.Start()
} catch {
  Write-Host "Port $port busy hai. Pehle wala server band karo, phir dubara try karo."
  Write-Host $_.Exception.Message
  exit 1
}

Write-Host "Serving: $root"
Write-Host "Open:    $prefix"
Write-Host "Is window ko open rehne do. Band karne ke liye Ctrl+C."
Start-Process $prefix

while ($listener.IsListening) {
  $context = $listener.GetContext()
  $request = $context.Request
  $response = $context.Response

  try {
    $rel = [Uri]::UnescapeDataString($request.Url.AbsolutePath.TrimStart('/'))
    if ([string]::IsNullOrWhiteSpace($rel)) { $rel = 'index.html' }

    $path = Join-Path $root ($rel -replace '/', [IO.Path]::DirectorySeparatorChar)

    if ((Test-Path -LiteralPath $path) -and (Get-Item -LiteralPath $path).PSIsContainer) {
      $path = Join-Path $path 'index.html'
    }

    if (-not (Test-Path -LiteralPath $path)) {
      $response.StatusCode = 404
      $buf = [Text.Encoding]::UTF8.GetBytes("404 Not Found: $rel")
      $response.ContentType = 'text/plain; charset=utf-8'
      $response.OutputStream.Write($buf, 0, $buf.Length)
    } else {
      $bytes = [IO.File]::ReadAllBytes($path)
      $ext = [IO.Path]::GetExtension($path).ToLowerInvariant()
      if ($mime.ContainsKey($ext)) {
        $response.ContentType = $mime[$ext]
      } else {
        $response.ContentType = 'application/octet-stream'
      }
      $response.ContentLength64 = $bytes.Length
      $response.OutputStream.Write($bytes, 0, $bytes.Length)
    }
  } catch {
    $response.StatusCode = 500
  }

  try { $response.OutputStream.Close() } catch {}
}
