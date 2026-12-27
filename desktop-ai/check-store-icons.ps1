param([Parameter(Mandatory)][string]$Root,[Parameter(Mandatory)][string]$MakePri)
$ErrorActionPreference = 'Stop'
[xml]$manifest = [IO.File]::ReadAllText((Resolve-Path "$Root\AppxManifest.xml"))
$visual = $manifest.Package.Applications.Application.VisualElements
if ($visual.BackgroundColor -ne 'transparent' -or $visual.Square44x44Logo -ne 'Assets\Square44x44Logo.png') {
    throw 'Unexpected taskbar logo reference'
}
if (!(Test-Path -LiteralPath "$Root\resources.pri")) { throw 'Missing taskbar icon resource index' }
$dump = Join-Path $env:TEMP ("edu-icons-" + [guid]::NewGuid() + ".xml")
try {
    & $MakePri dump /if "$Root\resources.pri" /of $dump /dt detailed /o | Out-Null
    if ($LASTEXITCODE) { throw 'Cannot read Store resource index' }
    [xml]$index = [IO.File]::ReadAllText($dump)
} finally {
    if (Test-Path -LiteralPath $dump) { Remove-Item -LiteralPath $dump -Force }
}
$resource = $index.SelectSingleNode("//ResourceMap[@name='hongseoklee.Eduprocess']/ResourceMapSubtree[@name='Files']/ResourceMapSubtree[@name='Assets']/NamedResource[@name='Square44x44Logo.png']")
if (!$resource) { throw 'Missing Square44x44Logo in the Store resource index' }
Add-Type -AssemblyName System.Drawing
foreach ($size in 16,20,24,30,32,36,40,48,60,64,72,80,96,256) {
    foreach ($theme in '','unplated','lightunplated') {
        $selector = "Candidate[QualifierSet/Qualifier[@name='TargetSize' and @value='$size']"
        if ($theme) {
            $selector += " and QualifierSet/Qualifier[@name='AlternateForm' and @value='$($theme.ToUpperInvariant())']]"
        } else {
            $selector += " and not(QualifierSet/Qualifier[@name='AlternateForm'])]"
        }
        $candidate = $resource.SelectSingleNode($selector)
        if (!$candidate) { throw "Missing $size px $theme taskbar icon" }
        $image = [Drawing.Bitmap]::new((Join-Path $Root $candidate.Value))
        try {
            if ($image.Width -ne $size -or $image.Height -ne $size -or !$image.GetPixel($size/2,$size/2).A) {
                throw "Wrong taskbar icon dimensions or empty image at $size px"
            }
            foreach ($x in 0,($size-1)) {
                foreach ($y in 0,($size-1)) {
                    if ($image.GetPixel($x,$y).A -ne 0) { throw "Opaque taskbar icon corner at $size px" }
                }
            }
        } finally {
            $image.Dispose()
        }
    }
}
Write-Output 'Verified all 42 taskbar icons in the Store resource index'
