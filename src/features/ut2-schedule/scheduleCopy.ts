// 오늘의 일정 문구. 확정 전이며, 문구가 정해지면 이 파일만 고친다.
import { UT2_CHECKLIST_TIMINGS, UT2_CHOOSE_PRIORITIES, type Ut2ActionCondition } from '../../data/ut2Types'

/** 카드 설명 줄. 액션과 온보딩에서 고른 조건을 한 줄로 보여 준다 */
function actionLine(condition: Ut2ActionCondition): string {
  switch (condition.action) {
    case 'reschedule':
      return `${condition.reason} · 일정 바꾸기`
    case 'choose':
      return `${UT2_CHOOSE_PRIORITIES.find((item) => item.id === condition.priority)?.label ?? ''} 우선 · 장소 고르기`
    case 'notify':
      // 참가자가 적은 이름(가족·친구 별명 포함)과 사전의 호칭은 적힌 그대로 쓴다. 님을 덧붙이면 '엄마님', '선생님님'이 된다
      return `${condition.recipient}께 알리기`
    case 'checklist':
      return `${UT2_CHECKLIST_TIMINGS.find((item) => item.id === condition.timing)?.label ?? ''} · 준비물 챙기기`
  }
}

export const scheduleCopy = {
  title: '오늘의 일정',
  description: '카드를 끌어서 할 순서를 정하세요. 역할이 섞여도 괜찮아요.',
  start: '이 순서로 시작',
  handleLabel: (title: string) => `${title} 순서 옮기기. 위아래 화살표 키로도 옮길 수 있어요`,
  listLabel: '오늘 할 일',
  actionLine,
}
