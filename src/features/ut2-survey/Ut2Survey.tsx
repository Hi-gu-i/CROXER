import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../../components'
import { tagUt2Analytics, trackUt2Event } from '../../data/ut2Analytics'
import { saveUt2SurveyResult } from '../../data/ut2SurveyResult'
import type { ReportContext } from '../report/reportContext'
import { Steps } from '../ut2-action/Ut2Design'
import { SurveyChoiceCard } from './SurveyChoiceCard'
import { buildSurveySteps, type SurveyStep } from './surveySteps'
import styles from './ut2-survey.module.css'

interface Ut2SurveyProps {
  ctx: ReportContext
  /** 리포트 그래프 아래 질문에 고른 답(자리 번호 → 답). 설문을 마칠 때 결과와 함께 저장한다 */
  reportAnswers?: Readonly<Record<string, string>>
}

/** 화면 순서대로 붙이는 카드 이름표 */
const TEXT_MARKS = ['A', 'B'] as const
const GRAPH_MARKS = ['1', '2'] as const

/**
 * 리포트를 다 본 뒤 여는 마무리 설문. 시작 설정처럼 한 화면에 한 단계씩 넘어간다.
 * 설문이 열려 있는 동안은 하단 탭을 숨기고, 그 자리에 '이전'·'다음' 버튼을 둔다(ut2-survey.module.css의 data-ut2-survey 규칙).
 * 두 번째 단계부터 '이전'으로 앞 단계에 돌아가 고른 답을 바꿀 수 있다.
 * 마친 화면이 UT의 끝이라 돌아가는 버튼이나 답 요약 없이 감사 문구만 둔다.
 * 단계마다 카드 두 장 중 하나만 고르고, '다음'을 누르면 고른 값을 Clarity 태그로 남긴다(기록이 꺼져 있으면 남기지 않음).
 * 마칠 때 전체 답과 리포트 질문 답을 Firebase에 한 번 저장한다(saveUt2SurveyResult, 지유 담당 data).
 * 고른 값은 화면 안에서만 들고 있고 브라우저 저장소에는 쓰지 않는다.
 */
export function Ut2Survey({ ctx, reportAnswers }: Ut2SurveyProps) {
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
      // 참가자 한 명의 결과를 Firebase에 한 덩어리로 저장한다. 결과를 기다리지 않고 바로 완료 화면을 보여 준다
      // (기록이 꺼진 화면은 함수가 건너뛰고, 보내지 못하면 다음에 앱을 열 때 다시 보낸다)
      const final = { ...answers, [step.key]: picked }
      void saveUt2SurveyResult(
        steps.map((item) => ({ step: item.key, pick: final[item.key], ...(item.kind === 'graph' ? { seen: item.seen } : {}) })),
        reportAnswers,
      )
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
    return (
      <section className={styles.survey} data-ut2-survey aria-labelledby="survey-done-title">
        <div ref={topRef} />
        <div className={styles.doneCard}>
          <h1 id="survey-done-title" className={styles.title}>
            설문을 마쳤어요
          </h1>
          <p className={styles.description}>참여해 주셔서 감사합니다. 모든 테스트가 완료되었어요.</p>
        </div>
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
