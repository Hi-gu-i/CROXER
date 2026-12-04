// CROXER 2차 UT 온보딩 입력 검증
// 최종 검증은 저장 함수(saveUt2Role·saveUt2Actions·saveUt2Conditions)가 이 함수로 한다.
// 화면은 같은 함수를 불러 오류를 미리 보여주고, 저장 버튼을 막는 데 쓴다. 규칙을 화면에서 따로 만들지 않는다.
// 저장할 값은 normalizeUt2RoleDraft로 앞뒤 공백을 지우고, 비어 있는 함께하는 사람은 null로 바꾼다.

import {
  UT2_ACTIONS,
  UT2_ROLE_IDS,
  UT2_TEXT_LIMITS,
  type Ut2ActionCondition,
  type Ut2ActionKind,
  type Ut2CardId,
  type Ut2RoleDraft,
  type Ut2RoleId,
} from './ut2Types'

export type Ut2ValidationField = 'name' | 'activityName' | 'time' | 'companionName' | 'actions' | 'conditions'

/**
 * required 비어 있음 · tooLong 글자 수 초과 · duplicateName 다른 역할과 같은 이름
 * duplicateAction 같은 액션 두 번 · wrongCount 액션이 두 개가 아님 · missingCondition 조건을 고르지 않은 카드가 있음
 * invalidTime 활동 시각이 'HH:MM'(24시간제 두 자리)이 아님
 */
export type Ut2ValidationCode =
  | 'required'
  | 'tooLong'
  | 'duplicateName'
  | 'duplicateAction'
  | 'wrongCount'
  | 'missingCondition'
  | 'invalidTime'

export interface Ut2ValidationIssue {
  field: Ut2ValidationField
  code: Ut2ValidationCode
  /** tooLong일 때 최대 글자 수 */
  limit?: number
  /** missingCondition일 때 조건이 빠진 카드 */
  cardId?: Ut2CardId
}

/** 화면에 보여줄 기본 문구. 화면에서 문구를 바꾸고 싶으면 민선이 이 표를 바꾸도록 요청한다 */
export function getUt2ValidationMessage(issue: Ut2ValidationIssue): string {
  switch (issue.code) {
    case 'required':
      if (issue.field === 'actions') return '액션을 골라 주세요.'
      if (issue.field === 'activityName') return '활동 이름을 입력해 주세요.'
      if (issue.field === 'time') return '활동 시각을 골라 주세요.'
      return '역할 이름을 입력해 주세요.'
    case 'tooLong':
      return `${issue.limit}자까지 입력할 수 있어요.`
    case 'duplicateName':
      return '다른 역할과 이름이 같아요.'
    case 'duplicateAction':
      return '같은 액션은 한 번만 고를 수 있어요.'
    case 'wrongCount':
      return '액션을 2개 골라 주세요.'
    case 'missingCondition':
      return '모든 액션의 조건을 골라 주세요.'
    case 'invalidTime':
      return '시각을 다시 골라 주세요.'
  }
}

const graphemeSegmenter = new Intl.Segmenter('ko', { granularity: 'grapheme' })

/**
 * 글자 수. 화면에 보이는 글자 하나를 한 글자로 센다.
 * 👩‍💻처럼 여러 코드 포인트로 된 이모지, 피부색이 붙은 이모지, 국기도 한 글자다
 */
export function countUt2Chars(text: string): number {
  return Array.from(graphemeSegmenter.segment(text.trim())).length
}

/** 이름 비교용. 앞뒤 공백과 대소문자를 무시한다 */
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

/** 활동 시각이 24시간제 두 자리 'HH:MM'인지. 7:05처럼 한 자리 시, 24:00, 빈 값은 false */
export function isUt2Time(value: string): boolean {
  return TIME_PATTERN.test(value)
}

