import { Chart, Label, Legend } from './ChartParts'
import { arcPath, INK, minutesLabel, offsets, percent, polar, wedgePath } from './chartTheme'
import { subject } from './reportContext'
import type { ReportContext } from './reportContext'
import { type Weather, WEEK, WEEK_AVG, LOW_DAYS, THIS_WEEK, LAST_WEEK, WEEKS, DAY_NAMES, EDIT_SESSIONS, EDIT_PLAN, EDIT_ACTUAL, EDIT_RATIO, delaysOf, DELAY_TOTAL, CHAIN, SUN, RAIN, SUN_AVG, RAIN_AVG } from './weekData'

export function WeekRings() {
  const cx = 96
  const cy = 100
  const thisRate = percent(THIS_WEEK.done, THIS_WEEK.total)
  const lastRate = percent(LAST_WEEK.done, LAST_WEEK.total)
  return (
    <Chart height={200} label={`이번 주 ${thisRate}%, 지난주 ${lastRate}%`}>
      <circle cx={cx} cy={cy} r={72} fill="none" strokeWidth={16} style={{ stroke: INK.track }} />
      <path d={arcPath(cx, cy, 72, 0, thisRate * 3.6)} fill="none" strokeWidth={16} strokeLinecap="round" style={{ stroke: INK.brand }} />
      <circle cx={cx} cy={cy} r={50} fill="none" strokeWidth={11} style={{ stroke: INK.track }} />
      <path d={arcPath(cx, cy, 50, 0, lastRate * 3.6)} fill="none" strokeWidth={11} strokeLinecap="round" style={{ stroke: INK.mutedStrong }} />
      <Label x={cx} y={cy + 4} size={24} anchor="middle" weight={700} color={INK.text}>
        {`${thisRate}%`}
      </Label>
      <Label x={cx} y={cy + 22} anchor="middle" size={11} color={INK.brand} weight={600}>
        {`+${thisRate - lastRate}%p`}
      </Label>
      {[
        { label: '이번 주', value: `${THIS_WEEK.done}/${THIS_WEEK.total}`, color: INK.brand },
        { label: '지난주', value: `${LAST_WEEK.done}/${LAST_WEEK.total}`, color: INK.mutedStrong },
      ].map((row, index) => (
        <g key={row.label}>
          <circle cx={206} cy={80 + index * 32} r={5} style={{ fill: row.color }} />
          <Label x={218} y={84 + index * 32} size={12}>
            {row.label}
          </Label>
          <Label x={312} y={84 + index * 32} size={13} anchor="end" weight={600} color={INK.text}>
            {row.value}
          </Label>
        </g>
      ))}
    </Chart>
  )
}

export function WeekBars() {
  const rows = [
    { label: '이번 주', ...THIS_WEEK, color: INK.brand },
    { label: '지난주', ...LAST_WEEK, color: INK.muted },
  ]
  const width = 220
  return (
    <Chart height={150} label="이번 주와 지난주 끝낸 일 비교">
      {rows.map((row, index) => {
        const y = 24 + index * 52
        const rate = percent(row.done, row.total)
        return (
          <g key={row.label}>
            <Label x={16} y={y + 4} size={12} weight={600} color={INK.text}>
              {row.label}
            </Label>
            <Label x={304} y={y + 4} size={12} anchor="end">
              {`${row.done}/${row.total} · ${rate}%`}
            </Label>
            <rect x={16} y={y + 12} width={width + 68} height={18} rx={9} style={{ fill: INK.track }} />
            <rect x={16} y={y + 12} width={(width + 68) * (rate / 100)} height={18} rx={9} style={{ fill: row.color }} />
          </g>
        )
      })}
      <Label x={16} y={140} size={12} weight={700} color={INK.brand}>
        {`지난주보다 ${THIS_WEEK.done - LAST_WEEK.done}개 더 끝냈어요`}
      </Label>
    </Chart>
  )
}

