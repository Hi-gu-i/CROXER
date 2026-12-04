import { useEffect, useRef } from 'react'
import { IconClose, IconStart } from '../../icons'
import { Button } from '../../components'
import styles from './ut2-task-intro.module.css'

export function Ut2TaskIntro({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  return <div className={styles.backdrop}>
    <section className={styles.panel} role="dialog" aria-modal="true" aria-labelledby="ut2-task-intro-title" aria-describedby="ut2-task-intro-description">
      <button ref={closeRef} type="button" className={styles.close} aria-label="안내 닫고 홈으로 가기" onClick={onClose}>
        <IconClose size={24} aria-hidden="true" />
      </button>
      <div className={styles.content}>
        <span className={styles.eyebrow}>활동 안내</span>
        <span className={styles.icon} aria-hidden="true"><IconStart size={30} /></span>
        <h1 id="ut2-task-intro-title">이제 활동을 시작해 볼까요?</h1>
        <p id="ut2-task-intro-description">홈의 메인 카드를 눌러 첫 활동을 시작하고,<br />활동 4가지를 모두 완료해 주세요.</p>
      </div>
      <Button fullWidth onClick={onClose}>홈으로 가기</Button>
    </section>
  </div>
}
