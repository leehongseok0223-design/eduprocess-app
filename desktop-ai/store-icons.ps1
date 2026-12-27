param([Parameter(Mandatory)][string]$Root,[Parameter(Mandatory)][string]$MakePri)
$ErrorActionPreference = 'Stop'
# Index the logo assets before copying Electron and its language files.
$assets = (New-Item -ItemType Directory -Path "$Root\Assets").FullName
Add-Type -AssemblyName System.Drawing
$bytes = [IO.File]::ReadAllBytes("$PSScriptRoot\icons\Eduprocess.ico")
$frames = @{}
for ($i=0; $i -lt [BitConverter]::ToUInt16($bytes,4); $i++) {
    $pos = 6 + $i*16
    $size = [int]$bytes[$pos]
    if (!$size) { $size = 256 }
    $frames[$size] = [IO.MemoryStream]::new($bytes,[BitConverter]::ToInt32($bytes,$pos+12),[BitConverter]::ToInt32($bytes,$pos+8))
}
$original = [Drawing.Bitmap]::new($frames[256])
function Write-EduprocessLogo([string]$Name,[int]$Size) {
    $file = Join-Path $assets "$Name.png"
    if ($frames.ContainsKey($Size)) {
        [IO.File]::WriteAllBytes($file,$frames[$Size].ToArray())
        return
    }
    $image = [Drawing.Bitmap]::new($Size,$Size)
    $graphics = [Drawing.Graphics]::FromImage($image)
    try {
        $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $graphics.PixelOffsetMode = [Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $graphics.DrawImage($original,0,0,$Size,$Size)
        $image.Save($file,[Drawing.Imaging.ImageFormat]::Png)
    } finally {
        $graphics.Dispose()
        $image.Dispose()
    }
}
try {
    Write-EduprocessLogo StoreLogo 50
    Write-EduprocessLogo Square150x150Logo 150
    Write-EduprocessLogo Square44x44Logo 44
    # Without unplated variants Windows may draw an accent-colored square.
    foreach ($size in 16,20,24,30,32,36,40,48,60,64,72,80,96,256) {
        $name = "Square44x44Logo.targetsize-$size"
        Write-EduprocessLogo $name $size
        foreach ($theme in 'unplated','lightunplated') {
            Copy-Item -LiteralPath "$assets\$name.png" -Destination "$assets\$($name)_altform-$theme.png"
        }
    }
} finally {
    $original.Dispose()
    foreach ($stream in $frames.Values) { $stream.Dispose() }
}
$config = Join-Path (Split-Path $Root) 'priconfig.xml'
& $MakePri createconfig /cf $config /dq ko-KR /o | Out-Null
if ($LASTEXITCODE) { throw 'Cannot configure Store resource index' }
[xml]$settings = [IO.File]::ReadAllText($config)
$settings.resources.RemoveChild($settings.resources.packaging) | Out-Null
$settings.Save($config)
& $MakePri new /pr $Root /cf $config /mn "$Root\AppxManifest.xml" /of "$Root\resources.pri" /o | Out-Null
if ($LASTEXITCODE) { throw 'Cannot generate Store resource index' }
& "$PSScriptRoot\check-store-icons.ps1" -Root $Root -MakePri $MakePri
