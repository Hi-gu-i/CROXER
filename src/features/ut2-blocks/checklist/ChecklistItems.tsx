import type { Ut2RoleId } from '../../../data/ut2Types'
import { Ut2CheckList, Ut2CheckRow, Ut2ListCaption } from '../shared/BlockParts'

interface ChecklistItemsProps {
  base: readonly string[]
  extras: readonly string[]
  checked: ReadonlySet<number>
  roleId: Ut2RoleId
  onToggle: (index: number) => void
}

/** 챙기기 전용 조합: 기본·추가 준비물, 진행 개수. 개별 체크 행은 공용 부품을 그대로 쓴다. */
export function ChecklistItems({ base, extras, checked, roleId, onToggle }: ChecklistItemsProps) {
  function renderGroup(items: readonly string[], offset: number, label: string, isExtra: boolean) {
    return <Ut2CheckList label={label}>
      {items.map((item, i) => {
        const index = offset + i
        return <Ut2CheckRow key={index} label={item} roleId={roleId} isChecked={checked.has(index)}
          isExtra={isExtra} onToggle={() => onToggle(index)} />
      })}
    </Ut2CheckList>
  }

  return <>
    <div role="status" aria-live="polite">
      <Ut2ListCaption>{checked.size}/{base.length + extras.length}개 챙김</Ut2ListCaption>
    </div>
    {renderGroup(base, 0, '기본 준비물', false)}
    {extras.length > 0 && <>
      <Ut2ListCaption isStrong>첫 방문에 추가로 챙길 것</Ut2ListCaption>
      {renderGroup(extras, base.length, '첫 방문에 추가로 챙길 것', true)}
    </>}
  </>
}
