<a href="https://leehongseok0223-design.github.io/eduprocess-app/#tour"><img src="./readme.png" width="100%" alt="Eduprocess by CORAL SIG · 내가 구독한 AI와 전처리부터 프로세스 맵까지. Codex 또는 Claude Code로 27행 중 3행을 제외하고 승인한 24행으로 학습 흐름을 확인합니다."></a>

<p align="center">
  <a href="#eduprocess-다운로드"><strong>무료 다운로드 · Windows / Mac</strong></a>　·　
  <a href="https://leehongseok0223-design.github.io/eduprocess-app/#tour"><strong>단계별 화면 보기 ↗</strong></a>　·　
  <a href="https://leehongseok0223-design.github.io/eduprocess-app/edu-example.csv">예제 CSV 받기 ↓</a>
</p>

**Eduprocess**는 구독 중인 AI와 엑셀·CSV 수업 기록을 전처리하고, **승인한 작업표에서 바로 프로세스 맵**을 여는 무료 데스크톱 앱입니다.

## 처음 사용하기

### 1. 내 AI 연결

구독 계정에 맞는 도구를 컴퓨터에 설치하고 로그인하세요.

| 내 계정 | 설치할 도구 | 연결 예시 |
| --- | --- | --- |
| **ChatGPT** | [Codex CLI](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan) | [Codex 연결 화면](./codex-home.png) |
| **Claude** | [Claude Code](https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-max-or-ultra-plan) | [Claude Code 연결 화면](./claude-home.png) |

