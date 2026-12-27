[Setup]
AppId=EduprocessDirect
AppName=Eduprocess
AppVersion=1.3.4
DefaultDirName={localappdata}\Programs\EduprocessDirect
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
SetupIconFile=icons\Eduprocess.ico
UninstallDisplayIcon={app}\Eduprocess.exe
OutputDir=..
OutputBaseFilename=Eduprocess-Windows-x64
Compression=lzma2/fast
SolidCompression=yes
[Files]
Source: "..\direct\*"; DestDir: "{app}"; Excludes: "Uninstall-Eduprocess.exe"; Flags: recursesubdirs createallsubdirs ignoreversion
[Icons]
Name: "{userprograms}\Eduprocess Direct"; Filename: "{app}\Eduprocess.exe"
Name: "{userdesktop}\Eduprocess Direct"; Filename: "{app}\Eduprocess.exe"
