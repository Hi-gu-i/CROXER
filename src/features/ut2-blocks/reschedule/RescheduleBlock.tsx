// 바꾸기 블록(3단계): 1단계 알림(옮기기·그대로 두기) → 2단계 대안 3개 → 3단계 전후 확인 → 결과 한 줄
// 그대로 두기를 고르면 2·3단계 없이 바로 결과 한 줄로 간다. 결과 한 줄에서 하단 '다음'을 누르면 카드를 끝낸다.
// 기준: 액션 블록 컴포넌트 시트 Change01~12

import { useMemo } from 'react'
import { completeUt2Card, getUt2RescheduleChoices, getUt2TimeOfRole } from '../../../data/ut2Store'
import type { Ut2BlockDraft, Ut2CarryOver } from '../../../data/ut2Types'
import type { Ut2BlockProps } from '../shared/blockContract'
import { Ut2BlockLayout, Ut2OptionCard, Ut2OptionList, Ut2ResultLine } from '../shared/BlockParts'
import { useUt2BlockFooter, useUt2BlockProgress } from '../shared/useUt2BlockState'
import { rescheduleCopy as copy } from './rescheduleCopy'
import styles from './reschedule-block.module.css'

type RescheduleDraft = Extract<Ut2BlockDraft, { action: 'reschedule' }>

const STEP_COUNT = 3
/** 결과 한 줄만 남은 단계 */
const DONE_STEP = 3

export function RescheduleBlock({ input, onFooterChange }: Ut2BlockProps) {
  const { card, role } = input
  const [progress, update] = useUt2BlockProgress(input)
  const draft: RescheduleDraft =
    progress.draft.action === 'reschedule' ? progress.draft : { action: 'reschedule', decision: null, optionId: null }
  const step = progress.step
  const reason = card.condition.action === 'reschedule' ? card.condition.reason : ''
  const fromTime = getUt2TimeOfRole(role)
  const choices = useMemo(() => getUt2RescheduleChoices(role, reason), [role, reason])
  const chosen = choices.find((choice) => choice.id === draft.optionId) ?? null

  const summary =
    draft.decision === 'keep' ? copy.keptSummary(fromTime) : chosen ? copy.movedSummary(fromTime, chosen.toLabel) : ''

  const setDraft = (patch: Partial<RescheduleDraft>) => update({ step, draft: { ...draft, ...patch } })
  const goTo = (nextStep: number) => update({ step: nextStep, draft })

  const footer = (() => {
    if (step === 0) {
      return {
        label: copy.next,
        isEnabled: draft.decision !== null,
        onPress: () => goTo(draft.decision === 'keep' ? DONE_STEP : 1),
      }
    }
    if (step === 1) return { label: copy.next, isEnabled: chosen !== null, onPress: () => goTo(2) }
    if (step === 2) return { label: copy.confirm, isEnabled: true, onPress: () => goTo(DONE_STEP) }
    return {
      label: copy.next,
      isEnabled: true,
      onPress: () => {
        const carryOver: Ut2CarryOver | null =
          draft.decision === 'move' && chosen ? { action: 'reschedule', fromTime, toLabel: chosen.toLabel } : null
        completeUt2Card({ cardId: card.id, summary, carryOver })
      },
    }
  })()
  useUt2BlockFooter(onFooterChange, footer.label, footer.isEnabled, footer.onPress)

  if (step >= DONE_STEP) return <Ut2ResultLine roleId={role.id} roleName={role.name} summary={summary} />

  if (step === 0) {
    return (
      <Ut2BlockLayout stepCount={STEP_COUNT} step={0} title={copy.alertTitle(reason, role.activityName)}>
        <Ut2OptionList label={copy.decisionLabel}>
          <Ut2OptionCard label={copy.move} roleId={role.id} isSelected={draft.decision === 'move'} onSelect={() => setDraft({ decision: 'move' })} />
          <Ut2OptionCard label={copy.keep} roleId={role.id} isSelected={draft.decision === 'keep'} onSelect={() => setDraft({ decision: 'keep' })} />
        </Ut2OptionList>
      </Ut2BlockLayout>
    )
  }

  if (step === 1) {
    return (
      <Ut2BlockLayout stepCount={STEP_COUNT} step={1} title={copy.optionsTitle}>
        <Ut2OptionList label={copy.optionsLabel}>
          {choices.map((choice) => (
            <Ut2OptionCard
              key={choice.id}
              label={choice.label}
              roleId={role.id}
              isSelected={draft.optionId === choice.id}
              onSelect={() => setDraft({ optionId: choice.id })}
            />
          ))}
        </Ut2OptionList>
      </Ut2BlockLayout>
    )
  }

  return (
    <Ut2BlockLayout stepCount={STEP_COUNT} step={2} title={copy.confirmTitle}>
      <div className={styles.compare}>
        <div className={styles.side}>
          <div className={styles.sideLabel}>{copy.before}</div>
          <div className={styles.sideValue}>{fromTime}</div>
        </div>
        <svg className={styles.arrow} width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
        <div className={`${styles.side} ${styles.sideAfter}`}>
          <div className={styles.sideLabel}>{copy.after}</div>
          <div className={styles.sideValue}>{chosen?.toLabel}</div>
        </div>
      </div>
      <p className={styles.sentence}>{copy.confirmSentence(role.activityName, chosen?.toLabel ?? '')}</p>
    </Ut2BlockLayout>
  )
}
