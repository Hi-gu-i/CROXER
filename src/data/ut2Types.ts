// CROXER 2차 UT 생성형 UI 체험 공용 데이터 타입
// 기준: docs/dev-guide.md '2차 UT 체험 데이터', docs/collaboration-guide.md '2차 UT 담당'
// 1차 UT 타입(types.ts)과 섞지 않는다. 화면은 이 타입과 고르는 값 목록을 가져다 쓰고,
// 값은 데이터·흐름 담당(지유)이 만든 저장·조회 함수(ut2Store.ts)로만 읽고 쓴다.

import type { ScheduleStatus } from './types'

// ── 역할 ───────────────────────────────────────────
/** 참가자가 만드는 역할 두 개. 이름은 참가자가 정하고 ID는 자리로 고정한다 */
export type Ut2RoleId = 'role-a' | 'role-b'

export const UT2_ROLE_IDS: readonly Ut2RoleId[] = ['role-a', 'role-b']

/** 역할 색. 기존 역할 토큰을 쓴다(A 노랑, B 보라). 새 토큰을 만들지 않는다 */
export const UT2_ROLE_COLORS: Record<Ut2RoleId, { strong: string; soft: string }> = {
  'role-a': { strong: 'var(--color-role-leader-strong)', soft: 'var(--color-role-leader-soft)' },
  'role-b': { strong: 'var(--color-role-editor-strong)', soft: 'var(--color-role-editor-soft)' },
}

/** 역할 종류. 역할 사전에 없는 이름일 때 종류 기본값을 고르는 데 쓴다 */
export type Ut2RoleKind = 'exercise' | 'hobby' | 'study' | 'work' | 'care'

export const UT2_ROLE_KINDS: readonly { id: Ut2RoleKind; label: string }[] = [
  { id: 'exercise', label: '운동' },
  { id: 'hobby', label: '취미·창작' },
  { id: 'study', label: '공부' },
  { id: 'work', label: '일·모임' },
  { id: 'care', label: '생활·돌봄' },
]

/** 역할의 활동 시각. 셋 중 하나를 고른다. 두 역할이 같아도 된다 */
export type Ut2TimeSlotId = 'morning' | 'noon' | 'evening'

export const UT2_TIME_SLOTS: readonly { id: Ut2TimeSlotId; label: string; time: string }[] = [
  { id: 'morning', label: '아침', time: '07:00' },
  { id: 'noon', label: '점심', time: '12:00' },
  { id: 'evening', label: '저녁', time: '19:00' },
]

/** 직접 입력 칸의 최대 글자 수 */
export const UT2_TEXT_LIMITS = {
  roleName: 10,
  activityName: 16,
  companionName: 6,
} as const

// ── 액션 ───────────────────────────────────────────
/** 핵심 블록 네 개. reschedule 바꾸기 · choose 고르기 · notify 알리기 · checklist 챙기기 */
export type Ut2ActionKind = 'reschedule' | 'choose' | 'notify' | 'checklist'

export const UT2_ACTIONS: readonly { id: Ut2ActionKind; label: string }[] = [
  { id: 'reschedule', label: '바꾸기' },
  { id: 'choose', label: '고르기' },
  { id: 'notify', label: '알리기' },
  { id: 'checklist', label: '챙기기' },
]

/**
 * 온보딩 1·2화면에서 받는 역할 하나의 정보. 아직 액션을 고르기 전이다.
 * saveUt2Role이 이 값을 받고, 액션은 3화면에서 saveUt2Actions로 따로 저장한다.
 * 저장된 값은 normalizeUt2RoleDraft를 거쳐 글자 앞뒤 공백이 없고, 빈 함께하는 사람은 null이다.
 */
