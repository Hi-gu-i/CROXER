# CROXER 개발 가이드

팀원과 AI가 같은 개발 환경에서 같은 이름과 파일 배치를 사용하기 위한 기준입니다. GitHub 작업 순서와 PR은 [협업 가이드](collaboration-guide.md), 설치 방법은 [README](../README.md)를 참고하세요.

## 개발 환경

- 화면은 **React**, 코드는 **TypeScript**, 스타일은 **CSS**를 사용합니다. `*.tsx`에는 화면과 컴포넌트를, `*.ts`에는 데이터 타입과 로직을 작성합니다. Vite로 앱을 실행하고 빌드합니다.
- Node.js 버전은 [`.nvmrc`](../.nvmrc), npm 환경은 README를 따릅니다. 처음 설치하거나 의존성이 바뀌면 `npm ci`, 화면을 확인할 때는 `npm run dev`를 사용합니다. `package-lock.json`은 함께 관리합니다.
- 새 라이브러리가 필요한 경우 사용 목적을 통합 담당과 확인하고 `package.json`과 `package-lock.json` 변경을 같은 PR에 담습니다. 코드 변경을 올리기 전에는 `npm run lint`, `npm run build`, 변경된 화면의 실제 동작을 확인합니다.

## 화면, 저장 로직, 서버의 역할

- 화면은 입력·클릭·화면 이동을 처리하고, 데이터가 필요한 경우 해당 기능의 저장·조회 함수에 요청합니다. 예를 들어 `ActivityMemoryCard.tsx`는 조건을 보여주고, `memoryStore.ts`는 활동 ID로 조건을 저장하고 불러옵니다. 브리핑도 같은 조회 함수를 사용합니다.
- 첫 UT는 브라우저에서 가상 데이터를 불러오고 참가자의 변경을 해당 세션에 저장하는 구성을 기준으로 합니다. 데이터베이스 서버 없이도 참가자 초기화, 일정 수락 후 반영, 역할 간 데이터 분리를 재현할 수 있습니다. 가상 초기 데이터와 참가자가 변경한 세션 데이터는 구분합니다.
- **데이터 접근 규칙 (팀 약속).** 모든 화면은 데이터·흐름 담당이 만든 저장·조회 함수로만 데이터를 읽고 씁니다. 화면 코드에서 브라우저 저장소(`localStorage` 등)나 `src/fixtures/`의 초기 데이터 파일을 직접 읽거나 쓰지 않습니다. 이렇게 해야 새로고침 후 유지와 진행자 초기화가 모든 화면에 똑같이 적용됩니다. 필요한 함수가 없으면 [AI 협업 요청 가이드](ai-collaboration.md)로 데이터·흐름 담당에게 요청합니다.
- **ID와 상태 값 (팀 약속).** 역할·활동·일정·자료·작업의 ID(`role-editor`, `activity-shoot`, `schedule-edit`, `job-shoot-extra` 등)와 상태 값(`waiting`, `queued`, `dismissed`, `simulated_sent` 등)은 [UT 데이터 베이스라인](ut-data-baseline.md)에 적힌 것을 그대로 씁니다. 각자 새로 만들지 않습니다. 베이스라인에 없는 ID가 필요하면 UT 담당이 초기 데이터에 추가하고 베이스라인에도 적습니다.
- 팀이 실제 AI API 호출이나 여러 기기 간 저장을 검증하기로 하면 서버를 별도로 추가합니다. 첫 서버 코드가 생기면 같은 저장소에 `server/`를 두고, 서버가 받을 값과 화면에 돌려줄 값, 실패했을 때의 표시를 프론트 담당과 서버 담당이 합의합니다. API 키는 서버 쪽에서 관리합니다.

## 파일을 둘 위치

현재 저장소에는 `src/main.tsx`, `src/App.tsx`, `src/index.css`가 있습니다. 아래 예시 폴더는 해당 기능이 처음 생길 때 만듭니다.

| 위치 | 넣을 내용 | 예시 |
| --- | --- | --- |
| `src/main.tsx` | 브라우저에서 앱을 시작하는 코드 | React 앱 실행 |
| `src/App.tsx` | 앱의 공통 화면 틀과 기능 화면 연결 | 홈에서 기억 화면 열기 |
| `src/index.css` | 앱 전체에 적용되는 기본 스타일 | 기본 글꼴과 바깥 여백 |
| `src/features/<기능명>/` | 기능 하나의 화면·전용 스타일·로직 | `briefing/BriefingPage.tsx`, `briefing/briefing-page.module.css` |
| `src/components/` | 둘 이상의 기능에서 쓰는 공통 UI | `PrimaryButton.tsx` |
| `src/data/` | 공용 데이터 타입과 저장·조회 함수. 데이터·흐름 담당만 수정 | `types.ts`, `utStore.ts`, `useUtSession.ts` |
| `src/fixtures/` | UT 시작 상태를 만드는 가상 데이터 | `croxer-ut-baseline.v1.json` |
| `docs/` | 기획, 디자인, 개발, 협업 기준 문서 | `dev-guide.md` |

기능 한 곳에서만 쓰는 부품은 그 기능 폴더에 함께 둡니다. `src/App.tsx`, 전역 CSS, 공통 UI, 개발 설정을 여러 작업에서 수정해야 하면, 담당자를 정해 먼저 합칠 작업의 순서를 맞춥니다.

첫 UT의 기능 폴더는 구현 순서에 맞춰 `setup/`, `home/`, `briefing/`, `schedule/`, `role-switch/`, `memory/` 등을 추가합니다. 예를 들어 브리핑 담당은 `features/briefing/`을, 역할 전환 담당은 `features/role-switch/`를 수정합니다. 여러 화면에서 쓰는 데이터는 소유 기능의 저장·조회 함수로 연결합니다.

## 저장·조회 함수 (`src/data/`)

화면은 아래 함수로만 UT 데이터를 읽고 씁니다. 타입은 `src/data/types.ts`, 함수는 `src/data/utStore.ts`에 있습니다. 필요한 함수가 없거나 동작을 바꿔야 하면 데이터·흐름 담당에게 요청합니다.

- **화면 다시 그리기.** 컴포넌트 맨 위에서 `useUtSession()`을 부른 뒤 조회 함수로 값을 읽습니다. 저장 함수를 부르면 값을 쓰는 모든 화면이 함께 갱신됩니다.
- **저장 위치.** 참가자 세션은 브라우저 저장소의 UT 전용 키 `croxer-ut-session` 하나에 저장되어 새로고침해도 유지됩니다. 주소에 `?room=방번호`가 있으면 방마다 `croxer-ut-session:room:방번호`에 따로 저장하고, 같은 방의 다른 기기와 맞춥니다(아래 '방 연결'). 같은 컴퓨터의 다른 탭에서 바뀐 값은 브라우저의 `storage` 이벤트에 담긴 값으로 받고, 받은 값을 다시 저장하지 않습니다. 방에 연결된 동안에는 탭마다 따로인 저장소(sessionStorage)를 써서, 같은 브라우저에서 방 주소를 두 탭으로 열어도 서로의 중간 상태로 화면이 바뀌지 않습니다. 초기 데이터는 읽기 전용이며 세션과 섞이지 않습니다.
- **상태 규칙.** 함수가 [PRD](prd.md) 6.2를 지킵니다. 예를 들어 `completeActivity`는 현재 역할과 AI 작업 상태를 바꾸지 않고, `requestAiJob`은 작업을 완료로 만들지 않습니다. 화면에서 상태 값을 직접 조합하지 않습니다.

