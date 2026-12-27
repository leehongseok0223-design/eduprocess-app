param([Parameter(Mandatory)][string]$MakeAppx,[Parameter(Mandatory)][string]$Output,[string]$BaseInstaller)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\windows-base.ps1"
if (Test-Path -LiteralPath $Output) { throw 'Use a new output path for the MSIX' }
$makePri = Join-Path (Split-Path (Resolve-Path -LiteralPath $MakeAppx)) 'makepri.exe'
$base = Get-AppxPackage -Name hongseoklee.Eduprocess
if ($base.SignatureKind -ne 'Store' -or $base.PackageFamilyName -ne 'hongseoklee.Eduprocess_38hn3j1hyq86c') {
    throw 'Install Eduprocess from Microsoft Store to supply the package identity'
}
$root = New-EduprocessStage
try {
    New-EduprocessWindowsBuild -Root $root -Channel Store -BaseInstaller $BaseInstaller
    $pkg = Get-Content "$root\app\resources\app\package.json" -Raw | ConvertFrom-Json
    $stage = (New-Item -ItemType Directory "$root\msix").FullName
    [xml]$manifest = [IO.File]::ReadAllText("$($base.InstallLocation)\AppxManifest.xml")
    $application = $manifest.Package.Applications.Application
    if ($application.Executable -ne 'app\Eduprocess.exe' -or $manifest.Package.Identity.ProcessorArchitecture -ne 'x64') {
        throw 'Unexpected Store application'
    }
    $manifest.Package.Identity.Version = "$($pkg.version).0"
    $application.VisualElements.BackgroundColor = 'transparent'
    $manifest.Save("$stage\AppxManifest.xml")
    & "$PSScriptRoot\store-icons.ps1" -Root $stage -MakePri $makePri
    Move-Item -LiteralPath "$root\app" -Destination $stage
    & $MakeAppx pack /d $stage /p $Output /h SHA256 /no
    if ($LASTEXITCODE) { throw 'Store packaging failed' }
    Get-FileHash -LiteralPath $Output
} finally {
    Remove-EduprocessStage $root
}