export function DayBars() {
  const base = 160
  const scale = 1.4
  return (
    <Chart height={188} label="이번 주 요일별 끝낸 비율">
      <line x1={16} x2={308} y1={base - WEEK_AVG * scale} y2={base - WEEK_AVG * scale} strokeDasharray="4 4" style={{ stroke: INK.mutedStrong }} />
      <line x1={16} x2={34} y1={10} y2={10} strokeDasharray="4 4" style={{ stroke: INK.mutedStrong }} />
      <Label x={40} y={14} size={10}>
        {`평균 ${WEEK_AVG}%`}
      </Label>
      {WEEK.map((d, index) => {
        const x = 26 + index * 40
        const low = LOW_DAYS.includes(d)
        const h = d.rate * scale
        return (
          <g key={d.day}>
            <rect x={x} y={base - h} width={28} height={h} rx={6} style={{ fill: low ? INK.brand : INK.brandSoft }} />
            {low && (
              <Label x={x + 14} y={base - h - 6} anchor="middle" size={12} weight={700} color={INK.brand}>
                {`${d.rate}%`}
              </Label>
            )}
            <Label x={x + 14} y={base + 16} anchor="middle" size={11} color={low ? INK.text : INK.faint}>
              {d.day}
            </Label>
          </g>
        )
      })}
    </Chart>
  )
}

export function DayCircles() {
  return (
    <Chart height={132} label="이번 주 요일별 끝낸 비율 원">
      {WEEK.map((d, index) => {
        const cx = 26 + index * 44.6
        const low = LOW_DAYS.includes(d)
        return (
          <g key={d.day}>
            <circle cx={cx} cy={52} r={19} fill="none" strokeWidth={5} style={{ stroke: INK.track }} />
            <path d={arcPath(cx, 52, 19, 0, d.rate * 3.6)} fill="none" strokeWidth={5} strokeLinecap="round" style={{ stroke: low ? INK.brand : INK.brandMid }} />
            <Label x={cx} y={56} anchor="middle" size={10} weight={600} color={low ? INK.brand : INK.text}>
              {d.rate}
            </Label>
            <Label x={cx} y={94} anchor="middle" size={11} color={low ? INK.text : INK.faint} weight={low ? 600 : 400}>
              {d.day}
            </Label>
          </g>
        )
      })}
      <Legend
        x={16}
        y={124}
        items={[
          { label: `평균(${WEEK_AVG}%)보다 낮은 날`, color: INK.brand },
          { label: '그 밖의 날', color: INK.brandMid },
        ]}
      />
    </Chart>
  )
}

export function RepeatHeatmap() {
  const cell = 34
  const left = 60
  const thursday = DAY_NAMES.indexOf('목')
  return (
    <Chart height={160} label="3주 동안 요일별 끝낸 비율 달력">
      {DAY_NAMES.map((day, col) => (
        <Label key={day} x={left + col * (cell + 2) + cell / 2} y={18} anchor="middle" size={11} color={col === thursday ? INK.text : INK.faint} weight={col === thursday ? 600 : 400}>
          {day}
        </Label>
      ))}
      {WEEKS.map((week, row) => (
        <g key={week.label}>
          <Label x={left - 8} y={30 + row * (cell + 4) + cell / 2 + 4} anchor="end" size={10}>
            {week.label}
          </Label>
          {week.rates.map((rate, col) => (
            <g key={col}>
              <rect
                x={left + col * (cell + 2)}
                y={28 + row * (cell + 4)}
                width={cell}
                height={cell}
                rx={6}
                style={{ fill: INK.brand, fillOpacity: Math.max(0.12, (rate - 40) / 50) }}
              />
              <Label x={left + col * (cell + 2) + cell / 2} y={28 + row * (cell + 4) + cell / 2 + 4} anchor="middle" size={10} color={rate >= 70 ? INK.white : INK.text}>
                {rate}
              </Label>
            </g>
          ))}
        </g>
      ))}
      <rect x={left + thursday * (cell + 2) - 3} y={25} width={cell + 6} height={3 * (cell + 4) + 2} rx={8} fill="none" strokeWidth={2} style={{ stroke: INK.brand }} />
    </Chart>
  )
}