| 화면·기능 | 조회 | 저장·변경 |
| --- | --- | --- |
| 공통 | `getRoles`, `getRole`, `getActivities`, `getActivity`, `getSchedules`, `getSchedule`, `getScheduleByActivity`, `getActiveRoleId`, `getCurrentActivityId`, `getToday` | — |
| 브리핑(F-03) | `getBriefingItems`, `getBriefingOrder`, `isBriefingConfirmed` | `saveBriefingOrder(앞 세 일정 ID)` — 뒤 두 칸은 자동 고정, `confirmBriefing()` — 첫 활동으로 진입하고 그 활동 ID를 돌려줌 |
| 활동 순서·홈·전환 패널 | `getEntryOrder`, `getNextActivityId`, `isUtFlowFinished` | `enterActivity(활동 ID)` — 역할·열린 활동 변경, 일정 진행 중, `markActivityShown(활동 ID)` — 홈 카드가 뜰 때 일정만 진행 중, `completeActivity(활동 ID)` — 일정 완료, 다음 활동 ID를 돌려줌 |
| 자료(Task 4) | `getResources(활동 ID)`, `getResource` — AI 작업 결과는 완료 전 숨김 | — |
| 비 알림(Task 6) | `getFiredAlerts(활동 ID)`, `getAlert`, `isAlertFired` | `fireAlert` — 진입 10초 후·진행자 패널, `markAlertRead` |
| 러닝 문의·코스·공지(Task 8) | `getFiredInquiries`, `isInquiryFired`, `getAiAssessment(문의 ID)`, `getCourses`, `getSelectedCourseId`, `getAnnouncement(활동 ID)` — 선택 코스·집결지 반영 | `fireInquiry` — 진입 시·진행자 패널, `selectCourse`, `sendAnnouncement` — 한 번만, 코스 선택 후에만 |
| AI 작업(Task 9) | `getAiJobs`, `getAiJob`, `isAiJobRequested` | `requestAiJob` — `queued`, 한 번만, `markAiJobRunning` — `running`, `markAiJobCompleted` — `completed`(실행 중일 때만) |
| 채팅 입력 | `findKeywordReply(활동 ID, 입력)`, `getFallbackChoices(활동 ID)` | — |
| 스케줄(F-11) | `getScheduleSections()` — 진행 완료·진행 중·백그라운드·진행 후 | — |
| 진행자 패널 | — | `resetUtSession()`, `skipToNextActivity()`, `fireAlert`, `fireInquiry` |
| 방 연결(다른 기기) | `getUtRoomId()` — 방 번호 또는 `null`, `getUtSyncStatus()` — `local`(방이 없거나 데이터베이스 주소가 설정되지 않음) / `connecting` / `connected` / `offline`(연결이 끊김), `subscribeUtSyncStatus(listener)` | `createUtRoomId()` — 새 6자리 방 번호, `buildUtRoomUrl(방번호, 'participant' \| 'facilitator')` — 참가자·진행자 주소 |
| 앱 셸(화면 이동) | `subscribeUtExternalChange((이전, 다음) => …)` — 다른 탭·다른 기기에서 세션이 바뀌었을 때만 부름. 이 기기의 변경에는 부르지 않음 | — |

초기 데이터는 UT 담당의 `src/fixtures/croxer-ut-baseline.v1.json`을 쓰며, 이 파일은 `types.ts`의 `UtBaseline` 모양을 따릅니다. 화면에서 이 파일을 직접 불러오지 않고 위 함수로 읽습니다.

### 방 연결 (참가자·진행자가 서로 다른 기기일 때)

참가자 휴대폰과 진행자 휴대폰이 같은 방 번호로 앱을 열면 세션이 서로 맞춰집니다. 서버 코드는 두지 않고 Firebase Realtime Database를 주소(REST)로만 씁니다. 추가 라이브러리는 없습니다. 코드는 `src/data/utRoomSync.ts`에 있고, 화면은 위 표의 함수만 씁니다.

- **주소.** 참가자 `https://배포주소/?room=482193`, 진행자 `https://배포주소/?room=482193#facilitator`. 방 번호가 없으면 지금처럼 기기 안에서만 동작하고, 같은 컴퓨터의 탭끼리는 브라우저 저장소로 맞춰집니다.
- **맞추는 방식.** 이 기기에서 바뀔 때마다 세션의 바뀐 칸만(예: `scheduleStatus/schedule-run`) `rooms/{방번호}/session`에 올리고, 다른 기기의 변경은 듣기 연결로 받습니다. 그래서 진행자가 비 알림을 띄우는 순간 참가자가 코스를 골라도 둘 다 남습니다. 같은 칸을 두 기기가 동시에 바꾸면 서버에 나중에 도착한 값이 남습니다. 나중에 연 기기는 지금 값을 먼저 받습니다. 기기 시계는 순서 판단에 쓰지 않습니다.
- **끊겼을 때.** 기기 안의 상태로 계속 동작하고(`offline`), 다시 연결되면 보내지 못한 변경을 올립니다. 보내지 못한 변경이 없으면 서버 값을 받습니다.
- **버전.** 두 기기는 같은 배포를 열어야 합니다. 저장 형식 버전(`version`)이 다른 값은 반영하지 않으니, 배포 뒤에는 두 기기를 모두 새로고침합니다.
- **개인정보.** 주고받는 값은 진행 상태(`UtSession`)뿐입니다. 참가자 이름 같은 개인정보와 개입 기록은 올리지 않습니다.

**처음 설정 (팀원이 한 번)**

1. [Firebase 콘솔](https://console.firebase.google.com)에서 프로젝트를 만들고, 빌드 → Realtime Database → 데이터베이스 만들기를 누릅니다. 위치는 가까운 곳(예: 싱가포르 `asia-southeast1`), 시작 모드는 '잠금 모드'를 고릅니다.
2. Realtime Database의 규칙 탭에 아래 규칙을 붙여 넣고 게시합니다. `rooms/{6자리 숫자}/session`만 읽고 쓸 수 있고, 세션 모양이 아니면 쓰지 못합니다.
3. 데이터 탭 위쪽의 데이터베이스 주소(`https://…firebasedatabase.app`)를 복사합니다.
4. Vercel 프로젝트 → Settings → Environment Variables에 `VITE_FIREBASE_DATABASE_URL`로 넣고(Production·Preview 모두), 다시 배포합니다. 로컬에서 시험할 때는 `.env.local`에 같은 이름으로 넣습니다. `.env.local`은 저장소에 올라가지 않습니다.

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "rooms": {
      "$room": {
        ".read": "$room.matches(/^[0-9]{6}$/)",
        ".write": "$room.matches(/^[0-9]{6}$/)",
        "session": {
          ".validate": "!newData.exists() || newData.hasChildren(['version', 'startedAt', 'updatedAt', 'briefingOrder', 'scheduleStatus'])"
        },
        "$other": { ".validate": false }
      }
    },
    "ut2Survey": {
      "$participant": {
        ".write": "$participant.matches(/^[a-z0-9]{10}$/) && newData.exists()",
        ".validate": "newData.hasChildren(['version', 'participant', 'finishedAt', 'answers']) && newData.child('participant').val() === $participant"
      }
    }
  }
}
```

`VITE_`로 시작하는 값은 배포된 화면 코드에 들어가므로 비밀이 아닙니다. 데이터베이스는 위 규칙이 지키며, 방 번호를 아는 사람만 그 방을 읽고 쓸 수 있습니다. 비밀키(서비스 계정 키 등)는 쓰지 않습니다.

## 2차 UT 체험 데이터

**진입 방법.** 2차 UT는 기본 주소 `/`에서 열리고, 기존 `/?ut=2` 링크도 같은 2차 화면을 연다. MAZE 참가자 링크에는 `https://croxer.vercel.app/`를 쓴다. 1차 화면이 필요하면 별도 배포 주소 `https://croxer-ut1.vercel.app/`을 사용하고, 이 앱에서는 `/?ut=1`로 열 수 있다.

2차 UT 생성형 UI 체험에서 온보딩·일정·핵심 블록·전환 화면·홈이 함께 쓰는 데이터다. 타입과 고르는 값 목록은 `src/data/ut2Types.ts`에 있고, 데이터·흐름 담당(지유)만 수정한다. 1차 타입(`types.ts`)과 섞지 않는다. 저장·조회 함수는 `src/data/ut2Store.ts`, 화면을 다시 그리는 훅은 `useUt2Session()`(`src/data/useUt2Session.ts`)이다. 화면은 1차와 같이 이 함수로만 데이터를 읽고 쓰고, 세션 필드를 직접 읽지 않는다.