**전처리 → 내 AI 연결**에서 도구를 선택하고 [예제 CSV](./edu-example.csv)를 엽니다. AI 이용 범위는 [각 서비스의 요금제](#자주-묻는-질문)에 따라 달라집니다.

### 2. AI에게 정리를 요청하고 변경할 행 승인하기

```text
Case ID가 TEST로 시작하는 행을 제외해 줘.
```

27행 중 `TEST-01`에 해당하는 3행이 노란색으로 표시됩니다. 제외할 행이 맞으면 **승인**을 누르세요. 작업표에 **24행**이 남습니다.

[![Codex에 요청한 조건과 작업표에서 미리 표시된 TEST-01 기록 3행, 승인과 취소 버튼](./codex-preview.png)](./codex-preview.png)

[Claude Code로 같은 요청 보기](./claude-preview.png)

### 3. 승인한 작업표에서 프로세스 맵 열기

**확정하고 맵 보기**를 누르면 [열 역할 확인](./column-review.png) 화면이 열립니다. 케이스 ID, 활동명, 시작·종료 시각을 확인한 뒤 같은 버튼을 한 번 더 누르세요. 파일을 다시 올릴 필요 없이 맵이 열립니다.

**자료를 본 다음엔 무엇을 했을까요?** 8개 케이스 중 6개는 강의를 시청했고 2개는 퀴즈에 응시했습니다. 두 경로 모두 과제 제출로 이어졌습니다.

[![승인한 24행의 프로세스 맵. 자료 열람 8회에서 강의 시청 6회와 퀴즈 응시 2회로 갈라진 뒤 과제 제출 8회로 합쳐집니다.](./example-map.png)](./example-map.png)

가상 수업 기록과 모의 AI 응답으로 앱에서 재현한 화면입니다. [단계별 화면 보기 ↗](https://leehongseok0223-design.github.io/eduprocess-app/#tour)

## Eduprocess 다운로드

결측치는 대화창에서 “결측치 찾아줘”라고 물어보세요. 변경 사항을 미리 보고 적용한 뒤 시트의 **다운로드**를 누르면 맵을 열기 전에도 Excel로 저장할 수 있습니다. 대화창 위의 AI 이름을 누르면 다른 도구를 선택할 수 있습니다.

**무료 · 시험판 1.3.4**　[운영체제별 설치 방법 ↗](https://leehongseok0223-design.github.io/eduprocess-app/#install)

| 내 컴퓨터 | 설치 파일 | 설치 방법 |
| --- | --- | --- |
| **Windows · x64** | [**Microsoft Store ↗**](https://apps.microsoft.com/detail/9NCK4MT880WW) | 스토어에서 설치하고 업데이트합니다. |
| **Windows · x64** | [**EXE 받기 ↓**](https://github.com/leehongseok0223-design/eduprocess-app/releases/download/v1.3.4/Eduprocess-Windows-x64.exe) | 설치 후 **Eduprocess Direct**를 여세요. |
| **Mac · Apple Silicon** | [**M 시리즈용 받기 ↓**](https://github.com/leehongseok0223-design/eduprocess-app/releases/download/v1.3.4/Eduprocess-Mac-arm64.zip) | ZIP을 풀고 앱을 응용 프로그램 폴더로 옮기세요. |
| **Mac · Intel** | [**Intel Mac용 받기 ↓**](https://github.com/leehongseok0223-design/eduprocess-app/releases/download/v1.3.4/Eduprocess-Mac-x64.zip) | ZIP을 풀고 앱을 응용 프로그램 폴더로 옮기세요. |

Mac은 macOS 13 이상을 지원합니다. 화면 왼쪽 위 **Apple 메뉴 → 이 Mac에 관하여**에서 칩 또는 프로세서를 확인하세요.

> 직접 받는 ZIP과 EXE는 Apple 공증과 Windows 게시자 서명 전이라 실행이 제한될 수 있습니다. [Apple 안내](https://support.apple.com/ko-kr/102445) · [Microsoft 안내](https://learn.microsoft.com/ko-kr/windows/apps/package-and-deploy/smartscreen-reputation)

[최신 설치 페이지](https://leehongseok0223-design.github.io/eduprocess-app/)　·　[버전별 변경 사항](https://github.com/leehongseok0223-design/eduprocess-app/releases)　·　[1.3.4 파일 체크섬](https://github.com/leehongseok0223-design/eduprocess-app/releases/download/v1.3.4/SHA256SUMS.txt)

## 화면 둘러보기

앱의 **분석** 탭에서 수학 수업 예시를 열면 개별 경로, 집단 비교, 학습 애니메이션까지 볼 수 있습니다.

<details>
<summary><strong>분석 화면 8개 펼치기</strong></summary>

### 어떤 활동 다음에 과제를 제출했을까요?

활동과 활동 사이의 화살표를 따라가며 자주 나타나는 순서를 확인하세요. 활동 하나를 선택하면 해당 활동이 있었던 기록을 볼 수 있습니다.

[![전체 학습 흐름과 활동 사이의 연결](./flow.png)](./flow.png)

| **전처리** | **개별 흐름** |
| --- | --- |
| [![작업표의 열 필터와 값 검색](./sheet.png)](./sheet.png) | [![하나의 학습 경로와 활동별 횟수](./individual.png)](./individual.png) |
| 필요한 행을 찾고, 여러 값을 골라 표를 정리합니다. | 한 케이스의 활동 순서와 반복을 확인합니다. |
| **집단 비교** | **활동 상세** |
| [![같은 위치의 활동을 나란히 배치한 A와 B의 지도](./comparison.png)](./comparison.png) | [![활동을 선택해 해당 케이스와 횟수를 보는 화면](./activity.png)](./activity.png) |
| 같은 활동에서 두 집단이 어디로 이동했는지 비교합니다. | 선택한 활동이 나타난 케이스와 횟수를 확인합니다. |

### 수업이 진행되면서 어떤 활동으로 이동했을까요?

왼쪽 **학습 흐름 → 학습 애니메이션**에서 재생을 누르세요. 주차별로 각 학습자의 마지막 활동 위치가 바뀝니다. 원하는 시점에서 멈춘 뒤 점을 선택해 해당 기록을 열 수 있습니다.

[![주차에 따라 학습자의 활동 위치가 바뀌는 학습 애니메이션](./animation.png)](./animation.png)

| **히트맵** | **학습자 분포** |
| --- | --- |
| [![학습자별로 각 활동에 머문 시간을 비교하는 히트맵](./heatmap.png)](./heatmap.png) | [![활동 수와 종류를 기준으로 그린 학습자 분포](./learners.png)](./learners.png) |
| 같은 활동에 머문 시간을 색으로 비교합니다. | 참여한 활동의 종류와 횟수를 함께 살펴봅니다. |

</details>

## 자주 묻는 질문

<details>
<summary><strong>내 구독으로 AI를 사용할 수 있나요?</strong></summary>

현재 요금제에서 [Codex](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan) 또는 [Claude Code](https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-max-or-ultra-plan)를 지원하면 해당 구독 계정으로 로그인해 연결할 수 있습니다. AI 사용량과 한도는 각 서비스의 요금제를 따릅니다.

</details>

<details>
<summary><strong>AI 없이 직접 정리할 수도 있나요?</strong></summary>

네. 수동 모드에서 필터, 정렬, 찾기·바꾸기, 채우기, 수식을 사용한 뒤 같은 방식으로 맵을 열 수 있습니다. 로컬 AI는 이 컴퓨터에서 실행하는 OpenAI 호환 서버에 직접 연결할 수 있습니다.

</details>

<details>
<summary><strong>정리한 표는 어떻게 저장하나요?</strong></summary>

전처리 시트의 **첫 열 고정** 옆에 있는 **다운로드**를 누르세요. `EduProcess-worksheet.xlsx`에는 적용한 수정 내용과 활동명, 새 열이 반영됩니다. 제외한 행은 빠지고, 화면 필터로 잠시 숨긴 행은 포함됩니다. 학번 등 식별 정보도 그대로 저장되므로 공유 전에 확인하세요. 이벤트 로그 CSV는 분석 화면의 **결과 다운로드**에서 저장할 수 있습니다.

</details>

<details>
<summary><strong>수업 기록은 어디에 저장되나요?</strong></summary>

원본 파일의 사본과 작업 내역은 사용 중인 컴퓨터에 보관합니다. 다른 컴퓨터와 자동으로 동기화하지 않습니다. 외부 AI를 사용하면 질문과 대화, 열 정보와 분석 요약 등이 해당 제공자에게 전송될 수 있습니다. 미리 개인정보를 제거하세요. [개인정보 처리방침](https://leehongseok0223-design.github.io/eduprocess-app/privacy.html)

</details>

<details>
<summary><strong>업데이트는 어떻게 받나요?</strong></summary>

Microsoft Store에서 설치했다면 Store에서 업데이트하세요. 직접 배포하는 1.3.4은 수동 설치용입니다. 기존 앱을 종료하고 [최신 설치 페이지](https://leehongseok0223-design.github.io/eduprocess-app/#install)에서 내 컴퓨터에 맞는 파일을 받으세요.

</details>

---

**CORAL SIG**　·　[설치 페이지](https://leehongseok0223-design.github.io/eduprocess-app/)　·　[문제 신고](https://github.com/leehongseok0223-design/eduprocess-app/issues)　·　[개인정보 처리방침](https://leehongseok0223-design.github.io/eduprocess-app/privacy.html)

문제를 신고할 때는 앱 버전과 운영체제, 재현 순서만 적어 주세요. 공개 게시판에 학생 이름과 ID, 수업 원본, 대화나 로그인 정보를 올리지 마세요.
