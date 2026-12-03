// 핵심 블록이 같이 쓰는 상태 도구
// - useUt2BlockProgress: 단계와 중간 선택. 바뀔 때마다 저장해서 홈에 갔다 와도 그대로 복원된다
// - useUt2BlockFooter: 틀 하단 버튼의 문구·활성 여부·누를 때 할 일을 틀에 알린다

import { useCallback, useEffect, useRef, useState } from 'react'
import { saveUt2BlockProgress } from '../../../data/ut2Store'
import { getUt2InitialBlockDraft, type Ut2BlockInput, type Ut2BlockProgress } from '../../../data/ut2Types'
import type { Ut2BlockFooter } from './blockContract'

/**
 * 블록의 단계와 중간 선택. 처음 들어오면 0단계와 액션별 처음 값, 이어서 하면 저장된 값으로 시작한다.
 * update로 바꾸면 화면이 다시 그려지고 saveUt2BlockProgress로 저장된다.
 */
export function useUt2BlockProgress(input: Ut2BlockInput) {
  const cardId = input.card.id
  const [progress, setProgress] = useState<Ut2BlockProgress>(
    () => input.resume ?? { step: 0, draft: getUt2InitialBlockDraft(input.card.action) },
  )
  const update = useCallback(
    (next: Ut2BlockProgress) => {
      setProgress(next)
      saveUt2BlockProgress(cardId, next)
    },
    [cardId],
  )
  return [progress, update] as const
}

/**
 * 틀 하단 버튼 값을 알린다. 문구나 활성 여부가 바뀔 때만 다시 알리고,
 * 누를 때 할 일은 늘 가장 최근 것을 부른다(선택이 바뀔 때마다 다시 알리지 않아도 된다).
 */
export function useUt2BlockFooter(
  onFooterChange: (footer: Ut2BlockFooter) => void,
  label: string,
  isEnabled: boolean,
  onPress: () => void,
) {
  const pressRef = useRef(onPress)
  useEffect(() => {
    pressRef.current = onPress
  })
  useEffect(() => {
    onFooterChange({ label, isEnabled, onPress: () => pressRef.current() })
  }, [onFooterChange, label, isEnabled])
}
