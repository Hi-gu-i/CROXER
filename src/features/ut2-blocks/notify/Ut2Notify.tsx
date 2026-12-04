import { CardCroxer } from './CardCroxer'
import { NotifyDraftCard } from './NotifyDraftCard'
import { completeUt2Card, getUt2BlockInput, getUt2TimeOfRole } from '../../../data/ut2Store'
import type { Ut2NotifyTone } from '../../../data/ut2Types'
import { Ut2BlockLayout, Ut2Chip, Ut2ChipGroup, Ut2ListCaption, Ut2ResultLine } from '../shared/BlockParts'
import type { Ut2BlockProps } from '../shared/blockContract'
import { useUt2BlockFooter, useUt2BlockProgress } from '../shared/useUt2BlockState'
import { fillUt2Copy, ut2Copy } from '../../ut2-action/ut2Copy'
import styles from './notify-block.module.css'

export function Ut2Notify({ input, onFooterChange }: Ut2BlockProps) {
  const { card, role, carryOvers } = input
  const [progress, update] = useUt2BlockProgress(input)
  const condition = card.condition
  const tone = progress.draft.action === 'notify' ? progress.draft.tone : 'polite'
  const isResult = progress.step >= 1
  const name = condition.action === 'notify' ? condition.recipient.trim() : ''
  const hasRecipient = name.length > 0
  const summary = '초안 확인 · 미전송'
  useUt2BlockFooter(
    onFooterChange,
    isResult ? '다음' : '초안 확인',
    hasRecipient,
    () => {
      if (!hasRecipient) return
      if (isResult) completeUt2Card({ cardId: card.id, summary, carryOver: null })
      else update({ step: 1, draft: { action: 'notify', tone } })
    },
  )

  if (condition.action !== 'notify') return null
  if (isResult) return <Ut2ResultLine roleId={role.id} roleName={role.name} summary={summary} />

  const recipient = name && condition.recipientKind === 'companion' && !name.endsWith('님') ? name + '님' : name
  const changed = carryOvers.find(value => value.action === 'reschedule')
  const chosen = carryOvers.find(value => value.action === 'choose')
  const source = changed ? getUt2BlockInput(`${role.id}:reschedule`)?.card.condition : null
  const reason = source?.action === 'reschedule' ? source.reason : ''
  const time = changed?.toLabel ?? getUt2TimeOfRole(role)
  const place = chosen?.placeName ?? ''
  const activity = role.activityName
  const template = changed
    ? (tone === 'polite' ? ut2Copy.notifyChangePolite : ut2Copy.notifyChangeShort)
    : chosen
      ? (tone === 'polite' ? ut2Copy.notifyPlacePolite : ut2Copy.notifyPlaceShort)
      : (tone === 'polite' ? ut2Copy.notifyDefaultPolite : ut2Copy.notifyDefaultShort)
  const message = fillUt2Copy(template, {
    '받는 사람': recipient ? recipient + ', ' : '', '활동': activity, '시각': time, '새 시간': time,
    '고른 장소': place,
    '사유': reason ? fillUt2Copy('{이유}(이)라 ', {'이유': reason}) : '',
  })
  // 2차 UT에서 앞서 확정한 값만 설명한다. 문의나 운영 시간을 추정하지 않는다.
  const rationale = changed
    ? { explanation: '앞에서 정한 시간을 초안에 넣었어요.', detail: changed.fromTime + ' → ' + changed.toLabel }
    : place
      ? { explanation: '앞에서 고른 장소를 초안에 넣었어요.', detail: place }
      : null
  const selectTone = (next: Ut2NotifyTone) => update({ step: 0, draft: { action: 'notify', tone: next } })

  return (
    <div className={styles.notifyContent}>
      <p className={styles.activityLabel} data-ut2-notify-activity>{activity}</p>
      <Ut2BlockLayout stepCount={1} step={0} title="이렇게 알리면 어떨까요?">
        <div className={styles.stack}>
          <NotifyDraftCard recipient={recipient} time={time} previousTime={changed?.fromTime} place={place} message={message}
            hasChangedTime={Boolean(changed)} hasChosenPlace={Boolean(chosen)} />
          <Ut2ListCaption>메시지는 실제로 보내지 않아요.</Ut2ListCaption>
          {rationale && <CardCroxer {...rationale} />}
          <section aria-label="메시지 말투">
            <Ut2ListCaption>말투</Ut2ListCaption>
            <Ut2ChipGroup label="말투">
              <Ut2Chip label="정중하게" isSelected={tone === 'polite'} onSelect={() => selectTone('polite')} />
              <Ut2Chip label="짧게" isSelected={tone === 'short'} onSelect={() => selectTone('short')} />
            </Ut2ChipGroup>
          </section>
          {!hasRecipient && <Ut2ListCaption isStrong>받는 사람이 정해지면 초안을 확인할 수 있어요.</Ut2ListCaption>}
        </div>
      </Ut2BlockLayout>
    </div>
  )
}
