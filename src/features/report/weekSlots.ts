import { minutesLabel, percent } from './chartTheme'
import { subject, topic } from './reportContext'
import type { ReportSlot } from './reportSlotTypes'
import { WEEK_AVG, LOW_DAYS, LOW_LABEL, THIS_WEEK, LAST_WEEK, EDIT_PLAN, EDIT_ACTUAL, EDIT_RATIO, DELAY_TOTAL, CHAIN, RAIN, SUN_AVG, RAIN_AVG } from './weekData'
import { WeekRings, WeekBars, DayBars, DayCircles, RepeatHeatmap, RepeatPetals, DurationBars, DurationArea, DelayDonut, DelayChain, WeatherBars, WeatherCalendar } from './WeekGraphs'

export const WEEK_SLOTS: ReportSlot[] = [
  {
    id: 'W-00',
    report: 'week',
    title: '한 주 요약',
    content: () =>
      `이번 주 ${THIS_WEEK.total}개 중 ${THIS_WEEK.done}개(${percent(THIS_WEEK.done, THIS_WEEK.total)}%) 끝냈어요 · 지난주 ${LAST_WEEK.done}/${LAST_WEEK.total}(${percent(LAST_WEEK.done, LAST_WEEK.total)}%)보다 ${THIS_WEEK.done - LAST_WEEK.done}개 더`,
    questionCard: 'W-Q5',
    question: () => `${topic(LOW_LABEL)} 다음 주에 일정을 덜 넣을까요?`,
    choices: () => ['덜 넣기', '그대로'],
    a: { source: 'W-00-2', kind: '겹 링', Graph: WeekRings },
    b: { source: 'W-00-3', kind: '가로 막대', Graph: WeekBars },
  },
  {
    id: 'W-02.1',
    report: 'week',
    title: '요일 리듬 · 이번 주',
    content: () => `${LOW_LABEL}${LOW_DAYS.length === 2 ? ' 두 날 모두' : ''} 평균(${WEEK_AVG}%)보다 적게 끝냈어요`,
    questionCard: null,
    question: () => `${topic(LOW_LABEL)} 다음 주에 일정을 덜 넣을까요?`,
    choices: () => ['덜 넣기', '그대로'],
    a: { source: 'G-02-a', kind: '막대', Graph: DayBars },
    b: { source: 'W-02-4', kind: '요일별 원', Graph: DayCircles },
  },
  {
    id: 'W-02.2',
    report: 'week',
    title: '요일 리듬 · 반복',
    content: () => '목요일만 3주 연속 평균보다 20%p 넘게 낮았어요',
    questionCard: 'W-Q1',
    question: () => '목요일엔 일이 몰리는 것 같아요. 맞나요?',
    choices: () => ['맞아요', '아니에요', '잘 모르겠어요'],
    a: { source: 'G-02-b', kind: '달력 히트맵', Graph: RepeatHeatmap },
    b: { source: 'W-02-2', kind: '꽃잎', Graph: RepeatPetals },
  },
  {
    id: 'W-04',
    report: 'week',
    title: '소요 시간 배수',
    content: (ctx) => `이번 주 ${topic(ctx.acts[1])} 계획보다 ${EDIT_RATIO}배 걸렸어요 (+${minutesLabel(EDIT_ACTUAL - EDIT_PLAN)})`,
    questionCard: 'W-Q5',
    question: (ctx) => `다음 주 ${ctx.acts[1]}에 +15분 여유, 1주만 해볼까요?`,
    choices: () => ['1주 해보기', '시간 고치기', '안 하기'],
    a: { source: 'G-04-a', kind: '계획 vs 실제 막대', Graph: DurationBars },
    b: { source: 'W-04-2', kind: '누적 면적', Graph: DurationArea },
  },
  {
    id: 'W-06',
    report: 'week',
    title: '지연 원인 · 활동 연쇄',
    content: (ctx) => `지연 ${DELAY_TOTAL}일 중 ${CHAIN.afterLong.delayed}일은 ${subject(ctx.acts[0])} 길어진 다음 날 생겼어요`,
    questionCard: 'W-Q2',
    question: (ctx) => `목요일 지연은 '${subject(ctx.acts[0])} 길어져서'로 보여요. 맞나요?`,
    choices: () => ['맞아요', '다른 이유예요'],
    a: { source: 'W-06-1', kind: '도넛', Graph: DelayDonut },
    b: { source: 'G-06-c', kind: '조건 비교 막대', Graph: DelayChain },
  },
  {
    id: 'W-08',
    report: 'week',
    title: '날씨 민감도',
    content: () => `비 온 날(${RAIN.map((d) => d.day).join('·')}) 완료율이 맑은 날보다 ${SUN_AVG - RAIN_AVG}%p 낮았어요`,
    questionCard: 'W-Q6',
    question: (ctx) => `다음 주 비 예보 3일, ${ctx.acts[2]} 대체안을 미리 준비할까요?`,
    choices: () => ['준비하기', '고치기', '안 하기'],
    a: { source: 'W-08-1', kind: '아이콘 + 막대', Graph: WeatherBars },
    b: { source: 'G-08-c', kind: '달력', Graph: WeatherCalendar },
  },
]
