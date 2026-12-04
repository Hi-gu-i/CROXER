import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { RoleTransitionPanel } from '../../components/RoleTransitionPanel'
import { IconHome } from '../../icons'
import { UT2_ROLE_COLORS, type Ut2RoleId } from '../../data/ut2Types'
import { Ut2ResultLine } from '../ut2-blocks/shared/BlockParts'
import motion from '../role-switch/role-switch-panel.module.css'
import styles from './ut2-handoff.module.css'

export interface HandoffSide { roleId: Ut2RoleId; roleName: string; activity: string }
const tone = { 'role-a': 'yellow', 'role-b': 'violet' } as const
// 1차 RoleSwitchPanel과 같은 길이, 같은 아치 위 시작/끝 위치.
const cellTravelMs = 5000
const holdAfterMotionMs = 2000
const cellFrom = 0.34
const cellTo = 0.68

export function Ut2Handoff({ from, to, result, onContinue, onKeep, onHome }: {
  from: HandoffSide; to: HandoffSide; result?: string; onContinue: () => void; onKeep: () => void; onHome: () => void
}) {
  const stage = useRef<HTMLDivElement>(null)
  const settled = useRef(false)
  const motionFrame = useRef(0)
  const advanceRef = useRef(onContinue)
  const [secondsLeft, setSecondsLeft] = useState(cellTravelMs / 1000)
  const sameRole = from.roleId === to.roleId
  useEffect(() => { stage.current?.focus({ preventScroll: true }) }, [])
  useEffect(() => { advanceRef.current = onContinue }, [onContinue])
  useEffect(() => {
    const start = performance.now()
    const tick = window.setInterval(() => {
      setSecondsLeft(Math.max(0, Math.ceil((cellTravelMs - (performance.now() - start)) / 1000)))
    }, 100)
    const finish = window.setTimeout(() => {
      if (settled.current) return
      settled.current = true
      advanceRef.current()
    }, cellTravelMs + holdAfterMotionMs)
    return () => { window.clearInterval(tick); window.clearTimeout(finish) }
  }, [])

  function stop(onStop: () => void) {
    if (settled.current) return
    settled.current = true
    onStop()
  }

  useLayoutEffect(() => {
    const svg = stage.current?.querySelector('section svg[viewBox="0 0 553 276"]')
    const path = svg?.querySelector('path')
    const track = svg?.parentElement
    const cell = track?.querySelector(':scope > span')
    if (!(path instanceof SVGPathElement) || !(track instanceof HTMLElement) || !(cell instanceof HTMLElement)) return
    const place = (progress: number) => {
      const matrix = path.getScreenCTM()
      if (!matrix) return
      const ratio = cellFrom + (cellTo - cellFrom) * Math.min(1, progress)
      const point = path.getPointAtLength(path.getTotalLength() * ratio).matrixTransform(matrix)
      const bounds = track.getBoundingClientRect()
      cell.style.left = `${point.x - bounds.left - cell.offsetWidth / 2}px`
      cell.style.top = `${point.y - bounds.top - cell.offsetHeight / 2}px`
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      place(1)
      return
    }
    const started = performance.now()
    const tick = (now: number) => {
      const elapsedMs = Math.max(0, now - started)
      const progress = Math.min(1, elapsedMs / cellTravelMs)
      place(progress)
      if (progress < 1) motionFrame.current = requestAnimationFrame(tick)
    }
    place(0)
    motionFrame.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(motionFrame.current)
  }, [])

  return <div ref={stage} tabIndex={-1} aria-label="액션 전환"
    className={[motion.stage, sameRole && motion.flatWash, styles.stage].filter(Boolean).join(' ')}
    data-ut2-handoff="ready"
    data-from-role={from.roleId} data-to-role={to.roleId}>
    <RoleTransitionPanel
      phase="before"
      roleLabel={from.roleName} roleTone={tone[from.roleId]}
      count={secondsLeft || ''}
      countSuffix={secondsLeft ? '초 후에 자동으로 전환됩니다' : '전환하고 있어요'}
      fromLabel="현재 활동" toLabel="다음 활동"
      fromActivity={<span>{from.activity}</span>}
      toActivity={<span>{to.activity}</span>}
      keepLabel="유지하기"
      onKeep={() => stop(onKeep)}
      style={{ '--handoff-from': UT2_ROLE_COLORS[from.roleId].soft, '--handoff-to': UT2_ROLE_COLORS[to.roleId].soft } as CSSProperties}
      showTrack
    />
    {result && <div className={styles.result}>
      <Ut2ResultLine roleId={from.roleId} roleName={from.roleName} summary={result} />
    </div>}
    <button type="button" className={styles.home} aria-label="홈" onClick={() => stop(onHome)}><IconHome size={24} /></button>
  </div>
}
