import type { ReportContext } from './reportContext'
import { hourOf } from './reportContext'

/* ── D-00 오늘 요약 ───────────────────────────────── */

/** 2차 체험을 했으면 실제 액션 수, 아니면 가상 하루(6개 중 4개, 잠금 1) */

export function todayOf(ctx: ReportContext) {
  if (ctx.today) return { ...ctx.today, missed: ctx.today.total - ctx.today.done, locked: 0 }
  return { done: 4, total: 6, missed: 2, locked: 1 }
}

/* ── D-01 집중 시간대 ─────────────────────────────── */

const FOCUS_SAMPLE = [
  { start: 7, value: 40 },
  { start: 9, value: 55 },
  { start: 11, value: 50 },
  { start: 13, value: 35 },
  { start: 15, value: 45 },
  { start: 17, value: 50 },
  { start: 19, value: 60 },
  { start: 21, value: 86 },
]

/**
 * 2시간 구간(7~21시 시작)별 완료율. 둘째 역할(문장 속 활동)의 시각을 고른 2차 체험이면
 * 그 시각이 든 구간이 가장 높게 나오도록 만든다. 내 시간과 어긋난 시간을 권하지 않기 위해서다.
 */
export function focusOf(ctx: ReportContext) {
  const hour = hourOf(ctx.roles[1] ?? ctx.roles[0])
  const items =
    hour === null
      ? FOCUS_SAMPLE
      : FOCUS_SAMPLE.map((item) => {
          // 구간을 짝수 시(6~20시)로 맞춰 역할 리포트의 집중 시간대(예: 12–14시)와 같은 말을 쓴다
          const start = item.start - 1
          const distance = Math.abs(Math.floor(hour / 2) - start / 2)
          return { start, value: distance === 0 ? 86 : Math.max(35, 64 - distance * 8) }
        })
  const avg = Math.round(items.reduce((sum, item) => sum + item.value, 0) / items.length)
  const peak = items.reduce((best, item) => (item.value > best.value ? item : best))
  return { items, avg, peak, own: hour !== null }
}

/* ── D-03 부하 회복 ───────────────────────────────── */

export const LOAD = { usualHours: 6, todayHours: 9.6, nextDayUsual: 74, nextDayAfterBusy: 49 }

/* ── D-05 작업 단위 선호 ───────────────────────────── */

export const UNIT = { long: { tries: 5, done: 2 }, split: { tries: 5, done: 4 } }

/* ── 자리 정의 ─────────────────────────────────────── */
