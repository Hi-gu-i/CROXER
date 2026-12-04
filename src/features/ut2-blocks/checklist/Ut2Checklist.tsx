import { ChecklistItems } from './ChecklistItems'
import { completeUt2Card, getUt2WordsForRole } from '../../../data/ut2Store'
import { Ut2BlockLayout, Ut2ResultLine } from '../shared/BlockParts'
import type { Ut2BlockProps } from '../shared/blockContract'
import { useUt2BlockFooter, useUt2BlockProgress } from '../shared/useUt2BlockState'
import { fillUt2Copy, ut2Copy } from '../../ut2-action/ut2Copy'

export function Ut2Checklist({ input, onFooterChange }: Ut2BlockProps) {
  const { card, role } = input
  const [progress, update] = useUt2BlockProgress(input)
  const condition = card.condition
  const words = getUt2WordsForRole(role)
  const base = words.items.slice(0, 4)
  const extras = condition.action === 'checklist' && condition.timing === 'firstVisit' ? words.firstVisitItems.slice(0, 2) : []
  const count = base.length + extras.length
  const checked = new Set(progress.draft.action === 'checklist'
    ? progress.draft.checkedIndexes.filter(index => Number.isInteger(index) && index >= 0 && index < count)
    : [])
  const isChecklist = condition.action === 'checklist'
  const isResult = isChecklist && progress.step >= 1
  const summary = `준비물 ${checked.size}/${count}개 챙김`
  useUt2BlockFooter(onFooterChange, ut2Copy.checklistNext, isChecklist, () => {
    if (!isChecklist) return
    if (isResult) completeUt2Card({ cardId: card.id, summary, carryOver: null })
    else update({ step: 1, draft: { action: 'checklist', checkedIndexes: [...checked] } })
  })
  const toggle = (index: number) => {
    const next = new Set(checked)
    if (next.has(index)) next.delete(index)
    else next.add(index)
    update({ step: 0, draft: { action: 'checklist', checkedIndexes: [...next] } })
  }
  if (condition.action !== 'checklist') return null
  if (isResult) return <Ut2ResultLine roleId={role.id} roleName={role.name} summary={summary} />

  return (
    <Ut2BlockLayout stepCount={1} step={0} title={fillUt2Copy(ut2Copy.checklistTitle, {'활동': role.activityName})}>
      <ChecklistItems base={base} extras={extras} checked={checked} roleId={role.id} onToggle={toggle} />
    </Ut2BlockLayout>
  )
}
