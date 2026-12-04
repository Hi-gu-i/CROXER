import { Button } from '../../components'
import { REPORT_KINDS } from './surveySteps'
import type { ReportKind } from '../report/reportSlotTypes'
import styles from './ut2-survey.module.css'

interface SurveyEntryProps {
  /** 지금까지 연 리포트 탭 */
  visited: ReadonlySet<ReportKind>
  onStart: () => void
}

/**
 * 리포트 맨 아래 설문 입구. 일간·주간·역할 탭을 모두 열어 봐야 설문을 시작할 수 있다.
 * 아직 안 본 탭은 이름을 보여 줘서 어디를 더 봐야 하는지 알린다.
 */
export function SurveyEntry({ visited, onStart }: SurveyEntryProps) {
  const left = REPORT_KINDS.filter((item) => !visited.has(item.id))
  const ready = left.length === 0
  return (
    <section className={styles.entry} aria-labelledby="survey-entry-title">
      <h2 id="survey-entry-title" className={styles.entryTitle}>
        {ready ? '리포트를 다 봤어요' : '리포트를 모두 보면 설문이 열려요'}
      </h2>
      <p className={styles.entryBody}>
        {ready
          ? '마지막으로 짧은 설문에 답해 주세요. 두 카드 중 하나만 고르면 돼요.'
          : `아직 ${left.map((item) => item.label).join('·')} 탭을 보지 않았어요. (${REPORT_KINDS.length - left.length}/${REPORT_KINDS.length})`}
      </p>
      <Button fullWidth disabled={!ready} onClick={onStart}>
        설문 시작하기
      </Button>
    </section>
  )
}
