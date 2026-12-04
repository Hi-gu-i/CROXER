import { percent } from './chartTheme'
import { topic } from './reportContext'
import type { ReportSlot } from './reportSlotTypes'
import { OVERVIEW, focusOf, DAYS, HOURS_BY_ROLE, EDITOR, roleAt, peakDayOf, dayTotals, mostEdited } from './roleData'
import { OverviewCards, OverviewDots, EvidenceStairs, EvidencePyramid, FocusHeatmap, FocusClocks, RhythmRows, RhythmRadar, ShareBars, ShareArea, AcceptStacked, AcceptRings } from './RoleGraphs'

export const ROLE_SLOTS: ReportSlot[] = [
  {
    id: 'R-00.1',
    report: 'role',
    title: '역할 개요',
    content: (ctx) => `2주 기록 · ${ctx.roles.map((role, index) => `${role.name} ${percent(OVERVIEW[index].done, OVERVIEW[index].total)}%`).join(' · ')}`,
    questionCard: 'R-Q3',
    question: (ctx) => `${ctx.roles[0].name}일 때 CROXER가 알게 된 것, 맞나요?`,
    choices: () => ['맞아요', '고칠래요', '아니에요'],
    a: { source: 'R-00-3', kind: '숫자 카드', Graph: OverviewCards },
    b: { source: 'R-00-5', kind: '반원 점', Graph: OverviewDots },
  },
  {
    id: 'R-00.2',
    report: 'role',
    title: '고도화 근거',
    content: (ctx) => `${roleAt(ctx, EDITOR).name}의 '소요 시간 배수'가 뚜렷해졌어요 (×1.4 · 5건)`,
    questionCard: 'R-Q2',
    question: (ctx) => `'${roleAt(ctx, EDITOR).activity} +20분'은 이제 CROXER가 먼저 잡아둘까요?`,
    choices: () => ['먼저 잡아줘요', '물어보고 해줘요', '안 할래요'],
    a: { source: 'R-00-6', kind: '근거 계단', Graph: EvidenceStairs },
    b: { source: 'R-00-7', kind: '근거 피라미드', Graph: EvidencePyramid },
  },
  {
    id: 'R-01',
    report: 'role',
    title: '집중 시간대',
    content: (ctx) => ctx.roles.map((role, index) => `${role.name} ${focusOf(ctx, index).peak}`).join(' · '),
    questionCard: 'R-Q1',
    question: (ctx) => `${roleAt(ctx, EDITOR).name}일 때 ${focusOf(ctx, Math.min(EDITOR, ctx.roles.length - 1)).peak} 집중, 맞나요?`,
    choices: () => ['맞아요', '아니에요'],
    a: { source: 'G-01-c', kind: '히트맵', Graph: FocusHeatmap },
    b: { source: 'R-01-2', kind: '미니 시계', Graph: FocusClocks },
  },
  {
    id: 'R-02.1',
    report: 'role',
    title: '요일 리듬 · 역할별',
    content: (ctx) => `${ctx.roles.map((role, index) => `${topic(role.name)} ${peakDayOf(index)}`).join(', ')}에 일이 몰려요`,
    questionCard: 'R-Q1',
    question: (ctx) => `${ctx.roles[0].name} 일이 몰리는 ${peakDayOf(0)}, 맞나요?`,
    choices: () => ['맞아요', '아니에요'],
    a: { source: 'R-02-1', kind: '작은 막대 줄', Graph: RhythmRows },
    b: { source: 'G-02-c', kind: '레이더', Graph: RhythmRadar },
  },
  {
    id: 'R-02.2',
    report: 'role',
    title: '요일 리듬 · 역할 비중',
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
    content: (ctx) => `${topic(ctx.roles[mostEdited(ctx)].name)} 주로 고쳐서 받아요 · 개입은 주 8회 → 3회`,
    questionCard: 'R-Q5',
    question: () => '첫 주와 지금, 어느 제안이 나에게 맞나요?',
    choices: () => ['첫 주 방식', '지금 방식', '둘 다 비슷해요'],
    a: { source: 'G-09-b', kind: '누적 막대', Graph: AcceptStacked },
    b: { source: 'R-09-3', kind: '역할별 원', Graph: AcceptRings },
  },
]