export function RepeatPetals() {
  const cx = 112
  const cy = 104
  const avgs = DAY_NAMES.map((_, col) => Math.round(WEEKS.reduce((sum, w) => sum + w.rates[col], 0) / WEEKS.length))
  const lowest = Math.min(...avgs)
  return (
    <Chart height={210} label="3주 평균 요일별 끝낸 비율 꽃잎">
      {[30, 60, 90].map((r) => (
        <circle key={r} cx={cx} cy={cy} r={r * 0.9} fill="none" style={{ stroke: INK.line }} />
      ))}
      {avgs.map((avg, index) => {
        const mid = index * (360 / 7)
        const low = avg === lowest
        const [lx, ly] = polar(cx, cy, 92, mid)
        return (
          <g key={DAY_NAMES[index]}>
            <path d={wedgePath(cx, cy, 6, avg * 0.9, mid - 20, mid + 20)} style={{ fill: low ? INK.brand : INK.brandSoft }} />
            <Label x={lx} y={ly + 4} anchor="middle" size={11} weight={low ? 700 : 400} color={low ? INK.brand : INK.faint}>
              {DAY_NAMES[index]}
            </Label>
          </g>
        )
      })}
      <Label x={226} y={92} size={24} weight={700} color={INK.brand}>
        {`${lowest}%`}
      </Label>
      <Label x={226} y={112} size={11}>
        목요일 3주 평균
      </Label>
      <Label x={226} y={130} size={11} color={INK.faint}>
        {`다른 요일 ${Math.round(avgs.filter((a) => a !== lowest).reduce((s, a) => s + a, 0) / 6)}%`}
      </Label>
    </Chart>
  )
}

export function DurationBars({ ctx }: { ctx: ReportContext }) {
  const base = 160
  const scale = 0.7
  return (
    <Chart height={210} label={`${ctx.acts[1]} 계획 ${minutesLabel(EDIT_PLAN)}, 실제 ${minutesLabel(EDIT_ACTUAL)}`}>
      <Label x={16} y={20} size={12} weight={600} color={INK.text}>
        {`계획 ${minutesLabel(EDIT_PLAN)} → 실제 ${minutesLabel(EDIT_ACTUAL)}`}
      </Label>
      {EDIT_SESSIONS.map((s, index) => {
        const x = 30 + index * 58
        return (
          <g key={s.day}>
            <rect x={x} y={base - s.plan * scale} width={20} height={s.plan * scale} rx={4} style={{ fill: INK.brandSoft }} />
            <rect x={x + 22} y={base - s.actual * scale} width={20} height={s.actual * scale} rx={4} style={{ fill: INK.brand }} />
            <Label x={x + 32} y={base - s.actual * scale - 5} anchor="middle" size={9} color={INK.brand}>
              {`+${s.actual - s.plan}`}
            </Label>
            <Label x={x + 21} y={base + 16} anchor="middle" size={11} color={INK.faint}>
              {s.day}
            </Label>
          </g>
        )
      })}
      <Legend
        x={16}
        y={200}
        items={[
          { label: '계획', color: INK.brandSoft },
          { label: '실제', color: INK.brand },
        ]}
      />
      <Label x={312} y={200} anchor="end" size={10} color={INK.faint}>
        숫자 = 더 걸린 분
      </Label>
    </Chart>
  )
}

