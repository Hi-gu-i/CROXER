import { percent } from './chartTheme'
import { object } from './reportContext'
import type { ReportSlot } from './reportSlotTypes'
import { todayOf, focusOf, LOAD, UNIT } from './dayData'
import { TodayRings, TodayBar, FocusBars, FocusClock, LoadBars, LoadBlocks, UnitBars, UnitSplit } from './DayGraphs'

export const DAY_SLOTS: ReportSlot[] = [
  {
    id: 'D-00',
    report: 'day',
    title: '오늘 요약',
    content: (ctx) => {
      const t = todayOf(ctx)
      // 리포트는 보통 다 마친 뒤 열어서, 못 한 일이 없으면 '0개는 못 했어요' 대신 다 끝냈다고 말한다
      if (t.missed === 0) return `오늘 할 일 ${t.total}개를 모두 끝냈어요`
      return `오늘 할 일 ${t.total}개 중 ${t.done}개(${percent(t.done, t.total)}%)를 끝냈고, ${t.missed}개는 못 했어요`
    },
    questionCard: 'D-Q1',
    question: (ctx) =>
      todayOf(ctx).missed > 0
        ? `못 한 ${ctx.acts[1]}, 내일 ${(ctx.roles[1] ?? ctx.roles[0]).time ?? '21:00'}에 다시 할까요?`
        : '오늘 정한 순서가 잘 맞았나요? 내일도 같은 순서로 할까요?',
    choices: (ctx) => (todayOf(ctx).missed > 0 ? ['다시 하기', '다른 시간', '안 하기'] : ['같은 순서로', '바꿀래요']),
    a: { source: 'D-00-2', kind: '겹 링', Graph: TodayRings },
    b: { source: 'D-00-3', kind: '가로 막대', Graph: TodayBar },
  },
  {
    id: 'D-01',
    report: 'day',
    title: '일이 가장 잘 끝나는 시간',
    content: (ctx) => {
      const { peak } = focusOf(ctx)
      return `${peak.start}–${peak.start + 2}시에 시작한 일을 가장 잘 끝냈어요(7번 중 6번, ${peak.value}%)`
    },
    questionCard: 'D-Q1',
    // 2차는 내가 고른 시각이 가장 잘 끝나는 구간이라, 옮기기 대신 그 시각을 지킬지 묻는다
    question: (ctx) => {
      const { peak, own } = focusOf(ctx)
      return own ? `${ctx.acts[1]}, 내일도 ${peak.start}–${peak.start + 2}시에 할까요?` : `${ctx.acts[1]}, 내일 ${peak.start}:00으로 옮길까요?`
    },
    choices: (ctx) => (focusOf(ctx).own ? ['그대로', '다른 시간', '안 하기'] : ['옮기기', '다른 시간', '안 하기']),
    a: { source: 'G-01-a', kind: '막대', Graph: FocusBars },
    b: { source: 'G-01-b', kind: '원형 시계', Graph: FocusClock },
  },
  {
    id: 'D-03',
    report: 'day',
    title: '바쁜 날 다음 날',
    content: () =>
      `오늘은 평소(${LOAD.usualHours}시간)보다 많은 ${LOAD.todayHours}시간을 계획했어요. 이렇게 바쁜 날 다음 날에는 할 일을 끝낸 비율이 ${LOAD.nextDayUsual}%에서 ${LOAD.nextDayAfterBusy}%로 떨어졌어요`,
    questionCard: 'D-Q4',
    question: () => '지금 힘이 얼마나 남았나요? 5칸 중에 골라 주세요. 적게 남았으면 내일 오전 일정을 가볍게 바꿔 둘게요.',
    choices: () => ['1칸', '2칸', '3칸', '4칸', '5칸'],
    a: { source: 'D-03-1', kind: '부하 바', Graph: LoadBars },
    b: { source: 'D-03-2', kind: '내일 오전 전후 블록', Graph: LoadBlocks },
  },
  {
    id: 'D-05',
    report: 'day',
    title: '한 번에 할까, 나눠서 할까',
    content: (ctx) =>
      `${object(ctx.acts[1])} 45분씩 두 번으로 나눴을 때는 ${UNIT.split.tries}번 중 ${UNIT.split.done}번 끝냈고, 90분을 한 번에 하려던 때는 ${UNIT.long.tries}번 중 ${UNIT.long.done}번만 끝냈어요`,
    questionCard: null,
    question: (ctx) => `다음에는 ${ctx.acts[1]} 90분을 45분씩 두 번으로 나눠 볼까요?`,
    choices: () => ['두 번으로 나누기', '그대로 90분', '안 하기'],
    a: { source: 'G-05-a', kind: '비교 막대', Graph: UnitBars },
    b: { source: 'D-05-1', kind: '쪼개기 그림', Graph: UnitSplit },
  },
]
