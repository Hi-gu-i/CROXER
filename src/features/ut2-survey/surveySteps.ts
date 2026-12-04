import { DAY_SLOTS } from '../report/daySlots'
import { pickSlots, pickVariant, type ReportContext } from '../report/reportContext'
import type { ReportKind, ReportSlot } from '../report/reportSlotTypes'
import { ROLE_SLOTS } from '../report/roleSlots'
import { WEEK_SLOTS } from '../report/weekSlots'

/** 고르는 카드 한 장. 리포트 A/B 단계는 카드 안에 그래프를 그린다 */
export interface SurveyChoice {
  title: string
  body?: string
}

interface SurveyStepBase {
  /** Clarity 태그 이름에 쓰는 짧은 키 */
  key: string
  eyebrow: string
  title: string
  description: string
}

/** 01·02 단계: 문장 카드 A·B 중 하나를 고른다 */
export interface SurveyTextStep extends SurveyStepBase {
  kind: 'text'
  a: SurveyChoice
  b: SurveyChoice
}

/** 03 단계: 리포트 자리 하나의 A 그래프와 B 그래프 중 하나를 고른다. seen은 리포트에서 이 참가자에게 보인 쪽 */
export interface SurveyGraphStep extends SurveyStepBase {
  kind: 'graph'
  slot: ReportSlot
  seen: 'A' | 'B'
}

export type SurveyStep = SurveyTextStep | SurveyGraphStep

export const REPORT_KINDS: { id: ReportKind; label: string }[] = [
  { id: 'day', label: '일간' },
  { id: 'week', label: '주간' },
  { id: 'role', label: '역할' },
]

const SLOTS = { day: DAY_SLOTS, week: WEEK_SLOTS, role: ROLE_SLOTS }

/** 리포트에서 이 참가자에게 보인 자리(세 탭 합쳐 4자리). 리포트 화면과 같은 pickSlots를 써서 늘 같은 자리가 나온다 */
export function shownReportSlots(ctx: ReportContext): { kind: ReportKind; slot: ReportSlot }[] {
  return REPORT_KINDS.flatMap(({ id }) => pickSlots(ctx, id, SLOTS[id]).map((slot) => ({ kind: id, slot })))
}

/** 역할 이름 두 개를 '수영·밴드'처럼 잇는다. 역할이 없으면 '내 역할' */
function roleNames(ctx: ReportContext) {
  const names = ctx.roles.map((role) => role.name).filter(Boolean)
  return names.length > 0 ? names.join('·') : '내 역할'
}

/**
 * 마무리 설문 단계.
 * 01 역할 입력: 시작 설정에서 역할을 만들 때 막히거나 오류를 봤는지
 * 02 생성형 화면: 입력한 역할에 맞춰 화면이 만들어진다고 느꼈는지
 * 03 리포트 A/B: 리포트에서 본 자리마다 본 그래프와 다른 그래프를 나란히 두고 더 잘 읽히는 쪽을 고른다
 * 모든 단계는 질문에 글로 답하지 않고 A·B 카드 중 하나만 고른다.
 */
export function buildSurveySteps(ctx: ReportContext): SurveyStep[] {
  const names = roleNames(ctx)
  const graphSteps: SurveyGraphStep[] = shownReportSlots(ctx).map(({ kind, slot }) => ({
    kind: 'graph',
    key: `ab_${slot.id}`,
    eyebrow: `03 · ${REPORT_KINDS.find((item) => item.id === kind)?.label ?? ''} 리포트`,
    title: '어느 그래프가 더 한눈에 들어오나요?',
    description: `${slot.title} · ${slot.content(ctx)}`,
    slot,
    seen: pickVariant(ctx.seed, slot.id),
  }))

  return [
    {
      kind: 'text',
      key: 'survey_role_input',
      eyebrow: '01 · 역할 입력',
      title: '역할을 입력할 때 어땠나요?',
      description: `시작 설정에서 ${names} 역할을 만들던 때를 떠올려 주세요.`,
      a: { title: '막힘 없이 입력했어요', body: '칸마다 무엇을 쓰면 되는지 알았고, 오류 없이 넘어갔어요.' },
      b: { title: '입력하다 막혔어요', body: '무엇을 써야 할지 헷갈렸거나, 오류 문구를 보고 다시 고쳤어요.' },
    },
    {
      kind: 'text',
      key: 'survey_generated',
      eyebrow: '02 · 내 역할에 맞춘 화면',
      title: '화면이 내 역할에 맞춰 만들어진다고 느꼈나요?',
      description: `${names} 액션을 하면서 본 화면을 떠올려 주세요.`,
      a: { title: '내 역할에 맞춘 화면 같았어요', body: '장소·준비물·받는 사람처럼 내가 만든 역할에 맞는 내용이 나왔어요.' },
      b: { title: '누구에게나 같은 화면 같았어요', body: '역할 이름만 바뀌고, 내용은 정해진 틀 같았어요.' },
    },
    ...graphSteps,
  ]
}