export function DurationArea({ ctx }: { ctx: ReportContext }) {
  const left = 40
  const step = 62
  const base = 176
  const scale = 0.18
  const planBefore = offsets(EDIT_SESSIONS.map((s) => s.plan))
  const actualBefore = offsets(EDIT_SESSIONS.map((s) => s.actual))
  const points = EDIT_SESSIONS.map((s, index) => ({
    x: left + index * step,
    plan: base - (planBefore[index] + s.plan) * scale,
    actual: base - (actualBefore[index] + s.actual) * scale,
  }))
  const last = points[points.length - 1]
  const area = `M${left} ${base} ${points.map((p) => `L${p.x} ${p.actual}`).join(' ')} L${last.x} ${base} Z`
  return (
    <Chart height={220} label={`${ctx.acts[1]} 누적 시간: 계획 ${minutesLabel(EDIT_PLAN)}, 실제 ${minutesLabel(EDIT_ACTUAL)}`}>
      <path d={area} style={{ fill: INK.brandSoft }} />
      <polyline points={points.map((p) => `${p.x},${p.actual}`).join(' ')} fill="none" strokeWidth={2.5} style={{ stroke: INK.brand }} />
      <polyline points={points.map((p) => `${p.x},${p.plan}`).join(' ')} fill="none" strokeWidth={2} strokeDasharray="5 4" style={{ stroke: INK.mutedStrong }} />
      <line x1={last.x + 10} x2={last.x + 10} y1={last.actual} y2={last.plan} strokeWidth={2} style={{ stroke: INK.brand }} />
      <Label x={16} y={20} size={14} weight={700} color={INK.brand}>
        {`+${minutesLabel(EDIT_ACTUAL - EDIT_PLAN)} · ×${EDIT_RATIO}`}
      </Label>
      <Label x={16} y={38} size={11}>
        {`계획 ${minutesLabel(EDIT_PLAN)} → 실제 ${minutesLabel(EDIT_ACTUAL)}`}
      </Label>
      <Legend
        x={16}
        y={212}
        items={[
          { label: '실제(누적)', color: INK.brand },
          { label: '계획(누적)', color: INK.mutedStrong },
        ]}
      />
      {EDIT_SESSIONS.map((s, index) => (
        <Label key={s.day} x={left + index * step} y={base + 16} anchor="middle" size={11} color={INK.faint}>
          {s.day}
        </Label>
      ))}
    </Chart>
  )
}

export function DelayDonut({ ctx }: { ctx: ReportContext }) {
  const cx = 160
  const cy = 84
  const delays = delaysOf(ctx)
  const starts = offsets(delays.map((d) => (d.days / DELAY_TOTAL) * 360))
  return (
    <Chart height={186 + delays.length * 26} label={`일정이 밀린 ${DELAY_TOTAL}일의 이유`}>
      {delays.map((d, index) => {
        const from = starts[index]
        const to = from + (d.days / DELAY_TOTAL) * 360
        return <path key={d.label} d={wedgePath(cx, cy, 44, 70, from + 1, to - 1)} style={{ fill: d.color }} />
      })}
      <Label x={cx} y={cy - 2} anchor="middle" size={16} weight={700} color={INK.text}>
        {`밀린 날 ${DELAY_TOTAL}일`}
      </Label>
      <Label x={cx} y={cy + 16} anchor="middle" size={11}>
        이유
      </Label>
      {delays.map((d, index) => (
        <g key={d.label}>
          <circle cx={22} cy={182 + index * 26} r={5} style={{ fill: d.color }} />
          <Label x={34} y={186 + index * 26} size={12}>
            {d.label}
          </Label>
          <Label x={312} y={186 + index * 26} anchor="end" size={12} weight={600} color={INK.text}>
            {`${d.days}일 · ${percent(d.days, DELAY_TOTAL)}%`}
          </Label>
        </g>
      ))}
    </Chart>
  )
}

export function DelayChain({ ctx }: { ctx: ReportContext }) {
  const rows = [
    { label: `${subject(ctx.acts[0])} 길어진 다음 날`, ...CHAIN.afterLong, color: INK.brand },
    { label: '다른 날', ...CHAIN.others, color: INK.muted },
  ]
  const width = 288
  return (
    <Chart height={156} label={`${subject(ctx.acts[0])} 길어진 다음 날과 다른 날의 일정이 밀린 비율`}>
      {rows.map((row, index) => {
        const y = 22 + index * 58
        const rate = percent(row.delayed, row.days)
        return (
          <g key={row.label}>
            <Label x={16} y={y} size={12} weight={600} color={INK.text}>
              {row.label}
            </Label>
            <Label x={304} y={y} anchor="end" size={11}>
              {`${row.days}번 중 ${row.delayed}번 밀림`}
            </Label>
            <rect x={16} y={y + 10} width={width} height={26} rx={8} style={{ fill: INK.track }} />
            <rect x={16} y={y + 10} width={width * (rate / 100)} height={26} rx={8} style={{ fill: row.color }} />
            <Label x={16 + width * (rate / 100) - 8} y={y + 28} anchor="end" size={12} weight={700} color={index === 0 ? INK.white : INK.text}>
              {`${rate}%`}
            </Label>
          </g>
        )
      })}
    </Chart>
  )
}

