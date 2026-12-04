import { Chart, Label, Legend, RoleChip } from './ChartParts'
import { arcPath, INK, offsets, percent, polar, textWidth, TONE } from './chartTheme'
import type { ReportContext } from './reportContext'
import { OVERVIEW, focusOf, DAYS, HOURS_BY_ROLE, ACCEPT_BY_ROLE, ACCEPT_KINDS, examplesOf, EDITOR, roleAt, noteOf, evidenceOf, dayTotals } from './roleData'
import g from './report-graphs.module.css'

export function OverviewCards({ ctx }: { ctx: ReportContext }) {
  const totalHours = ctx.roles.reduce((sum, _, index) => sum + OVERVIEW[index].hours, 0)
  return (
    <div className={g.roleCards}>
      {ctx.roles.map((role, index) => {
        const data = OVERVIEW[index]
        const tone = TONE[role.tone]
        return (
          <section key={role.id} className={g.roleCard} style={{ borderColor: tone.soft }} aria-label={role.name}>
            <header className={g.roleCardHeader}>
              <span className={g.roleDot} style={{ background: tone.soft }} />
              <strong className={g.roleCardName}>{role.name}</strong>
              <span className={g.stageBadge} data-stage={data.stage}>
                {data.stage}
              </span>
            </header>
            <dl className={g.roleStats}>
              <div>
                <dt>시간 비율</dt>
                <dd>{`${percent(data.hours, totalHours)}%`}</dd>
              </div>
              <div>
                <dt>끝낸 비율</dt>
                <dd>{`${percent(data.done, data.total)}%`}</dd>
              </div>
              <div>
                <dt>CROXER 제안</dt>
                <dd>{`${data.suggestions}회`}</dd>
              </div>
            </dl>
            <p className={g.roleNote}>
              <span>{noteOf(ctx, index)}</span>
              <span className={g.roleStyle}>{data.style}</span>
            </p>
          </section>
        )
      })}
    </div>
  )
}

export function OverviewDots({ ctx }: { ctx: ReportContext }) {
  const rowHeight = 112
  const order = ctx.roles.map((_, index) => index).sort((a, b) => OVERVIEW[b].hours - OVERVIEW[a].hours)
  return (
    <Chart height={order.length * rowHeight + 8} label="역할별 끝낸 일 반원">
      {order.map((index, row) => {
        const role = ctx.roles[index]
        const data = OVERVIEW[index]
        const tone = TONE[role.tone]
        const top = 4 + row * rowHeight
        const cx = 80
        const cy = top + 86
        const r = 58
        return (
          <g key={role.id}>
            <rect x={4} y={top} width={312} height={rowHeight - 8} rx={16} strokeWidth={1.5} style={{ fill: tone.card, stroke: tone.soft }} />
            {Array.from({ length: data.total }, (_, dot) => {
              const angle = -90 + (dot / (data.total - 1)) * 180
              const [x, y] = polar(cx, cy, r, angle)
              const filled = dot < data.done
              return (
                <circle
                  key={dot}
                  cx={x}
                  cy={y}
                  r={data.total > 15 ? 4.5 : 7}
                  strokeWidth={2}
                  style={{ fill: filled ? tone.strong : INK.white, stroke: tone.strong }}
                />
              )
            })}
            <Label x={cx} y={cy - 6} anchor="middle" size={16} weight={700} color={INK.text}>
              {`${data.done}/${data.total}`}
            </Label>
            <RoleChip x={168} y={top + 32} name={role.name} soft={tone.soft} text={tone.text} />
            <Label x={168} y={top + 58} size={10} color={INK.faint}>
              끝낸 비율
            </Label>
            <Label x={168} y={top + 84} size={22} weight={700} color={INK.text}>
              {`${percent(data.done, data.total)}%`}
            </Label>
            <Label x={306} y={top + 84} anchor="end" size={10} color={INK.faint}>
              {`쓴 시간 ${data.hours}시간`}
            </Label>
          </g>
        )
      })}
    </Chart>
  )
}

