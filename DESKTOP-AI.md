# Eduprocess AI Preview 개발용 빌드

Eduprocess 1.3.2의 설치본을 복사해 별도 프로필로 실행하는 미리보기입니다. 이 저장소에는 배포 사이트와 미리보기 변경 코드가 있습니다. 원본 앱 전체를 컴파일하려면 별도의 데스크톱 소스가 필요합니다.

## 공통 변경

Windows와 Mac 모두 같은 `build.cjs`를 사용합니다. 화면, 활동명 집계, 직전 제안 처리, 로컬 모델 설정은 여기서 함께 적용합니다. 패키지 버전과 변경 대상이 일치하지 않으면 빌드를 중단합니다. 새 버전으로 옮길 때에는 배포본의 파일명과 코드가 일치하는지 먼저 확인하세요.

개발 환경에 Node.js 22 이상을 준비하고 저장소 루트에서 다음 명령을 실행하세요.

```sh
node --test desktop-ai/*.test.cjs
```

## 1.3.5 배포본

배포를 재현하려면 [v1.3.5 태그의 빌드 구성](https://github.com/leehongseok0223-design/eduprocess-app/tree/v1.3.5)을 사용하세요. 직접 설치용 빌드는 1.3.2 설치본을 복사한 뒤 `build.cjs`에 `--release`를 전달합니다. 배포본은 원래의 Eduprocess Desktop 프로필을 사용합니다. 두 버전을 동시에 실행하지 마세요.

- Windows 직접 설치 파일은 Inno Setup으로 만들며 Eduprocess Direct 바로가기를 추가합니다. 기존 1.3.2 설치 파일과 설치 경로가 다릅니다.
- Mac은 Apple Silicon용 앱을 복사해 버전과 아이콘을 설정하고 로컬 서명합니다.
- 직접 다운로드 파일은 체크섬과 함께 배포합니다. 서명된 업데이트 매니페스트가 없는 이 버전은 직접 설치해야 합니다.
- Microsoft Store용 1.3.5.0은 스토어 1.3.4.0 x64 설치본의 복사본에서 대화 응답과 버전만 수정합니다. Windows SDK와 [v1.3.5의 패키지 스크립트](https://github.com/leehongseok0223-design/eduprocess-app/blob/v1.3.5/desktop-ai/store-135.ps1)를 사용하세요. 해당 태그의 저장소 루트에서 `./desktop-ai/store-135.ps1 -MakeAppx <MakeAppx.exe 경로> -Output <새 MSIX 경로>`를 실행합니다.

## Windows x64

개발용 미리보기 스크립트에는 Eduprocess 스토어 버전 1.3.2.0이 필요합니다. 해당 버전이 설치된 개발 환경에서 PowerShell로 실행합니다. 앱을 사용하려면 [최신 설치 페이지](https://leehongseok0223-design.github.io/eduprocess-app/#install)에서 Microsoft Store를 선택하세요.

```powershell
./desktop-ai/build.ps1
```

바탕화면의 **Eduprocess AI Preview**로 실행합니다. AI 도구 설치에는 WinGet을 사용합니다.

## Mac Apple Silicon

M 시리즈용 [1.3.2 개발 기준 앱](https://github.com/leehongseok0223-design/eduprocess-app/releases/download/v1.3.2/Eduprocess-Mac-arm64.zip)을 준비하세요. 원본의 코드 서명을 확인한 후 복사본에만 변경을 적용하고 로컬 서명합니다. 출력 경로에는 기존 앱이 없어야 합니다.

```sh
bash desktop-ai/build-mac.sh "/Applications/Eduprocess.app" "$HOME/Applications/Eduprocess AI Preview.app"
```

이 복사본은 개발용입니다. 정식 배포에는 개발자 서명과 공증이 필요합니다. 앱을 시작하면 현재 플랫폼에 맞는 GitHub 공개 릴리스를 확인합니다. 설정에서 시작 시 확인을 끄거나 수동으로 확인할 수 있습니다. 새 버전 안내에서 ‘나중에’를 선택하면 다음 실행 때 다시 표시하고, ‘이 버전 건너뛰기’를 선택하면 해당 버전의 자동 알림만 숨깁니다. 스토어판은 Microsoft Store에서 설치 가능 여부를 확인하세요. 직접 설치용 안내는 설치 파일을 실행하지 않습니다. AI 도구 설치에는 Homebrew의 [codex](https://formulae.brew.sh/cask/codex) 및 [claude-code](https://formulae.brew.sh/cask/claude-code) 패키지를 사용합니다.

## 확인할 동작

- Codex를 선택하고 “너 누구야?”라고 물으면 “이 대화에 연결된 모델은 **Codex**입니다.”라고 답합니다. Claude Code로 전환하면 같은 질문에 **Claude Code**가 표시되는지 확인합니다.
- 시트에서 셀을 수정하거나 행을 제외한 뒤 **첫 열 고정** 옆의 **다운로드**를 누르면 `EduProcess-worksheet.xlsx`를 저장할 수 있습니다. 열 너비가 좁을 때는 다운로드 아이콘만 보입니다.
- Excel 파일에는 적용한 변경과 활동명이 반영됩니다. 화면 필터와 선택 영역에 관계없이 현재 시트 전체를 저장합니다. 이름이나 학번도 그대로 포함되므로 파일을 공유하기 전에 확인하세요.
- 대화에서 “결측치는 어떻게 찾아?”를 입력하면 빈칸과 공백만 있는 셀을 집계합니다. “점수 열을 정규화해줘”를 입력하면 대화에 미리보기가 표시됩니다. 승인 후 새 열이 Excel 파일에 포함되는지 확인합니다.
- 내 AI 연결에서 설치 상태, 로그인 상태와 버전이 표시되는지 확인합니다. 설치나 업데이트는 사용자가 버튼을 누를 때만 실행합니다.
- 로컬 AI는 각 사용자 프로필에 포트와 모델 ID를 저장합니다. 연결 시 이 PC의 OpenAI 호환 서버에서 모델 목록을 읽고 짧은 테스트 요청을 보냅니다.
- 활동 통합을 질문하면 현재 작업표에서 집계한 활동명과 건수가 선택한 AI에 전달됩니다. 개인 식별 정보가 포함된 활동명은 사전에 정리하세요.
- 변경 제안의 적용 버튼과 짧은 동의는 미리보기 요청을 만듭니다. 실제 시트에는 승인 후 반영합니다.