- **저장 위치 (2026-12-02 정함).** 2차 세션은 브라우저 저장소의 2차 전용 키 `croxer-ut2-session` 하나에만 저장한다. 1차 키(`croxer-ut-session`)와 섞지 않는다. 2차 UT는 MAZE로 참가자가 각자 기기에서 진행하므로 다른 기기 연결(`?room=`)과 진행자 초기화를 두지 않는다. 저장 형식이 바뀌면 `version`을 올려 이전 저장값을 버리고 처음부터 시작한다. 개발 중에 처음부터 다시 보려면 브라우저 저장소에서 이 키를 지운다.

- **ID.** 역할은 참가자가 만들기 때문에 이름 대신 자리로 ID를 정한다. 역할 A는 `role-a`, 역할 B는 `role-b`다. 일정 카드 ID는 역할과 액션을 이어 붙인 `role-a:reschedule` 꼴이다. 1차 베이스라인 ID와 겹치지 않는다.
- **액션 이름.** 코드에서는 바꾸기 `reschedule`, 고르기 `choose`, 알리기 `notify`, 챙기기 `checklist`로 쓴다.
- **역할 색.** 새 토큰 없이 기존 역할 토큰을 쓴다. A는 `--color-role-leader-strong`·`--color-role-leader-soft`(노랑), B는 `--color-role-editor-strong`·`--color-role-editor-soft`(보라)이며, `UT2_ROLE_COLORS`로 가져다 쓴다.
- **고르는 값.** 칩에 보여줄 값과 문구는 화면에 직접 쓰지 않고 `UT2_ROLE_KINDS`, `UT2_ACTIONS`, `UT2_CHOOSE_PRIORITIES`, `UT2_CHECKLIST_TIMINGS`, 글자 수는 `UT2_TEXT_LIMITS`에서 가져온다.

**역할 `Ut2RoleDraft` → `Ut2RoleProfile`.** 온보딩 1·2화면에서는 액션을 고르기 전이라 `actions`가 없는 `Ut2RoleDraft`를 저장한다(`saveUt2Role`). 3화면에서 액션 두 개를 저장하면(`saveUt2Actions`) 둘을 합친 `Ut2RoleProfile`이 완성된다. 일정 카드와 핵심 블록은 완성된 `Ut2RoleProfile`만 받는다.

| 필드 | 값 | 제약 |
| --- | --- | --- |
| `id` | `role-a` / `role-b` | 자리로 고정 |
| `name` | 역할 이름 | 직접 입력, 최대 10자, 두 역할 이름은 달라야 함 |
| `kind` | `exercise` 운동 / `hobby` 취미·창작 / `study` 공부 / `work` 일·모임 / `care` 생활·돌봄 | 필수 |
| `activityName` | 활동 이름 | 사전·종류에서 자동 제안, 고칠 수 있음, 최대 16자 |
| `time` | 24시간제 두 자리 `HH:MM`(예: `06:30`, `21:05`), 분은 1분 단위 | 필수, 두 역할이 같아도 됨. 화면은 `UT2_DEFAULT_TIME`(`07:00`)으로 시작하고 휠에서 고른 시·분은 `formatUt2Time(시, 분)`으로 저장 형식을 만든다. 비었거나 형식이 틀리면 저장하지 않음 |
| `companionName` | 함께하는 사람 또는 `null` | 선택, 최대 6자, 별명 권장. 비었거나 공백뿐이면 `null`로 저장(빈 문자열로 두지 않음) |
| `actions` (`Ut2RoleProfile`에만) | 액션 두 개 | 온보딩 3화면. 한 역할에서 같은 액션 두 번은 안 됨, 두 역할끼리는 겹쳐도 됨 |

**액션 조건 `Ut2ActionCondition`** (온보딩 4화면, 카드마다 하나)

| 액션 | 필드 | 값 |
| --- | --- | --- |
| 바꾸기 | `reason` | 역할 사전의 이유 후보 3개(없으면 종류 기본값) 중 하나의 문구 |
| 고르기 | `priority` | `near` 가까움 / `roomy` 여유 / `cheap` 비용 |
| 알리기 | `recipient`, `recipientKind` | 함께하는 사람 이름(`companion`, 문장 틀이 "님"을 붙임) 또는 사전의 상대 호칭(`counterpart`, 부르는 말 그대로) |
| 챙기기 | `timing` | `beforeLeaving` 출발 전 / `firstVisit` 처음 가는 날(항목 1~2개 추가) |

**일정 카드와 블록**

| 타입 | 담는 값 | 쓰는 곳 |
| --- | --- | --- |
| `Ut2ScheduleCard` | 카드 ID, 역할, 액션, 조건, 상태(1차와 같은 `waiting` · `in_progress` · `done`), 순서상 위치(1~4) | 오늘의 일정, 홈 |
| `Ut2BlockInput` | 카드, 역할 프로필, 같은 역할의 앞 결과(`carryOvers`), 이어서 할 때 복원할 진행 상태(`resume`, 처음이면 `null`) | 고정 틀이 핵심 블록에 넘김 |
| `Ut2BlockProgress` | 블록 안 단계(`step`)와 중간 선택(`draft`) | 블록이 선택할 때마다 저장. 홈에 갔다 와도 멈춘 단계와 선택이 그대로 보임 |
| `Ut2BlockDraft` | 바꾸기: 1단계 고른 것(`decision`: `move` 옮기기 · `keep` 그대로 두기, 고르기 전 `null`)과 2단계 고른 대안(`later`·`tomorrow`·`saturday`, 고르기 전 `null`) / 고르기: 고른 장소(`a`·`b`·`c`, 고르기 전 `null`) / 알리기: 말투(`polite`·`short`) / 챙기기: 체크한 항목 번호 | `Ut2BlockProgress`의 중간 선택. 처음 값은 `getUt2InitialBlockDraft(액션)`. 알리기는 초안이 '정중하게'로 먼저 보이고 칩으로 바꾸므로 고르지 않은 상태가 없다 |
| `Ut2BlockResult` | 결과 한 줄(`summary`), 다음 액션에 넘길 값(`carryOver`), 끝난 시각 | 핵심 블록이 끝나면 돌려줌 → 전환 화면, 같은 역할의 다음 액션 |
| `Ut2CarryOver` | 바꾸기: 원래 시각·고른 대안 / 고르기: 고른 장소 | 같은 역할의 알리기 본문. 다른 역할로는 넘어가지 않음 |
| `Ut2Position` | 온보딩 단계, 오늘의 일정, 액션(카드 ID), 전환(방금 끝난 카드 ID), 끝남 | 홈의 이어서 하기 |
| `Ut2RoleDictionaryEntry` | 역할 사전 한 줄(엑셀 '역할 사전' 시트와 같은 열) | 활동 이름 제안, 장소 단어, 상대 호칭, 이유 후보, 챙길 항목 |

**함수.** 이름이나 하는 일이 바뀌면 이 표를 먼저 고친다. 화면 맨 위에서 `useUt2Session()`을 부르고 아래 함수로 값을 읽으면 저장할 때마다 다시 그려진다.

