import { useLayoutEffect, useRef, useState } from 'react'
import { UT2_DEFAULT_TIME } from '../../data/ut2Types'
import { formatUt2Time, isUt2Time } from '../../data/ut2Validation'
import styles from './ut2-time-wheel.module.css'

const hours = Array.from({ length: 12 }, (_, index) => index + 1)
const minutes = Array.from({ length: 60 }, (_, index) => index)
const periods = ['오전', '오후'] as const

function WheelColumn({ label, values, initialIndex, onChange }: {
  label: string
  values: readonly (number | string)[]
  initialIndex: number
  onChange: (index: number) => void
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState(initialIndex)

  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = initialIndex * scroller.current.clientHeight / 5
  }, [initialIndex])

  function select(index: number) {
    const next = Math.max(0, Math.min(values.length - 1, index))
    setSelected(next)
    onChange(next)
    if (scroller.current) scroller.current.scrollTo({ top: next * scroller.current.clientHeight / 5, behavior: 'auto' })
  }

  return <div className={styles.column}>
    <div ref={scroller} className={styles.scroller} role="spinbutton" tabIndex={0}
      aria-label={label} aria-valuemin={0} aria-valuemax={values.length - 1} aria-valuenow={selected}
      aria-valuetext={String(values[selected]).padStart(2, '0')}
      onScroll={event => {
        const rowHeight = event.currentTarget.clientHeight / 5
        const index = Math.max(0, Math.min(values.length - 1, Math.round(event.currentTarget.scrollTop / rowHeight)))
        if (index !== selected) { setSelected(index); onChange(index) }
      }}
      onKeyDown={event => {
        const delta = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1
          : event.key === 'PageDown' ? 5 : event.key === 'PageUp' ? -5 : 0
        if (!delta) return
        event.preventDefault()
        select(selected + delta)
      }}>
      <div className={styles.spacer} aria-hidden="true" />
      {values.map((value, index) => <div key={value} className={`${styles.option} ${index === selected ? styles.selected : ''}`}
        aria-hidden="true" onClick={() => select(index)}>{typeof value === 'number' ? String(value).padStart(2, '0') : value}</div>)}
      <div className={styles.spacer} aria-hidden="true" />
    </div>
  </div>
}

/** Apply the selected time only on confirmation, using the shared HH:MM contract. */
export function Ut2TimeWheel({ initialValue, onCancel, onApply }: {
  initialValue: string
  onCancel: () => void
  onApply: (time: string) => void
}) {
  const [initialHour = 7, initialMinute = 0] = (isUt2Time(initialValue) ? initialValue : UT2_DEFAULT_TIME).split(':').map(Number)
  const [period, setPeriod] = useState(initialHour >= 12 ? 1 : 0)
  const [hour, setHour] = useState((initialHour + 11) % 12)
  const [minute, setMinute] = useState(initialMinute)
  const closeButton = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLElement>(null)

  useLayoutEffect(() => { closeButton.current?.focus() }, [])

  function apply() {
    const hour24 = (hour + 1) % 12 + period * 12
    onApply(formatUt2Time(hour24, minute))
  }

  return <div className={styles.overlay} role="presentation" onMouseDown={event => {
    if (event.target === event.currentTarget) onCancel()
  }}>
    <section ref={sheet} className={styles.sheet} role="dialog" aria-modal="true" aria-labelledby="ut2-time-wheel-title"
      onKeyDown={event => {
        if (event.key === 'Escape') { onCancel(); return }
        if (event.key !== 'Tab') return
        const focusable = sheet.current?.querySelectorAll<HTMLElement>('button, [role="spinbutton"]')
        if (!focusable?.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }}>
      <div className={styles.header}>
        <button ref={closeButton} type="button" className={styles.close} onClick={onCancel} aria-label="시간 선택 취소">취소</button>
        <h2 id="ut2-time-wheel-title">활동 시각</h2>
        <button type="button" className={styles.done} onClick={apply}>완료</button>
      </div>
      <div className={styles.wheels}>
        <div className={styles.selectionBand} aria-hidden="true" />
        <WheelColumn label="오전 또는 오후" values={periods} initialIndex={initialHour >= 12 ? 1 : 0} onChange={setPeriod} />
        <WheelColumn label="시" values={hours} initialIndex={(initialHour + 11) % 12} onChange={setHour} />
        <WheelColumn label="분" values={minutes} initialIndex={initialMinute} onChange={setMinute} />
      </div>
    </section>
  </div>
}
