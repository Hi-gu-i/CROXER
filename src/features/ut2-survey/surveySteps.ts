import { DAY_SLOTS } from '../report/daySlots'
import { pickSlots, pickVariant, type ReportContext } from '../report/reportContext'
import type { ReportKind, ReportSlot } from '../report/reportSlotTypes'
import { ROLE_SLOTS } from '../report/roleSlots'
import { WEEK_SLOTS } from '../report/weekSlots'

/** 고르는 카드 한 장. value는 태그·답 요약에 남기는 뜻(화면 순서와 상관없음) */
export interface SurveyChoice {
  value: string
  /** 답 요약에 보여줄 짧은 말 */
  short: string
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

/** 01·02 단계: 문장 카드 두 장 중 하나를 고른다. options는 화면에 놓는 순서(참가자마다 섞음) */
export interface SurveyTextStep extends SurveyStepBase {
  kind: 'text'
  options: [SurveyChoice, SurveyChoice]
}

/**
 * 03 단계: 리포트 자리 하나의 A 그래프와 B 그래프 중 하나를 고른다.
 * order는 화면에 놓는 순서(참가자마다 섞음, 카드 이름은 그래프 1·2). seen은 리포트에서 이 참가자에게 보인 쪽으로, 화면에는 보이지 않고 태그로만 남긴다
 */
export interface SurveyGraphStep extends SurveyStepBase {
  kind: 'graph'
  slot: ReportSlot
  seen: 'A' | 'B'
  order: ['A' | 'B', 'A' | 'B']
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

/** 참가자마다 고정된 무작위로 두 장의 순서를 정한다. 첫 카드가 늘 같은 쪽(긍정 답·본 그래프)이 되어 고르기를 끌지 않게 한다 */
function inOrder<T>(ctx: ReportContext, key: string, pair: [T, T]): [T, T] {
  return pickVariant(ctx.seed, `order:${key}`) === 'A' ? pair : [pair[1], pair[0]]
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
    order: inOrder(ctx, `ab_${slot.id}`, ['A', 'B']),
  }))

  return [
    {
      kind: 'text',
      key: 'survey_role_input',
      eyebrow: '01 · 역할 입력',
      title: '역할을 입력할 때 어땠나요?',
      description: `시작 설정에서 ${names} 역할을 만들던 때를 떠올려 주세요.`,
      options: inOrder(ctx, 'survey_role_input', [
        { value: 'smooth', short: '막힘 없음', title: '막힘 없이 입력했어요', body: '칸마다 무엇을 쓰면 되는지 알았고, 오류 없이 넘어갔어요.' },
        { value: 'stuck', short: '막힘', title: '입력하다 막혔어요', body: '무엇을 써야 할지 헷갈렸거나, 오류 문구를 보고 다시 고쳤어요.' },
      ]),
    },
    {
      kind: 'text',
      key: 'survey_generated',
      eyebrow: '02 · 내 역할에 맞춘 화면',
      title: '화면이 내 역할에 맞춰 만들어진다고 느꼈나요?',
      description: `${names} 액션을 하면서 본 화면을 떠올려 주세요.`,
      options: inOrder(ctx, 'survey_generated', [
        { value: 'fit', short: '맞춘 화면', title: '내 역할에 맞춘 화면 같았어요', body: '장소·준비물·받는 사람처럼 내가 만든 역할에 맞는 내용이 나왔어요.' },
        { value: 'same', short: '같은 화면', title: '누구에게나 같은 화면 같았어요', body: '역할 이름만 바뀌고, 내용은 정해진 틀 같았어요.' },
      ]),
    },
    ...graphSteps,
  ]
}