| 화면·기능 | 조회 | 저장·변경 |
| --- | --- | --- |
| 온보딩 | `getUt2RoleDraft(역할 ID)` — 액션 전 값 또는 `null`, `getUt2Role(역할 ID)` — 완성된 프로필 또는 `null`, `suggestUt2ActivityName(역할 이름, 종류)` — 사전의 대표 활동 이름, 없으면 역할 이름, `getUt2ReasonChoices(역할 ID)` — 이유 후보 3개, `getUt2RecipientChoices(역할 ID)` — 함께하는 사람(있으면 먼저)과 상대 호칭 | `saveUt2Role(Ut2RoleDraft)`, `saveUt2Actions(역할 ID, 액션 두 개)` — 역할을 먼저 저장해야 함, `saveUt2Conditions(조건 목록)` — 카드 목록은 세션에 저장된 역할별 액션에서 만들고 순서를 역할 A 두 장, 역할 B 두 장으로 정함. 셋 다 검증에 걸리면 저장하지 않고 오류 목록을 돌려주며, 빈 배열이면 저장된 것. 순서를 확정한 뒤에는 저장하지 않음 |
| 오늘의 일정 | `getUt2Cards()` — 정한 순서대로 네 장, 온보딩을 마치기 전이면 빈 배열 | `saveUt2CardOrder(카드 ID 네 개)` — 네 장을 빠짐없이 한 번씩, 확정 뒤에는 `false`, `confirmUt2Order()` — 첫 카드를 진행 중으로 바꾸고 위치를 그 카드의 액션 화면으로 옮긴 뒤 카드 ID를 돌려줌(준비 전이면 `null`) |
| 액션 화면·핵심 블록 | `getUt2BlockInput(카드 ID)` — 카드·역할·같은 역할 앞 결과·복원할 진행 상태, `getUt2RoleWords(역할 ID)` — 장소 단어·장소 예시·상대 호칭·이유 후보·챙길 항목, `getUt2RoleTime(역할 ID)` — 참가자가 정한 시각 그대로, 예: `06:30`. 블록과 갤러리는 세션 대신 역할 값으로 계산하는 `getUt2WordsForRole(역할)`, `getUt2TimeOfRole(역할)`, `getUt2RescheduleChoices(역할, 이유)` — 바꾸기 대안 3개(오늘 늦게는 원래 시각 + 3시간. 이유가 휴관·휴무·통제처럼 그날 하루 못 가는 것이거나, 3시간 뒤가 자정을 넘으면(원래 시각 21:00 이후) 오늘 늦게를 빼고 내일·모레 같은 시각·토요일), `getUt2PlaceChoices(역할, 우선순위)` — 고르기 후보 3개를 쓴다 | `saveUt2BlockProgress(카드 ID, Ut2BlockProgress)` — 단계나 선택이 바뀔 때마다, `completeUt2Card(결과)` — 결과는 `Ut2BlockResultInput`(끝난 시각은 저장 함수가 찍음). 카드를 끝냄으로 바꾸고 위치를 전환 화면(마지막이면 끝남)으로 옮긴 뒤 다음 카드 ID 또는 `null`을 돌려줌. 두 번 눌려도 결과는 처음 것만 남음 |
| 전환 화면·홈 | `getUt2Position()` — 멈춘 곳(홈에 들어가는 것만으로는 바뀌지 않음), `getUt2Result(카드 ID)`, `getUt2Progress()` — 끝난 개수·전체 개수·다음 카드 | `saveUt2Position(위치)` — 흐름에 맞지 않으면 `false`. 액션 화면은 순서 확정 뒤 다음에 할 카드로만 갈 수 있고 그 카드를 진행 중으로 바꿈. 온보딩·오늘의 일정은 확정 전에만, 끝남은 네 장을 다 끝낸 뒤에만 |

**저장 함수를 부르는 곳 (2026-12-02 정함).** 같은 값을 두 화면이 따로 저장하면 이어하기가 꼬이므로, 값마다 부르는 곳을 하나로 정한다.

| 부르는 곳 | 부르는 함수 | 부르는 때 |
| --- | --- | --- |
| 핵심 블록(바꾸기·고르기 지유, 알리기·챙기기 민선) | `saveUt2BlockProgress` | 블록 안 단계나 중간 선택이 바뀔 때마다 |
| 핵심 블록 | `completeUt2Card` | 블록이 끝날 때 한 번. 카드 상태와 결과, 다음 위치(전환 또는 끝남)는 이 함수가 함께 저장한다 |
| 전환 화면(민선) | `saveUt2Position` | 전환 화면에서 다음 액션으로 넘어갈 때 |
| 온보딩(민선) | `saveUt2Role`, `saveUt2Actions`, `saveUt2Conditions`, `saveUt2Position` | 각 화면의 다음 버튼을 누를 때 값을 저장하고, 다음 온보딩 단계나 일정 화면으로 위치를 옮김 |
| 오늘의 일정(지유) | `saveUt2CardOrder`, `confirmUt2Order` | 순서를 바꿀 때, 확정할 때(확정하면 위치가 첫 액션으로 옮겨짐) |
| 홈(민선) | 없음 | 홈에 들어가도 위치는 그대로다. '이어서 하기'는 `getUt2Position()`의 화면을 연다 |

블록은 `saveUt2Position`을 부르지 않고, 고정 틀은 블록의 진행 상태를 저장하지 않는다. 블록이 끝난 뒤 전환 화면이나 끝남으로 옮기는 일은 `completeUt2Card`가 한다.

**블록과 틀의 약속.** 핵심 블록 컴포넌트는 모두 `Ut2BlockProps`(`src/features/ut2-blocks/shared/blockContract.ts`)를 받는다. 틀(민선)은 `getUt2BlockInput(카드 ID)` 값을 `input`으로 넘기고, 카드가 바뀔 때 블록이 새로 그려지도록 `key`에 카드 ID를 넣는다. 하단 버튼은 틀이 그리지만 문구·활성 여부·누를 때 할 일은 블록이 `onFooterChange({ label, isEnabled, onPress })`로 알린다. 틀은 `useState`의 set 함수처럼 바뀌지 않는 함수를 넘긴다. 블록은 공용 부품(`shared/BlockParts.tsx`)과 상태 도구(`shared/useUt2BlockState.ts`의 `useUt2BlockProgress`·`useUt2BlockFooter`)로 만들고, 헤더·홈 버튼·진행 표시·맥락 줄·하단 버튼은 그리지 않는다. 부품 모양은 개발 서버에서 `/src/features/ut2-blocks/gallery/index.html`(갤러리, 앱과 연결하지 않음)로 시안과 비교한다. 갤러리처럼 개발 중에만 여는 미리보기 페이지는 `index.html`에 `<html data-ut2-storage="memory">`를 붙인다. 그러면 2차 저장 함수가 브라우저 저장소를 읽거나 쓰지 않아, 같은 주소에서 테스트 중인 앱 세션(`croxer-ut2-session`)을 바꾸지 않는다.

**바꾸기·고르기 블록 (2026-12-04 정함).** 바꾸기는 `reschedule/RescheduleBlock.tsx`, 고르기는 `choose/ChooseBlock.tsx`이고 문구는 각 폴더의 `rescheduleCopy.ts`·`chooseCopy.ts`에 모았다(확정 전 문구 포함, 문구가 정해지면 이 파일만 고친다). 조사는 `shared/josa.ts`의 `withJosa`로 붙인다.
- 블록이 끝나면 결과 한 줄만 남는 단계를 보여주고, 거기서 하단 '다음'을 누를 때 `completeUt2Card`를 부른다. 그다음 위치가 전환 화면(마지막이면 끝남)으로 옮겨진다.
- 바꾸기에서 '그대로 두기'를 고르면 2·3단계 없이 바로 결과 한 줄('07:00 그대로')로 가고, 알리기에 넘기는 값은 없다. 옮기면 결과는 '07:00 → 내일 07:00', 넘기는 값은 원래 시각과 바뀐 뒤 값이다.
- 고르기 후보는 세 개로 고정하고 하나씩 뛰어나게 했다(A 가까움 350m·여유 보통·1.2만원, B 비용 800m·여유 빠듯·8천원, C 여유 1.2km·여유 넉넉·1만원). 고른 우선순위에 맞는 후보에 추천 배지를 붙이고, 다른 후보도 고를 수 있다. 이름은 사전의 장소 단어에 A·B·C를 붙인다. 수치는 예시 값이다.

