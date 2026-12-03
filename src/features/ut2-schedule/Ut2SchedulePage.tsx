// 오늘의 일정: 온보딩에서 만든 카드 네 장을 정한 순서대로 보여 준다. '순서 정하기'로 일정 조정으로 간다.
// 위치 이동은 saveUt2Position이 하고, 앱 연결(App.tsx, 민선)이 저장된 위치를 보고 화면을 바꾼다.
import { getUt2Cards, getUt2Role, saveUt2Position } from '../../data/ut2Store'
import { useUt2Session } from '../../data/useUt2Session'
import { Ut2ScheduleRow } from './Ut2ScheduleRow'
import { scheduleCopy as copy } from './scheduleCopy'
import styles from './ut2-schedule.module.css'

export function Ut2SchedulePage({ onNext }: { onNext?: () => void }) {
  useUt2Session()
  const cards = getUt2Cards()

  function handleNext() {
    if (saveUt2Position({ screen: 'arrange' })) onNext?.()
  }

  return (
    <section className={styles.page} aria-labelledby="ut2-schedule-title">
      <header className={styles.header}>
        <h1 id="ut2-schedule-title" className={styles.title}>
          {copy.scheduleTitle}
        </h1>
        <p className={styles.description}>{copy.scheduleDescription}</p>
      </header>
      <ol className={styles.list} aria-label={copy.listLabel}>
        {cards.map((card, index) => {
          const role = getUt2Role(card.roleId)
          return role ? (
            <li key={card.id} className={styles.item}>
              <Ut2ScheduleRow card={card} role={role} isFirst={index === 0} isLast={index === cards.length - 1} />
            </li>
          ) : null
        })}
      </ol>
      <div className={styles.footer}>
        <button type="button" className={styles.primary} onClick={handleNext} disabled={cards.length === 0}>
          {copy.toArrange}
        </button>
      </div>
    </section>
  )
}
