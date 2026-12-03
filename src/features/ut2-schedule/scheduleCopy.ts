// 오늘의 일정·일정 조정 문구. 확정 전이며, 문구가 정해지면 이 파일만 고친다.
import { UT2_CHECKLIST_TIMINGS, UT2_CHOOSE_PRIORITIES, type Ut2ActionCondition } from '../../data/ut2Types'

/** 카드 설명 줄. 액션과 온보딩에서 고른 조건을 한 줄로 보여 준다 */
function actionLine(condition: Ut2ActionCondition): string {
  switch (condition.action) {
    case 'reschedule':
      return `${condition.reason} · 일정 바꾸기`
    case 'choose':
      return `${UT2_CHOOSE_PRIORITIES.find((item) => item.id === condition.priority)?.label ?? ''} 우선 · 장소 고르기`
    case 'notify':
      return `${condition.recipientKind === 'companion' ? `${condition.recipient}님` : condition.recipient}께 알리기`
    case 'checklist':
      return `${UT2_CHECKLIST_TIMINGS.find((item) => item.id === condition.timing)?.label ?? ''} · 준비물 챙기기`
  }
}

export const scheduleCopy = {
  scheduleTitle: '오늘의 일정',
  scheduleDescription: '두 역할의 오늘 할 일 네 가지예요.',
  toArrange: '순서 정하기',
  arrangeTitle: '일정 조정',
  arrangeDescription: '카드를 끌어서 할 순서를 정하세요. 역할이 섞여도 괜찮아요.',
  start: '이 순서로 시작',
  handleLabel: (title: string) => `${title} 순서 옮기기. 위아래 화살표 키로도 옮길 수 있어요`,
  listLabel: '오늘 할 일',
  actionLine,
}
