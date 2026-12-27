param([Parameter(Mandatory)][string]$ISCC,[Parameter(Mandatory)][string]$OutputDir,
      [string]$BaseInstaller,[string]$SigningKey)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\windows-base.ps1"
$archive = 'Eduprocess-Windows-x64.exe'
$manifest = 'Eduprocess-update-direct-windows-x64.json'
if ((Test-Path -LiteralPath "$OutputDir\$archive") -or (Test-Path -LiteralPath "$OutputDir\$manifest")) {
    throw 'Use a fresh output directory for this version'
}
$root = New-EduprocessStage
try {
    New-EduprocessWindowsBuild -Root $root -Channel Direct -BaseInstaller $BaseInstaller
    Move-Item -LiteralPath "$root\app" -Destination "$root\direct"
    New-Item -ItemType Directory "$root\desktop-ai" | Out-Null
    Copy-Item -LiteralPath "$PSScriptRoot\icons" -Destination "$root\desktop-ai" -Recurse
    Copy-Item -LiteralPath "$PSScriptRoot\release.iss" -Destination "$root\desktop-ai"
    & $ISCC /Q "$root\desktop-ai\release.iss"
    if ($LASTEXITCODE) { throw 'Failed to compile Eduprocess Direct' }
    node "$PSScriptRoot\check-icon.cjs" "$root\$archive"
    if ($LASTEXITCODE) { throw 'Unexpected installer icon' }
    if ($SigningKey) {
        node "$PSScriptRoot\sign-update.cjs" "$root\direct\resources\app" $root $SigningKey
        if ($LASTEXITCODE) { throw 'Cannot sign the Direct update' }
    } else {
        Write-Warning 'Manual installation only. In-app updates require the publisher-signed manifest.'
    }
    if (!(Test-Path -LiteralPath $OutputDir)) { New-Item -ItemType Directory -Path $OutputDir | Out-Null }
    Move-Item -LiteralPath "$root\$archive" -Destination $OutputDir
    if ($SigningKey) { Move-Item -LiteralPath "$root\$manifest" -Destination $OutputDir }
    Get-FileHash -LiteralPath "$OutputDir\$archive"
} finally {
    Remove-EduprocessStage $root
}
