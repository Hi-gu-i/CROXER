// CROXER 2차 UT 행동 기록: Microsoft Clarity(무료)로 클릭 히트맵·세션 녹화를 모은다.
// - 프로젝트 ID는 환경 변수 VITE_CLARITY_PROJECT_ID로 받는다. 값이 없으면 아무것도 불러오지 않는다.
// - 2차 참가자 화면에서만 켠다. 1차 화면(?ut=1), 팀 검토(?review=1), 개발용 미리보기(data-ut2-storage="memory"),
//   기록 끄기(?track=0)에서는 켜지 않는다.
// - 참가자가 지금 있는 화면(진행 위치)을 Clarity 태그로 붙여, 대시보드에서 화면·액션별로 녹화와 히트맵을 거를 수 있게 한다.
// - 참가자 번호는 주소의 ?pid=(예: P03)로만 받는다. 이름·연락처 같은 개인정보는 보내지 않는다.
// 설정 방법과 대시보드 보는 법은 docs/dev-guide.md '2차 UT 행동 기록(Clarity)'에 있다.

import type { Ut2Position } from './ut2Types'

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] }

declare global {
  interface Window {
    clarity?: ClarityFn
  }
}

const projectId = (import.meta.env.VITE_CLARITY_PROJECT_ID as string | undefined)?.trim() || null

/** 주소의 참가자 번호. 영문·숫자·-·_ 20자까지만 받는다(이름 같은 값이 들어가지 않게) */
function readParticipantId(params: URLSearchParams): string | null {
  const pid = params.get('pid')?.trim() ?? ''
  return /^[A-Za-z0-9_-]{1,20}$/.test(pid) ? pid : null
}

function shouldTrack(): boolean {
  if (typeof window === 'undefined' || !projectId) return false
  if (!/^[A-Za-z0-9]+$/.test(projectId)) return false
  if (document.documentElement.dataset.ut2Storage === 'memory') return false
  const params = new URLSearchParams(window.location.search)
  if (params.get('ut') === '1') return false
  if (params.get('review') === '1') return false
  if (params.get('track') === '0') return false
  return true
}

function loadClarity(id: string) {
  if (window.clarity) return
  // Clarity 공식 설치 코드와 같은 동작: 스크립트가 오기 전 호출은 큐에 쌓았다가 로드 후 처리된다
  const queued: ClarityFn = (...args: unknown[]) => {
    ;(queued.q ??= []).push(args)
  }
  window.clarity = queued
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(id)}`
  document.head.appendChild(script)
}

/** 진행 위치 → 태그 값. 예: onboarding:roleA, schedule, action:reschedule, transition:choose, finished */
export function describeUt2Position(position: Ut2Position): { screen: string; action: string | null; role: string | null } {
  switch (position.screen) {
    case 'onboarding':
      return { screen: `onboarding:${position.step}`, action: null, role: null }
    case 'action':
    case 'transition': {
      const cardId = position.screen === 'action' ? position.cardId : position.finishedCardId
      const [role, action] = cardId.split(':')
      return { screen: `${position.screen}:${action}`, action: action ?? null, role: role ?? null }
    }
    default:
      return { screen: position.screen, action: null, role: null }
  }
}

let started = false

/** Clarity에 태그를 붙인다. 기록이 꺼져 있으면 아무 일도 하지 않는다. 리포트 A/B 시안 표시 등에 쓴다 */
export function tagUt2Analytics(key: string, value: string) {
  if (!started) return
  window.clarity?.('set', key, value)
}

/** Clarity 사용자 이벤트(대시보드의 Smart events·필터에 쓰임). 기록이 꺼져 있으면 아무 일도 하지 않는다 */
export function trackUt2Event(name: string) {
  if (!started) return
  window.clarity?.('event', name)
}

interface StartOptions {
  getPosition: () => Ut2Position
  /** 세션이 바뀔 때마다 부른다. ut2Store의 subscribeUt2Session을 넘긴다 */
  subscribe: (listener: () => void) => unknown
}

/** ut2Store가 한 번 부른다. 조건이 맞을 때만 Clarity를 불러오고 진행 위치가 바뀔 때마다 태그·이벤트를 남긴다 */
export function startUt2Analytics({ getPosition, subscribe }: StartOptions) {
  if (started || !shouldTrack() || !projectId) return
  started = true
  loadClarity(projectId)

  const params = new URLSearchParams(window.location.search)
  const pid = readParticipantId(params)
  if (pid) {
    window.clarity?.('identify', pid)
    window.clarity?.('set', 'pid', pid)
  }
  window.clarity?.('set', 'ut', '2')

  let lastScreen = ''
  const report = () => {
    const { screen, action, role } = describeUt2Position(getPosition())
    if (screen === lastScreen) return
    lastScreen = screen
    window.clarity?.('set', 'screen', screen)
    if (action) window.clarity?.('set', 'action', action)
    if (role) window.clarity?.('set', 'role', role)
    window.clarity?.('event', `screen:${screen}`)
  }
  report()
  subscribe(report)
}
