import { Chart, Label, Legend } from './ChartParts'
import { arcPath, INK, offsets, percent, polar, textWidth, wedgePath } from './chartTheme'
import type { ReportContext } from './reportContext'
import { todayOf, focusOf, LOAD, UNIT } from './dayData'

export function TodayRings({ ctx }: { ctx: ReportContext }) {
  const t = todayOf(ctx)
  const cx = 96
  const cy = 100
  const doneAngle = (t.done / t.total) * 360
  const missedAngle = (t.missed / t.total) * 360
  const lockedAngle = (t.locked / t.total) * 360
  return (
    <Chart height={200} label={`오늘 ${t.total}개 중 ${t.done}개 끝냄`}>
      <circle cx={cx} cy={cy} r={72} fill="none" strokeWidth={16} style={{ stroke: INK.track }} />
      {t.done > 0 && <path d={arcPath(cx, cy, 72, 0, doneAngle)} fill="none" strokeWidth={16} strokeLinecap="round" style={{ stroke: INK.brand }} />}
      <circle cx={cx} cy={cy} r={50} fill="none" strokeWidth={11} style={{ stroke: INK.track }} />
      {t.missed > 0 && <path d={arcPath(cx, cy, 50, 0, missedAngle)} fill="none" strokeWidth={11} strokeLinecap="round" style={{ stroke: INK.mutedStrong }} />}
      {t.locked > 0 && (
        <path d={arcPath(cx, cy, 50, missedAngle + 8, missedAngle + 8 + lockedAngle)} fill="none" strokeWidth={11} strokeLinecap="round" style={{ stroke: INK.brandMid }} />
      )}
      <Label x={cx} y={cy + 2} size={24} anchor="middle" weight={700} color={INK.text}>
        {`${t.done}/${t.total}`}
      </Label>
      <Label x={cx} y={cy + 20} anchor="middle">
        끝냄
      </Label>
      <g>
        {[
          { label: '끝냄', value: `${t.done}개 · ${percent(t.done, t.total)}%`, color: INK.brand },
          { label: '못 함', value: `${t.missed}개`, color: INK.mutedStrong },
          ...(t.locked > 0 ? [{ label: '고정 일정', value: `${t.locked}개`, color: INK.brandMid }] : []),
        ].map((row, index) => (
          <g key={row.label}>
            <circle cx={206} cy={68 + index * 32} r={5} style={{ fill: row.color }} />
            <Label x={218} y={72 + index * 32} size={12}>
              {row.label}
            </Label>
            <Label x={312} y={72 + index * 32} size={13} anchor="end" weight={600} color={INK.text}>
              {row.value}
            </Label>
          </g>
        ))}
      </g>
    </Chart>
  )
}

export function TodayBar({ ctx }: { ctx: ReportContext }) {
  const t = todayOf(ctx)
  const left = 16
  const width = 288
  const unit = width / t.total
  const segments = [
    { label: '끝냄', count: t.done - t.locked, color: INK.brand },
    { label: '고정 일정 끝냄', count: t.locked, color: INK.brandMid },
    { label: '못 함', count: t.missed, color: INK.muted },
  ].filter((segment) => segment.count > 0)
  const starts = offsets(segments.map((segment) => segment.count * unit))
  return (
    <Chart height={150} label={`오늘 ${t.total}개 중 ${t.done}개 끝냄`}>
      <Label x={left} y={36} size={28} weight={700} color={INK.text}>
        {`${percent(t.done, t.total)}%`}
      </Label>
      {/* 100%처럼 숫자가 길어져도 옆 글자를 덮지 않게 숫자 폭만큼 띄운다 */}
      <Label x={left + textWidth(`${percent(t.done, t.total)}%`, 28) + 12} y={34} size={12}>
        {`${t.total}개 중 ${t.done}개 끝냄`}
      </Label>
      {segments.map((segment, index) => {
        const x = left + starts[index]
        const w = segment.count * unit
        return (
          <g key={segment.label}>
            <rect x={x + 1} y={56} width={w - 2} height={32} rx={8} style={{ fill: segment.color }} />
            <Label x={x + w / 2} y={77} anchor="middle" weight={600} size={13} color={segment.color === INK.muted ? INK.text : INK.white}>
              {segment.count}
            </Label>
          </g>
        )
      })}
      <Legend x={left} y={124} items={segments.map((segment) => ({ label: segment.label, color: segment.color }))} />
    </Chart>
  )
}

