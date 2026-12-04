import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../../components'
import { tagUt2Analytics, trackUt2Event } from '../../data/ut2Analytics'
import type { ReportContext } from '../report/reportContext'
import { Steps } from '../ut2-action/Ut2Design'
import { SurveyChoiceCard } from './SurveyChoiceCard'
import { buildSurveySteps, type SurveyStep } from './surveySteps'
import styles from './ut2-survey.module.css'

type Pick = 'A' | 'B'

interface Ut2SurveyProps {
  ctx: ReportContext
  /** 설문을 마치고 리포트로 돌아갈 때 */
  onClose: () => void
}

/**
 * 리포트를 다 본 뒤 여는 마무리 설문. 시작 설정처럼 한 화면에 한 단계씩 넘어간다.
 * 단계마다 A·B 카드 중 하나만 고르고, '다음'을 누르면 고른 값을 Clarity 태그로 남긴다(기록이 꺼져 있으면 남기지 않음).
 * 고른 값은 화면 안에서만 들고 있고 브라우저 저장소에는 쓰지 않는다.
 */
export function Ut2Survey({ ctx, onClose }: Ut2SurveyProps) {
  const steps = useMemo(() => buildSurveySteps(ctx), [ctx])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, Pick>>({})
  const [done, setDone] = useState(false)
  const topRef = useRef<HTMLDivElement>(null)

  const step = steps[index]
  const picked = step ? answers[step.key] : undefined
  const isLast = index === steps.length - 1

  // 단계가 바뀌면 화면 맨 위(진행 표시)부터 보이게 한다
  useEffect(() => {
    topRef.current?.scrollIntoView({ block: 'start' })
  }, [index, done])

  function choose(value: Pick) {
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

  if (done) {
    return (
      <section className={styles.survey} aria-labelledby="survey-done-title">
        <div ref={topRef} />
        <div className={styles.doneCard}>
          <h1 id="survey-done-title" className={styles.title}>
            설문을 마쳤어요
          </h1>
          <p className={styles.description}>참여해 주셔서 고마워요. 고른 답은 더 쉬운 화면을 만드는 데 쓸게요.</p>
        </div>
        <div className={styles.footer}>
          <Button fullWidth onClick={onClose}>
            리포트로 돌아가기
          </Button>
        </div>
      </section>
    )
  }

  if (!step) return null

  return (
    <section className={styles.survey} aria-labelledby="survey-title">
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
        {step.kind === 'text' ? (
          <>
            <SurveyChoiceCard letter="A" selected={picked === 'A'} onSelect={() => choose('A')} title={step.a.title} body={step.a.body} />
            <SurveyChoiceCard letter="B" selected={picked === 'B'} onSelect={() => choose('B')} title={step.b.title} body={step.b.body} />
          </>
        ) : (
          (['A', 'B'] as const).map((letter) => {
            const graph = letter === 'A' ? step.slot.a : step.slot.b
            return (
              <SurveyChoiceCard
                key={letter}
                letter={letter}
                selected={picked === letter}
                onSelect={() => choose(letter)}
                title={step.seen === letter ? '리포트에서 본 그래프' : '처음 보는 그래프'}
              >
                <graph.Graph ctx={ctx} />
              </SurveyChoiceCard>
            )
          })
        )}
      </div>

      <div className={styles.footer}>
        <Button fullWidth disabled={!picked} onClick={next}>
          {isLast ? '설문 마치기' : '다음'}
        </Button>
      </div>
    </section>
  )
}

/** 고른 값을 Clarity 태그로 남긴다. 리포트 A/B는 본 쪽·고른 쪽·같은지 세 값을 남겨 A·B 집단을 나눠 볼 수 있게 한다 */
function record(step: SurveyStep, picked: Pick) {
  if (step.kind === 'graph') {
    tagUt2Analytics(`${step.key}_seen`, step.seen)
    tagUt2Analytics(`${step.key}_pick`, picked)
    tagUt2Analytics(`${step.key}_same`, step.seen === picked ? 'yes' : 'no')
  } else {
    tagUt2Analytics(step.key, picked)
  }
  trackUt2Event(`survey:${step.key}`)
}
