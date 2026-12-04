import { INK } from './chartTheme'
import { hourOf, topic } from './reportContext'
import type { ReportContext, ReportRole } from './reportContext'

/*
 * 역할 리포트 가상 데이터. 역할 자리(첫째·둘째·셋째)마다 값이 있고,
 * 이름은 참가자가 만든 역할로 바뀐다. 2차 UT는 역할이 두 개라 앞의 두 자리만 쓴다.
 */

export const OVERVIEW = [
  { done: 7, total: 9, hours: 11, suggestions: 2, stage: '관찰', style: '직접 정하는 편' },
  { done: 15, total: 27, hours: 24.1, suggestions: 9, stage: '제안', style: '고쳐서 받는 편' },
  { done: 7, total: 11, hours: 7.5, suggestions: 3, stage: '위임 후보', style: '그대로 받는 편' },
]

/** 역할별 2시간 구간(0시~22시 시작) 완료율 */

export const FOCUS_BY_ROLE = [
  { peak: '9–12시', from: 9, to: 12, values: [0, 0, 0, 20, 55, 85, 60, 35, 30, 25, 10, 0] },
  { peak: '21–23시', from: 21, to: 23, values: [0, 0, 0, 10, 25, 30, 30, 35, 40, 55, 86, 40] },
  { peak: '6–8시', from: 6, to: 8, values: [0, 0, 0, 80, 30, 20, 20, 25, 30, 40, 20, 0] },
]

export const DAYS = ['월', '화', '수', '목', '금', '토', '일']

/** 역할별 요일 일하는 시간(시간). 목요일 합계 7.5시간 */

export const HOURS_BY_ROLE = [
  [1.5, 2, 2, 3.5, 1.5, 0, 0.5],
  [2, 3, 2.5, 2.5, 2, 1, 1],
  [0.5, 1, 0.5, 1.5, 0.5, 2.5, 2],
]

/** 역할별 CROXER 제안을 받은 방식(%)과 예시 */

export const ACCEPT_BY_ROLE = [
  { as: 60, edit: 30, reject: 10 },
  { as: 20, edit: 70, reject: 10 },
  { as: 70, edit: 20, reject: 10 },
]

export const ACCEPT_KINDS = [
  { key: 'as', label: '그대로', color: INK.brand },
  { key: 'edit', label: '고쳐서', color: INK.brandMid },
  { key: 'reject', label: '거절', color: INK.muted },
] as const

export function examplesOf(ctx: ReportContext, index: number) {
  const act = ctx.roles[index]?.activity ?? ctx.acts[index]
  return [
    [`${act} 준비 시간 옮기기`, `${act} 시간 줄이기`, '겹친 날 다시 배치'],
    [`${act} 시간 옮기기`, `${act} 여유 +15분 → +20분`, `${act} 나눠서 하기`],
    ['비 오는 날 실내로', '공지 시간 바꾸기', '주말 장거리 줄이기'],
  ][index]
}

export const EDITOR = 1 // 고도화 근거와 수용 방식 문장에 쓰는 역할 자리(둘째 역할)

export function roleAt(ctx: ReportContext, index: number): ReportRole {
  return ctx.roles[index] ?? ctx.roles[0]
}

export function noteOf(ctx: ReportContext, index: number) {
  const act = roleAt(ctx, index).activity
  return [`${act} 전날 준비는 모두 끝냈어요`, `${topic(act)} 계획보다 1.4배 걸려요`, `비 온 날 ${act} 4번 모두 실내로 바꿨어요`][index]
}

/* ── R-00.1 역할 개요 ─────────────────────────────── */

/* ── R-00.2 고도화 근거 ───────────────────────────── */

export function evidenceOf(ctx: ReportContext) {
  const act = roleAt(ctx, EDITOR).activity
  return [
    { label: '기록', short: '기록', detail: `${act} 2건` },
    { label: '후보', short: '후보', detail: '3건째 ×1.3 넘음' },
    { label: '확인', short: '확인', detail: "주간 '맞아요'" },
    { label: '확정', short: '확정', detail: '5건 · ×1.4' },
    { label: '먼저 잡아둠', short: '위임', detail: `${act} +20분` },
  ]
}

/* ── R-01 집중 시간대 ─────────────────────────────── */

/**
 * 역할별 집중 시간대. 2차 체험에서 역할 시각을 골랐으면 그 시각이 든 2시간 구간이
 * 가장 높게 나오도록 만든다(새벽 0~6시는 비움). 시각이 없으면 위 가상 값.
 */
export function focusOf(ctx: ReportContext, index: number) {
  const hour = hourOf(ctx.roles[index])
  const sample = FOCUS_BY_ROLE[index] ?? FOCUS_BY_ROLE[0]
  if (hour === null) return sample
  const from = hour - (hour % 2)
  const values = sample.values.map((_, col) => (col * 2 < 6 ? 0 : Math.max(10, 86 - Math.abs(col * 2 - from) * 14)))
  return { peak: `${from}–${from + 2}시`, from, to: from + 2, values }
}

/* ── R-02 요일 리듬 ───────────────────────────────── */

export function peakDayOf(index: number) {
  const hours = HOURS_BY_ROLE[index]
  const max = Math.max(...hours)
  const day = DAYS[hours.indexOf(max)]
  return day === '토' || day === '일' ? '주말' : `${day}요일`
}

export function dayTotals(ctx: ReportContext) {
  return DAYS.map((_, day) => ctx.roles.reduce((sum, _role, index) => sum + HOURS_BY_ROLE[index][day], 0))
}

/* ── R-09 AI 개입 수용 방식 ──────────────────────────── */

export function mostEdited(ctx: ReportContext) {
  return ctx.roles.reduce((best, _role, index) => (ACCEPT_BY_ROLE[index].edit > ACCEPT_BY_ROLE[best].edit ? index : best), 0)
}

/* ── 자리 정의 ─────────────────────────────────────── */