export function FocusBars({ ctx }: { ctx: ReportContext }) {
  const { items: FOCUS, avg: FOCUS_AVG, peak: FOCUS_PEAK } = focusOf(ctx)
  const base = 160
  const scale = 1.2
  return (
    <Chart height={190} label="2시간 구간별 끝낸 비율">
      <line x1={16} x2={308} y1={base - FOCUS_AVG * scale} y2={base - FOCUS_AVG * scale} strokeDasharray="4 4" style={{ stroke: INK.mutedStrong }} />
      <Label x={16} y={base - FOCUS_AVG * scale - 6} size={10}>
        {`평균 ${FOCUS_AVG}%`}
      </Label>
      {FOCUS.map((item, index) => {
        const x = 22 + index * 36
        const h = item.value * scale
        const peak = item === FOCUS_PEAK
        return (
          <g key={item.start}>
            <rect x={x} y={base - h} width={26} height={h} rx={6} style={{ fill: peak ? INK.brand : INK.brandSoft }} />
            {peak && (
              <Label x={x + 13} y={base - h - 6} anchor="middle" weight={700} size={13} color={INK.brand}>
                {`${item.value}%`}
              </Label>
            )}
            <Label x={x + 13} y={base + 16} anchor="middle" size={10} color={peak ? INK.text : INK.faint}>
              {`${item.start}시`}
            </Label>
          </g>
        )
      })}
    </Chart>
  )
}

export function FocusClock({ ctx }: { ctx: ReportContext }) {
  const { items: FOCUS, avg: FOCUS_AVG, peak: FOCUS_PEAK } = focusOf(ctx)
  const cx = 110
  const cy = 108
  return (
    <Chart height={216} label="하루 24시간 시계 위의 구간별 끝낸 비율">
      <circle cx={cx} cy={cy} r={30} style={{ fill: INK.brandFaint }} />
      {FOCUS.map((item) => {
        const peak = item === FOCUS_PEAK
        return (
          <path
            key={item.start}
            d={wedgePath(cx, cy, 32, 32 + item.value * 0.62, item.start * 15 + 1.5, (item.start + 2) * 15 - 1.5)}
            style={{ fill: peak ? INK.brand : INK.brandSoft }}
          />
        )
      })}
      {[0, 6, 12, 18].map((hour) => {
        const [x, y] = polar(cx, cy, 96, hour * 15)
        return (
          <Label key={hour} x={x} y={y + 4} anchor="middle" size={10} color={INK.faint}>
            {`${hour}시`}
          </Label>
        )
      })}
      <Label x={cx} y={cy + 4} anchor="middle" size={12} weight={700} color={INK.text}>
        하루
      </Label>
      <Label x={222} y={92} size={26} weight={700} color={INK.brand}>
        {`${FOCUS_PEAK.value}%`}
      </Label>
      <Label x={222} y={114} size={12}>
        {`${FOCUS_PEAK.start}–${FOCUS_PEAK.start + 2}시 시작`}
      </Label>
      <Label x={222} y={132} size={11} color={INK.faint}>
        {`평균 ${FOCUS_AVG}%`}
      </Label>
    </Chart>
  )
}

