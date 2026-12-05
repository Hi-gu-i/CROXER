import { Ut2TaskIntro } from '../ut2-action/Ut2TaskIntro'
import { useState } from 'react'
import { getUt2BlockInput, getUt2Cards, getUt2Position, getUt2Progress, getUt2Role, getUt2TimeOfRole } from '../../data/ut2Store'
import { UT2_ACTIONS, type Ut2ActionKind, type Ut2RoleId } from '../../data/ut2Types'
import { ResImgCalendar, ResImgCard, ResImgSend, ResImgWrite } from '../../res-img'
import { HomeActivityTabs, HomeFeaturedCard, HomeHeader, HomeListCard, HomeOverview, type HomeTab } from './HomeParts'
import styles from './home-screen.module.css'
import ut from './ut2-home.module.css'

const actionLabel = (action: Ut2ActionKind) => UT2_ACTIONS.find(item => item.id === action)?.label ?? action
const toneOf = (id: Ut2RoleId) => id === 'role-a' ? 'yellow' : 'violet'
const art = { reschedule: ResImgCalendar, choose: ResImgCard, notify: ResImgSend, checklist: ResImgWrite }

export function Ut2Home({ onResume, onOpenReport, firstStart = false, taskIntro = false, onCloseIntro }: {
  onResume: () => void; onOpenReport: () => void; firstStart?: boolean; taskIntro?: boolean; onCloseIntro?: () => void
}) {
  const [tab, setTab] = useState<HomeTab>('waiting')
  const position = getUt2Position()
  const progress = getUt2Progress()
  const next = progress.nextCardId ? getUt2BlockInput(progress.nextCardId) : null
  const finished = position.screen === 'finished'
  const active = position.screen === 'action' && !firstStart
  const other = getUt2Cards().filter(card => card.id !== next?.card.id)
  const waiting = other.filter(card => card.status === 'waiting')
  const running = other.filter(card => card.status === 'in_progress')
  const listed = tab === 'waiting' ? waiting : running
  const Illustration = next ? art[next.card.action] : ResImgCard
  const changed = next?.carryOvers.find(item => item.action === 'reschedule')
  const chosen = next?.carryOvers.find(item => item.action === 'choose')
  const time = changed?.toLabel ?? (next ? getUt2TimeOfRole(next.role) : '')
  const context = [time, chosen?.placeName].filter(Boolean).join(' · ')

  return <section className={styles.page} aria-label="CROXER 홈">
    <div inert={taskIntro || undefined}><HomeHeader brandClassName={ut.brand} /></div>
    <div className={`${ut.hero} ${taskIntro ? ut.spotlight : ''}`} inert={taskIntro || undefined}>
      <HomeFeaturedCard
        className={ut.featured}
        roleLabel={next?.role.name ?? '오늘의 활동'}
        tone={next ? toneOf(next.role.id) : 'neutral'}
        time={context || '오늘'}
        name={finished ? '오늘의 활동을 마쳤어요' : next?.role.activityName ?? '오늘의 일정'}
        summary={finished ? '오늘 고른 액션을 모두 끝냈어요.' : firstStart ? '정한 순서대로 첫 액션을 시작해요.' : '멈춘 곳에서 그대로 이어갈 수 있어요.'}
        illustration={<Illustration size={72} className={styles.illustration} />}
        overview={<HomeOverview
          rows={next ? [actionLabel(next.card.action), active ? '진행 중인 액션' : '다음 액션'] : ['오늘의 액션']}
          count={progress.total ? `${progress.doneCount}/${progress.total}` : undefined}
        />}
        onOpen={taskIntro ? undefined : finished ? onOpenReport : onResume}
        cta={finished ? '리포트 보기' : firstStart ? '시작하기' : '이어서 하기'}
      />
    </div>
    {taskIntro && onCloseIntro && <Ut2TaskIntro onClose={onCloseIntro} />}
    <svg className={ut.wave} viewBox="0 0 360 44" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 40C77 38 108 2 180 2s103 36 180 38" vectorEffect="non-scaling-stroke" />
    </svg>
    <section className={styles.section} aria-label="다른 액션" inert={taskIntro || undefined}>
      <HomeActivityTabs waiting={waiting.length} running={running.length} selected={tab} onSelect={setTab} />
      <ul className={styles.list}>
        {listed.length === 0 && <li className={styles.empty}>이 상태의 다른 액션이 없어요.</li>}
        {listed.map(card => {
          const role = getUt2Role(card.roleId)
          if (!role) return null
          return <li key={card.id}><HomeListCard
            roleLabel={role.name} tone={toneOf(role.id)} time={`오늘 ${getUt2TimeOfRole(role)}`}
            title={role.activityName} summary={actionLabel(card.action)}
          /></li>
        })}
      </ul>
    </section>
  </section>
}
