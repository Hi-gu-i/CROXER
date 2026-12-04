import { useState } from 'react'
import { DAY_SLOTS } from './daySlots'
import { ReportSlotCard } from './ReportSlotCard'
import { useReportContext } from './reportContext'
import type { ReportKind } from './reportSlotTypes'
import { ROLE_SLOTS } from './roleSlots'
import { WEEK_SLOTS } from './weekSlots'
import styles from './report-page.module.css'

const periods: { id: ReportKind; label: string; summary: string }[] = [
  { id: 'day', label: '일간', summary: '오늘 무엇을 정리할까' },
  { id: 'week', label: '주간', summary: '왜 그렇게 됐을까' },
  { id: 'role', label: '역할', summary: '역할마다 나는 어떻게 일할까' },
]

const SLOTS = { day: DAY_SLOTS, week: WEEK_SLOTS, role: ROLE_SLOTS }

/**
 * 리포트(PRD F-11). docs/report-plan.md 2.0 기준.
 * 일간 = 처리, 주간 = 해석, 역할 = 역할별 패턴. 자리마다 A·B 그래프 중 하나를
 * 참가자별로 고정된 무작위로 보여주고, 그래프 아래에 같은 질문을 둔다.
 * 역할 이름은 2차 체험에서 만든 역할을 읽고, 패턴 숫자는 가상 데이터를 쓴다.
 */
export function ReportPage() {
  const ctx = useReportContext()
  const [period, setPeriod] = useState<ReportKind>('day')
  const [showBoth, setShowBoth] = useState(false)
  const current = periods.find((item) => item.id === period) ?? periods[0]

  return (
    <section className={styles.page} aria-labelledby="report-title">
      <header className={styles.header}>
        <h1 id="report-title" className={styles.title}>
          리포트
        </h1>
        <button type="button" className={styles.compareToggle} aria-pressed={showBoth} onClick={() => setShowBoth((value) => !value)}>
          A·B 함께 보기
        </button>
      </header>

      <div className={styles.periodTabs} role="tablist" aria-label="리포트 종류">
        {periods.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={period === item.id}
            className={styles.periodTab}
            onClick={() => setPeriod(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div key={period} className={styles.panel} role="tabpanel" aria-label={`${current.label} 리포트`}>
        <p className={styles.dateLabel}>{current.summary}</p>
        {period === 'role' && (
          <ul className={styles.roleLegend} aria-label="내 역할">
            {ctx.roles.map((role) => (
              <li key={role.id} data-tone={role.tone}>
                {role.name}
              </li>
            ))}
          </ul>
        )}
        {SLOTS[period].map((slot) => (
          <ReportSlotCard key={slot.id} slot={slot} ctx={ctx} showBoth={showBoth} />
        ))}
      </div>
    </section>
  )
}
