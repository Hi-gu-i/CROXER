import { useEffect, useRef } from 'react'
import { IconClose } from '../../icons'
import styles from './ut2-task-intro.module.css'

export function Ut2TaskIntro({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  return <div className={styles.screen}>
    <section className={styles.content} role="dialog" aria-modal="true" aria-labelledby="ut2-task-intro-title">
      <button ref={closeRef} type="button" className={styles.close} aria-label="안내 닫고 홈으로 가기" onClick={onClose}>
        <IconClose size={24} aria-hidden="true" />
      </button>
      <div className={styles.message}>
        <h1 id="ut2-task-intro-title">홈의 큰 카드를 눌러 시작한 뒤<br />4가지 활동을 모두 완료해 주세요.</h1>
      </div>
    </section>
  </div>
}
