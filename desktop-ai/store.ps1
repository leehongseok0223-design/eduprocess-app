param([Parameter(Mandatory)][string]$MakeAppx,[Parameter(Mandatory)][string]$Output)
$ErrorActionPreference = 'Stop'
$base = Get-AppxPackage -Name hongseoklee.Eduprocess
if ($base.Version -ne '1.3.2.0') {throw 'Requires Store 1.3.2.0'}
$source = $base.InstallLocation
$stage = (New-Item -Type Directory -Path (Join-Path $env:TEMP ("edu-stage-" + [guid]::NewGuid()))).FullName
Copy-Item "$source\app" $stage -Recurse
Copy-Item "$source\Assets" $stage -Recurse
$manifest = [IO.File]::ReadAllText("$source\AppxManifest.xml")
[IO.File]::WriteAllText("$stage\AppxManifest.xml",$manifest.Replace('Version="1.3.2.0"','Version="1.3.4.0"').Replace('#174E73','transparent'))
node "$PSScriptRoot\build.cjs" "$source\app\resources\app" "$stage\app\resources\app" --release
if ($LASTEXITCODE) {throw 'Build failed'}
node "$PSScriptRoot\check-icon.cjs" "$stage\app\Eduprocess.exe"
if ($LASTEXITCODE) {throw 'Unexpected icon'}
Add-Type -AssemblyName System.Drawing
$bytes = [IO.File]::ReadAllBytes("$PSScriptRoot\icons\Eduprocess.ico")
$pos = 6
while ($pos -lt 166 -and $bytes[$pos] -ne 0) { $pos += 16 }
$ico = [IO.MemoryStream]::new($bytes,[BitConverter]::ToInt32($bytes,$pos+12),[BitConverter]::ToInt32($bytes,$pos+8))
$bitmap = [Drawing.Bitmap]::new($ico)
foreach ($item in @{StoreLogo=50;Square150x150Logo=150;Square44x44Logo=44}.GetEnumerator()){
  $scaled = [Drawing.Bitmap]::new($bitmap,$item.Value,$item.Value)
  $scaled.Save("$stage\Assets\$($item.Key).png",[Drawing.Imaging.ImageFormat]::Png)
  $scaled.Dispose()
}
$bitmap.Dispose()
$ico.Dispose()
Write-Output $stage
& $MakeAppx pack /d $stage /p $Output /h SHA256 /no
if ($LASTEXITCODE) {throw 'Store packaging failed'}
