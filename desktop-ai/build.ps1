$ErrorActionPreference = 'Stop'
$package = Get-AppxPackage -Name hongseoklee.Eduprocess
if ($package.Version -ne '1.3.2.0') { throw 'Requires Eduprocess Store 1.3.2.0' }
$source = Join-Path $package.InstallLocation 'app'
$destination = Join-Path $env:LOCALAPPDATA 'Programs\Eduprocess-AI-1.3.2'
if (!(Test-Path -LiteralPath $destination)) {
    Copy-Item -LiteralPath $source -Destination $destination -Recurse
}
node "$PSScriptRoot\build.cjs" "$source\resources\app" "$destination\resources\app"
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
node "$PSScriptRoot\check-icon.cjs" "$destination\Eduprocess.exe"
if ($LASTEXITCODE -ne 0) { throw 'Unexpected Eduprocess executable icon' }
$icon = Join-Path $destination 'resources\Eduprocess.ico'
Copy-Item -LiteralPath "$PSScriptRoot\icons\Eduprocess.ico" -Destination $icon -Force
$desktop = [Environment]::GetFolderPath('Desktop')
$link = (New-Object -ComObject WScript.Shell).CreateShortcut("$desktop\Eduprocess AI Preview.lnk")
$link.TargetPath = "$destination\Eduprocess.exe"
$link.WorkingDirectory = $destination
$link.IconLocation = "$icon,0"
$link.Save()
Write-Output $link.TargetPath
