import { IconAi } from '../../../icons'
import styles from './card-croxer.module.css'

/** CardCroxer의 설명형. 전송 내용과 별도로 초안의 근거를 보여준다. */
export function CardCroxer({ explanation, detail }: { explanation: string; detail: string }) {
  return <section className={styles.card} aria-label="초안을 제안한 이유">
    <header className={styles.heading}>
      <IconAi size={24} aria-hidden="true" />
      <h3>초안을 제안한 이유</h3>
    </header>
    <div className={styles.info}>
      <p>{explanation}</p>
      <p className={styles.detail}>{detail}</p>
    </div>
  </section>
}
