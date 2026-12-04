import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '../../components'
import { getUt2BlockInput, getUt2Position, getUt2Progress, getUt2Result, saveUt2Position } from '../../data/ut2Store'
import { UT2_ACTIONS, type Ut2CardId } from '../../data/ut2Types'
import { useUt2Session } from '../../data/useUt2Session'
import { Ut2Home } from '../home/Ut2Home'
import { ReportPage } from '../report'
import { Ut2Onboarding } from '../ut2-onboarding/Ut2Onboarding'
import { ChooseBlock } from '../ut2-blocks/choose/ChooseBlock'
import { Ut2Checklist } from '../ut2-blocks/checklist/Ut2Checklist'
import { Ut2Notify } from '../ut2-blocks/notify/Ut2Notify'
import { RescheduleBlock } from '../ut2-blocks/reschedule/RescheduleBlock'
import { Ut2ResultLine } from '../ut2-blocks/shared/BlockParts'
import type { Ut2BlockFooter } from '../ut2-blocks/shared/blockContract'
import { Ut2SchedulePage } from '../ut2-schedule/Ut2SchedulePage'
import { ActionIcon } from './Ut2Design'
import { Ut2Handoff } from './Ut2Handoff'
import { Ut2ReportGuide } from './Ut2ReportGuide'
import { Ut2FixedFooter, Ut2ScheduleShell, Ut2ScreenShell } from './Ut2ScreenShell'
import { Ut2TabBar } from './Ut2TabBar'
import appStyles from '../../app.module.css'
import homeStyles from '../home/ut2-home.module.css'
import styles from './ut2.module.css'

const labelFor = (action: string) => UT2_ACTIONS.find(item => item.id === action)?.label
const actionBlocks = {
  reschedule: RescheduleBlock,
  choose: ChooseBlock,
  notify: Ut2Notify,
  checklist: Ut2Checklist,
}

function ActiveBlock({ cardId, paused }: { cardId: Ut2CardId; paused: boolean }) {
  const input = getUt2BlockInput(cardId)
  const [footer, setFooter] = useState<Ut2BlockFooter | null>(null)
  if (!input) return <p role="alert">현재 액션을 불러오지 못했어요.</p>
  const Block = actionBlocks[input.card.action]
  const latestContext = [
    ...input.carryOvers
      .filter(value => value.action === 'reschedule')
      .map(value => value.toLabel),
    ...input.carryOvers
      .filter(value => value.action === 'choose')
      .map(value => value.placeName),
  ]
  return <section className={styles.actionShell} hidden={paused} aria-label="현재 액션">
    <div className={styles.actionScroll}>
      <div className={styles.actionBody}>
        <div className={styles.actionContext}>
          <p className={styles.actionProgress}>오늘의 액션 {input.card.position}/{getUt2Progress().total}</p>
          <div className={styles.actionLabel}>
            <ActionIcon action={input.card.action} size={20} />
            <span>{input.role.activityName}</span>
            <span aria-hidden="true">·</span>
            <span>{labelFor(input.card.action)}</span>
          </div>
          {latestContext.length > 0 && <p className={styles.actionContextLine}>{latestContext.join(' · ')}</p>}
        </div>
        <Block input={input} onFooterChange={setFooter} />
      </div>
    </div>
    {footer && <Ut2FixedFooter>
      <Button fullWidth disabled={!footer.isEnabled} onClick={footer.onPress}>{footer.label}</Button>
    </Ut2FixedFooter>}
  </section>
}

function Transition({ finishedCardId, onKeep, onHome }: { finishedCardId: Ut2CardId; onKeep: () => void; onHome: () => void }) {
  const nextId = getUt2Progress().nextCardId
  const from = getUt2BlockInput(finishedCardId)
  const to = nextId ? getUt2BlockInput(nextId) : null
  const advance = () => { if (nextId) saveUt2Position({ screen: 'action', cardId: nextId }) }
  if (!from || !to) return <div role="status">{nextId
    ? <Button onClick={advance}>다음 액션 시작하기</Button>
    : '다음 액션이 없어요.'}</div>
  const side = ({ role }: typeof from) => ({
    roleId: role.id,
    roleName: role.name,
    activity: role.activityName,
  })
  return <Ut2Handoff from={side(from)} to={side(to)}
    onContinue={advance} onKeep={onKeep} onHome={onHome} />
}

function CompletedAction({ cardId }: { cardId: Ut2CardId }) {
  const input = getUt2BlockInput(cardId)
  if (!input || !getUt2Result(cardId)) return null
  return <section className={styles.actionShell} aria-label="완료한 액션">
    <div className={styles.actionScroll}>
      <div className={styles.actionBody}>
        <div className={styles.actionContext}>
          <p className={styles.actionProgress}>오늘의 액션 {input.card.position}/{getUt2Progress().total}</p>
          <div className={styles.actionLabel}>
            <ActionIcon action={input.card.action} size={20} />
            <span>{input.role.activityName}</span>
            <span aria-hidden="true">·</span>
            <span>{labelFor(input.card.action)}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
}

const onboardingBack = { roleA: null, roleB: 'roleA', actions: 'roleB', conditions: 'actions' } as const