export function EvidenceStairs({ ctx }: { ctx: ReportContext }) {
  const steps = evidenceOf(ctx)
  const tone = TONE[roleAt(ctx, EDITOR).tone]
  const stepWidth = 60
  const stepHeight = 26
  const base = 196
  return (
    <Chart height={214} label="근거가 쌓여 제안이 바뀐 과정 계단">
      <RoleChip x={12} y={24} name={roleAt(ctx, EDITOR).name} soft={tone.soft} text={tone.text} />
      <Label x={20 + textWidth(roleAt(ctx, EDITOR).name, 11) + 16} y={24} size={11}>
        {`· ${roleAt(ctx, EDITOR).activity}, 계획보다 오래 걸림`}
      </Label>
      {steps.map((step, index) => {
        const x = 10 + index * stepWidth
        const h = (index + 1) * stepHeight
        const last = index === steps.length - 1
        return (
          <g key={step.label}>
            <rect x={x} y={base - h} width={stepWidth - 4} height={h} rx={6} style={{ fill: last ? INK.brand : index >= 3 ? INK.brandMid : INK.brandSoft }} />
            <Label x={x + (stepWidth - 4) / 2} y={base - h + 18} anchor="middle" size={11} weight={700} color={index >= 3 ? INK.white : INK.text}>
              {step.short}
            </Label>
            <Label x={last ? x + stepWidth - 4 : x + (stepWidth - 4) / 2} y={base - h - 6} anchor={last ? 'end' : 'middle'} size={9} color={INK.sub}>
              {step.detail}
            </Label>
          </g>
        )
      })}
    </Chart>
  )
}

export function EvidencePyramid({ ctx }: { ctx: ReportContext }) {
  const steps = evidenceOf(ctx)
  const tone = TONE[roleAt(ctx, EDITOR).tone]
  const layerHeight = 30
  const top = 40
  return (
    <Chart height={top + steps.length * (layerHeight + 4) + 8} label="근거가 쌓인 피라미드">
      <RoleChip x={12} y={24} name={roleAt(ctx, EDITOR).name} soft={tone.soft} text={tone.text} />
      {steps
        .slice()
        .reverse()
        .map((step, row) => {
          const width = 204 + row * 27
          const x = 160 - width / 2
          const y = top + row * (layerHeight + 4)
          const strong = row === 0
          return (
            <g key={step.label}>
              <rect x={x} y={y} width={width} height={layerHeight} rx={8} style={{ fill: strong ? INK.brand : row <= 1 ? INK.brandMid : INK.brandSoft }} />
              <Label x={160} y={y + 20} anchor="middle" size={10} weight={600} color={row <= 1 ? INK.white : INK.text}>
                {`${step.label} · ${step.detail}`}
              </Label>
            </g>
          )
        })}
    </Chart>
  )
}

export function FocusHeatmap({ ctx }: { ctx: ReportContext }) {
  const left = 92
  const cell = 18
  return (
    <Chart height={40 + ctx.roles.length * 34} label="역할별 2시간 구간 끝낸 비율 히트맵">
      {[0, 6, 12, 18].map((hour) => (
        <Label key={hour} x={left + (hour / 2) * cell} y={16} size={10} color={INK.faint}>
          {`${hour}시`}
        </Label>
      ))}
      {ctx.roles.map((role, row) => {
        const tone = TONE[role.tone]
        const y = 26 + row * 34
        return (
          <g key={role.id}>
            <Label x={left - 8} y={y + 18} anchor="end" size={11} weight={600} color={tone.text}>
              {role.name.length > 7 ? `${role.name.slice(0, 7)}…` : role.name}
            </Label>
            {focusOf(ctx, row).values.map((value, col) => (
              <rect
                key={col}
                x={left + col * cell}
                y={y}
                width={cell - 2}
                height={28}
                rx={4}
                style={{ fill: value > 0 ? tone.strong : INK.track, fillOpacity: value > 0 ? Math.max(0.15, value / 90) : 1 }}
              />
            ))}
          </g>
        )
      })}
    </Chart>
  )
}

export function FocusClocks({ ctx }: { ctx: ReportContext }) {
  const count = ctx.roles.length
  const gap = 320 / count
  return (
    <Chart height={156} label="역할별 집중 시간 미니 시계">
      {ctx.roles.map((role, index) => {
        const tone = TONE[role.tone]
        const focus = focusOf(ctx, index)
        const cx = gap * index + gap / 2
        const cy = 62
        return (
          <g key={role.id}>
            <circle cx={cx} cy={cy} r={38} strokeWidth={8} fill="none" style={{ stroke: INK.track }} />
            <path d={arcPath(cx, cy, 38, focus.from * 15, focus.to * 15)} strokeWidth={8} fill="none" strokeLinecap="round" style={{ stroke: tone.strong }} />
            {[0, 6, 12, 18].map((hour) => {
              const [x, y] = polar(cx, cy, 48, hour * 15)
              return <circle key={hour} cx={x} cy={y} r={1.5} style={{ fill: INK.mutedStrong }} />
            })}
            <Label x={cx} y={cy + 5} anchor="middle" size={12} weight={700} color={INK.text}>
              {focus.peak}
            </Label>
            <RoleChip x={cx} y={134} name={role.name.length > 8 ? `${role.name.slice(0, 8)}…` : role.name} soft={tone.soft} text={tone.text} anchor="middle" />
          </g>
        )
      })}
    </Chart>
  )
}

