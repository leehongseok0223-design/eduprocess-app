param([Parameter(Mandatory)][string]$Output)
$ErrorActionPreference = 'Stop'
$fx = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319"
$metadata = "$env:WINDIR\System32\WinMetadata"
& "$fx\csc.exe" /nologo /utf8output /codepage:65001 /target:winexe /platform:x64 /optimize+ "/out:$Output" `
    "/win32icon:$PSScriptRoot\icons\Eduprocess.ico" "/r:$metadata\Windows.Foundation.winmd" `
    "/r:$metadata\Windows.ApplicationModel.winmd" "/r:$metadata\Windows.Services.winmd" `
    "/r:$fx\System.Runtime.dll" "/r:$fx\System.Collections.dll" "/r:$fx\System.Threading.Tasks.dll" `
    "/r:$fx\System.Runtime.InteropServices.WindowsRuntime.dll" "$PSScriptRoot\StoreUpdate.cs"
if ($LASTEXITCODE) { throw 'Failed to build the Microsoft Store update helper' }
