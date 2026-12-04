import type { ComponentType } from 'react'
import type { ReportContext } from './reportContext'

export type ReportKind = 'day' | 'week' | 'role'

export interface ReportGraph {
  /** 시안 원본 번호. 예: G-01-a, W-02-4 */
  source: string
  /** 그래프 방식 한 줄. 예: 막대, 원형 시계 */
  kind: string
  Graph: ComponentType<{ ctx: ReportContext }>
}

/**
 * 리포트 자리 하나(리포트 × 항목). A·B는 데이터·문장·질문이 같고 그래프만 다르다.
 * 번호와 짝은 docs/report-plan.md 6장과 같다.
 */
export interface ReportSlot {
  /** 자리 번호. 예: W-02.1 */
  id: string
  report: ReportKind
  title: string
  /** A·B 같은 내용 한 줄 */
  content: (ctx: ReportContext) => string
  /** 질문 카드 번호. 없으면 null */
  questionCard: string | null
  question: (ctx: ReportContext) => string
  choices: (ctx: ReportContext) => string[]
  a: ReportGraph
  b: ReportGraph
}
