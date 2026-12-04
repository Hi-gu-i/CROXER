import type { ReactNode } from 'react'
import { CHART_WIDTH, INK, offsets, textWidth } from './chartTheme'
import g from './report-graphs.module.css'

/** 그래프 한 장. 너비 320 기준으로 그리고 화면 너비에 맞춰 늘고 준다 */
export function Chart({ height, label, children }: { height: number; label: string; children: ReactNode }) {
  return (
    <svg className={g.chart} viewBox={`0 0 ${CHART_WIDTH} ${height}`} role="img" aria-label={label}>
      {children}
    </svg>
  )
}

type LabelProps = {
  x: number
  y: number
  children: ReactNode
  size?: number
  anchor?: 'start' | 'middle' | 'end'
  weight?: 400 | 600 | 700
  color?: string
}

export function Label({ x, y, children, size = 11, anchor = 'start', weight = 400, color = INK.sub }: LabelProps) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={weight} textAnchor={anchor} style={{ fill: color }}>
      {children}
    </text>
  )
}

/** 가로로 늘어놓는 범례. 점 + 이름 */
export function Legend({ x, y, items, size = 11 }: { x: number; y: number; items: { label: string; color: string }[]; size?: number }) {
  const starts = offsets(items.map((item) => 14 + textWidth(item.label, size) + 12))
  return (
    <g>
      {items.map((item, index) => {
        const at = x + starts[index]
        return (
          <g key={item.label}>
            <circle cx={at + 5} cy={y - size / 3} r={5} style={{ fill: item.color }} />
            <Label x={at + 14} y={y} size={size}>
              {item.label}
            </Label>
          </g>
        )
      })}
    </g>
  )
}

/** 역할 이름 칩(DS 역할 톤: 배경 100, 글자 600) */
export function RoleChip({ x, y, name, soft, text, anchor = 'start' }: { x: number; y: number; name: string; soft: string; text: string; anchor?: 'start' | 'middle' }) {
  const width = textWidth(name, 11) + 16
  const left = anchor === 'middle' ? x - width / 2 : x
  return (
    <g>
      <rect x={left} y={y - 14} width={width} height={20} rx={10} style={{ fill: soft }} />
      <Label x={left + width / 2} y={y} anchor="middle" weight={600} color={text}>
        {name}
      </Label>
    </g>
  )
}
