import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconClose } from '../../icons'
import { ResImgWrite } from '../../res-img'
import shared from './ut2-task-intro.module.css'
import styles from './ut2-survey-guide.module.css'

/** Keep the guide anchored to the shell even when the report is scrolled. */
export function Ut2SurveyGuide({ onClose }: { onClose: () => void }) {
  const anchor = useRef<HTMLSpanElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const [frame, setFrame] = useState<HTMLElement | null>(null)

  useLayoutEffect(() => {
    setFrame(anchor.current?.closest<HTMLElement>('[data-ut2-frame]') ?? null)
  }, [])

  useLayoutEffect(() => {
    if (!frame) return
    const background = Array.from(frame.children).filter((node): node is HTMLElement => node instanceof HTMLElement && node !== dialog.current)
    const previous = background.map((node) => node.inert)
    const main = frame.querySelector('main')
    const overflow = main?.style.overflow ?? ''
    const bodyOverflow = document.body.style.overflow
    background.forEach((node) => { node.inert = true })
    if (main) main.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    close.current?.focus({ preventScroll: true })
    return () => {
      background.forEach((node, index) => { node.inert = previous[index] })
      if (main) main.style.overflow = overflow
      document.body.style.overflow = bodyOverflow
    }
  }, [frame])

  return <>
    <span ref={anchor} hidden />
    {frame && createPortal(<div ref={dialog} className={styles.screen} role="dialog" aria-modal="true" aria-labelledby="ut2-survey-guide-title" onKeyDown={(event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab') { event.preventDefault(); close.current?.focus() }
    }}>
      <button ref={close} type="button" className={shared.close} aria-label="안내 닫고 설문 시작하기" onClick={onClose}>
        <IconClose size={24} aria-hidden="true" />
      </button>
      <div className={`${shared.message} ${styles.message}`}>
        <ResImgWrite aria-hidden="true" />
        <h1 id="ut2-survey-guide-title">잠시 시간을 내어<br />설문에 답해주세요.</h1>
      </div>
    </div>, frame)}
  </>
}
