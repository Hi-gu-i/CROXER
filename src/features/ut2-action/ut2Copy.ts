// CROXER 2차 UT 역할 사전의 '문장 틀' 시트. 호칭 조사와 변경 사유가 없는 경우만 로컬에서 보정한다.
import { withJosa, type Ut2Josa } from '../ut2-blocks/shared/josa'
export const ut2Copy = {
  notifyChangePolite: '{받는 사람}{사유}{활동}을/를 {새 시간}(으)로 옮겼어요.',
  notifyChangeShort: '{활동} {새 시간}(으)로 변경됐어요.',
  notifyPlacePolite: '{받는 사람}{활동}은/는 {고른 장소}에서 하기로 했어요.',
  notifyPlaceShort: '{활동} 장소는 {고른 장소}(이)예요.',
  notifyDefaultPolite: '{받는 사람}{활동}은/는 {시각}에 시작해요.',
  notifyDefaultShort: '{활동} {시각} 시작이에요.',
  checklistTitle: '{활동} 준비물을 챙겨요',
  checklistNext: '다음',
  transitionKeep: '다음은 {다음 할 일}',
  transitionSwitch: '{다음 역할}(으)로 넘어갈까요?',
}

export function fillUt2Copy(template: string, values: Record<string, string>) {
  return template.replace(/\{([^}]+)\}(을\/를|은\/는|이\/가|\(으\)로|\(이\)라|\(이\)예요)?/g, (_match, key: string, form?: string) => {
    const value = values[key] ?? ''
    if (!value || !form) return value
    if (form === '(이)예요') return value + (withJosa(value, '이/가') === `${value}이` ? '이에요' : '예요')
    return withJosa(value, form as Ut2Josa)
  })
}
