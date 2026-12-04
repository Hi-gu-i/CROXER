import type { ReportContext } from './reportContext'

/* ── D-00 오늘 요약 ───────────────────────────────── */

/** 2차 체험을 했으면 실제 액션 수, 아니면 가상 하루(6개 중 4개, 잠금 1) */

export function todayOf(ctx: ReportContext) {
  if (ctx.today) return { ...ctx.today, missed: ctx.today.total - ctx.today.done, locked: 0 }
  return { done: 4, total: 6, missed: 2, locked: 1 }
}

/* ── D-01 집중 시간대 ─────────────────────────────── */

export const FOCUS = [
  { start: 7, value: 40 },
  { start: 9, value: 55 },
  { start: 11, value: 50 },
  { start: 13, value: 35 },
  { start: 15, value: 45 },
  { start: 17, value: 50 },
  { start: 19, value: 60 },
  { start: 21, value: 86 },
]

export const FOCUS_AVG = Math.round(FOCUS.reduce((sum, item) => sum + item.value, 0) / FOCUS.length)

export const FOCUS_PEAK = FOCUS.reduce((best, item) => (item.value > best.value ? item : best))

/* ── D-03 부하 회복 ───────────────────────────────── */

export const LOAD = { usualHours: 6, todayHours: 9.6, nextDayUsual: 74, nextDayAfterBusy: 49 }

/* ── D-05 작업 단위 선호 ───────────────────────────── */

export const UNIT = { long: { tries: 5, done: 2 }, split: { tries: 5, done: 4 } }

/* ── 자리 정의 ─────────────────────────────────────── */
