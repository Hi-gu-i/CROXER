// CROXER 2차 UT 역할 사전 (초안)
// 역할 사전 파일의 형식·위치·최종 반영자는 아직 정하지 않았다(협업 가이드 '아직 정할 것').
// 정해질 때까지 저장 함수가 쓸 수 있게 엑셀 초안의 작성 예시 두 줄과 종류 기본값만 넣어 둔다.
// 화면은 이 파일을 직접 읽지 않고 ut2Store.ts의 조회 함수(getUt2RoleWords 등)를 쓴다.

import type { Ut2RoleDictionaryEntry, Ut2RoleKind } from './ut2Types'

/** 사전에 없는 역할이 들어오면 참가자가 고른 종류의 단어를 쓴다. 활동 이름은 역할 이름을 그대로 제안한다 */
export type Ut2KindDefaults = Omit<Ut2RoleDictionaryEntry, 'id' | 'name' | 'aliases' | 'kind' | 'activityName'>

/** 엑셀 '역할 사전' 시트의 작성 예시. 검토 전 초안이다 */
export const UT2_ROLE_DICTIONARY: readonly Ut2RoleDictionaryEntry[] = [
  {
    id: 'role-swim',
    name: '수영',
    aliases: ['수영강습', '자유수영', '수영장', 'swim'],
    kind: 'exercise',
    activityName: '아침 수영 강습',
    placeWord: '수영장',
    placeExample: '구민체육센터 수영장',
    counterpart: '강사님',
    reasons: ['정기 휴관', '컨디션', '강습 시간 변경'],
    items: ['수경', '수모', '수건', '회원카드'],
    firstVisitItems: ['수영복', '세면도구'],
  },
  {
    id: 'role-band',
    name: '밴드',
    aliases: ['합주', '밴드 연습', '공연 준비'],
    kind: 'hobby',
    activityName: '주말 합주',
    placeWord: '합주실',
    placeExample: '홍대 합주실',
    counterpart: '멤버',
    reasons: ['멤버 일정 겹침', '합주실 예약 실패', '공연 일정 변경'],
    items: ['악기', '이어폰', '악보', '튜너'],
    firstVisitItems: ['케이블', '예약 확인 문자'],
  },
]

/** 엑셀 '종류 기본값' 시트. 검토 전 초안이다 */
export const UT2_KIND_DEFAULTS: Record<Ut2RoleKind, Ut2KindDefaults> = {
  exercise: {
    placeWord: '운동 장소',
    placeExample: '운동하는 곳',
    counterpart: '함께 운동하는 분',
    reasons: ['날씨', '컨디션 난조', '다른 일정과 겹침'],
    items: ['운동복', '물병', '수건', '운동화'],
    firstVisitItems: ['신분증', '회원 정보'],
  },
  hobby: {
    placeWord: '작업 공간',
    placeExample: '작업하는 곳',
    counterpart: '함께하는 분',
    reasons: ['다른 일정과 겹침', '장소 사정', '준비 부족'],
    items: ['필요한 도구', '재료', '기록할 노트', '충전기'],
    firstVisitItems: ['장소 위치', '연락처'],
  },
  study: {
    placeWord: '공부 장소',
    placeExample: '스터디 카페',
    counterpart: '스터디원',
    reasons: ['시험 일정 변경', '다른 일정과 겹침', '컨디션 난조'],
    items: ['교재', '필기구', '노트북', '충전기'],
    firstVisitItems: ['이용권', '자리 예약 확인'],
  },
  work: {
    placeWord: '모임 장소',
    placeExample: '약속 장소',
    counterpart: '팀원',
    reasons: ['다른 일정과 겹침', '참석 인원 부족', '장소 사정'],
    items: ['자료', '노트북', '명함', '충전기'],
    firstVisitItems: ['위치 확인', '담당자 연락처'],
  },
}
