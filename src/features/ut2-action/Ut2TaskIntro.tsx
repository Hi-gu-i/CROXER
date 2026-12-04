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
        <span className={styles.eyebrow}>첫 번째 활동 안내</span>
        <h1 id="ut2-task-intro-title">홈의 메인 카드를 눌러<br />활동 4가지를 모두 완료해 주세요.</h1>
      </div>
    </section>
  </div>
}
