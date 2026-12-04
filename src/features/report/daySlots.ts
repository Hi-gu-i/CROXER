import { percent } from './chartTheme'
import { topic } from './reportContext'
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
      return `오늘 할 일 ${t.total}개 중 ${t.done}개(${percent(t.done, t.total)}%) 끝냈어요 · 못 함 ${t.missed}${t.locked ? ` · 잠금 ${t.locked}` : ''}`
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
    title: '집중 시간대',
    content: (ctx) => {
      const { peak } = focusOf(ctx)
      return `${peak.start}–${peak.start + 2}시에 시작한 일은 7번 중 6번(${peak.value}%) 끝냈어요`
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
    title: '부하 회복',
    content: () =>
      `오늘은 평소의 ${Math.round((LOAD.todayHours / LOAD.usualHours) * 10) / 10}배 바빴어요 · 바쁜 날 다음 날은 완료율이 ${LOAD.nextDayUsual - LOAD.nextDayAfterBusy}%p 낮았어요`,
    questionCard: 'D-Q4',
    question: () => '오늘 에너지, 몇 칸 남았어요? 적게 남았으면 내일 오전을 가볍게 바꿔 둘게요.',
    choices: () => ['1칸', '2칸', '3칸', '4칸', '5칸'],
    a: { source: 'D-03-1', kind: '부하 바', Graph: LoadBars },
    b: { source: 'D-03-2', kind: '내일 오전 전후 블록', Graph: LoadBlocks },
  },
  {
    id: 'D-05',
    report: 'day',
    title: '작업 단위 선호',
    content: (ctx) =>
      `${topic(ctx.acts[1])} 나눠서 한 날 ${percent(UNIT.split.done, UNIT.split.tries)}% 끝냈어요 (90분 한 번은 ${percent(UNIT.long.done, UNIT.long.tries)}%)`,
    questionCard: null,
    question: (ctx) => `${ctx.acts[1]} 90분, 45분 두 번으로 나눌까요?`,
    choices: () => ['두 번으로 나누기', '그대로 90분', '안 하기'],
    a: { source: 'G-05-a', kind: '비교 막대', Graph: UnitBars },
    b: { source: 'D-05-1', kind: '쪼개기 그림', Graph: UnitSplit },
  },
]
