// 저장된 위치를 보고 화면을 고르는 앱 연결(민선)을 흉내 낸다. 휴대폰 크기(375×812) 안에 그린다.
import { useEffect, useState } from 'react'
import { getUt2Position } from '../../../data/ut2Store'
import { useUt2Session } from '../../../data/useUt2Session'
import { Ut2ArrangePage } from '../Ut2ArrangePage'
import { Ut2SchedulePage } from '../Ut2SchedulePage'
import { seedUt2Preview, type PreviewSample } from './previewSeed'
import styles from './ut2-schedule-preview.module.css'

const sampleFromUrl = (): PreviewSample => (new URLSearchParams(window.location.search).get('sample') === 'long' ? 'long' : 'basic')

export function Ut2SchedulePreview() {
  useUt2Session()
  const [sample] = useState(sampleFromUrl)
  useEffect(() => seedUt2Preview(sample), [sample])
  const position = getUt2Position()

  /** 메모리에만 저장하므로 페이지를 다시 열면 처음부터 시작한다 */
  function restart(next: PreviewSample) {
    const search = next === 'long' ? '?sample=long' : ''
    if (window.location.search === search) window.location.reload()
    else window.location.search = search
  }

  return (
    <main className={styles.page}>
      <div className={styles.tools}>
        <strong>2차 일정 화면 미리보기</strong>
        <span>지금 위치: {position.screen === 'action' ? `액션 화면 (${position.cardId})` : position.screen}</span>
        <button type="button" onClick={() => restart('basic')}>
          처음부터 · 기본 예시
        </button>
        <button type="button" onClick={() => restart('long')}>
          처음부터 · 긴 값 예시
        </button>
      </div>
      <div className={styles.phone}>
        {position.screen === 'schedule' && <Ut2SchedulePage />}
        {position.screen === 'arrange' && <Ut2ArrangePage />}
        {position.screen === 'action' && (
          <p className={styles.placeholder}>
            첫 액션 화면으로 넘어갔어요({position.cardId}).
            <br />
            액션 화면 틀은 민선 님이 만들어요.
          </p>
        )}
        {position.screen === 'onboarding' && <p className={styles.placeholder}>예시 값을 넣는 중…</p>}
      </div>
    </main>
  )
}