export function WeatherIcon({ x, y, weather, size = 1 }: { x: number; y: number; weather: Weather; size?: number }) {
  if (weather === 'sun') {
    return (
      <g transform={`translate(${x} ${y}) scale(${size})`}>
        <circle r={7} style={{ fill: 'var(--color-yellow-300)' }} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const [x1, y1] = polar(0, 0, 10, deg)
          const [x2, y2] = polar(0, 0, 13, deg)
          return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={2} strokeLinecap="round" style={{ stroke: 'var(--color-yellow-300)' }} />
        })}
      </g>
    )
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-11 3 a6 6 0 0 1 4 -10 a8 8 0 0 1 15 2 a5 5 0 0 1 2 10 h-17 a5 5 0 0 1 -4 -2 z" style={{ fill: INK.mutedStrong }} />
      {[-6, 0, 6].map((dx) => (
        <line key={dx} x1={dx} y1={9} x2={dx - 2} y2={14} strokeWidth={2} strokeLinecap="round" style={{ stroke: INK.brand }} />
      ))}
    </g>
  )
}

export function WeatherBars() {
  const rows = [
    { label: `맑은 날 ${SUN.length}일`, value: SUN_AVG, weather: 'sun' as const, color: INK.brandSoft },
    { label: `비 온 날 ${RAIN.length}일`, value: RAIN_AVG, weather: 'rain' as const, color: INK.brand },
  ]
  return (
    <Chart height={150} label={`맑은 날 ${SUN_AVG}%, 비 온 날 ${RAIN_AVG}%`}>
      {rows.map((row, index) => {
        const y = 24 + index * 58
        return (
          <g key={row.label}>
            <WeatherIcon x={30} y={y + 18} weather={row.weather} />
            <Label x={56} y={y + 4} size={12} weight={600} color={INK.text}>
              {row.label}
            </Label>
            <rect x={56} y={y + 12} width={240 * (row.value / 100)} height={22} rx={7} style={{ fill: row.color }} />
            <Label x={62 + 240 * (row.value / 100)} y={y + 28} size={13} weight={700} color={INK.text}>
              {`${row.value}%`}
            </Label>
          </g>
        )
      })}
      <Label x={312} y={140} anchor="end" size={12} weight={700} color={INK.brand}>
        {`−${SUN_AVG - RAIN_AVG}%p`}
      </Label>
    </Chart>
  )
}

export function WeatherCalendar() {
  return (
    <Chart height={140} label="이번 주 날씨와 요일별 끝낸 비율 달력">
      {WEEK.map((d, index) => {
        const x = 12 + index * 43
        const rain = d.weather === 'rain'
        return (
          <g key={d.day}>
            <rect x={x} y={12} width={38} height={104} rx={10} style={{ fill: rain ? INK.brandFaint : INK.white, stroke: rain ? INK.brand : INK.line }} strokeWidth={rain ? 2 : 1} />
            <Label x={x + 19} y={32} anchor="middle" size={11} color={rain ? INK.text : INK.faint} weight={rain ? 600 : 400}>
              {d.day}
            </Label>
            <WeatherIcon x={x + 19} y={58} weather={d.weather} size={0.9} />
            <Label x={x + 19} y={100} anchor="middle" size={12} weight={700} color={rain ? INK.brand : INK.text}>
              {d.rate}
            </Label>
          </g>
        )
      })}
      <Label x={12} y={134} size={10} color={INK.faint}>
        숫자 = 그날 끝낸 비율(%)
      </Label>
    </Chart>
  )
}
