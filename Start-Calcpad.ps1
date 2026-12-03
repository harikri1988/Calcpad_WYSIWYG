param(
    [ValidateRange(1, 65535)]
    [int] $WebPort = 5174,
    [switch] $OpenBrowser,
    [switch] $AutoPort
)

$ErrorActionPreference = 'Stop'

$root = $PSScriptRoot
$dotnet = Join-Path $root '.dotnet\dotnet.exe'
$backend = Join-Path $root 'CalcpadCE\Calcpad.Web\backend'
$serverDll = Join-Path $backend 'bin\Wysiwyg-rich\Calcpad.Server.dll'
$web = Join-Path $root 'CalcpadCE\Calcpad.Web\frontend\calcpad-web'
$portFile = [IO.Path]::GetTempFileName()
$server = $null
$frontend = $null

try {
    if (-not (Test-Path $dotnet) -or -not (Test-Path $serverDll)) {
        throw 'The local .NET SDK or built Calcpad server is missing. See docs\local-testing.md.'
    }
    if (-not (Test-Path (Join-Path $web 'node_modules\.bin\vite.cmd'))) {
        throw 'The web dependencies are missing. See docs\local-testing.md.'
    }

    if ($AutoPort) {
        $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, $WebPort)
        try {
            $listener.Start()
        } catch [Net.Sockets.SocketException] {
            $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
            $listener.Start()
            $WebPort = $listener.LocalEndpoint.Port
        } finally {
            $listener.Stop()
        }
    }

    $env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
    $env:CALCPAD_DETACHED = '1'
    $env:CALCPAD_WYSIWYG_PICKER = '1'
    $arguments = @("`"$serverDll`"", '--port-file', "`"$portFile`"", '--parent-pid', "$PID")
    $server = Start-Process -FilePath $dotnet -ArgumentList $arguments -WorkingDirectory $backend -NoNewWindow -PassThru

    $url = $null
    for ($i = 0; $i -lt 100; $i++) {
        if ($server.HasExited) { throw "Calcpad server exited with code $($server.ExitCode)." }
        if (Test-Path $portFile) {
            $candidate = Get-Content $portFile -Raw
            if ($candidate -and $candidate.Trim() -match '^http://127\.0\.0\.1:\d+$') {
                $candidate = $candidate.Trim()
                try {
                    $health = Invoke-RestMethod "$candidate/api/calcpad/health" -TimeoutSec 2
                    if ($health.status -eq 'ok') { $url = $candidate; break }
                } catch {
                    Start-Sleep -Milliseconds 100
                }
            }
        }
        Start-Sleep -Milliseconds 100
    }
    if (-not $url) { throw 'Calcpad server did not become ready.' }

    Write-Host "Calcpad server: $url"
    Write-Host "WYSIWYG editor: http://127.0.0.1:$WebPort/wysiwyg.html"
    Write-Host "Standard editor: http://127.0.0.1:$WebPort/"
    Write-Host 'Press Ctrl+C to stop the editor and server.'
    $env:VITE_SERVER_URL = $url
    if ($OpenBrowser) {
        $node = (Get-Command node.exe -ErrorAction Stop).Source
        $vite = Join-Path $web 'node_modules\vite\bin\vite.js'
        $arguments = @("`"$vite`"", '--host', '127.0.0.1', '--port', "$WebPort", '--strictPort')
        $frontend = Start-Process -FilePath $node -ArgumentList $arguments -WorkingDirectory $web -NoNewWindow -PassThru
        $pageUrl = "http://127.0.0.1:$WebPort/wysiwyg.html"
        $ready = $false
        for ($i = 0; $i -lt 150; $i++) {
            if ($frontend.HasExited) { throw "Web editor exited with code $($frontend.ExitCode)." }
            try {
                $response = Invoke-WebRequest $pageUrl -UseBasicParsing -TimeoutSec 2
                if ($response.StatusCode -eq 200 -and $response.Content -match '<title>Calcpad WYSIWYG</title>') {
                    $ready = $true
                    break
                }
            } catch {
                Start-Sleep -Milliseconds 100
            }
            Start-Sleep -Milliseconds 100
        }
        if (-not $ready) { throw "Web editor did not become ready at $pageUrl." }
        Start-Process $pageUrl
        while (-not $frontend.HasExited) { Start-Sleep -Seconds 1 }
        if ($frontend.ExitCode -ne 0) { throw "Web editor exited with code $($frontend.ExitCode)." }
    } else {
        Push-Location $web
        try {
            & npm.cmd run dev -- --host 127.0.0.1 --port $WebPort --strictPort
            if ($LASTEXITCODE -ne 0) { throw "Web editor exited with code $LASTEXITCODE." }
        } finally {
            Pop-Location
        }
    }
} finally {
    if ($frontend -and -not $frontend.HasExited) { Stop-Process -Id $frontend.Id }
    if ($server -and -not $server.HasExited) { Stop-Process -Id $server.Id }
    if (Test-Path $portFile) { Remove-Item -LiteralPath $portFile }
}