**오늘의 일정 화면.** `src/features/ut2-schedule/`의 `Ut2SchedulePage` 한 화면이다. 따로 있던 일정 조정 화면은 합쳐서, 카드를 보는 화면에서 바로 순서를 바꾼다. 1차 브리핑 배치를 따르고, 카드에는 역할 태그(A 노랑·B 보라), 역할의 활동 시각, 활동 이름, 액션과 고른 조건 한 줄을 보여 준다. 손잡이로 끌거나 위아래 화살표로 옮기면 놓는 순간 `saveUt2CardOrder`, '이 순서로 시작'은 `confirmUt2Order`를 부른다. 온보딩 마지막 화면의 버튼과 같은 자리라 들어온 직후 0.5초는 시작을 받지 않는다(두 번 눌러 순서를 건너뛰지 않게). 앱 연결(`App.tsx`)은 저장된 위치가 `schedule`일 때 이 화면을 띄우면 된다. 문구는 `scheduleCopy.ts`에 모았다(확정 전). 개발 서버에서 `/src/features/ut2-schedule/preview/index.html`(앱과 연결하지 않음)을 열면 예시 온보딩 값을 넣고 이 화면을 볼 수 있다. 미리보기는 `data-ut2-storage="memory"`로 메모리에만 저장해 앱 세션을 바꾸지 않고, 새로고침하면 처음부터 다시 시작한다. 손잡이 이름에는 같은 역할의 두 카드를 구분하도록 액션 이름을 넣는다.

**역할 사전 (2026-12-04 정함).** 원본은 팀 드라이브의 엑셀 `CROXER_2차UT_역할사전.xlsx`이고, 지유와 민선이 엑셀에서 고친다. 지유가 '역할 사전'·'종류 기본값' 시트를 `src/data/ut2RoleDictionary.ts`로 옮긴다. 이 코드 파일은 직접 고치지 않고, 엑셀을 고친 뒤 다시 옮긴다. 옮길 때 종류 값, 이유 3개·준비물 4개·처음 가는 날 추가 1~2개, 역할 이름 10자·활동 이름 16자, 두 역할에 같은 비슷한 이름이 없는지 확인하고, 맞지 않는 줄은 넣지 않고 알린다. 종류는 다섯 개(운동, 취미·창작, 공부, 일·모임, 생활·돌봄)다. 엑셀 '종류 기본값'에 생활·돌봄 줄이 아직 없어, 그 줄이 생길 때까지 AI가 쓴 초안 단어를 쓴다. 역할 이름이나 비슷한 이름이 공백·대소문자와 상관없이 맞으면 사전 단어를, 없으면 참가자가 고른 종류의 기본값을 쓴다. 화면은 이 파일을 직접 읽지 않고 `getUt2RoleWords` 같은 조회 함수를 쓴다.

**입력 검증.** 최종 검증은 저장 함수가 한다. 규칙은 `src/data/ut2Validation.ts` 한 곳에 두고, 화면은 같은 함수를 불러 입력 중에 오류를 보여주고 저장 버튼을 막는다. 화면에서 규칙을 따로 만들지 않는다.

| 함수 | 보는 것 | 돌려주는 오류(`code`) |
| --- | --- | --- |
| `validateUt2RoleDraft(역할, 다른 역할?)` | 역할 이름·활동 이름·활동 시각이 비었는지, 글자 수(10·16·6자), 두 역할 이름이 같은지(앞뒤 공백·대소문자 무시), 활동 시각이 `HH:MM`인지(`isUt2Time`) | `required`, `tooLong`(`limit` 포함), `duplicateName`, `invalidTime` |
| `validateUt2Actions(액션 목록)` | 비었는지, 같은 액션 두 번, 두 개인지 | `required`, `duplicateAction`, `wrongCount` |
| `validateUt2Conditions(역할별 액션, 조건)` | 저장된 역할별 액션으로 만든 카드(`getUt2CardIds`)마다 조건이 있고 액션이 맞는지, 이유·받는 사람 문구가 비지 않았는지. 화면이 넘긴 카드 목록은 쓰지 않음 | `missingCondition`(`cardId` 포함), 액션을 안 고른 역할이 있으면 `required`(`field: actions`) |
| `normalizeUt2RoleDraft(역할)` | 검증이 아니라 저장 직전 정리. 역할 이름·활동 이름·함께하는 사람의 앞뒤 공백을 지우고, 함께하는 사람이 비면 `null`로 바꿈. `saveUt2Role`이 검증을 통과한 값을 이 함수로 바꿔 저장 | — |

오류는 `{ field, code }` 목록으로 돌아온다. `field`(`name`·`activityName`·`time`·`companionName`·`actions`·`conditions`)로 어느 칸 아래에 표시할지 정하고, 기본 문구는 `getUt2ValidationMessage(오류)`로 가져온다. 비어 있을 때 문구는 칸마다 다르다(역할 이름 '역할 이름을 입력해 주세요.', 활동 이름 '활동 이름을 입력해 주세요.', 활동 시각 '활동 시각을 골라 주세요.', 액션 '액션을 골라 주세요.'). 시각 형식이 틀리면 '시각을 다시 골라 주세요.'. 글자 수는 `countUt2Chars`로 센다. 화면에 보이는 글자 하나를 한 글자로 세서, 👩‍💻처럼 여러 코드 포인트로 된 이모지나 국기도 한 글자다.

## 2차 UT 행동 기록 (Clarity)

