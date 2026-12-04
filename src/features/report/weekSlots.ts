import { minutesLabel, percent } from './chartTheme'
import { object, subject, topic } from './reportContext'
import type { ReportSlot } from './reportSlotTypes'
import { WEEK_AVG, LOW_DAYS, THIS_WEEK, LAST_WEEK, EDIT_PLAN, EDIT_ACTUAL, EDIT_RATIO, DELAY_TOTAL, CHAIN, RAIN, SUN_AVG, RAIN_AVG } from './weekData'
import { WeekRings, WeekBars, DayBars, DayCircles, RepeatHeatmap, RepeatPetals, DurationBars, DurationArea, DelayDonut, DelayChain, WeatherBars, WeatherCalendar } from './WeekGraphs'

/** 끝낸 비율이 낮았던 요일. 문장마다 같은 말을 쓴다(예: 목요일과 토요일) */
const LOW_DAYS_NAME = LOW_DAYS.map((d) => `${d.day}요일`).join('과 ')

export const WEEK_SLOTS: ReportSlot[] = [
  {
    id: 'W-00',
    report: 'week',
    title: '한 주 요약',
    content: () =>
      `이번 주 할 일 ${THIS_WEEK.total}개 중 ${THIS_WEEK.done}개(${percent(THIS_WEEK.done, THIS_WEEK.total)}%)를 끝냈어요. 지난주(${LAST_WEEK.total}개 중 ${LAST_WEEK.done}개)보다 ${THIS_WEEK.done - LAST_WEEK.done}개 더 끝냈어요`,
    questionCard: 'W-Q5',
    question: () => `끝낸 비율이 낮았던 ${LOW_DAYS_NAME}에는 다음 주 일정을 덜 넣을까요?`,
    choices: () => ['덜 넣기', '그대로'],
    a: { source: 'W-00-2', kind: '겹 링', Graph: WeekRings },
    b: { source: 'W-00-3', kind: '가로 막대', Graph: WeekBars },
  },
  {
    id: 'W-02.1',
    report: 'week',
    title: '요일별로 끝낸 비율',
    content: () => `${LOW_DAYS_NAME}에는 할 일을 끝낸 비율이 이번 주 평균(${WEEK_AVG}%)보다 낮았어요`,
    questionCard: null,
    question: () => `${LOW_DAYS_NAME}에는 다음 주 일정을 덜 넣을까요?`,
    choices: () => ['덜 넣기', '그대로'],
    a: { source: 'G-02-a', kind: '막대', Graph: DayBars },
    b: { source: 'W-02-4', kind: '요일별 원', Graph: DayCircles },
  },
  {
    id: 'W-02.2',
    report: 'week',
    title: '매주 반복되는 요일',
    content: () => '3주 내내 목요일만 끝낸 비율이 다른 요일보다 20%p 넘게 낮았어요',
    questionCard: 'W-Q1',
    question: () => '목요일에는 할 일이 몰리는 편인가요?',
    choices: () => ['맞아요', '아니에요', '잘 모르겠어요'],
    a: { source: 'G-02-b', kind: '달력 히트맵', Graph: RepeatHeatmap },
    b: { source: 'W-02-2', kind: '꽃잎', Graph: RepeatPetals },
  },
  {
    id: 'W-04',
    report: 'week',
    title: '계획보다 오래 걸린 일',
    content: (ctx) =>
      `이번 주 ${topic(ctx.acts[1])} 계획한 시간보다 ${minutesLabel(EDIT_ACTUAL - EDIT_PLAN)} 더 걸렸어요. 계획의 ${EDIT_RATIO}배예요`,
    questionCard: 'W-Q5',
    question: (ctx) => `다음 주에는 ${ctx.acts[1]}마다 15분씩 여유를 둘까요? 1주만 해 보고 다시 볼게요.`,
    choices: () => ['1주 해 보기', '시간 직접 정하기', '안 하기'],
    a: { source: 'G-04-a', kind: '계획 vs 실제 막대', Graph: DurationBars },
    b: { source: 'W-04-2', kind: '누적 면적', Graph: DurationArea },
  },
  {
    id: 'W-06',
    report: 'week',
    title: '일정이 밀린 이유',
    content: (ctx) => `일정이 밀린 ${DELAY_TOTAL}일 중 ${CHAIN.afterLong.delayed}일은 ${subject(ctx.acts[0])} 길어진 다음 날이었어요`,
    questionCard: 'W-Q2',
    question: (ctx) => `목요일에 일정이 밀린 건 전날 ${subject(ctx.acts[0])} 길어져서인 것 같아요. 맞나요?`,
    choices: () => ['맞아요', '다른 이유예요'],
    a: { source: 'W-06-1', kind: '도넛', Graph: DelayDonut },
    b: { source: 'G-06-c', kind: '조건 비교 막대', Graph: DelayChain },
  },
  {
    id: 'W-08',
    report: 'week',
    title: '비 온 날과 맑은 날',
    content: () => `비 온 날(${RAIN.map((d) => d.day).join('·')})에는 할 일을 끝낸 비율이 ${RAIN_AVG}%로, 맑은 날(${SUN_AVG}%)보다 낮았어요`,
    questionCard: 'W-Q6',
    question: (ctx) => `다음 주에 비 예보가 3일 있어요. 비 오는 날 ${object(ctx.acts[2])} 대신할 계획을 미리 세워 둘까요?`,
    choices: () => ['세워 두기', '직접 정할게요', '안 하기'],
    a: { source: 'W-08-1', kind: '아이콘 + 막대', Graph: WeatherBars },
    b: { source: 'G-08-c', kind: '달력', Graph: WeatherCalendar },
  },
]
