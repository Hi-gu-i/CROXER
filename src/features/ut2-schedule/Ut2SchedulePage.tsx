// 오늘의 일정: 온보딩에서 만든 카드 네 장을 보여 주고, 이 화면에서 바로 손잡이로 끌어 순서를 바꾼다(역할이 섞여도 된다). 놓는 순간 순서를 저장한다.
// '이 순서로 시작'을 누르면 confirmUt2Order가 첫 카드를 진행 중으로 바꾸고 위치를 첫 액션 화면으로 옮긴다.
// 끄는 방식은 1차 브리핑(features/briefing)과 같다. 키보드는 손잡이에서 위아래 화살표.
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { confirmUt2Order, getUt2Cards, getUt2Role, saveUt2CardOrder } from '../../data/ut2Store'
import { UT2_ACTIONS, type Ut2CardId } from '../../data/ut2Types'
import { useUt2Session } from '../../data/useUt2Session'
import { Ut2ScheduleRow } from './Ut2ScheduleRow'
import { scheduleCopy as copy } from './scheduleCopy'
import styles from './ut2-schedule.module.css'

/** 온보딩 마지막 화면의 '다음'과 같은 자리라, 두 번 빠르게 누르면 순서를 보지도 않고 시작된다. 들어온 직후 잠깐 막는다 */
const START_GUARD_MS = 500

interface DragState {
  fromIndex: number
  startY: number
  offsetY: number
  /** 카드 하나가 차지하는 높이(카드 + 사이 간격) */
  slotHeight: number
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export function Ut2SchedulePage({ onStart }: { onStart?: (firstCardId: Ut2CardId) => void }) {
  useUt2Session()
  const cards = getUt2Cards()
  const ids = cards.map((card) => card.id)
  const lastIndex = ids.length - 1
  const itemRefs = useRef<(HTMLLIElement | null)[]>([])
  const [drag, setDrag] = useState<DragState | null>(null)
  const [canStart, setCanStart] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setCanStart(true), START_GUARD_MS)
    return () => window.clearTimeout(timer)
  }, [])

  const targetIndex = drag ? clamp(drag.fromIndex + Math.round(drag.offsetY / drag.slotHeight), 0, lastIndex) : -1

  function moveItem(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return
    const next = [...ids]
    const [moved] = next.splice(fromIndex, 1)
    next.splice(toIndex, 0, moved)
    saveUt2CardOrder(next)
  }

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>, index: number) {
    const first = itemRefs.current[0]
    const second = itemRefs.current[1]
    if (!first || !second) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({
      fromIndex: index,
      startY: event.clientY,
      offsetY: 0,
      slotHeight: second.getBoundingClientRect().top - first.getBoundingClientRect().top,
    })
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (!drag) return
    const minOffset = -drag.fromIndex * drag.slotHeight
    const maxOffset = (lastIndex - drag.fromIndex) * drag.slotHeight
    setDrag({ ...drag, offsetY: clamp(event.clientY - drag.startY, minOffset, maxOffset) })
  }

  function handlePointerEnd() {
    if (!drag) return
    moveItem(drag.fromIndex, targetIndex)
    setDrag(null)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === 'ArrowUp' && index > 0) {
      event.preventDefault()
      moveItem(index, index - 1)
    }
    if (event.key === 'ArrowDown' && index < lastIndex) {
      event.preventDefault()
      moveItem(index, index + 1)
    }
  }

  function itemShift(index: number) {
    if (!drag) return 0
    if (index === drag.fromIndex) return drag.offsetY
    if (drag.fromIndex < index && index <= targetIndex) return -drag.slotHeight
    if (targetIndex <= index && index < drag.fromIndex) return drag.slotHeight
    return 0
  }

  function handleStart() {
    if (!canStart) return
    const firstCardId = confirmUt2Order()
    if (firstCardId) onStart?.(firstCardId)
  }

  return (
    <section className={styles.page} aria-labelledby="ut2-schedule-title">
      <header className={styles.header}>
        <h1 id="ut2-schedule-title" className={styles.title}>
          {copy.title}
        </h1>
        <p className={styles.description}>{copy.description}</p>
      </header>
      <ol className={`${styles.list} ${drag ? styles.isDragging : ''}`} aria-label={copy.listLabel}>
        {cards.map((card, index) => {
          const role = getUt2Role(card.roleId)
          if (!role) return null
          return (
            <li
              key={card.id}
              ref={(element) => {
                itemRefs.current[index] = element
              }}
              className={`${styles.item} ${drag?.fromIndex === index ? styles.isActive : ''}`}
            >
              <Ut2ScheduleRow
                card={card}
                role={role}
                isFirst={index === 0}
                isLast={index === lastIndex}
                cardShift={itemShift(index)}
              >
                <button
                  type="button"
                  className={styles.handle}
                  aria-label={copy.handleLabel(`${role.name} ${role.activityName} ${UT2_ACTIONS.find((action) => action.id === card.action)?.label ?? ''}`)}
                  onPointerDown={(event) => handlePointerDown(event, index)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerEnd}
                  onPointerCancel={handlePointerEnd}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                >
                  <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true">
                    <path d="M1 1h14M1 5h14M1 9h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
              </Ut2ScheduleRow>
            </li>
          )
        })}
      </ol>
      <div className={styles.footer}>
        <button type="button" className={styles.primary} onClick={handleStart} disabled={cards.length === 0}>
          {copy.start}
        </button>
      </div>
    </section>
  )
}