export function RhythmRows({ ctx }: { ctx: ReportContext }) {
  const left = 92
  const colWidth = 30
  return (
    <Chart height={32 + ctx.roles.length * 50} label="역할별 요일 일하는 시간 작은 막대">
      {DAYS.map((day, col) => (
        <Label key={day} x={left + col * colWidth + 10} y={16} anchor="middle" size={10} color={INK.faint}>
          {day}
        </Label>
      ))}
      {ctx.roles.map((role, row) => {
        const tone = TONE[role.tone]
        const base = 66 + row * 50
        const hours = HOURS_BY_ROLE[row]
        const max = Math.max(...hours)
        return (
          <g key={role.id}>
            <Label x={left - 8} y={base - 6} anchor="end" size={11} weight={600} color={tone.text}>
              {role.name.length > 7 ? `${role.name.slice(0, 7)}…` : role.name}
            </Label>
            {hours.map((h, col) => (
              <rect
                key={col}
                x={left + col * colWidth}
                y={base - Math.max(2, h * 11)}
                width={20}
                height={Math.max(2, h * 11)}
                rx={3}
                style={{ fill: h === max ? tone.strong : tone.soft }}
              />
            ))}
          </g>
        )
      })}
    </Chart>
  )
}

export function RhythmRadar({ ctx }: { ctx: ReportContext }) {
  const cx = 110
  const cy = 108
  const scale = 22
  const point = (day: number, value: number) => polar(cx, cy, value * scale, day * (360 / 7))
  return (
    <Chart height={216} label="역할별 요일 일하는 시간 레이더">
      {[1, 2, 3].map((level) => (
        <polygon
          key={level}
          points={DAYS.map((_, day) => point(day, level + 0.6).join(',')).join(' ')}
          fill="none"
          style={{ stroke: INK.line }}
        />
      ))}
      {DAYS.map((day, index) => {
        const [x, y] = point(index, 4.3)
        return (
          <Label key={day} x={x} y={y + 4} anchor="middle" size={11} color={INK.faint}>
            {day}
          </Label>
        )
      })}
      {ctx.roles.map((role, index) => {
        const tone = TONE[role.tone]
        return (
          <polygon
            key={role.id}
            points={HOURS_BY_ROLE[index].map((h, day) => point(day, h).join(',')).join(' ')}
            strokeWidth={2}
            style={{ fill: tone.strong, fillOpacity: 0.18, stroke: tone.strong }}
          />
        )
      })}
      {ctx.roles.map((role, index) => (
        <g key={role.id}>
          <circle cx={226} cy={78 + index * 26} r={5} style={{ fill: TONE[role.tone].strong }} />
          <Label x={236} y={82 + index * 26} size={11}>
            {role.name.length > 6 ? `${role.name.slice(0, 6)}…` : role.name}
          </Label>
        </g>
      ))}
    </Chart>
  )
}

export function ShareBars({ ctx }: { ctx: ReportContext }) {
  const base = 166
  const scale = 17
  const totals = dayTotals(ctx)
  const busiest = totals.indexOf(Math.max(...totals))
  return (
    <Chart height={210} label="요일별 역할 시간 누적 막대">
      {DAYS.map((day, col) => {
        const x = 24 + col * 42
        const heights = ctx.roles.map((_role, index) => HOURS_BY_ROLE[index][col] * scale)
        const below = offsets(heights)
        const top = base - totals[col] * scale
        return (
          <g key={day}>
            {ctx.roles.map((role, index) => (
              <rect
                key={role.id}
                x={x}
                y={base - below[index] - heights[index]}
                width={28}
                height={Math.max(0, heights[index] - 1)}
                rx={3}
                style={{ fill: TONE[role.tone].strong }}
              />
            ))}
            {col === busiest && (
              <Label x={x + 14} y={top - 6} anchor="middle" size={11} weight={700} color={INK.text}>
                {`${totals[col]}h`}
              </Label>
            )}
            <Label x={x + 14} y={base + 16} anchor="middle" size={11} color={col === busiest ? INK.text : INK.faint}>
              {day}
            </Label>
          </g>
        )
      })}
      <Legend x={16} y={202} items={ctx.roles.map((role) => ({ label: role.name.length > 6 ? `${role.name.slice(0, 6)}…` : role.name, color: TONE[role.tone].strong }))} />
    </Chart>
  )
}

