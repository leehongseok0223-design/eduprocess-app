[Setup]
AppId=EduprocessDirect
AppName=Eduprocess
AppVersion=1.3.7
DefaultDirName={localappdata}\Programs\EduprocessDirect
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
SetupIconFile=icons\Eduprocess.ico
UninstallDisplayIcon={app}\Eduprocess.exe
Uninstallable=not IsPreview
CreateUninstallRegKey=not IsPreview
OutputDir=..
OutputBaseFilename=Eduprocess-Windows-x64
Compression=lzma2/fast
SolidCompression=yes
[Files]
Source: "..\direct\*"; DestDir: "{app}"; Excludes: "Uninstall-Eduprocess.exe"; Flags: recursesubdirs createallsubdirs ignoreversion
[Icons]
Name: "{userprograms}\Eduprocess Direct"; Filename: "{app}\Eduprocess.exe"; Check: not IsAppUpdate
Name: "{userdesktop}\Eduprocess Direct"; Filename: "{app}\Eduprocess.exe"; Check: not IsAppUpdate
[Run]
Filename: "{app}\Eduprocess.exe"; Flags: nowait; Check: IsAppUpdate

[Code]
function OpenProcess(Access: LongWord; InheritHandle: Boolean; ProcessId: LongWord): THandle;
  external 'OpenProcess@kernel32.dll stdcall';
function WaitForSingleObject(Handle: THandle; Milliseconds: LongWord): LongWord;
  external 'WaitForSingleObject@kernel32.dll stdcall';
function CloseHandle(Handle: THandle): Boolean;
  external 'CloseHandle@kernel32.dll stdcall';

function IsAppUpdate: Boolean;
begin
  Result := StrToIntDef(ExpandConstant('{param:EDUUPDATE|0}'), 0) > 0;
end;

function IsPreview: Boolean;
begin
  Result := IsAppUpdate and
    (CompareText(ExtractFileName(ExpandConstant('{app}')), 'Eduprocess-AI-1.3.2') = 0);
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
var
  Parent: THandle;
begin
  Result := '';
  if not IsAppUpdate then Exit;
  if not FileExists(ExpandConstant('{app}\Eduprocess.exe')) then begin
    Result := 'Eduprocess is no longer installed here.';
    Exit;
  end;
  { Wait for normal shutdown. Never force-close an open worksheet. }
  Parent := OpenProcess($00100000, False, StrToInt(ExpandConstant('{param:EDUUPDATE}')));
  if Parent <> 0 then begin
    if WaitForSingleObject(Parent, 30000) <> 0 then
      Result := 'Close Eduprocess and retry the update.';
    CloseHandle(Parent);
  end;
end;