참가자가 어디를 눌렀는지(히트맵), 어떻게 움직였는지(세션 녹화), 헛클릭·빠른 연타가 어디서 나왔는지를 [Microsoft Clarity](https://clarity.microsoft.com)(무료)로 모은다. MAZE 무료 요금제는 웹사이트 연결이 안 되기 때문이다. 코드는 `src/data/ut2Analytics.ts` 하나이고, `ut2Store.ts`가 앱 시작 때 한 번 부른다. 라이브러리는 추가하지 않는다.

- **켜지는 곳.** 2차 참가자 화면에서만 켠다. 1차 화면(`?ut=1`), 팀 검토(`?review=1`), 블록 갤러리 같은 개발용 미리보기(`data-ut2-storage="memory"`), 기록 끄기(`?track=0`)에서는 Clarity를 불러오지 않는다. 팀원이 배포 화면을 확인할 때는 `?track=0`을 붙여 참가자 데이터에 섞이지 않게 한다.
- **참가자 링크.** 모두 같은 주소를 보내면 된다. 참가자마다 익명 번호가 Clarity 사용자 ID와 태그 `participant`로 남는다(아래 '설문 결과 저장'). `https://croxer.vercel.app/?pid=P03`처럼 번호를 붙이면 그 번호가 사용자 ID와 `pid` 태그로 남는다. 번호는 영문·숫자·`-`·`_` 20자까지만 받고, 이름·연락처는 넣지 않는다.
- **화면 태그.** 진행 위치가 바뀔 때마다 태그 `screen`(`onboarding:roleA`, `schedule`, `action:reschedule`, `transition:choose`, `finished` 등)·`action`·`role`을 붙이고, 같은 이름의 사용자 이벤트 `screen:…`을 남긴다. 대시보드의 Filters → Custom tags 또는 Smart events에서 화면·액션별로 녹화와 히트맵을 거른다. 참고로 2차 화면은 주소가 바뀌지 않아 주소(URL)로는 화면을 구분할 수 없다.
- **다른 화면에서 태그 남기기.** 리포트 A/B 시안처럼 화면 안에서 구분할 값은 `tagUt2Analytics(키, 값)`, 눌린 순간을 남길 때는 `trackUt2Event(이름)`을 부른다. 기록이 꺼져 있으면 아무 일도 하지 않는다.
- **마무리 설문 태그.** 리포트 일간·주간·역할에서 보인 질문에 모두 답하면 맨 아래에 생기는 `설문 시작하기`로 여는 마무리 설문(`src/features/ut2-survey/`)은 하단 탭을 숨기고, 단계마다 카드 두 장 중 하나를 고르고 `다음`을 누를 때 값을 남긴다. 카드 순서는 참가자마다 고정된 무작위로 섞으므로 태그에는 자리(A·B)가 아니라 뜻을 남긴다. 01 역할 입력은 `survey_role_input` = `smooth`(막힘 없음)·`stuck`(막힘), 02 내 역할에 맞춘 화면은 `survey_generated` = `fit`(맞춘 화면)·`same`(같은 화면). 03 리포트 A/B는 카드 이름을 그래프 1·2로만 보여 주고, 참가자에게 보인 자리마다 `ab_자리번호_seen`(리포트에서 본 쪽), `ab_자리번호_pick`(설문에서 고른 쪽), `ab_자리번호_same`(`yes`·`no`)을 남긴다. 예: `ab_W-02.1_pick = B`. 단계마다 이벤트 `survey:키`, 마치면 `survey:done`을 남긴다. 두 번째 단계부터 `이전`으로 앞 단계에 돌아가 답을 바꿀 수 있고(이벤트 `survey:back`), 바꾼 뒤 `다음`을 누르면 같은 태그에 새 값을 다시 남기므로 단계마다 마지막 값을 답으로 본다. 리포트 질문 답은 고를 때마다 `rq_자리번호`에 고른 문구를 남긴다. 고른 값은 브라우저 저장소에 쓰지 않는다. 마친 화면에는 감사 문구만 두고 답 요약은 보여 주지 않는다. `설문 마치기`를 누르면 전체 답(단계 순서대로, 그래프 단계는 본 쪽 포함)과 리포트 질문 답을 Firebase에도 한 번 저장한다(아래 '2차 UT 설문 결과 저장').
- **개인정보.** Clarity 기본 마스킹(Balanced)을 유지해 입력칸 글자가 녹화에 보이지 않게 한다. 참가자 안내문에 "화면 사용 기록(클릭·스크롤·화면 녹화)을 익명으로 수집한다"는 동의 문구를 넣는다. 녹화와 내보낸 데이터는 저장소·PR·캡처에 넣지 않는다.

**처음 설정 (한 번)**

1. [clarity.microsoft.com](https://clarity.microsoft.com)에 로그인하고 새 프로젝트를 만든다. 웹사이트 주소는 `https://croxer.vercel.app`.
2. 설치 방법 화면은 건너뛰고, Settings → Overview의 **Project ID**를 복사한다.
3. Vercel 프로젝트 `croxer` → Settings → Environment Variables에 `VITE_CLARITY_PROJECT_ID`로 넣고(Production·Preview) 다시 배포한다. 로컬에서 시험할 때는 `.env.local`에 같은 이름으로 넣는다. 이 값은 화면 코드에 들어가는 공개 값이라 비밀이 아니다.
4. 배포 화면을 `?pid=TEST01`로 열고 몇 번 누른 뒤, 30분~2시간 안에 Clarity 대시보드의 Recordings에 세션이 보이는지 확인한다. 확인한 세션은 지운다.

## 2차 UT 설문 결과 저장 (Firebase)

마무리 설문(`src/features/ut2-survey/`)을 마치면 참가자 한 명의 답을 Firebase Realtime Database의 `ut2Survey/{익명 참가자 번호}`에 한 덩어리로 저장한다. Clarity 태그는 필터를 하나씩 걸어 세야 해서 참가자가 많으면 집계가 어렵기 때문이다. 코드는 `src/data/ut2SurveyResult.ts`이고 설문 화면은 `saveUt2SurveyResult(답 목록, 리포트 답?)`을 한 번 부른다. 방 연결과 같은 데이터베이스 주소(`VITE_FIREBASE_DATABASE_URL`)를 쓰고, 라이브러리는 추가하지 않는다.

- **저장하는 곳.** Clarity와 같은 기준(`isUt2ParticipantSession`)으로 2차 참가자 화면에서만 저장한다. `?ut=1`·`?review=1`·`?track=0`·개발용 미리보기에서는 보내지 않는다.
- **익명 참가자 번호.** `getUt2ParticipantId()`(`ut2Store.ts`)가 영문 소문자·숫자 10자를 만들어 브라우저 저장소 `croxer-ut2-participant`에 둔다. 2차 세션이 새로 시작되면 새 번호를 만든다. 같은 번호를 Clarity 사용자 ID와 태그 `participant`로도 남겨서, 결과 한 줄을 보고 그 사람의 녹화를 찾을 수 있다(주소에 `?pid=`가 있으면 Clarity 사용자 ID는 pid).
- **저장하는 값.** `version`(`survey-v1`), `participant`, `finishedAt`, `answers`(단계 순서대로 `step`·`pick`, 그래프 단계는 리포트에서 본 쪽 `seen`), 있으면 `reportAnswers`(리포트 질문의 자리 번호·답), `context`(역할 종류·고른 액션·카드 순서). 참가자가 입력한 이름(역할 이름·활동 이름·함께하는 사람)은 저장하지 않는다.
- **다시 저장.** 같은 참가자가 이전 버튼으로 고친 뒤 다시 마치면 같은 자리에 덮어쓴다. 보내지 못하면 브라우저에 두었다가 다음에 앱을 열 때 다시 보낸다.

**처음 설정 (한 번).** Firebase 콘솔 → Realtime Database → 규칙 탭에 위 '방 연결'의 규칙 전체(`ut2Survey` 포함)를 붙여 넣고 게시한다. `ut2Survey`는 누구나 쓸 수 있지만 읽기와 지우기는 막혀 있어서, 콘솔에 로그인한 팀원만 보고 지울 수 있다. 같은 참가자 번호로 다시 저장(덮어쓰기)하는 것은 된다.

**결과 내려받기.** Firebase 콘솔 → Realtime Database → 데이터 탭에서 `ut2Survey` 줄의 `⋮` → JSON 내보내기. 참가자 한 명이 한 항목이다. 팀원이 확인할 때는 `?track=0`을 붙여 열어야 결과에 섞이지 않는다. 시험으로 저장한 항목은 콘솔에서 지운다.

## 화면별 CSS

- 화면이나 컴포넌트 전용 스타일은 해당 코드 옆의 `.module.css` 파일에 둡니다. 예를 들어 `BriefingPage.tsx`에서 `briefing-page.module.css`를 불러옵니다. 이렇게 하면 다른 담당자가 홈이나 스케줄을 꾸밀 때 브리핑 스타일이 섞이는 일을 줄일 수 있습니다.
- 앱 전체의 기본 글꼴, 바깥 여백 초기화, 배경은 `src/index.css`에 둡니다. 공통 색상과 간격은 디자인 시스템에서 정한 값을 공유하고, 버튼처럼 여러 기능에서 쓰는 부품의 CSS는 해당 공통 컴포넌트 옆에 둡니다.

## 이름 짓기

코드 식별자는 영어로 통일합니다. 사용자가 화면에서 읽는 문구와 팀 문서는 한국어를 기본으로 합니다.

| 대상 | 규칙 | 예시 |
| --- | --- | --- |
| 기능 폴더, 문서, CSS 파일 | 소문자, 여러 단어는 하이픈으로 구분 | `role-switch/`, `dev-guide.md`, `activity-memory-card.css` |
| React 컴포넌트와 파일명 | 단어 첫 글자를 대문자로 쓰고 이름을 맞춤 | `ActivityMemoryCard` → `ActivityMemoryCard.tsx` |
| TypeScript 로직 파일, 변수, 함수, 데이터 필드 | 첫 단어는 소문자, 다음 단어는 대문자로 시작 | `memoryStore.ts`, `saveActivityMemory`, `activityId` |
| 타입 이름 | 단어 첫 글자를 대문자로 시작 | `ActivityMemory`, `Role` |
| 참·거짓 값 | 이름에서 의미가 드러나도록 작성 | `isSaving`, `hasMemory` |
| CSS 클래스 | CSS 모듈에서는 소문자로 시작하고 다음 단어는 대문자. 전역 클래스는 소문자와 하이픈 | 모듈 `.cardTitle`, 전역 `.app-shell` |

새 이름을 정하기 전에 같은 의미로 쓰는 기존 이름을 확인합니다. 예를 들어 저장 화면에서 `activityId`를 쓰기로 했으면 브리핑에서도 `activityId`를 사용합니다. `taskId`, `activityID`를 같은 뜻으로 섞어 쓰면 두 화면을 연결할 때 값이 맞지 않을 수 있습니다.

## 여러 화면에서 쓰는 데이터

| 필드 예시 | 의미 |
| --- | --- |
| `roleId` | 역할을 구분하는 ID |
| `activityId` | 개별 활동을 구분하는 ID |
| `condition` | 활동에 기억해 둘 조건 |
| `updatedAt` | 마지막으로 수정한 시각 |

`roleId`와 `activityId`는 화면에 표시되는 이름과 별개의 값입니다. 예를 들어 활동 이름을 ‘강변 촬영’에서 ‘한강 촬영’으로 바꿔도 동일한 활동의 `activityId`를 유지합니다.

위 표는 **필드 이름의 예시**입니다. 실제 저장·조회 형식은 기억과 브리핑 작업을 나누기 전에 팀에서 합의하고 [UT 데이터 베이스라인](ut-data-baseline.md)에 예시 데이터와 함께 적습니다. 여러 화면에서 같은 데이터 형식을 쓰면 TypeScript 타입을 한 곳에 정의해 가져다 씁니다. 필드 이름이나 형식을 바꿀 때는 저장, 조회, 예시 데이터에 미치는 영향을 함께 확인합니다.

## 변경 기록

- 작업 브랜치는 내용 기준으로 이름을 짓습니다. 예를 들어 `feat/activity-memory`, `fix/briefing-condition`, `docs/dev-guide`를 사용합니다.
- 커밋과 PR 제목은 팀원이 결과를 알아볼 수 있게 작성합니다. 예를 들어 `활동 조건 저장 화면 추가`, `개발 언어와 파일 이름 규칙 정리`로 적습니다.
- 비밀키와 실제 참가자 기록은 저장소에 넣지 않습니다. 화면을 확인할 때는 가상 예시를 사용합니다.

## 변경 이력

| 버전 | 날짜 | 수정자 | 수정 내용과 이유 |
| --- | --- | --- | --- |
| 1.28 | 2026-12-06 | Claude Code · 지유 요청 | Firebase 규칙의 `ut2Survey` 쓰기 조건에 `newData.exists()`를 더하고, 처음 설정 설명에 지우기도 막힌다고 적음. 규칙을 게시한 뒤 실제 데이터베이스로 시험해 보니 참가자 번호만 알면 누구나 설문 결과를 지울 수 있었기 때문. 덮어쓰기와 콘솔에서 지우기는 그대로 된다 |
| 1.27 | 2026-12-06 | Claude · 현지 요청 | 이슈 #192: 마무리 설문을 마칠 때 `saveUt2SurveyResult`를 불러 결과를 Firebase에도 저장하게 연결하면서, `마무리 설문 태그`의 '설문 답은 Clarity 태그로만 남는다'를 Firebase 저장까지 적도록 고침. 설문 답이 어디에 남는지 문서와 실제 동작을 맞추려는 것 |
| 1.26 | 2026-12-05 | Claude Code · 지유 요청 | 2차 UT 설문 결과 저장 섹션 추가: 마무리 설문 답을 Firebase `ut2Survey/{익명 참가자 번호}`에 한 덩어리로 저장하는 `saveUt2SurveyResult`, 익명 번호 `getUt2ParticipantId`(Clarity 사용자 ID와 같음), Firebase 규칙에 `ut2Survey` 추가, 내려받는 법. 참가자가 많아 Clarity 필터로 하나씩 세기 어렵기 때문 |
| 1.25 | 2026-12-05 | Claude · 현지 요청 | 마무리 설문에 `이전` 버튼을 더해 앞 단계 답을 고칠 수 있게 하면서, `survey:back` 이벤트와 '같은 태그에 다시 남기면 마지막 값이 답'이라는 집계 기준을 적음. 마친 화면 답 요약을 빼서(참가자 화면에는 필요 없음) 설문 답이 Clarity 태그로만 남는다고 고침. 고친 답을 어떻게 읽을지 팀이 같은 기준으로 보려는 것 |
| 1.24 | 2026-12-04 | Claude · 현지 요청 | `2차 UT 행동 기록`에 마무리 설문 태그(`survey_role_input`·`survey_generated`·`ab_자리번호_seen/pick/same`, 이벤트 `survey:…`)와 설문이 열리는 조건(리포트 질문에 모두 답함), 리포트 질문 답 태그(`rq_자리번호`), 카드 순서 섞기, 마친 화면 답 요약(캡처용 대체 기록)을 적음. Clarity는 중간에 과제를 줄 수 없어 리포트 뒤 설문을 앱 안에 넣었고, 대시보드에서 A·B 집단을 나눠 보려면 태그 이름을 팀이 알아야 하기 때문 |
| 1.23 | 2026-12-04 | Claude Code · 지유 요청 | 이슈 #167: 역할의 활동 시각을 세 시간대(`timeSlot`)에서 참가자가 직접 고르는 24시간제 `time: 'HH:MM'`(1분 단위)으로 바꿈. 검증(`required`·`invalidTime`)·`UT2_DEFAULT_TIME`·`formatUt2Time`·`isUt2Time`을 추가하고, 3시간 뒤가 자정을 넘는 21:00 이후에는 '오늘 늦게'를 빼고 내일·모레·토요일을 주도록 정함. 저장 형식이 바뀌어 세션 버전을 `ut2-v3`으로 올림. 참가자 실제 활동 시각(06:30 수영, 21:00 합주 등)이 일정·바꾸기·알리기에 그대로 나오게 하려는 것 |
| 1.22 | 2026-12-04 | Claude Code · 지유 요청 | 2차 UT 행동 기록(Clarity) 섹션 추가: 켜지는 곳, 참가자 링크(`?pid=`), 화면 태그, 개인정보, 처음 설정. MAZE 무료 요금제로는 개발한 웹사이트를 연결할 수 없어 무료 도구로 클릭·화면 녹화를 모으려는 것 |
| 1.21 | 2026-12-04 | Claude Code · 지유 요청 | 고르기 후보의 여유 값을 '2타임·1타임·4타임'에서 '보통·빠듯·넉넉'으로 바꿈. 생활·돌봄 초안 장소 단어를 '방문 장소'에서 '장소'로 바꿈. '할머니 돌봄 방문 장소를 골라 주세요', '여유 2타임'처럼 강습이 아닌 역할에서 뜻이 통하지 않는다는 점검 결과를 반영함 |
| 1.20 | 2026-12-04 | Claude Code · 지유 요청 | 바꾸기 대안이 이유를 함께 받아, 휴관·휴무·통제처럼 그날 하루 못 가는 이유면 '오늘 늦게'를 빼고 내일·모레·토요일 순서로 준다고 적음. 정기 휴관인데 오늘 늦게 옮기자는 대안이 나와 어색하다는 점검 결과를 반영함 |
| 1.19 | 2026-12-04 | Codex · 김민선 요청 | 이슈 #152에 따라 `/`를 2차 UT 기본 진입 주소로 정하고, 기존 `/?ut=2` 링크와 명시적 `/?ut=1` 진입 방법을 적음. 1차는 별도 배포 주소를 유지함 |
| 1.18 | 2026-12-04 | Codex · 김민선 요청 | 2차 UT 진입 주소 `/?ut=2`와 MAZE 링크의 쿼리 필요성을 적고, `/` 기본 경로 변경은 팀 결정 뒤로 둠. PR #150 검토에서 진입 방법이 빠졌다는 지적을 반영함 |
| 1.17 | 2026-12-04 | Claude Code · 지유 요청 | 임시 역할 사전을 엑셀 '역할 사전' 시트 48개 역할로 바꾸고, 원본은 엑셀·옮기는 사람은 지유라고 적음. 사전 형식·위치를 정하지 않아 두 줄만 있던 것을 실제 체험에 쓸 수 있게 하려는 것. 엑셀에 생활·돌봄 역할(병원 동행·이사·여행 등)이 있어 1.10에서 4개로 고정한 역할 종류를 5개로 늘림(`care` 생활·돌봄) |
| 1.16 | 2026-12-04 | Claude Code · 지유 요청 | 오늘의 일정과 일정 조정을 한 화면으로 합침. 카드를 보는 화면과 순서를 바꾸는 화면이 따로 있어 한 번 더 넘어가야 했기 때문. 위치 `arrange`를 없애고 저장 함수를 부르는 곳·앱 연결 위치를 맞춤 |
| 1.15 | 2026-12-04 | Claude Code · 지유 요청 | 오늘의 일정·일정 조정 화면(`src/features/ut2-schedule/`)이 부르는 저장 함수, 두 번 눌러 순서를 건너뛰지 않게 한 처리, 앱 연결이 띄울 위치, 개발용 미리보기 위치를 적음. 미리보기는 #144의 `data-ut2-storage="memory"`를 써서 앱 세션에 예시 값을 쓰거나 지우지 않게 함 |
| 1.14 | 2026-12-04 | Claude Code · 지유 요청 | 바꾸기·고르기 블록을 만들고 정한 흐름을 적음: 결과 한 줄에서 '다음'을 누를 때 카드를 끝냄, 그대로 두기는 바로 끝남, 고르기 후보 3개는 하나씩 뛰어난 고정 값. 바꾸기 중간 선택에 1단계 고른 것(`decision`)을 더하고, 역할 값으로 계산하는 선택지 함수 4개를 추가함. 저장 형식이 바뀌어 `ut2-v2`로 올림. 갤러리처럼 개발용 미리보기 페이지는 `data-ut2-storage="memory"`로 브라우저 저장소를 쓰지 않게 함(갤러리 예시 카드 ID가 실제 세션과 같아 누르면 테스트 중인 세션이 바뀌었음) |
| 1.13 | 2026-12-04 | Claude Code · 지유 요청 | 블록과 틀이 주고받는 약속(`Ut2BlockProps`, 하단 버튼을 블록이 `onFooterChange`로 알림, 카드 ID를 `key`로)과 블록 공용 부품·상태 도구·갤러리 위치를 적음. 민선의 액션 화면 틀과 블록이 같은 모양으로 맞물리게 하려는 것 |
| 1.12 | 2026-12-02 | Claude Code · 지유 요청 | 2차 저장·조회 함수(`src/data/ut2Store.ts`)와 `useUt2Session` 훅을 만들고 '함수(예정)' 표를 실제 함수 표로 바꿈. 사전 단어 조회(`getUt2RoleWords`)·활동 시각(`getUt2RoleTime`)을 추가하고, 확정 뒤 온보딩 저장 막기·다음 카드로만 이동·두 번 눌러도 결과 유지 같은 흐름 규칙을 적음. 홈은 위치를 바꾸지 않고, 온보딩·일정 화면도 `saveUt2Position`을 부른다고 저장 함수 표를 바로잡음. 역할 사전이 정해지기 전까지 쓸 임시 사전 파일을 적음 |
| 1.11 | 2026-12-02 | Claude Code · 지유 요청 | 2차 저장 방식을 정함: 2차 전용 키 `croxer-ut2-session`에 브라우저 저장만 하고, MAZE로 각자 기기에서 테스트하므로 다른 기기 연결과 진행자 초기화(`resetUt2Session`)는 두지 않음. 블록·고정 틀·온보딩·일정 화면이 어떤 저장 함수를 언제 부르는지 표로 정해, 같은 값을 두 곳에서 저장해 이어하기가 꼬이지 않게 함 |
| 1.10 | 2026-12-02 | Claude Code · 지유 요청 | 2차 UT 체험 데이터 초안 추가: `src/data/ut2Types.ts`의 역할 프로필·액션 조건·일정 카드·블록이 주고받는 값·진행 위치·역할 사전 타입과 고르는 값 목록, 예정 함수 이름. 민선 검토 요청을 반영해 액션 전 역할(`Ut2RoleDraft`)을 따로 저장하고, 홈에서 돌아오면 블록의 단계와 중간 선택(`Ut2BlockProgress`)까지 복원하며, 입력 검증은 저장 함수가 최종으로 하고 화면은 같은 규칙(`src/data/ut2Validation.ts`)으로 오류를 보여주도록 정함(조건 검증은 저장된 액션 기준, 글자 수는 화면 글자 단위). 알리기 말투는 '정중하게'로 시작해 고르지 않은 상태를 두지 않음. 역할 종류는 4개로 고정. 저장 직전 `normalizeUt2RoleDraft`로 앞뒤 공백을 지우고 빈 함께하는 사람은 `null`로 저장하며(빈 문자열이면 알리기 받는 사람이 '님'만 남음), 비어 있을 때 오류 문구를 역할 이름·활동 이름으로 나눔. 민선의 온보딩·고정 틀 작업과 지유의 블록 작업이 같은 모양으로 맞물리게 먼저 정함 |
| 1.9 | 2026-11-23 | Cursor · 김민선 요청 | AI 작업 표에 `markAiJobCompleted`를 추가(PR #120) |
| 1.8 | 2026-11-21 | Claude Code · 지유 요청 | 같은 컴퓨터 탭 두 개로 쓸 때 다른 탭에서 받은 세션을 저장소에 다시 쓰던 문제를 고침(두 탭이 낡은 값을 주고받아 확정·과제 넘기기가 되돌아감). 탭 사이 변경은 이벤트에 담긴 값으로 읽는다고 저장 위치 설명에 추가 |
| 1.7 | 2026-11-21 | Claude Code · 지유 요청 | 방 연결 중에는 탭마다 따로인 저장소를 쓰도록 바꿔, 같은 브라우저 두 탭에서 화면이 튀던 문제를 고침. 데이터베이스 주소가 없을 때 연결 상태를 `offline` 대신 `local`로 알림 |
| 1.6 | 2026-11-21 | Claude Code · 지유 요청 | 참가자·진행자가 서로 다른 기기로 UT를 진행할 수 있게 방 연결(`?room=`, Firebase Realtime Database REST) 함수와 처음 설정·데이터베이스 규칙을 추가. 현지 님 요청 카드 반영 |
| 1.5 | 2026-11-15 | Claude Code · 지유 요청 | UT 담당의 초기 데이터 파일이 합쳐져 저장·조회 함수가 임시값 대신 이 파일을 쓰도록 안내 문구 수정 |
| 1.4 | 2026-11-15 | Claude Code · 지유 요청 | 0단계 데이터 기반: 공용 데이터 폴더 `src/data/`를 파일 위치 표에 추가하고, 화면별 저장·조회 함수 이름과 저장 키를 공유하기 위해 `저장·조회 함수` 섹션 추가 |
| 1.3 | 2026-11-14 | Claude Code · 지유 요청 | 팀 회의 결정 반영: 화면은 저장·조회 함수로만 데이터에 접근하고, ID와 상태 값은 UT 데이터 베이스라인을 그대로 쓰도록 약속 추가 |
| 1.2 | 2026-11-11 | Codex · Hi-gu-i 요청 | 화면별 폴더와 CSS, 브라우저 저장과 서버의 책임을 구체화해 병렬 작업 범위를 명확히 함 |
| 1.1 | 2026-11-11 | Codex · Hi-gu-i 요청 | 변경 이력 추가 및 UT 데이터 규칙 참조 경로 갱신 |
| 1.0 | 2026-11-11 | Codex · Hi-gu-i 요청 | 개발 환경, 파일 구조, 이름 규칙 정리 · [e1203b2](https://github.com/Hi-gu-i/CROXER/commit/e1203b2) |
