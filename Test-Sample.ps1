param(
    [Parameter(Mandatory = $true)]
    [string] $ServerUrl
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http
if ($ServerUrl -notmatch '^http://127\.0\.0\.1:\d+$') {
    throw 'ServerUrl must be the local Calcpad server URL shown by Start-Calcpad.ps1.'
}

$source = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'Examples\Sample file.cpd'))
$client = [Net.Http.HttpClient]::new()

function Test-Render([string] $text, [string[]] $expectedValues) {
    $json = @{ content = $text; includeLineAnchors = $true } | ConvertTo-Json -Compress
    $body = [Net.Http.StringContent]::new($json, [Text.Encoding]::UTF8, 'application/json')
    try {
        $response = $client.PostAsync("$ServerUrl/api/calcpad/convert", $body).GetAwaiter().GetResult()
        try {
            $response.EnsureSuccessStatusCode() | Out-Null
            $html = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
            $errorHeaders = $response.Headers.GetValues('X-Calcpad-Errors')
            $errors = [Uri]::UnescapeDataString(($errorHeaders | Select-Object -First 1)) | ConvertFrom-Json
            if ($null -ne $errors -and @($errors).Count -ne 0) { throw "The engine reported errors: $($errors | ConvertTo-Json -Compress)" }

            $lineNumbers = @(12, 14, 16, 18)
            for ($i = 0; $i -lt $lineNumbers.Count; $i++) {
                $line = $lineNumbers[$i]
                $match = [regex]::Match($html, "(?s)<p\b[^>]*data-source-line=`"$line`"[^>]*>.*?</p>")
                if (-not $match.Success -or $match.Value -notmatch $expectedValues[$i]) {
                    throw "Unexpected rendered result for source line $line."
                }
            }
        } finally {
            $response.Dispose()
        }
    } finally {
        $body.Dispose()
    }
}

try {
    Test-Render $source @('= 18\s*<i>m</i>', '= 54\s*<i>m</i>', '= 18\s*<i>m</i>', '1\.80.*10<sup>\+007</sup>')
    # Change only the length, not the height, for a dependent recalculation.
    $first = $source.IndexOf('?{3}m')
    if ($first -lt 0) { throw 'Sample length input not found.' }
    $edited = $source.Substring(0, $first) + '?{4}m' + $source.Substring($first + 5)
    Test-Render $edited @('= 24\s*<i>m</i>', '= 60\s*<i>m</i>', '= 24\s*<i>m</i>', '2\.40.*10<sup>\+007</sup>')
    Write-Host 'Sample passed: default and edited dimensions, dependent areas, unit conversion, and line anchors.'
} finally {
    $client.Dispose()
}
