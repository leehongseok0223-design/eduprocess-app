# Both Windows packages use the same audited Electron base, regardless of the
# Store version installed on this machine. Extract the archive without running it.
function New-EduprocessStage {
    (New-Item -ItemType Directory -Path (Join-Path $env:TEMP ("edu-windows-" + [guid]::NewGuid()))).FullName
}
function Remove-EduprocessStage([string]$Root) {
    $stage = Get-Item -LiteralPath $Root
    if ($stage.Parent.FullName -ne (Get-Item -LiteralPath $env:TEMP).FullName -or
        $stage.Name -notmatch '^edu-windows-[a-f0-9-]{36}$' -or $stage.LinkType) {
        throw 'Unexpected staging directory'
    }
    Remove-Item -LiteralPath $stage.FullName -Recurse -Force
}
function New-EduprocessWindowsBuild {
    param([Parameter(Mandatory)][string]$Root,[string]$BaseInstaller,
          [ValidateSet('Preview','Direct','Store')][string]$Channel = 'Preview')
    $expected = '8964e1ac384952b1178455f4314b72fa2fc32bdd2f826d89a1bcc1dcc06635a1'
    if (!$BaseInstaller) {
        $BaseInstaller = Join-Path $env:TEMP 'Eduprocess-Windows-x64-1.3.2.exe'
        if (!(Test-Path -LiteralPath $BaseInstaller)) {
            $url = 'https://github.com/leehongseok0223-design/eduprocess-app/releases/download/v1.3.2/Eduprocess-Windows-x64.exe'
            & "$env:WINDIR\System32\curl.exe" --fail --silent --show-error --location --proto '=https' --proto-redir '=https' --retry 2 --output "$Root\base.exe" $url
            if ($LASTEXITCODE -or (Get-FileHash -LiteralPath "$Root\base.exe").Hash -ne $expected) { throw 'Invalid Windows base download' }
            Move-Item -LiteralPath "$Root\base.exe" -Destination $BaseInstaller
        }
    }
    if ((Get-FileHash -LiteralPath $BaseInstaller).Hash -ne $expected) { throw 'Unexpected 1.3.2 installer' }
    $app = (New-Item -ItemType Directory -Path "$Root\app").FullName
    & "$env:WINDIR\System32\tar.exe" -xf $BaseInstaller -C $app --exclude Uninstall-Eduprocess.exe
    if ($LASTEXITCODE) { throw 'Cannot extract Windows base' }
    $out = "$app\resources\app"
    Copy-Item -LiteralPath $out -Destination "$Root\source" -Recurse
    $options = @()
    if ($Channel -eq 'Direct') { $options += '--release' }
    if ($Channel -eq 'Store') { $options += '--store' }
    node "$PSScriptRoot\build.cjs" "$Root\source" $out @options
    if ($LASTEXITCODE) { throw 'Build failed' }
    node "$PSScriptRoot\check-icon.cjs" "$app\Eduprocess.exe"
    if ($LASTEXITCODE) { throw 'Unexpected Eduprocess executable icon' }
    Copy-Item -LiteralPath "$PSScriptRoot\icons\Eduprocess.ico" -Destination "$app\resources\Eduprocess.ico" -Force
    foreach ($file in Get-ChildItem "$out\*.cjs","$out\dist\assets\index-UNKyWpV3.js","$out\dist\assets\DesktopLanding-fYfNPRj7.js","$out\dist\assets\preprocessingWorkflow.worker-v1.js") {
        node --check $file.FullName
        if ($LASTEXITCODE) { throw "Invalid JavaScript in $($file.Name)" }
    }
    node "$PSScriptRoot\check-codex-login.cjs" $out
    if ($LASTEXITCODE) { throw 'Codex sign-in check failed' }
    node "$PSScriptRoot\check-suggestion.cjs" $out
    if ($LASTEXITCODE) { throw 'Worksheet suggestion check failed' }
    if ($Channel -eq 'Store') {
        & "$PSScriptRoot\build-store-helper.ps1" -Output "$app\resources\StoreUpdate.exe"
        node "$PSScriptRoot\check-store-updates.cjs" $out
    } else {
        node "$PSScriptRoot\check-updates.cjs" $out
    }
    if ($LASTEXITCODE) { throw 'Updater check failed' }
}