export interface Ut2RoleDraft {
  id: Ut2RoleId
  /** 역할 이름. 최대 10자. 두 역할 이름은 달라야 한다. 예: 수영 */
  name: string
  kind: Ut2RoleKind
  /** 활동 이름. 사전·종류에서 자동 제안하고 참가자가 고칠 수 있다. 최대 16자. 예: 아침 강습 */
  activityName: string
  timeSlot: Ut2TimeSlotId
  /** 함께하는 사람. 선택, 최대 6자, 별명 권장. 없거나 공백뿐이면 null로 저장한다(빈 문자열로 두지 않는다) */
  companionName: string | null
}

/** 액션까지 고른 완성된 역할. 일정 카드와 핵심 블록은 이 값만 받는다 */
export interface Ut2RoleProfile extends Ut2RoleDraft {
  /** 이 역할에서 고른 액션 두 개. 같은 액션을 두 번 고를 수 없다(두 역할끼리는 겹쳐도 된다) */
  actions: [Ut2ActionKind, Ut2ActionKind]
}

// ── 액션별 조건 (온보딩 4화면) ─────────────────────────
/** 고르기 우선순위. near 가까움 · roomy 여유 · cheap 비용 */
export type Ut2ChoosePriority = 'near' | 'roomy' | 'cheap'

export const UT2_CHOOSE_PRIORITIES: readonly { id: Ut2ChoosePriority; label: string }[] = [
  { id: 'near', label: '가까움' },
  { id: 'roomy', label: '여유' },
  { id: 'cheap', label: '비용' },
]

/** 챙기기 시점. beforeLeaving 출발 전 · firstVisit 처음 가는 날(항목 1~2개 추가) */
export type Ut2ChecklistTiming = 'beforeLeaving' | 'firstVisit'

export const UT2_CHECKLIST_TIMINGS: readonly { id: Ut2ChecklistTiming; label: string }[] = [
  { id: 'beforeLeaving', label: '출발 전' },
  { id: 'firstVisit', label: '처음 가는 날' },
]

/** 액션마다 하나씩 고르는 조건. action 값으로 어떤 조건인지 구분한다 */
export type Ut2ActionCondition =
  | {
      action: 'reschedule'
      /** 옮기는 이유. 역할 사전의 이유 후보 3개(없으면 종류 기본값) 중 하나의 문구. 예: 정기 휴관 */
      reason: string
    }
  | {
      action: 'choose'
      priority: Ut2ChoosePriority
    }
  | {
      action: 'notify'
      /** 받는 사람 문구. 함께하는 사람 이름 또는 사전의 상대 호칭. 예: 민수, 강사님 */
      recipient: string
      /**
       * companion: 참가자가 입력한 사람 이름(문장 틀이 "님"을 붙인다)
       * counterpart: 사전의 상대 호칭(부르는 말 그대로 쓴다. 예: 강사님, 크루원 여러분)
       */
      recipientKind: 'companion' | 'counterpart'
    }
  | {
      action: 'checklist'
      timing: Ut2ChecklistTiming
    }

// ── 일정 카드 ───────────────────────────────────────
/** 카드 ID는 역할과 액션으로 만든다. 예: role-a:reschedule. 한 역할 안에서 같은 액션은 한 번뿐이라 겹치지 않는다 */
export type Ut2CardId = `${Ut2RoleId}:${Ut2ActionKind}`

/** "오늘의 일정"에 나오는 카드 한 장. 역할 두 개 × 액션 두 개 = 네 장 */
export interface Ut2ScheduleCard {
  id: Ut2CardId
  roleId: Ut2RoleId
  action: Ut2ActionKind
  condition: Ut2ActionCondition
  /** 1차와 같은 상태 값(waiting · in_progress · done) */
  status: ScheduleStatus
  /** 현재 순서상 위치(1~4). 표시용이며 ID로 쓰지 않는다 */
  position: number
}

// ── 블록과 고정 틀이 주고받는 값 ────────────────────────
/**
 * 같은 역할의 다음 액션으로 넘어가는 값. 다른 역할로는 넘어가지 않는다.
 * 지금은 알리기가 바꾸기·고르기 결과를 받아 쓴다.
 */
