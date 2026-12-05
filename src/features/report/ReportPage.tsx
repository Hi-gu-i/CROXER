import { useState } from 'react'
import { Ut2SurveyGuide } from '../ut2-action/Ut2SurveyGuide'
import { tagUt2Analytics } from '../../data/ut2Analytics'
import { SurveyEntry, Ut2Survey } from '../ut2-survey'
import { DAY_SLOTS } from './daySlots'
import { ReportSlotCard } from './ReportSlotCard'
import { pickSlots, useReportContext } from './reportContext'
import type { ReportKind } from './reportSlotTypes'
import { ROLE_SLOTS } from './roleSlots'
import { WEEK_SLOTS } from './weekSlots'
import styles from './report-page.module.css'

const periods: { id: ReportKind; label: string; summary: string }[] = [
  { id: 'day', label: '일간', summary: '오늘 하루, 어땠나요?' },
  { id: 'week', label: '주간', summary: '이번 주 일정, 왜 밀렸을까요?' },
  { id: 'role', label: '역할', summary: '역할마다 나는 어떻게 일할까요?' },
]

const SLOTS = { day: DAY_SLOTS, week: WEEK_SLOTS, role: ROLE_SLOTS }

/** 주소에 review=1이 있으면 팀 검토 화면: 번호·A/B 표시·비교 버튼을 보여준다. 참가자에게는 숨긴다 */
const isReview = () => new URLSearchParams(window.location.search).get('review') === '1'

/**
 * 리포트(PRD F-11). docs/report-plan.md 2.0 기준.
 * 일간 = 처리, 주간 = 해석, 역할 = 역할별 패턴. 자리마다 A·B 그래프 중 하나를
 * 참가자별로 고정된 무작위로 보여주고, 그래프 아래에 같은 질문을 둔다.
 * 역할 이름은 2차 체험에서 만든 역할을 읽고, 패턴 숫자는 가상 데이터를 쓴다.
 * 참가자에게는 세 탭을 합쳐 4자리만 보이고(pickSlots, 탭마다 1~2자리), 번호와 A/B 표시는 보이지 않는다.
 * 숫자는 가상 데이터라 맨 위에 '예시 리포트' 안내를 둔다. 2차는 역할 이름·활동·시각을 참가자가 고른 값으로 채운다.
 * 팀 검토는 주소에 `review=1`을 붙인다. 모든 자리가 보이고, 참가자에게 보이는 자리에 표시가 붙는다.
 * 참가자 화면 맨 아래에는 마무리 설문 입구(ut2-survey)가 있고, 일간·주간·역할에서 보인 질문에 모두 답하면 시작 버튼이 생긴다.
 */
export function ReportPage({ initialSurveyGuide = false }: { initialSurveyGuide?: boolean } = {}) {
  const ctx = useReportContext()
  const [period, setPeriod] = useState<ReportKind>('day')
  const [review] = useState(isReview)
  const [showBoth, setShowBoth] = useState(false)
  // 자리마다 고른 답. 탭을 옮겨도 남고, 보인 자리 질문에 모두 답하면 맨 아래 설문 입구에 시작 버튼이 생긴다
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [surveyOpen, setSurveyOpen] = useState(false)
  const [surveyGuide, setSurveyGuide] = useState(initialSurveyGuide)
  const current = periods.find((item) => item.id === period) ?? periods[0]
  const shown = pickSlots(ctx, period, SLOTS[period])
  const slots = review ? SLOTS[period] : shown

  // 고른 답은 Clarity 태그 rq_자리번호로도 남긴다(기록이 꺼져 있으면 남기지 않음)
  const answer = (slotId: string, value: string) => {
    setAnswers((current) => ({ ...current, [slotId]: value }))
    tagUt2Analytics(`rq_${slotId}`, value)
  }

  if (surveyOpen) return <Ut2Survey ctx={ctx} reportAnswers={answers} />

  return (
    <section className={styles.page} aria-labelledby="report-title">
      <header className={styles.header}>
        <h1 id="report-title" className={styles.title}>
          리포트
        </h1>
        {review && (
          <button type="button" className={styles.compareToggle} aria-pressed={showBoth} onClick={() => setShowBoth((value) => !value)}>
            A·B 함께 보기
          </button>
        )}
      </header>

      <p className={styles.exampleNote}>
        <strong>예시 리포트예요.</strong>{' '}
        {ctx.roles.some((role) => role.time)
          ? 'CROXER를 2주 동안 쓰면 이렇게 정리해 드려요. 역할 이름과 시간은 내가 정한 것이고, 숫자는 예시로 채웠어요.'
          : 'CROXER를 2주 동안 쓰면 이렇게 정리해 드려요. 역할과 숫자는 예시로 채웠어요.'}
      </p>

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
        {slots.map((slot) => (
          <ReportSlotCard
            key={slot.id}
            slot={slot}
            ctx={ctx}
            review={review}
            shown={shown.includes(slot)}
            showBoth={review && showBoth}
            answer={answers[slot.id] ?? null}
            onAnswer={(value) => answer(slot.id, value)}
          />
        ))}
      </div>

      {!review && <SurveyEntry ctx={ctx} answers={answers} onStart={() => setSurveyGuide(true)} />}
      {surveyGuide && <Ut2SurveyGuide onClose={() => { setSurveyGuide(false); setSurveyOpen(true) }} />}
    </section>
  )
}
