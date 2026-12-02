import { useSyncExternalStore } from 'react'
import { getUt2Session, subscribeUt2Session } from './ut2Store'

/**
 * 2차 화면에서 세션 변경을 따라 다시 그리기 위한 훅.
 * 컴포넌트 맨 위에서 useUt2Session()을 부르고, 값은 ut2Store.ts의 조회 함수로 읽는다.
 *
 * useUt2Session()
 * const cards = getUt2Cards()
 */
export function useUt2Session() {
  return useSyncExternalStore(subscribeUt2Session, getUt2Session)
}