export function LoadBars() {
  const scale = 20
  const ratio = Math.round((LOAD.todayHours / LOAD.usualHours) * 10) / 10
  const drop = LOAD.nextDayUsual - LOAD.nextDayAfterBusy
  return (
    <Chart
      height={214}
      label={`오늘 계획한 시간은 ${LOAD.todayHours}시간으로 평소 ${LOAD.usualHours}시간보다 많아요. 바쁜 날 다음 날에는 끝낸 비율이 ${LOAD.nextDayUsual}%에서 ${LOAD.nextDayAfterBusy}%로 떨어졌어요`}
    >
      <Label x={16} y={20} size={12} weight={600} color={INK.text}>
        오늘 계획한 시간
      </Label>
      {[
        { label: '평소', hours: LOAD.usualHours, color: INK.muted },
        { label: '오늘', hours: LOAD.todayHours, color: INK.brand },
      ].map((row, index) => (
        <g key={row.label}>
          <Label x={16} y={50 + index * 30} size={11}>
            {row.label}
          </Label>
          <rect x={52} y={36 + index * 30} width={row.hours * scale} height={20} rx={6} style={{ fill: row.color }} />
          <Label x={58 + row.hours * scale} y={50 + index * 30} size={12} weight={600} color={INK.text}>
            {`${row.hours}시간`}
          </Label>
        </g>
      ))}
      <Label x={312} y={20} size={14} anchor="end" weight={700} color={INK.brand}>
        {`평소의 ×${ratio}`}
      </Label>
      <line x1={16} x2={304} y1={112} y2={112} style={{ stroke: INK.line }} />
      <Label x={16} y={136} size={12} weight={600} color={INK.text}>
        다음 날 끝낸 비율
      </Label>
      {[
        { label: '보통 날 다음', value: LOAD.nextDayUsual, color: INK.brandSoft },
        { label: '바쁜 날 다음', value: LOAD.nextDayAfterBusy, color: INK.mutedStrong },
      ].map((row, index) => (
        <g key={row.label}>
          <Label x={16} y={166 + index * 30} size={11}>
            {row.label}
          </Label>
          <rect x={92} y={152 + index * 30} width={row.value * 2.4} height={20} rx={6} style={{ fill: row.color }} />
          <Label x={98 + row.value * 2.4} y={166 + index * 30} size={12} weight={600} color={INK.text}>
            {`${row.value}%`}
          </Label>
        </g>
      ))}
      <Label x={312} y={136} size={14} anchor="end" weight={700} color={INK.text}>
        {`−${drop}%p`}
      </Label>
    </Chart>
  )
}

export function LoadBlocks({ ctx }: { ctx: ReportContext }) {
  const hourHeight = 44
  const top = 52
  const columns = [
    {
      x: 64,
      title: '지금 계획',
      blocks: [
        { label: `${ctx.acts[0]} 준비`, start: 0, hours: 1, color: INK.brandSoft, text: INK.text },
        { label: shortName(ctx.acts[1], 6), start: 1, hours: 1.5, color: INK.brand, text: INK.white },
      ],
    },
    {
      x: 196,
      title: '가볍게 바꾸면',
      blocks: [
        { label: `${ctx.acts[0]} 준비`, start: 0, hours: 1, color: INK.brandSoft, text: INK.text },
        { label: shortName(ctx.acts[1], 6), start: 1, hours: 1, color: INK.brandMid, text: INK.white },
        { label: '쉬는 시간', start: 2, hours: 0.5, color: INK.brandFaint, text: INK.text },
      ],
    },
  ]
  return (
    <Chart height={182} label="내일 오전 계획과 가볍게 바꾼 계획 비교">
      {['9:00', '10:00', '11:00', '11:30'].map((label, index) => {
        const y = top + (index < 3 ? index : 2.5) * hourHeight
        return (
          <g key={label}>
            <line x1={56} x2={312} y1={y} y2={y} strokeDasharray="2 4" style={{ stroke: INK.line }} />
            <Label x={50} y={y + 4} anchor="end" size={10} color={INK.faint}>
              {label}
            </Label>
          </g>
        )
      })}
      {columns.map((column) => (
        <g key={column.title}>
          <Label x={column.x + 58} y={36} anchor="middle" size={12} weight={600} color={INK.text}>
            {column.title}
          </Label>
          {column.blocks.map((block) => (
            <g key={block.label}>
              <rect x={column.x} y={top + block.start * hourHeight + 2} width={116} height={block.hours * hourHeight - 4} rx={8} style={{ fill: block.color }} />
              <Label x={column.x + 10} y={top + block.start * hourHeight + Math.min(block.hours * hourHeight, 30) / 2 + 6} size={11} weight={600} color={block.text}>
                {`${block.label} ${block.hours}h`}
              </Label>
            </g>
          ))}
        </g>
      ))}
      <path d="M184 120 l8 6 l-8 6" fill="none" strokeWidth={2} style={{ stroke: INK.mutedStrong }} />
    </Chart>
  )
}

