import { INK } from './chartTheme'
import { subject } from './reportContext'
import type { ReportContext } from './reportContext'

/* ── 이번 주 가상 기록 (주간 자리 모두 이 값 하나로 그린다) ── */

export type Weather = 'sun' | 'rain'

export const WEEK: { day: string; rate: number; weather: Weather }[] = [
  { day: '월', rate: 80, weather: 'sun' },
  { day: '화', rate: 78, weather: 'sun' },
  { day: '수', rate: 80, weather: 'sun' },
  { day: '목', rate: 50, weather: 'rain' },
  { day: '금', rate: 82, weather: 'sun' },
  { day: '토', rate: 56, weather: 'rain' },
  { day: '일', rate: 78, weather: 'sun' },
]

export const WEEK_AVG = Math.round(WEEK.reduce((sum, d) => sum + d.rate, 0) / WEEK.length)

export const LOW_DAYS = WEEK.filter((d) => d.rate <= WEEK_AVG - 10)

export const LOW_LABEL = LOW_DAYS.map((d) => d.day).join('·')

export const THIS_WEEK = { done: 23, total: 32 }

export const LAST_WEEK = { done: 16, total: 25 }

/** 3주 요일별 완료율. 마지막 줄이 이번 주 */

export const WEEKS = [
  { label: '3주 전', rates: [74, 70, 76, 50, 78, 62, 72] },
  { label: '2주 전', rates: [78, 74, 72, 52, 80, 60, 76] },
  { label: '이번 주', rates: WEEK.map((d) => d.rate) },
]

export const DAY_NAMES = WEEK.map((d) => d.day)

/** 이번 주 편집: 계획 vs 실제(분). 합계 500분 → 700분 = 1.4배, +200분 */

export const EDIT_SESSIONS = [
  { day: '월', plan: 120, actual: 170 },
  { day: '화', plan: 120, actual: 165 },
  { day: '수', plan: 90, actual: 125 },
  { day: '목', plan: 90, actual: 130 },
  { day: '금', plan: 80, actual: 110 },
]

export const EDIT_PLAN = EDIT_SESSIONS.reduce((sum, s) => sum + s.plan, 0)

export const EDIT_ACTUAL = EDIT_SESSIONS.reduce((sum, s) => sum + s.actual, 0)

export const EDIT_RATIO = Math.round((EDIT_ACTUAL / EDIT_PLAN) * 10) / 10

/** 지연된 날 5일과 이유. 회의(첫 역할의 활동)가 길어진 다음 날 2일 */

export function delaysOf(ctx: ReportContext) {
  return [
    { label: `${subject(ctx.acts[0])} 길어진 날`, days: 2, color: INK.brand },
    { label: `${subject(ctx.acts[1])} 오래 걸린 날`, days: 1, color: INK.brandMid },
    { label: `비 와서 ${ctx.acts[2]} 바꾼 날`, days: 1, color: INK.brandSoft },
    { label: `${ctx.acts[0]} 준비를 늦게 시작한 날`, days: 1, color: INK.muted },
  ]
}

export const DELAY_TOTAL = 5

export const CHAIN = { afterLong: { days: 2, delayed: 2 }, others: { days: 5, delayed: 3 } }

export const SUN = WEEK.filter((d) => d.weather === 'sun')

export const RAIN = WEEK.filter((d) => d.weather === 'rain')

export const SUN_AVG = Math.round(SUN.reduce((s, d) => s + d.rate, 0) / SUN.length)

export const RAIN_AVG = Math.round(RAIN.reduce((s, d) => s + d.rate, 0) / RAIN.length)

/* ── W-00 한 주 요약 ──────────────────────────────── */

/* ── W-02.1 요일 리듬 · 이번 주 ───────────────────── */

/* ── W-02.2 요일 리듬 · 반복 ──────────────────────── */

/* ── W-04 소요 시간 배수 ──────────────────────────── */

/* ── W-06 지연 원인 · 활동 연쇄 ───────────────────── */

/* ── W-08 날씨 민감도 ─────────────────────────────── */

/* ── 자리 정의 ─────────────────────────────────────── */
