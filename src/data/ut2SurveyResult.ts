// CROXER 2차 UT 마무리 설문 결과 저장
// 설문을 마치면 참가자 한 명의 답을 Firebase Realtime Database의 ut2Survey/{익명 참가자 번호}에 한 덩어리로 올린다.
// - Clarity 태그는 필터로 하나씩 세야 해서 참가자가 많으면 집계가 어렵다. 여기 저장한 값은 콘솔에서 JSON으로 한 번에 내려받는다.
// - 같은 참가자가 다시 저장하면(이전 버튼으로 고친 뒤 다시 마침, 보내기 실패 후 재시도) 같은 자리에 덮어쓴다.
// - 참가자가 입력한 이름(역할 이름·활동 이름·함께하는 사람)은 올리지 않는다. 고른 답, 본 그래프, 역할 종류·액션·순서만 올린다.
// - 저장은 2차 참가자 화면에서만 한다(isUt2ParticipantSession). 팀 검토·기록 끄기·미리보기에서는 보내지 않는다.
// 설정(Firebase 규칙)과 내려받는 법은 docs/dev-guide.md '2차 UT 설문 결과 저장'에 있다.

import { isUt2ParticipantSession } from './ut2Analytics'
import { getUt2ParticipantId, getUt2Session } from './ut2Store'
import type { Ut2ActionKind, Ut2CardId, Ut2RoleId, Ut2RoleKind } from './ut2Types'

/** 저장 형식이 바뀌면 올린다. 내려받은 데이터에서 형식을 구분하는 데 쓴다 */
const SURVEY_RESULT_VERSION = 'survey-v1'
const PENDING_KEY = 'croxer-ut2-survey-pending'
const databaseUrl = (import.meta.env.VITE_FIREBASE_DATABASE_URL as string | undefined)?.trim().replace(/\/+$/, '') || null

/** 설문 한 단계의 답 */
export interface Ut2SurveyAnswer {
  /** 단계 키. 예: survey_role_input, ab_D-01 */
  step: string
  /** 고른 값. 예: smooth, A */
  pick: string
  /** 그래프 A/B 단계일 때 리포트에서 먼저 본 쪽 */
  seen?: 'A' | 'B'
}

/** Firebase에 올라가는 한 사람의 결과 */
export interface Ut2SurveyResult {
  version: string
  /** 익명 참가자 번호. Clarity의 사용자 ID·태그 participant와 같다 */
  participant: string
  /** 설문을 마친 시각(ISO) */
  finishedAt: string
  answers: Ut2SurveyAnswer[]
  /** 리포트 화면에서 그래프 아래 질문에 고른 답. 자리 번호 → 답(선택) */
  reportAnswers?: { slot: string; pick: string }[]
  /** 체험 맥락. 이름 없이 종류·액션·순서만 */
  context: {
    kinds: Partial<Record<Ut2RoleId, Ut2RoleKind>>
    actions: Partial<Record<Ut2RoleId, Ut2ActionKind[]>>
    order: Ut2CardId[]
  }
}

export type Ut2SurveySaveStatus = 'saved' | 'skipped' | 'failed'

const MAX_TEXT = 60

function clean(text: string): string {
  return String(text).trim().slice(0, MAX_TEXT)
}

function buildResult(answers: readonly Ut2SurveyAnswer[], reportAnswers?: Readonly<Record<string, string>>): Ut2SurveyResult {
  const session = getUt2Session()
  const kinds: Ut2SurveyResult['context']['kinds'] = {}
  for (const [id, role] of Object.entries(session.roles)) if (role) kinds[id as Ut2RoleId] = role.kind
  const actions: Ut2SurveyResult['context']['actions'] = {}
  for (const [id, list] of Object.entries(session.roleActions)) if (list) actions[id as Ut2RoleId] = [...list]
  const result: Ut2SurveyResult = {
    version: SURVEY_RESULT_VERSION,
    participant: getUt2ParticipantId(),
    finishedAt: new Date().toISOString(),
    answers: answers
      .filter((answer) => answer.step && answer.pick)
      .map((answer) => ({
        step: clean(answer.step),
        pick: clean(answer.pick),
        ...(answer.seen === 'A' || answer.seen === 'B' ? { seen: answer.seen } : {}),
      })),
    context: { kinds, actions, order: [...session.cardOrder] },
  }
  const report = Object.entries(reportAnswers ?? {}).filter(([slot, pick]) => slot && pick)
  if (report.length > 0) result.reportAnswers = report.map(([slot, pick]) => ({ slot: clean(slot), pick: clean(pick) }))
  return result
}

async function put(result: Ut2SurveyResult): Promise<boolean> {
  if (!databaseUrl) return false
  try {
    const response = await fetch(`${databaseUrl}/ut2Survey/${result.participant}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result),
      keepalive: true,
    })
    return response.ok
  } catch {
    return false
  }
}

function savePending(result: Ut2SurveyResult | null) {
  try {
    if (result) window.localStorage.setItem(PENDING_KEY, JSON.stringify(result))
    else window.localStorage.removeItem(PENDING_KEY)
  } catch {
    // 저장소를 쓸 수 없으면 재시도 없이 넘어간다
  }
}

/**
 * 설문을 마칠 때 한 번 부른다. 답 목록(단계 순서대로)과, 있으면 리포트 질문 답(자리 번호 → 답)을 넘긴다.
 * 'saved' 저장됨 · 'skipped' 저장하지 않는 화면이거나 데이터베이스 주소가 없음 · 'failed' 보내지 못함(다음에 앱을 열 때 다시 보냄).
 * 화면은 결과를 기다리지 않고 바로 완료 화면을 보여도 된다.
 *
 * 예: saveUt2SurveyResult([{ step: 'survey_role_input', pick: 'smooth' }, { step: 'ab_D-01', pick: 'B', seen: 'A' }])
 */
export async function saveUt2SurveyResult(
  answers: readonly Ut2SurveyAnswer[],
  reportAnswers?: Readonly<Record<string, string>>,
): Promise<Ut2SurveySaveStatus> {
  if (!databaseUrl || !isUt2ParticipantSession()) return 'skipped'
  const result = buildResult(answers, reportAnswers)
  if (await put(result)) {
    savePending(null)
    return 'saved'
  }
  savePending(result)
  return 'failed'
}

// 지난번에 보내지 못한 결과가 있으면 앱을 열 때 한 번 다시 보낸다
if (typeof window !== 'undefined' && databaseUrl && isUt2ParticipantSession()) {
  try {
    const raw = window.localStorage.getItem(PENDING_KEY)
    const pending = raw ? (JSON.parse(raw) as Ut2SurveyResult) : null
    if (pending?.participant && pending.version === SURVEY_RESULT_VERSION) {
      void put(pending).then((ok) => ok && savePending(null))
    }
  } catch {
    // 읽지 못하면 그냥 둔다
  }
}