export function ShareArea({ ctx }: { ctx: ReportContext }) {
  const left = 24
  const step = 45
  const top = 16
  const height = 150
  const totals = dayTotals(ctx)
  const layers = ctx.roles.map((role, index) => {
    const lower = DAYS.map((_, day) => ctx.roles.slice(0, index).reduce((sum, _r, i) => sum + HOURS_BY_ROLE[i][day], 0) / totals[day])
    const upper = DAYS.map((_, day) => lower[day] + HOURS_BY_ROLE[index][day] / totals[day])
    const y = (share: number) => top + height - share * height
    const path =
      `M${left} ${y(upper[0])} ` +
      upper.map((share, day) => `L${left + day * step} ${y(share)}`).join(' ') +
      ' ' +
      lower
        .map((share, day) => `L${left + day * step} ${y(share)}`)
        .reverse()
        .join(' ') +
      ' Z'
    return { role, path }
  })
  const thursday = DAYS.indexOf('목')
  return (
    <Chart height={212} label="요일별 역할 시간 비중 100% 면적">
      {layers.map((layer) => (
        <path key={layer.role.id} d={layer.path} style={{ fill: TONE[layer.role.tone].strong, fillOpacity: 0.85 }} />
      ))}
      <line x1={left + thursday * step} x2={left + thursday * step} y1={top} y2={top + height} strokeWidth={2} strokeDasharray="3 3" style={{ stroke: INK.text }} />
      {DAYS.map((day, col) => (
        <Label key={day} x={left + col * step} y={top + height + 16} anchor="middle" size={11} color={col === thursday ? INK.text : INK.faint}>
          {day}
        </Label>
      ))}
      <Legend x={16} y={204} items={ctx.roles.map((role) => ({ label: role.name.length > 6 ? `${role.name.slice(0, 6)}…` : role.name, color: TONE[role.tone].strong }))} />
    </Chart>
  )
}

export function AcceptStacked({ ctx }: { ctx: ReportContext }) {
  const left = 96
  const width = 210
  return (
    <Chart height={40 + ctx.roles.length * 46} label="역할별 제안 수용 방식 누적 막대">
      {ctx.roles.map((role, row) => {
        const y = 12 + row * 46
        const widths = ACCEPT_KINDS.map((kind) => (ACCEPT_BY_ROLE[row][kind.key] / 100) * width)
        const starts = offsets(widths)
        return (
          <g key={role.id}>
            <Label x={left - 8} y={y + 20} anchor="end" size={11} weight={600} color={TONE[role.tone].text}>
              {role.name.length > 7 ? `${role.name.slice(0, 7)}…` : role.name}
            </Label>
            {ACCEPT_KINDS.map((kind, k) => {
              const value = ACCEPT_BY_ROLE[row][kind.key]
              const x = left + starts[k]
              const w = widths[k]
              return (
                <g key={kind.key}>
                  <rect x={x} y={y} width={w - 2} height={28} rx={5} style={{ fill: kind.color }} />
                  {value >= 20 && (
                    <Label x={x + 6} y={y + 19} size={11} weight={600} color={kind.key === 'reject' ? INK.text : INK.white}>
                      {`${value}%`}
                    </Label>
                  )}
                </g>
              )
            })}
          </g>
        )
      })}
      <Legend x={left} y={28 + ctx.roles.length * 46} items={ACCEPT_KINDS.map((kind) => ({ label: kind.label, color: kind.color }))} />
    </Chart>
  )
}

export function AcceptRings({ ctx }: { ctx: ReportContext }) {
  return (
    <div className={g.acceptGrid} style={{ gridTemplateColumns: `repeat(${ctx.roles.length}, 1fr)` }}>
      {ctx.roles.map((role, index) => {
        const tone = TONE[role.tone]
        const data = ACCEPT_BY_ROLE[index]
        const main = ACCEPT_KINDS.reduce((best, kind) => (data[kind.key] > data[best.key] ? kind : best))
        const starts = offsets(ACCEPT_KINDS.map((kind) => data[kind.key] * 3.6))
        return (
          <section key={role.id} className={g.acceptColumn} aria-label={role.name}>
            <span className={g.acceptChip} style={{ background: tone.soft, color: tone.text }}>
              {role.name}
            </span>
            <svg className={g.acceptRing} viewBox="0 0 100 100" role="img" aria-label={`${main.label} ${data[main.key]}%`}>
              {ACCEPT_KINDS.map((kind, k) => (
                <path
                  key={kind.key}
                  d={arcPath(50, 50, 36, starts[k] + 2, starts[k] + data[kind.key] * 3.6 - 2)}
                  fill="none"
                  strokeWidth={12}
                  style={{ stroke: kind.color }}
                />
              ))}
              <text x={50} y={56} textAnchor="middle" fontSize={17} fontWeight={700} style={{ fill: INK.text }}>
                {`${data[main.key]}%`}
              </text>
            </svg>
            <p className={g.acceptMain}>{`주로 ${main.label} 받아요`}</p>
            <ul className={g.acceptList}>
              {ACCEPT_KINDS.map((kind, k) => (
                <li key={kind.key} data-main={kind.key === main.key}>
                  <span className={g.acceptKind}>
                    <i style={{ background: kind.color }} />
                    {kind.label}
                    <b>{`${data[kind.key]}%`}</b>
                  </span>
                  <span className={g.acceptExample}>{examplesOf(ctx, index)[k]}</span>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
