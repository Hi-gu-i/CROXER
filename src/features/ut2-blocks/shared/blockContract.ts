// 액션 화면 틀(민선)과 핵심 블록(지유·민선)이 주고받는 약속
// 틀은 헤더·진행 표시·맥락 줄·하단 주 버튼을 그리고, 블록은 그 사이 가운데 영역만 그린다.
// 하단 버튼은 틀이 그리지만 문구와 활성 여부, 눌렀을 때 할 일은 블록이 정해서 onFooterChange로 알린다.

import type { Ut2BlockInput } from '../../../data/ut2Types'

/** 틀 하단 버튼에 보여줄 값 */
export interface Ut2BlockFooter {
  /** 버튼 문구. 예: 다음, 확인, 보내기 */
  label: string
  isEnabled: boolean
  /** 버튼을 누르면 틀이 부른다 */
  onPress: () => void
}

/**
 * 모든 핵심 블록 컴포넌트가 받는 값.
 * 틀은 카드가 바뀔 때 블록을 새로 그리도록 key에 카드 ID를 넣는다. 예: <RescheduleBlock key={card.id} ... />
 */
export interface Ut2BlockProps {
  /** getUt2BlockInput(카드 ID)의 값 */
  input: Ut2BlockInput
  /** 하단 버튼 값이 바뀔 때마다 블록이 부른다. 틀은 useState의 set 함수처럼 바뀌지 않는 함수를 넘긴다 */
  onFooterChange: (footer: Ut2BlockFooter) => void
}
