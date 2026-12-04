import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconTime } from '../../icons'
import { Ut2TimeWheel } from './Ut2TimeWheel'
import styles from './ut2-time-field.module.css'

export function Ut2TimeField({ value, invalid, onChange }: {
  value: string
  invalid: boolean
  onChange: (time: string) => void
}) {
  const trigger = useRef<HTMLButtonElement>(null)
  const [frame, setFrame] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => {
    if (!frame) return
    const background = Array.from(frame.children).filter((node): node is HTMLElement => node instanceof HTMLElement && !node.querySelector('[role="dialog"]'))
    const previous = background.map(node => node.inert)
    const main = frame.querySelector('main')
    const overflow = main?.style.overflow ?? ''
    const triggerElement = trigger.current
    const bodyOverflow = document.body.style.overflow
    background.forEach(node => { node.inert = true })
    if (main) main.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    return () => {
      background.forEach((node, index) => { node.inert = previous[index] })
      if (main) main.style.overflow = overflow
      document.body.style.overflow = bodyOverflow
      triggerElement?.focus({ preventScroll: true })
    }
  }, [frame])

  return <>
    <button ref={trigger} type="button" className={styles.trigger} aria-haspopup="dialog" aria-expanded={Boolean(frame)}
      aria-invalid={invalid || undefined} aria-label={`활동 시각 ${value || '선택 안 됨'}, 시간 선택 열기`}
      onClick={() => setFrame(trigger.current?.closest<HTMLElement>('[data-ut2-frame]') ?? null)}>
      <span>{value || '시간을 선택해 주세요'}</span><IconTime size={20} aria-hidden="true" />
    </button>
    {frame && createPortal(<Ut2TimeWheel initialValue={value} onCancel={() => setFrame(null)}
      onApply={time => { onChange(time); setFrame(null) }} />, frame)}
  </>
}

