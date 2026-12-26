<a href="https://leehongseok0223-design.github.io/eduprocess-app/?v=1.3.2"><img src="./readme.png" width="100%" alt="Eduprocess by CORAL SIG · 수업 기록에서 학습 흐름을 한눈에. 수업 입장, 자료 열람, 강의 시청, 과제 제출을 잇는 학습 흐름 그림"></a>

<p align="center">
  <a href="https://leehongseok0223-design.github.io/eduprocess-app/?v=1.3.2#install"><strong>내 컴퓨터에 맞는 버전 받기</strong></a>　·　
  <a href="#화면-둘러보기">화면 둘러보기</a>　·　
  <a href="#처음-사용하기">처음 사용하기</a>　·　
  <a href="#자주-묻는-질문">자주 묻는 질문</a>
</p>

## Eduprocess 다운로드

**무료 · 시험판 1.3.2**　수업 기록을 직접 편집하고 학생들이 어떤 순서로 활동했는지 살펴보세요.

| 내 컴퓨터 | 설치 파일 | 설치 방법 |
| --- | --- | --- |
| **Windows · x64** | [**Microsoft Store ↗**](https://apps.microsoft.com/detail/9NCK4MT880WW) | 스토어에서 설치하고 업데이트합니다. |
| **Windows · x64** | [**EXE 받기 ↓**](https://github.com/leehongseok0223-design/eduprocess-app/releases/download/v1.3.2/Eduprocess-Windows-x64.exe) | EXE를 열어 현재 사용자 계정에 설치하세요. |
| **Mac · Apple Silicon** | [**M 시리즈용 받기 ↓**](https://github.com/leehongseok0223-design/eduprocess-app/releases/download/v1.3.2/Eduprocess-Mac-arm64.zip) | ZIP을 풀고 앱을 응용 프로그램 폴더로 옮기세요. |
| **Mac · Intel** | [**Intel Mac용 받기 ↓**](https://github.com/leehongseok0223-design/eduprocess-app/releases/download/v1.3.2/Eduprocess-Mac-x64.zip) | ZIP을 풀고 앱을 응용 프로그램 폴더로 옮기세요. |

Mac은 macOS 13 이상을 지원합니다. 화면 왼쪽 위 **Apple 메뉴 → 이 Mac에 관하여**에서 칩 또는 프로세서를 확인하세요.

> 직접 받는 ZIP과 EXE는 Apple 공증과 Windows 게시자 서명 전이라 실행이 제한될 수 있습니다. [Apple 안내](https://support.apple.com/ko-kr/102445) · [Microsoft 안내](https://learn.microsoft.com/ko-kr/windows/apps/package-and-deploy/smartscreen-reputation)

[최신 설치 페이지](https://leehongseok0223-design.github.io/eduprocess-app/)　·　[버전별 변경 사항](https://github.com/leehongseok0223-design/eduprocess-app/releases)　·　[1.3.2 파일 체크섬](https://github.com/leehongseok0223-design/eduprocess-app/releases/download/v1.3.2/SHA256SUMS.txt)

## 화면 둘러보기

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

## 처음 사용하기

1. **전처리** 탭에 엑셀 또는 CSV 파일을 놓습니다. 먼저 둘러보고 싶다면 **분석** 탭에서 예시 데이터를 선택할 수 있습니다.
2. **작업표**에서 필터와 정렬, 찾기·바꾸기, 채우기, 수식을 사용합니다. AI를 연결한 경우 질문으로 정리 방법을 요청하고 적용 전후를 비교해 보세요.
3. **분석**에서 한 경로를 구분할 값과 활동명, 시각을 확인합니다. 왼쪽 **학습 흐름** 메뉴에서 전체 흐름, 개별 흐름, 히트맵, 학습 애니메이션을 오갈 수 있습니다.
4. **결과 다운로드**로 정리한 엑셀이나 이벤트 로그 CSV를 저장합니다. 톱니바퀴 **설정 → 결과 저장 위치**에서 기본 폴더를 고를 수 있습니다.

## 자주 묻는 질문

<details>
<summary><strong>AI 계정이 필요한가요?</strong></summary>

수동 모드로 표를 편집하고 분석할 수 있습니다. 개인 AI를 쓰려면 해당 컴퓨터에 Codex 또는 Claude Code를 설치하고 **설정 → 내 AI 연결**에서 선택하세요. 각 서비스의 이용 조건과 사용량 한도가 적용됩니다. 로컬 Qwen을 사용하려면 별도 모델 서비스가 필요합니다.

</details>

<details>
<summary><strong>수업 기록은 어디에 저장되나요?</strong></summary>

원본 파일의 사본과 작업 내역은 사용 중인 컴퓨터에 보관합니다. 다른 컴퓨터와 자동으로 동기화하지 않습니다. 외부 AI를 사용하면 질문과 대화, 열 정보와 분석 요약 등이 해당 제공자에게 전송될 수 있습니다. 미리 개인정보를 제거하세요. [개인정보 처리방침](https://leehongseok0223-design.github.io/eduprocess-app/privacy.html)

</details>

<details>
<summary><strong>업데이트는 어떻게 받나요?</strong></summary>

Microsoft Store에서 설치했다면 Store에서 업데이트하세요. 직접 설치한 1.3.0부터 **설정 → 업데이트 확인**에서 새 버전을 확인할 수 있습니다. 자동 확인은 설정에서 켜거나 끌 수 있습니다. 이전 버전을 쓰고 있다면 [최신 설치 페이지](https://leehongseok0223-design.github.io/eduprocess-app/?v=1.3.2#install)에서 내 컴퓨터에 맞는 파일을 받으세요.

</details>

---

**CORAL SIG**　·　[설치 페이지](https://leehongseok0223-design.github.io/eduprocess-app/)　·　[문제 신고](https://github.com/leehongseok0223-design/eduprocess-app/issues)　·　[개인정보 처리방침](https://leehongseok0223-design.github.io/eduprocess-app/privacy.html)

문제를 신고할 때는 앱 버전과 운영체제, 재현 순서만 적어 주세요. 공개 게시판에 학생 이름과 ID, 수업 원본, 대화나 로그인 정보를 올리지 마세요.
