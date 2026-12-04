import { Button } from '../../components'
import type { ReportContext } from '../report/reportContext'
import { REPORT_KINDS, shownReportSlots } from './surveySteps'
import styles from './ut2-survey.module.css'

interface SurveyEntryProps {
  ctx: ReportContext
  /** 리포트 자리 번호 → 고른 답 */
  answers: Readonly<Record<string, string>>
  onStart: () => void
}

/**
 * 리포트 맨 아래 설문 입구. 일간·주간·역할에서 이 참가자에게 보인 질문(세 탭 합쳐 4개)에 모두 답해야
 * '설문 시작하기' 버튼이 생긴다. 그 전에는 버튼 없이 아직 답하지 않은 탭과 답한 수를 알린다.
 */
export function SurveyEntry({ ctx, answers, onStart }: SurveyEntryProps) {
  const shown = shownReportSlots(ctx)
  const answered = shown.filter(({ slot }) => answers[slot.id])
  const leftKinds = REPORT_KINDS.filter((kind) => shown.some((item) => item.kind === kind.id && !answers[item.slot.id]))
  const ready = answered.length === shown.length

  return (
    <section className={styles.entry} aria-labelledby="survey-entry-title" aria-live="polite">
      <h2 id="survey-entry-title" className={styles.entryTitle}>
        {ready ? '리포트 질문에 모두 답했어요' : '리포트 질문에 모두 답하면 설문이 열려요'}
      </h2>
      <p className={styles.entryBody}>
        {ready
          ? '마지막으로 짧은 설문에 답해 주세요. 두 카드 중 하나만 고르면 돼요.'
          : `${leftKinds.map((kind) => kind.label).join('·')} 탭에 아직 답하지 않은 질문이 있어요. (${answered.length}/${shown.length})`}
      </p>
      {ready && (
        <Button fullWidth onClick={onStart}>
          설문 시작하기
        </Button>
      )}
    </section>
  )
}
