import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconClose } from '../../icons'
import styles from './ut2-task-intro.module.css'

export function Ut2TaskIntro({ onClose }: { onClose: () => void }) {
  const content = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [frame, setFrame] = useState<HTMLElement | null>(null)

  useLayoutEffect(() => {
    // 일정 화면의 스크롤 위치를 이어받지 않고 홈 카드의 맨 위부터 보여준다.
    const main = content.current?.closest('main')
    if (main) main.scrollTop = 0
    setFrame(content.current?.closest<HTMLElement>('[data-ut2-frame]') ?? null)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [])

  useLayoutEffect(() => {
    if (frame) closeRef.current?.focus({ preventScroll: true })
  }, [frame])

  return <>
    {frame && createPortal(<>
      <div className={styles.screen} aria-hidden="true" />
      <button ref={closeRef} type="button" className={styles.close} aria-label="안내 닫고 홈으로 가기" onClick={onClose}
        onKeyDown={event => { if (event.key === 'Tab') event.preventDefault() }}>
        <IconClose size={24} aria-hidden="true" />
      </button>
    </>, frame)}
    <section ref={content} className={styles.content} aria-labelledby="ut2-task-intro-title">
      <div className={styles.message}>
        <h1 id="ut2-task-intro-title">안내를 닫은 뒤 메인 카드를 눌러<br />활동 4가지를 모두 완료해주세요.</h1>
      </div>
    </section>
  </>
}
