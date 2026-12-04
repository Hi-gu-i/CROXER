import { useEffect, useRef } from 'react'
import { IconClose } from '../../icons'
import styles from './ut2-task-intro.module.css'

export function Ut2TaskIntro({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => { document.body.style.overflow = previousOverflow }
  }, [])

  return <>
    <div className={styles.screen} aria-hidden="true" />
    <section className={styles.content} aria-labelledby="ut2-task-intro-title">
      <button ref={closeRef} type="button" className={styles.close} aria-label="안내 닫고 홈으로 가기" onClick={onClose}>
        <IconClose size={24} aria-hidden="true" />
      </button>
      <div className={styles.message}>
        <h1 id="ut2-task-intro-title">홈 화면의 메인 카드를 눌러<br />활동 4가지를 모두 완료해주세요.</h1>
      </div>
    </section>
  </>
}
