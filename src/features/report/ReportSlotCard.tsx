import type { ReportContext } from './reportContext'
import { pickVariant } from './reportContext'
import type { ReportSlot } from './reportSlotTypes'
import styles from './report-page.module.css'

type Props = {
  slot: ReportSlot
  ctx: ReportContext
  /** 팀 검토 화면이면 true. 번호·A/B 표시·원본 번호·질문 카드 번호를 보여준다 */
  review: boolean
  /** 참가자에게 보이는 자리인지. 검토 화면에서만 표시한다 */
  shown: boolean
  /** true면 A·B를 함께 보여준다(팀 비교용). false면 참가자에게 정해진 한쪽만 */
  showBoth: boolean
  /** 이 자리 질문에 고른 답. 탭을 옮겨도 남도록 리포트 화면이 들고 있다 */
  answer: string | null
  onAnswer: (answer: string) => void
}

/**
 * 리포트 자리 하나: 번호 → 같은 내용 한 줄 → 그래프(A 또는 B) → 질문.
 * A·B는 참가자마다 고정된 무작위로 고른다(reportContext.pickVariant).
 */
export function ReportSlotCard({ slot, ctx, review, shown, showBoth, answer, onAnswer }: Props) {
  const assigned = pickVariant(ctx.seed, slot.id)
  const variants = showBoth ? (['A', 'B'] as const) : [assigned]
  const titleId = `report-slot-${slot.id}`

  return (
    <article className={styles.slot} aria-labelledby={titleId} data-slot={slot.id}>
      <header className={styles.slotHeader}>
        {review && <span className={styles.slotNumber}>{slot.id}</span>}
        <h2 id={titleId} className={styles.slotTitle}>
          {slot.title}
        </h2>
        {review && shown && <span className={styles.assigned}>참가자에게 보임</span>}
      </header>
      <p className={styles.slotContent}>{slot.content(ctx)}</p>

      {variants.map((variant) => {
        const graph = variant === 'A' ? slot.a : slot.b
        return (
          <figure key={variant} className={styles.graph} data-variant={variant}>
            {review && (
              <figcaption className={styles.graphCaption}>
                <span className={styles.variantBadge} data-variant={variant}>
                  {variant}
                </span>
                <span className={styles.componentNumber}>{`${slot.id}-${variant}`}</span>
                <span className={styles.graphKind}>{`${graph.kind} · 원본 ${graph.source}`}</span>
                {showBoth && variant === assigned && <span className={styles.assigned}>이 참가자에게 보이는 쪽</span>}
              </figcaption>
            )}
            <graph.Graph ctx={ctx} />
          </figure>
        )
      })}

      <ReportQuestion slot={slot} ctx={ctx} review={review} answer={answer} onAnswer={onAnswer} />
    </article>
  )
}

/** 그래프 아래 질문. A·B가 같은 질문을 쓴다. 고른 답은 리포트 화면이 들고 있고(마무리 설문 입구가 씀) 브라우저 저장소에는 쓰지 않는다 */
function ReportQuestion({ slot, ctx, review, answer, onAnswer }: { slot: ReportSlot; ctx: ReportContext; review: boolean; answer: string | null; onAnswer: (answer: string) => void }) {
  const questionId = `report-question-${slot.id}`

  return (
    <section className={styles.question} aria-labelledby={questionId}>
      <p id={questionId} className={styles.questionText}>
        {slot.question(ctx)}
      </p>
      <div className={styles.questionChoices} role="group" aria-labelledby={questionId}>
        {slot.choices(ctx).map((choice) => (
          <button
            key={choice}
            type="button"
            className={styles.questionChoice}
            aria-pressed={answer === choice}
            onClick={() => onAnswer(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
      <p className={styles.questionMeta}>
        {answer ? `'${answer}'로 답했어요` : '답을 고르면 다음 제안에 반영돼요'}
        {review && slot.questionCard && <span className={styles.questionCard}>{`질문 카드 ${slot.questionCard}`}</span>}
      </p>
    </section>
  )
}
