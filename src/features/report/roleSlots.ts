import { percent } from './chartTheme'
import { object, topic } from './reportContext'
import type { ReportSlot } from './reportSlotTypes'
import { OVERVIEW, focusOf, DAYS, HOURS_BY_ROLE, EDITOR, roleAt, peakDayOf, dayTotals, mostEdited } from './roleData'
import { OverviewCards, OverviewDots, EvidenceStairs, EvidencePyramid, FocusHeatmap, FocusClocks, RhythmRows, RhythmRadar, ShareBars, ShareArea, AcceptStacked, AcceptRings } from './RoleGraphs'

export const ROLE_SLOTS: ReportSlot[] = [
  {
    id: 'R-00.1',
    report: 'role',
    title: '역할별로 한눈에',
    content: (ctx) =>
      `지난 2주 동안 ${ctx.roles.map((role, index) => `${role.name} 일은 ${percent(OVERVIEW[index].done, OVERVIEW[index].total)}%`).join(', ')}를 끝냈어요`,
    questionCard: 'R-Q3',
    question: (ctx) => `CROXER가 정리한 '${ctx.roles[0].name}'의 모습, 내 생각과 맞나요?`,
    choices: () => ['맞아요', '고칠래요', '아니에요'],
    a: { source: 'R-00-3', kind: '숫자 카드', Graph: OverviewCards },
    b: { source: 'R-00-5', kind: '반원 점', Graph: OverviewDots },
  },
  {
    id: 'R-00.2',
    report: 'role',
    title: 'CROXER가 새로 알게 된 것',
    content: (ctx) =>
      `${topic(roleAt(ctx, EDITOR).activity)} 늘 계획보다 오래 걸려요. 5번 모두 계획의 1.4배쯤 걸려서, CROXER가 이 습관을 확실히 알게 됐어요`,
    questionCard: 'R-Q2',
    question: (ctx) => `앞으로 ${object(roleAt(ctx, EDITOR).activity)} 잡을 때 CROXER가 20분을 미리 더 잡아 둘까요?`,
    choices: () => ['먼저 잡아줘요', '물어보고 해줘요', '안 할래요'],
    a: { source: 'R-00-6', kind: '근거 계단', Graph: EvidenceStairs },
    b: { source: 'R-00-7', kind: '근거 피라미드', Graph: EvidencePyramid },
  },
  {
    id: 'R-01',
    report: 'role',
    title: '역할마다 일이 잘 되는 시간',
    content: (ctx) => `${ctx.roles.map((role, index) => `${topic(role.name)} ${focusOf(ctx, index).peak}`).join(', ')}에 시작한 일을 가장 잘 끝냈어요`,
    questionCard: 'R-Q1',
    question: (ctx) => `${roleAt(ctx, EDITOR).name} 일은 ${focusOf(ctx, Math.min(EDITOR, ctx.roles.length - 1)).peak}에 가장 잘 되는 편인가요?`,
    choices: () => ['맞아요', '아니에요'],
    a: { source: 'G-01-c', kind: '히트맵', Graph: FocusHeatmap },
    b: { source: 'R-01-2', kind: '미니 시계', Graph: FocusClocks },
  },
  {
    id: 'R-02.1',
    report: 'role',
    title: '역할마다 바쁜 요일',
    content: (ctx) => `${ctx.roles.map((role, index) => `${topic(role.name)} ${peakDayOf(index)}`).join(', ')}에 일이 몰려요`,
    questionCard: 'R-Q1',
    question: (ctx) => `${ctx.roles[0].name} 일은 ${peakDayOf(0)}에 가장 많은 게 맞나요?`,
    choices: () => ['맞아요', '아니에요'],
    a: { source: 'R-02-1', kind: '작은 막대 줄', Graph: RhythmRows },
    b: { source: 'G-02-c', kind: '레이더', Graph: RhythmRadar },
  },
  {
    id: 'R-02.2',
    report: 'role',
    title: '가장 바쁜 요일',
    content: (ctx) => {
      const totals = dayTotals(ctx)
      const day = totals.indexOf(Math.max(...totals))
      const first = HOURS_BY_ROLE[0][day]
      return `${DAYS[day]}요일이 ${totals[day]}시간으로 가장 길고, 그중 ${first}시간이 ${ctx.roles[0].name} 일이에요`
    },
    questionCard: 'R-Q4',
    question: (ctx) => `목요일 ${ctx.roles[0].name} 일 하나를 수요일로 옮길까요?`,
    choices: () => ['옮기기', '다른 요일', '그대로'],
    a: { source: 'G-02-d', kind: '누적 막대', Graph: ShareBars },
    b: { source: 'R-02-2', kind: '100% 면적', Graph: ShareArea },
  },
  {
    id: 'R-09',
    report: 'role',
    title: 'AI 개입 수용 방식',
    content: (ctx) =>
      `${ctx.roles[mostEdited(ctx)].name}에서는 CROXER 제안을 주로 고쳐서 받았어요. 그래서 CROXER가 먼저 제안하는 횟수를 주 8번에서 3번으로 줄였어요`,
    questionCard: 'R-Q5',
    question: () => 'CROXER가 제안을 덜 하는 지금이 더 편한가요?',
    choices: () => ['지금이 좋아요', '전처럼 자주', '비슷해요'],
    a: { source: 'G-09-b', kind: '누적 막대', Graph: AcceptStacked },
    b: { source: 'R-09-3', kind: '역할별 원', Graph: AcceptRings },
  },
]