export type Ut2CarryOver =
  | {
      action: 'reschedule'
      /** 원래 시각. 예: 07:00 */
      fromTime: string
      /** 고른 대안. 예: 내일 07:00 */
      toLabel: string
    }
  | {
      action: 'choose'
      /** 고른 장소. 예: 합주실 A */
      placeName: string
    }

/**
 * 바꾸기 대안. later 오늘 늦게(원래 시각 + 3시간) · dayAfter 모레 같은 시각 · tomorrow 내일 같은 시각 · saturday 이번 토요일 10:00.
 * 휴관·휴무·통제처럼 그날 하루 못 가는 이유면 later 대신 dayAfter를 보여준다.
 */
export type Ut2RescheduleOptionId = 'later' | 'dayAfter' | 'tomorrow' | 'saturday'

/** 고르기 후보. 화면에는 "{장소 단어} A·B·C" */
export type Ut2PlaceOptionId = 'a' | 'b' | 'c'

/** 알리기 말투. polite 정중하게 · short 짧게 */
export type Ut2NotifyTone = 'polite' | 'short'

/**
 * 블록 안에서 참가자가 고른 중간 값. 홈에 갔다가 돌아오면 이 값과 단계를 그대로 복원한다.
 * 블록은 선택이 바뀔 때마다 saveUt2BlockProgress로 저장한다. 아직 고르지 않은 값은 null.
 */
export type Ut2BlockDraft =
  | {
      action: 'reschedule'
      /** 1단계 알림에서 고른 것. move 옮기기 · keep 그대로 두기(블록이 바로 끝남) */
      decision: 'move' | 'keep' | null
      /** 2단계에서 고른 대안 */
      optionId: Ut2RescheduleOptionId | null
    }
  | {
      action: 'choose'
      /** 고른 장소. a · b · c (화면에는 "{장소 단어} A·B·C") */
      optionId: Ut2PlaceOptionId | null
    }
  | {
      action: 'notify'
      /**
       * 알리기는 초안이 '정중하게'로 먼저 보이고, 칩으로 '짧게'와 바꾼다.
       * 그래서 고르지 않은 상태가 없고, 블록에 처음 들어올 때 polite로 시작한다
       */
      tone: Ut2NotifyTone
    }
  | {
      action: 'checklist'
      /** 체크한 항목의 순서 번호(0부터). 처음 가는 날 추가 항목은 기본 항목 뒤에 이어서 센다 */
      checkedIndexes: number[]
    }

/** 블록에 처음 들어올 때의 중간 선택. 바꾸기·고르기는 고르기 전(null), 알리기는 정중하게, 챙기기는 체크 없음 */
export function getUt2InitialBlockDraft(action: Ut2ActionKind): Ut2BlockDraft {
  switch (action) {
    case 'reschedule':
      return { action, decision: null, optionId: null }
    case 'choose':
      return { action, optionId: null }
    case 'notify':
      return { action, tone: 'polite' }
    case 'checklist':
      return { action, checkedIndexes: [] }
  }
}

/** 블록 안 진행 상태. 단계와 중간 선택을 함께 저장한다 */
export interface Ut2BlockProgress {
  /** 블록 안 단계(0부터) */
  step: number
  draft: Ut2BlockDraft
}

/** 고정 틀(민선)이 핵심 블록(지유·민선)에 넘겨주는 값 */
export interface Ut2BlockInput {
  card: Ut2ScheduleCard
  role: Ut2RoleProfile
  /** 같은 역할에서 앞서 끝난 액션의 결과. 없으면 빈 배열 */
  carryOvers: Ut2CarryOver[]
  /** 홈에 갔다가 돌아왔을 때 복원할 단계와 중간 선택. 처음 들어오면 null */
  resume: Ut2BlockProgress | null
}

