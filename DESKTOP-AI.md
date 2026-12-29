# Eduprocess AI Preview 개발용 빌드

Eduprocess 1.3.2의 설치본을 복사해 별도 프로필로 실행하는 미리보기입니다. 이 저장소에는 배포 사이트와 미리보기 변경 코드가 있습니다. 원본 앱 전체를 컴파일하려면 별도의 데스크톱 소스가 필요합니다.

## 공통 변경

Windows와 Mac 모두 같은 `build.cjs`를 사용합니다. 화면, 활동명 집계, 직전 제안 처리, 로컬 모델 설정은 여기서 함께 적용합니다. 패키지 버전과 변경 대상이 일치하지 않으면 빌드를 중단합니다. 새 버전으로 옮길 때에는 배포본의 파일명과 코드가 일치하는지 먼저 확인하세요.

개발 환경에 Node.js 22 이상을 준비하고 저장소 루트에서 다음 명령을 실행하세요.

```sh
node --test desktop-ai/*.test.cjs
```

## 1.3.8 빌드와 업데이트

### 빌드 입력 준비

권한이 있는 개발자가 Apple Silicon Mac에서 1.3.8용 데스크톱 소스를 열고 Node.js 22와 잠금 파일을 사용해 아래 명령을 실행합니다. 출력 디렉터리는 새 경로로 지정하세요.

```sh
npm ci
export EDUPROCESS_RENDERER="$PWD/../edu-renderer-138"
node scripts/build-desktop.mjs --renderer "$EDUPROCESS_RENDERER"
```

이제 같은 셸에서 이 배포 저장소로 이동하세요. Windows 빌드는 위 출력 전체를 빌드 PC로 복사한 뒤 PowerShell에서 `$env:EDUPROCESS_RENDERER = (Resolve-Path .\edu-renderer-138).Path`로 지정합니다. 소스나 개인 키는 복사하지 않습니다. 이 입력은 미리보기와 직접 설치판, Store 빌드에 공통으로 필요합니다. 예전 1.3.2 설치본만으로는 1.3.8을 만들 수 없습니다.

`desktop-ai/renderer.cjs`는 `renderer-input.json`에 기록한 파일별 SHA-256을 검사합니다. 화면과 워커를 함께 교체하고 직접 설치판에는 업데이트 모듈도 적용합니다. 검증한 입력이 없거나 패치 위치가 다르면 빌드가 중단됩니다. 배포 전에 양쪽 설치 파일에서 `check-suggestion.cjs`와 `check-updates.cjs`를 실행하고, 설치 후 앱 버전과 원본 공개 키를 확인하세요.

### 설치와 업데이트

