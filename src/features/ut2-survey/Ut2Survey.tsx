import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../../components'
import { tagUt2Analytics, trackUt2Event } from '../../data/ut2Analytics'
import type { ReportContext } from '../report/reportContext'
import { Steps } from '../ut2-action/Ut2Design'
import { SurveyChoiceCard } from './SurveyChoiceCard'
import { buildSurveySteps, type SurveyStep } from './surveySteps'
import styles from './ut2-survey.module.css'

interface Ut2SurveyProps {
  ctx: ReportContext
}

/** 화면 순서대로 붙이는 카드 이름표 */
const TEXT_MARKS = ['A', 'B'] as const
const GRAPH_MARKS = ['1', '2'] as const

/** 주소의 참가자 번호(?pid=P03). Clarity 쪽과 같은 규칙: 영문·숫자·-·_ 20자까지 */
function participantId(): string | null {
  const pid = new URLSearchParams(window.location.search).get('pid')
  return pid && /^[A-Za-z0-9_-]{1,20}$/.test(pid) ? pid : null
}

/**
 * 리포트를 다 본 뒤 여는 마무리 설문. 시작 설정처럼 한 화면에 한 단계씩 넘어간다.
 * 설문이 열려 있는 동안은 하단 탭을 숨기고, 그 자리에 '이전'·'다음' 버튼을 둔다(ut2-survey.module.css의 data-ut2-survey 규칙).
 * 두 번째 단계부터 '이전'으로 앞 단계에 돌아가 고른 답을 바꿀 수 있다.
 * 마친 화면이 UT의 끝이라 돌아가는 버튼을 두지 않는다. 대신 고른 답 요약을 보여 줘서 캡처로도 답을 남길 수 있게 한다.
 * 단계마다 카드 두 장 중 하나만 고르고, '다음'을 누르면 고른 값을 Clarity 태그로 남긴다(기록이 꺼져 있으면 남기지 않음).
 * 고른 값은 화면 안에서만 들고 있고 브라우저 저장소에는 쓰지 않는다.
 */
export function Ut2Survey({ ctx }: Ut2SurveyProps) {
  const steps = useMemo(() => buildSurveySteps(ctx), [ctx])
  const [index, setIndex] = useState(0)
  /** 단계 키 → 고른 값. 01·02는 뜻(smooth 등), 03은 그래프 A·B */
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)
  const topRef = useRef<HTMLDivElement>(null)

  const step = steps[index]
  const picked = step ? answers[step.key] : undefined
  const isLast = index === steps.length - 1

  // 단계가 바뀌면 화면 맨 위(진행 표시)부터 보이게 한다
  useEffect(() => {
    topRef.current?.scrollIntoView({ block: 'start' })
  }, [index, done])

  function choose(value: string) {
    setAnswers((current) => ({ ...current, [step.key]: value }))
  }

  function next() {
    if (!step || !picked) return
    record(step, picked)
    if (isLast) {
      trackUt2Event('survey:done')
      setDone(true)
      return
    }
    setIndex((value) => value + 1)
  }

  // 앞 단계로 돌아가 고친다. 고른 답은 그대로 남아 있어서 바꾸고 다시 '다음'을 누르면 새 값으로 다시 남긴다
  function back() {
    if (index === 0) return
    trackUt2Event('survey:back')
    setIndex((value) => value - 1)
  }

  if (done) {
    const pid = participantId()
    return (
      <section className={styles.survey} data-ut2-survey aria-labelledby="survey-done-title">
        <div ref={topRef} />
        <div className={styles.doneCard}>
          <h1 id="survey-done-title" className={styles.title}>
            설문을 마쳤어요
          </h1>
          <p className={styles.description}>참여해 주셔서 고마워요. 이 화면을 캡처해서 보내 주세요.</p>
        </div>
        <section className={styles.summary} aria-labelledby="survey-summary-title">
          <h2 id="survey-summary-title" className={styles.summaryTitle}>
            답 요약{pid ? ` · ${pid}` : ''}
          </h2>
          <dl className={styles.summaryList}>
            {steps.map((item) => (
              <div key={item.key} className={styles.summaryRow}>
                <dt>{item.kind === 'graph' ? item.slot.id : item.eyebrow.replace(/^\d+ · /, '')}</dt>
                <dd>{summaryOf(item, answers[item.key])}</dd>
              </div>
            ))}
          </dl>
        </section>
      </section>
    )
  }

  if (!step) return null

  return (
    <section className={styles.survey} data-ut2-survey aria-labelledby="survey-title">
      <div ref={topRef} />
      <Steps label="마무리 설문" value={index + 1} total={steps.length} />
      <header className={styles.intro}>
        <p className={styles.eyebrow}>{step.eyebrow}</p>
        <h1 id="survey-title" className={styles.title}>
          {step.title}
        </h1>
        <p className={styles.description}>{step.description}</p>
      </header>

      <div key={step.key} className={styles.choices} role="radiogroup" aria-labelledby="survey-title">
        {step.kind === 'text'
          ? step.options.map((option, position) => (
              <SurveyChoiceCard
                key={option.value}
                mark={TEXT_MARKS[position]}
                selected={picked === option.value}
                onSelect={() => choose(option.value)}
                title={option.title}
                body={option.body}
              />
            ))
          : step.order.map((variant, position) => {
              const graph = variant === 'A' ? step.slot.a : step.slot.b
              return (
                <SurveyChoiceCard
                  key={variant}
                  mark={GRAPH_MARKS[position]}
                  selected={picked === variant}
                  onSelect={() => choose(variant)}
                  title={`그래프 ${GRAPH_MARKS[position]}`}
                >
                  <graph.Graph ctx={ctx} />
                </SurveyChoiceCard>
              )
            })}
      </div>

      <div className={styles.footer}>
        {index > 0 && (
          <Button variant="secondary" className={styles.backButton} onClick={back}>
            이전
          </Button>
        )}
        <Button fullWidth disabled={!picked} onClick={next}>
          {isLast ? '설문 마치기' : '다음'}
        </Button>
      </div>
    </section>
  )
}

/** 답 요약 한 줄. 03은 고른 그래프와 리포트에서 본 그래프를 함께 적어, 캡처만으로도 A/B를 맞춰 볼 수 있게 한다 */
function summaryOf(step: SurveyStep, value: string | undefined) {
  if (!value) return '-'
  if (step.kind === 'graph') return `고른 ${value} · 본 ${step.seen}`
  return step.options.find((option) => option.value === value)?.short ?? value
}

/** 고른 값을 Clarity 태그로 남긴다. 리포트 A/B는 본 쪽·고른 쪽·같은지 세 값을 남겨 A·B 집단을 나눠 볼 수 있게 한다 */
function record(step: SurveyStep, picked: string) {
  if (step.kind === 'graph') {
    tagUt2Analytics(`${step.key}_seen`, step.seen)
    tagUt2Analytics(`${step.key}_pick`, picked)
    tagUt2Analytics(`${step.key}_same`, step.seen === picked ? 'yes' : 'no')
  } else {
    tagUt2Analytics(step.key, picked)
  }
  trackUt2Event(`survey:${step.key}`)
}
