// 고르기 블록(2단계): 1단계 후보 3개 비교(우선순위에 맞는 후보 추천) → 2단계 확인 → 결과 한 줄
// 추천과 다른 후보도 고를 수 있다. 결과 한 줄에서 하단 '다음'을 누르면 카드를 끝낸다.
// 기준: 액션 블록 컴포넌트 시트 Pick01~08

import { useMemo } from 'react'
import { completeUt2Card, getUt2PlaceChoices, getUt2WordsForRole, type Ut2PlaceChoice } from '../../../data/ut2Store'
import type { Ut2BlockDraft } from '../../../data/ut2Types'
import type { Ut2BlockProps } from '../shared/blockContract'
import { Ut2Badge, Ut2BlockLayout, Ut2OptionCard, Ut2OptionList, Ut2ResultLine } from '../shared/BlockParts'
import { useUt2BlockFooter, useUt2BlockProgress } from '../shared/useUt2BlockState'
import { chooseCopy as copy } from './chooseCopy'
import styles from './choose-block.module.css'

type ChooseDraft = Extract<Ut2BlockDraft, { action: 'choose' }>

const STEP_COUNT = 2
/** 결과 한 줄만 남은 단계 */
const DONE_STEP = 2

function PlaceStats({ place }: { place: Ut2PlaceChoice }) {
  return (
    <span className={styles.stats}>
      {[
        [copy.distance, place.distance],
        [copy.roomy, place.roomy],
        [copy.cost, place.cost],
      ].map(([label, value]) => (
        <span key={label} className={styles.stat}>
          <span className={styles.statLabel}>{label}</span>
          <span className={styles.statValue}>{value}</span>
        </span>
      ))}
    </span>
  )
}

export function ChooseBlock({ input, onFooterChange }: Ut2BlockProps) {
  const { card, role } = input
  const [progress, update] = useUt2BlockProgress(input)
  const draft: ChooseDraft = progress.draft.action === 'choose' ? progress.draft : { action: 'choose', optionId: null }
  const step = progress.step
  const priority = card.condition.action === 'choose' ? card.condition.priority : 'near'
  const placeWord = getUt2WordsForRole(role).placeWord
  const places = useMemo(() => getUt2PlaceChoices(role, priority), [role, priority])
  const chosen = places.find((place) => place.id === draft.optionId) ?? null

  const goTo = (nextStep: number) => update({ step: nextStep, draft })

  const footer =
    step === 0
      ? { label: copy.next, isEnabled: chosen !== null, onPress: () => goTo(1) }
      : step === 1
        ? { label: copy.confirm, isEnabled: true, onPress: () => goTo(DONE_STEP) }
        : {
            label: copy.next,
            isEnabled: true,
            onPress: () => {
              if (!chosen) return
              completeUt2Card({ cardId: card.id, summary: chosen.name, carryOver: { action: 'choose', placeName: chosen.name } })
            },
          }
  useUt2BlockFooter(onFooterChange, footer.label, footer.isEnabled, footer.onPress)

  if (step >= DONE_STEP) return <Ut2ResultLine roleId={role.id} roleName={role.name} summary={chosen?.name ?? ''} />

  if (step === 1 && chosen) {
    return (
      <Ut2BlockLayout stepCount={STEP_COUNT} step={1} title={copy.confirmTitle(chosen.name)}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryName}>{chosen.name}</span>
          <PlaceStats place={chosen} />
        </div>
      </Ut2BlockLayout>
    )
  }

  return (
    <Ut2BlockLayout stepCount={STEP_COUNT} step={0} title={copy.compareTitle(role.activityName, placeWord)}>
      <Ut2OptionList label={copy.listLabel}>
        {places.map((place) => (
          <Ut2OptionCard
            key={place.id}
            label={place.name}
            roleId={role.id}
            isSelected={draft.optionId === place.id}
            onSelect={() => update({ step, draft: { ...draft, optionId: place.id } })}
          >
            {place.isRecommended && <Ut2Badge>{copy.recommend(priority, place.name)}</Ut2Badge>}
            <PlaceStats place={place} />
          </Ut2OptionCard>
        ))}
      </Ut2OptionList>
    </Ut2BlockLayout>
  )
}
