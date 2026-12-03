// 고르기 블록 문구. 확정 전(시안에서 임시로 정한 문구 포함)이며, 문구가 정해지면 이 파일만 고친다.
// 추천은 참가자가 고른 우선순위로 계산한 것이다. AI 표현을 쓰지 않는다.
import type { Ut2ChoosePriority } from '../../../data/ut2Types'
import { withJosa } from '../shared/josa'

const PRIORITY_PHRASE: Record<Ut2ChoosePriority, string> = {
  near: '가까운 곳을',
  roomy: '여유 있는 곳을',
  cheap: '비용이 적은 곳을',
}

export const chooseCopy = {
  compareTitle: (activityName: string, placeWord: string) => `${activityName} ${withJosa(placeWord, '을/를')} 골라 주세요`,
  listLabel: '후보',
  recommend: (priority: Ut2ChoosePriority, placeName: string) =>
    `${PRIORITY_PHRASE[priority]} 원하셔서 ${withJosa(placeName, '을/를')} 추천해요`,
  distance: '거리',
  roomy: '여유',
  cost: '비용',
  confirmTitle: (placeName: string) => `${withJosa(placeName, '(으)로')} 정했어요`,
  next: '다음',
  confirm: '확인',
}
