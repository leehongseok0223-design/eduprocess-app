param([Parameter(Mandatory)][string]$MakeAppx,[Parameter(Mandatory)][string]$Output)
$ErrorActionPreference = 'Stop'
$base = Get-AppxPackage -Name hongseoklee.Eduprocess
if ($base.Version -ne '1.3.4.0' -or $base.Architecture -ne 'X64') {throw 'Requires Store 1.3.4.0 x64'}
if (Test-Path -LiteralPath $Output) {throw 'Choose a new MSIX path'}
$source = $base.InstallLocation
$stage = (New-Item -Type Directory -Path (Join-Path $env:TEMP ("edu-stage-" + [guid]::NewGuid()))).FullName
Copy-Item "$source\app" $stage -Recurse
Copy-Item "$source\Assets" $stage -Recurse
$manifest = [IO.File]::ReadAllText("$source\AppxManifest.xml")
if (!$manifest.Contains('Version="1.3.4.0"')) {throw 'Unexpected source manifest'}
[IO.File]::WriteAllText("$stage\AppxManifest.xml",$manifest.Replace('Version="1.3.4.0"','Version="1.3.5.0"'))

# Store 1.3.4 already contains the new worksheet, icons, and chat UI.
# Only change the model identity response and the version in the staged copy.
$root = "$stage\app\resources\app"
if ((Get-FileHash "$root\host.cjs").Hash -ne '4277E65422D4F211337594CFFD182576A56B235B6FF8C61D6842781E2016E2F5') {
  throw 'Unexpected Store host'
}
node -e "const fs=require('node:fs'),file=process.argv[1],patch=require(process.argv[2]);fs.writeFileSync(file,patch(fs.readFileSync(file,'utf8')))" "$root\host.cjs" "$PSScriptRoot\patch-identity.cjs"
if ($LASTEXITCODE) {throw 'Identity patch failed'}
$metadata = [IO.File]::ReadAllText("$root\package.json")
$pkg = $metadata | ConvertFrom-Json
if ($pkg.target -ne 'win32-x64' -or $pkg.updateChannel -ne 'store' -or !$metadata.Contains('"version":"1.3.4"')) {
  throw 'Unexpected Store metadata'
}
[IO.File]::WriteAllText("$root\package.json",$metadata.Replace('"version":"1.3.4"','"version":"1.3.5"'))
node --check "$root\host.cjs"
if ($LASTEXITCODE) {throw 'Invalid host'}
node "$PSScriptRoot\check-identity.cjs" "$root\host.cjs"
if ($LASTEXITCODE) {throw 'Unexpected identity response'}
node "$PSScriptRoot\check-icon.cjs" "$stage\app\Eduprocess.exe"
if ($LASTEXITCODE) {throw 'Unexpected icon'}
Write-Output $stage
& $MakeAppx pack /d $stage /p $Output /h SHA256 /no
if ($LASTEXITCODE) {throw 'Store packaging failed'}