export function UnitBars() {
  const rows = [
    { label: '90분 한 번', value: percent(UNIT.long.done, UNIT.long.tries), color: INK.muted },
    { label: '45분 두 번', value: percent(UNIT.split.done, UNIT.split.tries), color: INK.brand },
  ]
  const base = 160
  return (
    <Chart height={196} label="90분 한 번과 45분 두 번의 끝낸 비율 비교">
      {rows.map((row, index) => {
        const x = 70 + index * 110
        const h = row.value * 1.3
        return (
          <g key={row.label}>
            <rect x={x} y={base - h} width={64} height={h} rx={10} style={{ fill: row.color }} />
            <Label x={x + 32} y={base - h - 8} anchor="middle" size={16} weight={700} color={INK.text}>
              {`${row.value}%`}
            </Label>
            <Label x={x + 32} y={base + 20} anchor="middle" size={12}>
              {row.label}
            </Label>
          </g>
        )
      })}
      <Label x={312} y={60} anchor="end" size={14} weight={700} color={INK.brand}>
        {`+${rows[1].value - rows[0].value}%p`}
      </Label>
    </Chart>
  )
}

export function UnitSplit({ ctx }: { ctx: ReportContext }) {
  const dots = (done: number, tries: number, y: number) =>
    Array.from({ length: tries }, (_, index) => (
      <circle key={index} cx={226 + index * 18} cy={y} r={6} strokeWidth={2} style={{ fill: index < done ? INK.brand : INK.white, stroke: INK.brand }} />
    ))
  return (
    <Chart height={196} label="90분 한 블록을 45분 두 블록으로 나눈 그림">
      <Label x={16} y={24} size={12} weight={600} color={INK.text}>
        90분 한 번
      </Label>
      <rect x={16} y={34} width={196} height={34} rx={8} style={{ fill: INK.muted }} />
      <Label x={114} y={56} anchor="middle" size={12} weight={600} color={INK.text}>
        {`${shortName(ctx.acts[1], 8)} 90분`}
      </Label>
      {dots(UNIT.long.done, UNIT.long.tries, 51)}
      <Label x={226} y={86} size={10} color={INK.faint}>
        {`${UNIT.long.tries}번 중 ${UNIT.long.done}번 끝냄`}
      </Label>
      <path d="M114 96 v16 m-6 -6 l6 6 l6 -6" fill="none" strokeWidth={2} style={{ stroke: INK.mutedStrong }} />
      <Label x={16} y={134} size={12} weight={600} color={INK.text}>
        45분 두 번
      </Label>
      <rect x={16} y={144} width={92} height={34} rx={8} style={{ fill: INK.brand }} />
      <rect x={120} y={144} width={92} height={34} rx={8} style={{ fill: INK.brand }} />
      <Label x={62} y={166} anchor="middle" size={12} weight={600} color={INK.white}>
        45분
      </Label>
      <Label x={166} y={166} anchor="middle" size={12} weight={600} color={INK.white}>
        45분
      </Label>
      {dots(UNIT.split.done, UNIT.split.tries, 161)}
      <Label x={226} y={192} size={10} color={INK.faint}>
        {`${UNIT.split.tries}번 중 ${UNIT.split.done}번 끝냄`}
      </Label>
    </Chart>
  )
}

/** 칸에 넣을 활동 이름. 길면 줄인다 */
function shortName(name: string, max: number) {
  return name.length > max ? `${name.slice(0, max)}…` : name
}