/** 휠에서 고른 시·분을 저장 형식으로 맞춘다. 예: formatUt2Time(6, 30) → '06:30'. 범위를 벗어나면 빈 문자열 */
export function formatUt2Time(hour: number, minute: number): string {
  if (!Number.isInteger(hour) || !Number.isInteger(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) return ''
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

function normalizeName(text: string): string {
  return text.trim().toLowerCase()
}

/**
 * 저장하기 전에 직접 입력 칸을 정리한다. saveUt2Role이 검증을 통과한 값을 이 함수로 바꿔 저장한다.
 * 역할 이름·활동 이름·활동 시각·함께하는 사람의 앞뒤 공백을 지우고, 함께하는 사람이 비면 null로 바꾼다.
 * (빈 문자열이 남으면 알리기에서 받는 사람이 "님"만 남는다)
 */
export function normalizeUt2RoleDraft(draft: Ut2RoleDraft): Ut2RoleDraft {
  const companion = draft.companionName?.trim() ?? ''
  return {
    ...draft,
    name: draft.name.trim(),
    activityName: draft.activityName.trim(),
    time: draft.time.trim(),
    companionName: companion === '' ? null : companion,
  }
}

/**
 * 온보딩 1·2화면 검증.
 * otherRole: 이미 저장한 다른 역할(역할 B를 검증할 때 역할 A). 없으면 넘기지 않는다.
 */
export function validateUt2RoleDraft(draft: Ut2RoleDraft, otherRole?: Ut2RoleDraft | null): Ut2ValidationIssue[] {
  const issues: Ut2ValidationIssue[] = []

  const nameLength = countUt2Chars(draft.name)
  if (nameLength === 0) issues.push({ field: 'name', code: 'required' })
  else if (nameLength > UT2_TEXT_LIMITS.roleName) issues.push({ field: 'name', code: 'tooLong', limit: UT2_TEXT_LIMITS.roleName })
  else if (otherRole && otherRole.id !== draft.id && normalizeName(otherRole.name) === normalizeName(draft.name)) {
    issues.push({ field: 'name', code: 'duplicateName' })
  }

  const activityLength = countUt2Chars(draft.activityName)
  if (activityLength === 0) issues.push({ field: 'activityName', code: 'required' })
  else if (activityLength > UT2_TEXT_LIMITS.activityName) {
    issues.push({ field: 'activityName', code: 'tooLong', limit: UT2_TEXT_LIMITS.activityName })
  }

  const time = draft.time?.trim() ?? ''
  if (time === '') issues.push({ field: 'time', code: 'required' })
  else if (!isUt2Time(time)) issues.push({ field: 'time', code: 'invalidTime' })

  if (draft.companionName !== null && countUt2Chars(draft.companionName) > UT2_TEXT_LIMITS.companionName) {
    issues.push({ field: 'companionName', code: 'tooLong', limit: UT2_TEXT_LIMITS.companionName })
  }

  return issues
}

/** 온보딩 3화면 검증. 한 역할의 액션 목록을 넘긴다 */
export function validateUt2Actions(actions: readonly Ut2ActionKind[]): Ut2ValidationIssue[] {
  if (actions.length === 0) return [{ field: 'actions', code: 'required' }]
  if (new Set(actions).size !== actions.length) return [{ field: 'actions', code: 'duplicateAction' }]
  if (actions.length !== 2) return [{ field: 'actions', code: 'wrongCount' }]
  const known = new Set(UT2_ACTIONS.map((action) => action.id))
  if (actions.some((action) => !known.has(action))) return [{ field: 'actions', code: 'required' }]
  return []
}

/**
 * 저장된 역할별 액션으로 카드 ID 목록을 만든다(역할 A의 두 장, 역할 B의 두 장 순서).
 * 화면이 넘긴 카드 목록을 믿지 않고 이 목록으로 조건을 확인한다
 */
export function getUt2CardIds(roleActions: Partial<Record<Ut2RoleId, readonly Ut2ActionKind[]>>): Ut2CardId[] {
  return UT2_ROLE_IDS.flatMap((roleId) => (roleActions[roleId] ?? []).map((action): Ut2CardId => `${roleId}:${action}`))
}

/**
 * 온보딩 4화면 검증. 저장된 역할별 액션에서 만든 카드마다 조건이 있고, 조건의 액션이 카드의 액션과 맞는지 본다.
 * 저장 함수는 세션에 저장된 roleActions를 넘기고, 화면도 같은 값을 넘긴다.
 * 액션을 아직 고르지 않은 역할이 있으면 그 역할의 액션 오류(required)를 함께 돌려준다
 */
export function validateUt2Conditions(
  roleActions: Partial<Record<Ut2RoleId, readonly Ut2ActionKind[]>>,
  conditions: Partial<Record<Ut2CardId, Ut2ActionCondition>>,
): Ut2ValidationIssue[] {
  const issues: Ut2ValidationIssue[] = []
  if (UT2_ROLE_IDS.some((roleId) => validateUt2Actions(roleActions[roleId] ?? []).length > 0)) {
    issues.push({ field: 'actions', code: 'required' })
  }
  for (const cardId of getUt2CardIds(roleActions)) {
    const condition = conditions[cardId]
    const action = cardId.split(':')[1]
    const isEmptyText =
      (condition?.action === 'reschedule' && condition.reason.trim() === '') ||
      (condition?.action === 'notify' && condition.recipient.trim() === '')
    if (!condition || condition.action !== action || isEmptyText) {
      issues.push({ field: 'conditions', code: 'missingCondition', cardId })
    }
  }
  return issues
}