export default function Ut2Experience({ devicePreview = false, initialHome = false, initialTaskIntro = false, initialReportGuide = false, initialSurveyGuide = false }: { devicePreview?: boolean; initialHome?: boolean; initialTaskIntro?: boolean; initialReportGuide?: boolean; initialSurveyGuide?: boolean }) {
  useUt2Session()
  const position = getUt2Position()
  const [home, setHome] = useState<'start' | 'resume' | null>(initialTaskIntro ? 'start' : initialHome ? 'resume' : null)
  const [taskIntro, setTaskIntro] = useState(initialTaskIntro)
  const [reportOpen, setReportOpen] = useState(initialReportGuide || initialSurveyGuide)
  const [reportGuide, setReportGuide] = useState(initialReportGuide)
  const closeReportGuide = useCallback(() => setReportGuide(false), [])
  const [reportGuideSeen, setReportGuideSeen] = useState(initialReportGuide)
  const openReport = () => {
    if (!reportGuideSeen && getUt2Progress().doneCount === 4) {
      setReportGuide(true); setReportGuideSeen(true)
    }
    setReportOpen(true)
  }
  const [keptCardId, setKeptCardId] = useState<Ut2CardId | null>(null)
  const focusTarget = useRef<HTMLElement>(null)
  const showHome = !reportOpen && (home !== null || position.screen === 'finished')
  const showTransition = !reportOpen && !showHome && position.screen === 'transition' && position.finishedCardId !== keptCardId
  const canGoHome = !showHome
  useEffect(() => {
    if (showTransition || taskIntro || reportGuide) return
    focusTarget.current?.focus({ preventScroll: true })
    if (focusTarget.current) focusTarget.current.scrollTop = 0
  }, [position, showHome, showTransition, reportOpen, taskIntro, reportGuide])
  let content: ReactNode = null
  let header = 'CROXER'
  let back: (() => void) | undefined
  let tone: 'yellow' | 'violet' | 'neutral' = 'neutral'
  switch (position.screen) {
    case 'onboarding': {
      const previous = onboardingBack[position.step]
      if (previous) back = () => saveUt2Position({ screen: 'onboarding', step: previous })
      header = '시작 설정'
      content = <Ut2Onboarding step={position.step} />
      break
    }
    case 'schedule':
      back = () => saveUt2Position({ screen: 'onboarding', step: 'conditions' })
      header = '오늘의 일정'
      content = <Ut2SchedulePage onStart={() => { setHome('start'); setTaskIntro(true) }} />
      break
    case 'action': {
      const input = getUt2BlockInput(position.cardId)
      header = input?.role.name ?? '오늘의 액션'
      if (input) tone = input.role.id === 'role-a' ? 'yellow' : 'violet'

      break
    }
    case 'transition': {
      const current = getUt2BlockInput(position.finishedCardId)
      const result = getUt2Result(position.finishedCardId)
      header = current?.role.name ?? '현재 활동'
      if (current) {
        tone = current.role.id === 'role-a' ? 'yellow' : 'violet'
        if (position.finishedCardId === keptCardId) content = <>
          <div className={styles.intro}>
            <h1>{current.role.activityName}</h1>
            <p>현재 활동을 유지하고 있어요.</p>
          </div>
          {result && <Ut2ResultLine roleId={current.role.id} roleName={current.role.name} summary={result.summary} />}
          <Ut2FixedFooter><Button fullWidth onClick={() => setKeptCardId(null)}>전환 다시 보기</Button></Ut2FixedFooter>
        </>
      }
      break
    }
    case 'finished': break
  }
  const isSchedule = position.screen === 'schedule'
  const isAction = position.screen === 'action'
  const overlay = position.screen === 'transition' && showTransition
    ? <Transition key={position.finishedCardId} finishedCardId={position.finishedCardId}
        onKeep={() => setKeptCardId(position.finishedCardId)} onHome={() => setHome('resume')} />
    : undefined
  return <Ut2ScreenShell
    devicePreview={devicePreview}
    mainRef={focusTarget}
    mainClassName={reportOpen ? `${appStyles.screen} ${reportGuide ? homeStyles.guideLocked : ''} ${appStyles.screenWithTabBar}`
      : showHome ? `${homeStyles.scroll} ${taskIntro ? homeStyles.guideLocked : ''} ${appStyles.screenWithTabBar}`
        : isAction || isSchedule || showTransition ? styles.actionViewport : styles.page}
    homeStyle={showHome ? homeStyles.frame : undefined}
    header={reportOpen ? {
      roleLabel: '리포트', roleTone: 'neutral',
    } : showHome ? undefined : {
      roleLabel: header, roleTone: tone, onBackClick: back,
      onHomeClick: canGoHome ? () => setHome('resume') : undefined,
    }}
    fixedFooter={!reportOpen && !showHome && !showTransition && !isSchedule}
    overlay={overlay}
    tabBar={showHome || reportOpen ? <Ut2TabBar activeTab={reportOpen ? 'report' : 'home'} inert={taskIntro || reportGuide}
      onHome={() => setReportOpen(false)} onReport={openReport} /> : undefined}
  >
    {reportOpen && <ReportPage initialSurveyGuide={initialSurveyGuide} />}
    {reportOpen && <Ut2ReportGuide containerRef={focusTarget} active={reportGuide} onClose={closeReportGuide} />}
    {showHome && <Ut2Home taskIntro={taskIntro} onCloseIntro={() => setTaskIntro(false)} firstStart={home === 'start'} onResume={() => { setTaskIntro(false); setHome(null) }} onOpenReport={openReport} />}
    {position.screen === 'action'
      ? <ActiveBlock key={position.cardId} cardId={position.cardId} paused={showHome || reportOpen} />
      : showTransition && position.screen === 'transition'
        ? <CompletedAction cardId={position.finishedCardId} />
      : isSchedule
        ? (!showHome && !reportOpen && <Ut2ScheduleShell key={position.screen}>{content}</Ut2ScheduleShell>)
        : <div hidden={showHome || reportOpen}><div className={styles.body}>{content}</div></div>}
  </Ut2ScreenShell>
}
