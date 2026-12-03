// 갤러리에서 블록을 그릴 때 쓰는 예시 값. 시트의 예시(수영·밴드)와 긴 값을 그대로 쓴다.
import type {
  Ut2ActionCondition,
  Ut2BlockDraft,
  Ut2BlockInput,
  Ut2CarryOver,
  Ut2RoleProfile,
} from '../../../data/ut2Types'

export const swimRole: Ut2RoleProfile = {
  id: 'role-a',
  name: '수영',
  kind: 'exercise',
  activityName: '아침 수영 강습',
  timeSlot: 'morning',
  companionName: null,
  actions: ['reschedule', 'notify'],
}

export const bandRole: Ut2RoleProfile = {
  id: 'role-b',
  name: '밴드',
  kind: 'hobby',
  activityName: '주말 합주',
  timeSlot: 'evening',
  companionName: '지수',
  actions: ['choose', 'checklist'],
}

export const longRole: Ut2RoleProfile = {
  id: 'role-a',
  name: '주말아침동네러닝',
  kind: 'exercise',
  activityName: '토요일 아침 한강 러닝 모임 준비',
  timeSlot: 'morning',
  companionName: null,
  actions: ['reschedule', 'choose'],
}

export function makeInput(
  role: Ut2RoleProfile,
  condition: Ut2ActionCondition,
  resume: { step: number; draft: Ut2BlockDraft } | null,
  carryOvers: Ut2CarryOver[] = [],
): Ut2BlockInput {
  return {
    card: { id: `${role.id}:${condition.action}`, roleId: role.id, action: condition.action, condition, status: 'in_progress', position: 1 },
    role,
    carryOvers,
    resume,
  }
}
