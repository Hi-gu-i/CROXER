// 바꾸기 블록 문구. 확정 전(시안에서 임시로 정한 문구 포함)이며, 문구가 정해지면 이 파일만 고친다.
import { withJosa } from '../shared/josa'

export const rescheduleCopy = {
  alertTitle: (reason: string, activityName: string) =>
    `${withJosa(reason, '(이)라')} ${withJosa(activityName, '을/를')} 옮길까요?`,
  decisionLabel: '옮길지',
  move: '옮기기',
  keep: '그대로 두기',
  optionsTitle: '언제로 옮길까요?',
  optionsLabel: '옮길 시간',
  confirmTitle: '이렇게 바꿀까요?',
  before: '지금',
  after: '바뀐 뒤',
  confirmSentence: (activityName: string, toLabel: string) =>
    `${withJosa(activityName, '을/를')} ${withJosa(toLabel, '(으)로')} 바꿀게요`,
  movedSummary: (fromTime: string, toLabel: string) => `${fromTime} → ${toLabel}`,
  keptSummary: (fromTime: string) => `${fromTime} 그대로`,
  next: '다음',
  confirm: '확인',
}
