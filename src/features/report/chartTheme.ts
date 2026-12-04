/**
 * 리포트 그래프 공용 값. 색은 디자인 토큰만 쓴다.
 * 역할 색은 DS 역할 톤(ToggleCategory)과 같다: 진한 400 · 배경 100 · 글자 600 · 카드 050.
 */

export type ReportTone = 'yellow' | 'violet' | 'mint'

export const TONE: Record<ReportTone, { strong: string; soft: string; text: string; card: string }> = {
  yellow: {
    strong: 'var(--color-yellow-400)',
    soft: 'var(--color-yellow-100)',
    text: 'var(--color-yellow-600)',
    card: 'var(--color-yellow-050)',
  },
  violet: {
    strong: 'var(--color-violet-400)',
    soft: 'var(--color-violet-100)',
    text: 'var(--color-violet-600)',
    card: 'var(--color-violet-050)',
  },
  mint: {
    strong: 'var(--color-mint-400)',
    soft: 'var(--color-mint-100)',
    text: 'var(--color-mint-600)',
    card: 'var(--color-mint-050)',
  },
}

export const INK = {
  brand: 'var(--color-blue-500)',
  brandMid: 'var(--color-blue-300)',
  brandSoft: 'var(--color-blue-100)',
  brandFaint: 'var(--color-blue-050)',
  track: 'var(--color-gray-100)',
  line: 'var(--color-gray-200)',
  muted: 'var(--color-gray-300)',
  mutedStrong: 'var(--color-gray-400)',
  text: 'var(--color-text-primary)',
  sub: 'var(--color-text-secondary)',
  faint: 'var(--color-text-tertiary)',
  white: 'var(--color-base-000)',
}

/** 모든 그래프의 viewBox 너비 */
export const CHART_WIDTH = 320

/** 12시 방향이 0도, 시계 방향으로 커진다 */
export function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)]
}

/** 원 둘레 위의 호. 360도면 원 하나를 그린다 */
export function arcPath(cx: number, cy: number, r: number, from: number, to: number) {
  if (to - from >= 359.99) {
    return `M${cx} ${cy - r} A${r} ${r} 0 1 1 ${cx} ${cy + r} A${r} ${r} 0 1 1 ${cx} ${cy - r}`
  }
  const [x0, y0] = polar(cx, cy, r, from)
  const [x1, y1] = polar(cx, cy, r, to)
  const large = to - from > 180 ? 1 : 0
  return `M${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1}`
}

/** 안쪽 반지름 r0, 바깥 반지름 r1인 부채꼴 조각 */
export function wedgePath(cx: number, cy: number, r0: number, r1: number, from: number, to: number) {
  const large = to - from > 180 ? 1 : 0
  const [ax, ay] = polar(cx, cy, r1, from)
  const [bx, by] = polar(cx, cy, r1, to)
  const [cx2, cy2] = polar(cx, cy, r0, to)
  const [dx, dy] = polar(cx, cy, r0, from)
  return `M${ax} ${ay} A${r1} ${r1} 0 ${large} 1 ${bx} ${by} L${cx2} ${cy2} A${r0} ${r0} 0 ${large} 0 ${dx} ${dy} Z`
}

export function percent(part: number, total: number) {
  return total > 0 ? Math.round((part / total) * 100) : 0
}

/** 200 → "3시간 20분", 60 → "1시간" */
export function minutesLabel(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  if (h === 0) return `${m}분`
  return m === 0 ? `${h}시간` : `${h}시간 ${m}분`
}

/** 글자 수로 대략의 너비를 잰다(한글 한 글자 ≈ 글자 크기) */
export function textWidth(text: string, size: number) {
  let width = 0
  for (const ch of text) width += /[가-힣]/.test(ch) ? size : size * 0.6
  return width
}

/** 앞에서부터 더한 값. [2, 1, 3] → [0, 2, 3]. 누적 막대·도넛 조각의 시작 위치 */
export function offsets(values: number[]) {
  return values.map((_, index) => values.slice(0, index).reduce((sum, value) => sum + value, 0))
}
