// 미리보기용 예시 온보딩 값. 저장 함수로 넣으므로 실제 흐름과 같은 검증을 거친다.
import {
  UT2_STORAGE_KEY,
  getUt2Cards,
  saveUt2Actions,
  saveUt2Conditions,
  saveUt2Position,
  saveUt2Role,
} from '../../../data/ut2Store'

export type PreviewSample = 'basic' | 'long'

export function seedUt2Preview(sample: PreviewSample) {
  if (getUt2Cards().length > 0) return
  const isLong = sample === 'long'
  saveUt2Role({
    id: 'role-a',
    name: isLong ? '주말아침동네러닝' : '수영',
    kind: 'exercise',
    activityName: isLong ? '토요일 아침 한강러닝 모임준비' : '아침 수영 강습',
    timeSlot: 'morning',
    companionName: null,
  })
  saveUt2Role({ id: 'role-b', name: '밴드', kind: 'hobby', activityName: '주말 합주', timeSlot: 'evening', companionName: '지수' })
  saveUt2Actions('role-a', ['reschedule', 'notify'])
  saveUt2Actions('role-b', ['choose', 'checklist'])
  saveUt2Conditions({
    'role-a:reschedule': { action: 'reschedule', reason: isLong ? '다른 일정과 겹침' : '정기 휴관' },
    'role-a:notify': { action: 'notify', recipient: isLong ? '함께 운동하는 분' : '강사님', recipientKind: 'counterpart' },
    'role-b:choose': { action: 'choose', priority: 'near' },
    'role-b:checklist': { action: 'checklist', timing: 'firstVisit' },
  })
  saveUt2Position({ screen: 'schedule' })
}

/** 미리보기에서 처음부터 다시 볼 때만 쓴다. 2차 앱에는 진행자 초기화가 없다 */
export function clearUt2Preview() {
  window.localStorage.removeItem(UT2_STORAGE_KEY)
}