/** 핵심 블록이 끝나면 돌려주는 값. 전환 화면과 다음 액션이 쓴다 */
export interface Ut2BlockResult {
  cardId: Ut2CardId
  /** 전환 화면에 보여줄 결과 한 줄. 예: 07:00 → 내일 07:00, 합주실 A, 메시지 보냄, 4/4 챙김 */
  summary: string
  /** 같은 역할의 다음 액션에 넘길 값. 넘길 것이 없으면 null */
  carryOver: Ut2CarryOver | null
  /** 끝난 시각(ISO) */
  completedAt: string
}

// ── 진행 위치 ───────────────────────────────────────
/** 온보딩 네 화면 */
export type Ut2OnboardingStep = 'roleA' | 'roleB' | 'actions' | 'conditions'

/**
 * 참가자가 지금 있는 곳. 홈에서 "이어서 하기"를 누르면 이 위치로 돌아간다.
 * transition은 방금 끝난 카드의 전환 화면이다(액션 1~3 뒤에만 있다).
 */
export type Ut2Position =
  | { screen: 'onboarding'; step: Ut2OnboardingStep }
  | { screen: 'schedule' }
  | { screen: 'action'; cardId: Ut2CardId }
  | { screen: 'transition'; finishedCardId: Ut2CardId }
  | { screen: 'finished' }

// ── 참가자 세션(브라우저의 2차 전용 키에 저장. ut2Store.ts가 읽고 쓴다) ───
export interface Ut2Session {
  /** 저장 형식 버전. 1차 세션과 다른 값으로 시작한다 */
  version: string
  startedAt: string
  updatedAt: string
  /** 온보딩 1·2화면에서 저장한 역할(액션 전). 온보딩 중에는 비어 있을 수 있다 */
  roles: Partial<Record<Ut2RoleId, Ut2RoleDraft>>
  /** 온보딩 3화면에서 고른 역할별 액션 두 개. roles와 합쳐 Ut2RoleProfile이 된다 */
  roleActions: Partial<Record<Ut2RoleId, [Ut2ActionKind, Ut2ActionKind]>>
  conditions: Partial<Record<Ut2CardId, Ut2ActionCondition>>
  /** 오늘의 일정에서 정한 카드 순서(네 장) */
  cardOrder: Ut2CardId[]
  /** 순서를 확정하고 첫 액션을 시작했는지 */
  isOrderConfirmed: boolean
  cardStatus: Partial<Record<Ut2CardId, ScheduleStatus>>
  /** 블록 안에서 멈춘 단계와 중간 선택 */
  blockProgress: Partial<Record<Ut2CardId, Ut2BlockProgress>>
  results: Partial<Record<Ut2CardId, Ut2BlockResult>>
  position: Ut2Position
}

// ── 역할 사전(지유·민선 함께 작성) ──────────────────────
/** 역할 사전 한 줄. 엑셀 '역할 사전' 시트의 열과 같은 순서다 */
export interface Ut2RoleDictionaryEntry {
  /** 예: role-swim */
  id: string
  /** 대표 이름. 예: 수영 */
  name: string
  /** 같은 역할로 찾을 다른 이름. 대소문자를 구분하지 않고 찾는다. 예: 수영 강습, swim */
  aliases: string[]
  kind: Ut2RoleKind
  /** 대표 활동 이름. 온보딩 활동 이름의 자동 제안. 예: 아침 강습 */
  activityName: string
  /** 고르기 선택지에 쓰는 장소 단어. 예: 수영장 → 수영장 A·B·C */
  placeWord: string
  /** 맥락 줄에 쓰는 장소 예시. 예: 동네 수영장 */
  placeExample: string
  /** 알리기 받는 사람 후보. 부르는 말 그대로 쓴다. 예: 강사님, 크루원 여러분 */
  counterpart: string
  /** 바꾸기 이유 후보 세 개. 예: 정기 휴관, 컨디션 난조, 다른 일정과 겹침 */
  reasons: [string, string, string]
  /** 챙기기 기본 항목 네 개 */
  items: [string, string, string, string]
  /** 처음 가는 날에 더하는 항목 두 개 */
  firstVisitItems: [string, string]
}
