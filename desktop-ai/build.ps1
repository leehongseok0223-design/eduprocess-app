param([string]$BaseInstaller)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\windows-base.ps1"
$destination = Join-Path $env:LOCALAPPDATA 'Programs\Eduprocess-AI-1.3.2'
$stage = New-EduprocessStage
try {
    New-EduprocessWindowsBuild -Root $stage -BaseInstaller $BaseInstaller
    if (Test-Path -LiteralPath $destination) {
        if ((Get-Process Eduprocess -ErrorAction SilentlyContinue | Where-Object Path -eq "$destination\Eduprocess.exe")) {
            throw 'Save your work and close Eduprocess AI Preview before updating'
        }
        if ((Get-FileHash -LiteralPath "$destination\Eduprocess.exe").Hash -ne (Get-FileHash -LiteralPath "$stage\app\Eduprocess.exe").Hash) {
            throw 'Unexpected preview executable'
        }
        Copy-Item -LiteralPath "$stage\app\resources\app" -Destination "$destination\resources" -Recurse -Force
        Copy-Item -LiteralPath "$stage\app\resources\Eduprocess.ico" -Destination "$destination\resources" -Force
    } else {
        Copy-Item -LiteralPath "$stage\app" -Destination $destination -Recurse
    }
} finally {
    Remove-EduprocessStage $stage
}
$desktop = [Environment]::GetFolderPath('Desktop')
$link = (New-Object -ComObject WScript.Shell).CreateShortcut("$desktop\Eduprocess AI Preview.lnk")
$link.TargetPath = "$destination\Eduprocess.exe"
$link.WorkingDirectory = $destination
$link.IconLocation = "$destination\resources\Eduprocess.ico,0"
$link.Save()
Write-Output $link.TargetPath
