import { useLayoutEffect, useRef, type RefObject } from 'react'
import { IconClose } from '../../icons'
import guide from './ut2-task-intro.module.css'
import styles from './ut2-report-guide.module.css'

/** Adapt the existing report tablist without changing the report owner's files. */
export function Ut2ReportGuide({ active, onClose, containerRef }: { active: boolean; onClose: () => void; containerRef: RefObject<HTMLElement | null> }) {

  const backdrop = useRef<HTMLDivElement>(null)
  const message = useRef<HTMLDivElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    if (!active) return
    const host = containerRef.current ?? backdrop.current?.closest('main')
    const tabs = host?.querySelector<HTMLElement>('[role="tablist"][aria-label="리포트 종류"]')
    const frame = host?.closest<HTMLElement>('[data-ut2-frame]')
    if (!tabs || !frame) return
    // The shell reuses its scroll container when switching from home to report.
    // Start at the report's own top before measuring the existing tabs.
    const scroller = host?.closest('main')
    if (scroller) scroller.scrollTop = 0
    const siblings = Array.from(tabs.parentElement?.children ?? []).filter(element => element !== tabs && element instanceof HTMLElement) as HTMLElement[]
    tabs.classList.add(styles.spotlight)
    const dismiss = () => onClose()
    tabs.addEventListener('click', dismiss)
    const previous = siblings.map(element => element.inert)
    siblings.forEach(element => { element.inert = true })
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const place = () => {
      if (message.current) message.current.style.top = `calc(${tabs.getBoundingClientRect().bottom - frame.getBoundingClientRect().top}px + var(--padding-600))`
    }
    const observer = new ResizeObserver(place)
    observer.observe(frame)
    observer.observe(tabs.parentElement!)
    place()
    close.current?.focus({ preventScroll: true })
    return () => {
      observer.disconnect()
      tabs.classList.remove(styles.spotlight)
      tabs.removeEventListener('click', dismiss)
      siblings.forEach((element, index) => { element.inert = previous[index] })
      document.body.style.overflow = overflow
    }
  }, [active, containerRef, onClose])
  if (!active) return null
  return <>
      <div ref={backdrop} className={guide.screen} aria-hidden="true" />
      <button ref={close} className={guide.close} type="button" aria-label="리포트 안내 닫기" onClick={onClose}><IconClose size={24} aria-hidden="true" /></button>
      <div ref={message} className={`${guide.message} ${styles.message}`} role="note">
        <h1>일간·주간·역할 탭을 눌러<br />리포트를 살펴보고,<br />각 리포트의 질문에 답해 주세요.</h1>
      </div>

  </>
}