1.3.8은 [직접 설치하는 시험판](https://github.com/leehongseok0223-design/eduprocess-app/releases/tag/v1.3.8)입니다. 이 버전에는 앱 내 설치용 서명 매니페스트가 없습니다. 이전 앱이 최신이라고 표시해도 작업을 저장하고 앱을 종료한 뒤 ZIP 또는 EXE를 받아 설치하세요. 새 버전부터는 수동 설치 안내와 서명된 업데이트가 구분됩니다. 체크섬으로 서명 검증을 대신할 수 없습니다.

현재 빌드의 버전은 `desktop-ai/release.iss`의 `AppVersion`에서 가져옵니다. 미리보기와 직접 설치판, Mac 앱에는 같은 버전이 표시됩니다. Store 패키지에는 마지막에 `.0`이 붙습니다.

**설정 → 업데이트 확인**에서 버전을 확인하고, **업데이트하기**를 눌러야 다운로드가 시작됩니다. 작업을 저장한 후 설치를 선택하세요. 저장하지 않은 작업이 있으면 앱이 설치를 중단합니다. 시작할 때 확인하는 옵션은 설정에서 끌 수 있습니다.

- 직접 설치판은 해당 플랫폼의 서명된 업데이트만 받습니다. 설치하기 전에 앱을 다시 열어도 프로필의 `Verified updates`에서 길이와 SHA-256을 검증한 파일을 재사용합니다. **이 버전 건너뛰기**는 자동 알림만 숨깁니다.
- Microsoft Store판은 [StoreContext](https://learn.microsoft.com/en-us/uwp/api/windows.services.store.storecontext.requestdownloadandinstallstorepackageupdatesasync)를 통해 현재 패키지의 업데이트를 확인하고 받습니다. 설치 단계에서 Windows의 확인 창이 열릴 수 있습니다. Store 조회나 다운로드가 실패한 경우에만 설정에서 Microsoft Store 앱으로 직접 이동할 수 있습니다.
- 직접 설치판과 Store판은 배포 프로필을 사용합니다. 개발용 미리보기는 별도 프로필을 사용하며, Windows에서 기존 미리보기를 업데이트해도 이 프로필이 유지됩니다.

## 이전 1.3.5 배포본

배포를 재현하려면 [v1.3.5 태그의 빌드 구성](https://github.com/leehongseok0223-design/eduprocess-app/tree/v1.3.5)을 사용하세요. 직접 설치용 빌드는 1.3.2 설치본을 복사한 뒤 `build.cjs`에 `--release`를 전달합니다. 배포본은 원래의 Eduprocess Desktop 프로필을 사용합니다. 두 버전을 동시에 실행하지 마세요.

- Windows 직접 설치 파일은 Inno Setup으로 만들며 Eduprocess Direct 바로가기를 추가합니다. 기존 1.3.2 설치 파일과 설치 경로가 다릅니다.
- Mac은 Apple Silicon용 앱을 복사해 버전과 아이콘을 설정하고 로컬 서명합니다.
- 직접 다운로드 파일은 체크섬과 함께 배포합니다. 서명된 업데이트 매니페스트가 없는 이 버전은 직접 설치해야 합니다.
- Microsoft Store용 1.3.5.0은 스토어 1.3.4.0 x64 설치본의 복사본에서 대화 응답과 버전만 수정합니다. Windows SDK와 [v1.3.5의 패키지 스크립트](https://github.com/leehongseok0223-design/eduprocess-app/blob/v1.3.5/desktop-ai/store-135.ps1)를 사용하세요. 해당 태그의 저장소 루트에서 `./desktop-ai/store-135.ps1 -MakeAppx <MakeAppx.exe 경로> -Output <새 MSIX 경로>`를 실행합니다.

## Windows x64

미리보기를 닫은 후 PowerShell에서 실행합니다. Windows 빌드 스크립트는 직접 설치용 1.3.2 원본을 한 번 내려받아 SHA-256을 확인하고 압축을 풉니다. 원본이 있으면 `-BaseInstaller`로 경로를 지정해 재사용할 수 있습니다.

```powershell
./desktop-ai/build.ps1
```

바탕화면의 **Eduprocess AI Preview**로 실행합니다. AI 도구 설치에는 WinGet을 사용합니다.

### Windows 배포 파일 만들기

직접 설치판에는 Inno Setup 6이 필요합니다. 설치 프로그램만 만들 때는 `-SigningKey`를 생략합니다. 서명된 업데이트를 제공할 때는 원본 앱의 공개 키와 일치하는 게시자 키를 지정하세요. 개인 키는 저장소와 출력 디렉터리 밖에 보관합니다.

```powershell
./desktop-ai/package-direct.ps1 -ISCC $iscc -OutputDir $outputDir
```

향후 서명된 업데이트를 제공할 때는 명령에 `-SigningKey $keyFile`을 추가하고 GitHub의 해당 버전 시험판에 `Eduprocess-Windows-x64.exe`와 `Eduprocess-update-direct-windows-x64.json`을 함께 올립니다. 체크섬 파일만 있으면 앱에서 설치할 수 없습니다. 이전 Windows 설치 프로그램과는 업데이트 서명 형식이 다릅니다.

Store 제출용 패키지를 만들려면 이 PC에 Microsoft Store에서 설치한 Eduprocess x64와 Windows SDK의 MakeAppx, MakePri가 필요합니다. 설치본에서는 패키지 ID와 매니페스트를 가져옵니다. 스크립트는 밝은 테마와 어두운 테마용 [작업 표시줄 아이콘](https://learn.microsoft.com/en-us/windows/apps/design/style/iconography/app-icon-construction)을 리소스 인덱스에 등록하고 투명한 모서리를 검사합니다.

```powershell
./desktop-ai/store.ps1 -MakeAppx $makeAppx -Output "$outputDir\Eduprocess-1.3.8.0-x64.msix"
```

이 MSIX는 Partner Center 제출용입니다. 실제 설치와 업데이트는 스토어에서 인증하고 배포한 패키지로 확인합니다.

## Mac Apple Silicon

M 시리즈용 [1.3.2 개발 기준 앱](https://github.com/leehongseok0223-design/eduprocess-app/releases/download/v1.3.2/Eduprocess-Mac-arm64.zip)을 준비하세요. 원본의 코드 서명을 확인한 후 복사본에만 변경을 적용하고 로컬 서명합니다. 출력 경로에는 기존 앱이 없어야 합니다.

```sh
bash desktop-ai/build-mac.sh "/Applications/Eduprocess.app" "$HOME/Applications/Eduprocess AI Preview.app"
```

이 복사본은 개발용입니다. 배포용은 출력 이름을 `Eduprocess.app`으로 지정하고 세 번째 인수로 `--release`를 전달합니다. 앱 내 설치는 `/Applications/Eduprocess.app` 또는 `~/Applications/Eduprocess.app`에서 지원됩니다. 정식 배포에는 개발자 서명과 공증이 필요합니다. AI 도구 설치에는 Homebrew의 [codex](https://formulae.brew.sh/cask/codex) 및 [claude-code](https://formulae.brew.sh/cask/claude-code) 패키지를 사용합니다.

1.3.8은 배포용 앱을 아래와 같이 압축합니다. Windows EXE와 Mac ZIP이 같은 출력 디렉터리에 모이면 체크섬을 생성하고 두 파일을 검사합니다.

```sh
bash desktop-ai/build-mac.sh "$base/Eduprocess.app" "$outputDir/Eduprocess.app" --release
cd "$outputDir"
ditto -c -k --keepParent --norsrc Eduprocess.app Eduprocess-Mac-arm64.zip
shasum -a 256 Eduprocess-Windows-x64.exe Eduprocess-Mac-arm64.zip > SHA256SUMS.txt
shasum -a 256 -c SHA256SUMS.txt
```

향후 서명된 업데이트를 제공할 때는 저장소 루트에서 아래 명령으로 업데이트 매니페스트를 만듭니다. 압축 파일과 `Eduprocess-update.json`을 같은 버전의 시험판에 올립니다.

```sh
node desktop-ai/sign-update.cjs "$app/Contents/Resources/app" "$outputDir" "$keyFile"
```

## 확인할 동작

- **전처리 → 100행 예제 열기**에서 가상 학습자 20명의 기록이 100행, 8열로 열립니다. 학습시간 3칸, 참여점수 4칸, 접속기기 3칸이 비어 있고 중복 행은 2개입니다. 0점은 실제 값입니다. **확정하고 맵 보기**에서 학번, 활동명, 시작시각, 종료시각이 자동으로 연결되는지 확인하세요.
- Windows의 **내 AI 연결 → Codex → 로그인**에서 기본 브라우저에 ChatGPT 계정 선택 또는 로그인 화면이 열립니다. 로그인이 끝나면 상태가 자동으로 바뀝니다. 브라우저를 닫았다면 **로그인**을 다시 눌러 같은 요청을 열 수 있습니다. Codex는 기존 Eduprocess 전용 프로필을 사용합니다.
- Codex를 선택하고 “너 누구야?”라고 물으면 “이 대화에 연결된 모델은 **Codex**입니다.”라고 답합니다. Claude Code로 전환하면 같은 질문에 **Claude Code**가 표시되는지 확인합니다.
- 시트에서 셀을 수정하거나 행을 제외한 뒤 **첫 열 고정** 옆의 **다운로드**를 누르면 `EduProcess-worksheet.xlsx`를 저장할 수 있습니다. 열 너비가 좁을 때는 다운로드 아이콘만 보입니다.
- Excel 파일에는 적용한 변경과 활동명이 반영됩니다. 화면 필터와 선택 영역에 관계없이 현재 시트 전체를 저장합니다. 이름이나 학번도 그대로 포함되므로 파일을 공유하기 전에 확인하세요.
- “결측치”처럼 짧은 질문도 연결한 AI에 최근 대화와 함께 전달합니다. “결측치는 뭐야?”라고 물으면 용어를 설명하고, 이어서 “그럼 이 파일은?”이라고 물으면 현재 작업표 집계에 근거해 답하도록 요청합니다. 수동 모드에서는 AI 연결 화면이 열립니다.
- 결측치 집계에는 현재 범위의 빈칸과 공백뿐인 셀의 수, 해당 행 수, 열별 개수와 비율을 담습니다. 0은 값으로 셉니다. 특정 열을 선택하고 “결측치 찾아줘”를 입력한 뒤 “이 파일의 결측치는 뭔지”라고 물으면 집계 범위가 선택한 열에서 전체 작업표로 바뀝니다. 질문만으로 시트 변경이 시작되지 않는지 확인합니다.
- “점수 열을 정규화해줘”를 입력하면 대화에 미리보기가 표시됩니다. 승인 후 새 열이 Excel 파일에 포함되는지 확인합니다.
- 내 AI 연결에서 설치 상태, 로그인 상태와 버전이 표시되는지 확인합니다. 설치나 업데이트는 사용자가 버튼을 누를 때만 실행합니다.
- 로컬 AI는 각 사용자 프로필에 포트와 모델 ID를 저장합니다. 연결 시 이 PC의 OpenAI 호환 서버에서 모델 목록을 읽고 짧은 테스트 요청을 보냅니다.
- 활동 통합을 질문하면 현재 작업표에서 집계한 활동명과 건수가 선택한 AI에 전달됩니다. 개인 식별 정보가 포함된 활동명은 사전에 정리하세요.
- 변경 제안의 적용 버튼과 짧은 동의는 미리보기 요청을 만듭니다. 실제 시트에는 승인 후 반영합니다.
- 모든 URL을 한국어 활동명으로 변환하고 원본을 유지하겠다는 확인 질문에 “ㅇㅇ”으로 답하면 새 열 미리보기가 나타납니다. 승인 후에도 원본 URL, 나머지 열과 행 수가 유지되는지 확인합니다.
