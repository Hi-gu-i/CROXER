// 핵심 블록 네 개(바꾸기·고르기·알리기·챙기기)가 같이 쓰는 부품
// 기준: 액션 블록 컴포넌트 시트 '공통' 프레임(뼈대·선택지 영역·카드 눌림·칩 눌림)
// 블록은 틀 안 가운데 영역만 그린다. 헤더·홈 버튼·진행 표시·맥락 줄·하단 버튼은 틀(민선)이 그린다.
// 너비는 틀이 주는 343px을 그대로 채우고, 배경은 투명이다. 값은 토큰만 쓴다.

import type { ReactNode } from 'react'
import { UT2_ROLE_COLORS, type Ut2RoleId } from '../../../data/ut2Types'
import styles from './block-parts.module.css'

function cx(...names: (string | false | undefined)[]) {
  return names.filter(Boolean).join(' ')
}

/** 블록의 세로 순서: 단계 점 → 질문 제목 → 선택지 영역. 단계가 하나면 단계 점을 그리지 않는다 */
export function Ut2BlockLayout({
  stepCount,
  step,
  title,
  children,
}: {
  stepCount: number
  /** 지금 단계(0부터) */
  step: number
  title: ReactNode
  children: ReactNode
}) {
  return (
    <section className={styles.block}>
      {stepCount > 1 && <Ut2StepDots count={stepCount} current={step} />}
      <h2 className={styles.title}>{title}</h2>
      {children}
    </section>
  )
}

/** 단계 점. 지금 단계만 길게 그린다 */
export function Ut2StepDots({ count, current }: { count: number; current: number }) {
  return (
    <div className={styles.dots} role="img" aria-label={`${count}단계 중 ${current + 1}단계`}>
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className={cx(styles.dot, index === current && styles.dotActive)} />
      ))}
    </div>
  )
}

/** 고른 카드·행 모서리의 역할 색 점. 역할 색은 이 점에만 쓴다 */
function RoleDot({ roleId, className }: { roleId: Ut2RoleId; className?: string }) {
  return <span className={cx(styles.roleDot, className)} style={{ background: UT2_ROLE_COLORS[roleId].strong }} aria-hidden="true" />
}

function CheckMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  )
}

/** 하나만 고르는 선택지 카드 묶음 */
export function Ut2OptionList({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.stack} role="radiogroup" aria-label={label}>
      {children}
    </div>
  )
}

/**
 * 하나만 고르는 선택지 카드. children이 없으면 높이 56의 한 줄 카드,
 * 있으면 이름 줄 아래에 붙는 내용(고르기 후보의 추천 배지·비교 수치)을 그린다.
 */
export function Ut2OptionCard({
  label,
  isSelected,
  roleId,
  onSelect,
  isPressed = false,
  children,
}: {
  label: string
  isSelected: boolean
  /** 고르면 모서리에 이 역할 색 점을 그린다 */
  roleId: Ut2RoleId
  onSelect: () => void
  /** 갤러리에서 눌림 모양을 보여줄 때만 쓴다 */
  isPressed?: boolean
  children?: ReactNode
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      className={cx(styles.card, children ? styles.cardRich : styles.cardSimple, isSelected && styles.selected, isPressed && styles.pressed)}
      onClick={onSelect}
    >
      <span className={styles.cardHead}>
        <span className={styles.label}>{label}</span>
        <span className={cx(styles.radio, isSelected && styles.radioOn)}>{isSelected && <CheckMark size={14} />}</span>
      </span>
      {children}
      {isSelected && <RoleDot roleId={roleId} className={styles.cornerDot} />}
    </button>
  )
}

/** 하나만 고르는 칩 묶음(알리기 말투 등) */
export function Ut2ChipGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.chips} role="radiogroup" aria-label={label}>
      {children}
    </div>
  )
}

export function Ut2Chip({
  label,
  isSelected,
  onSelect,
  isPressed = false,
}: {
  label: string
  isSelected: boolean
  onSelect: () => void
  /** 갤러리에서 눌림 모양을 보여줄 때만 쓴다 */
  isPressed?: boolean
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      className={cx(styles.chip, isSelected && styles.chipOn, isPressed && styles.chipPressed)}
      onClick={onSelect}
    >
      {label}
    </button>
  )
}

/** 여러 개를 고르는 체크 행 묶음(챙기기) */
export function Ut2CheckList({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.stack} role="group" aria-label={label}>
      {children}
    </div>
  )
}

export function Ut2CheckRow({
  label,
  isChecked,
  roleId,
  onToggle,
  isExtra = false,
}: {
  label: string
  isChecked: boolean
  roleId: Ut2RoleId
  onToggle: () => void
  /** 처음 가는 날 추가 항목. 점선 테두리와 '추가' 칩으로 구분한다 */
  isExtra?: boolean
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isChecked}
      className={cx(styles.card, styles.cardSimple, isChecked && styles.selected, isExtra && styles.extra)}
      onClick={onToggle}
    >
      <span className={styles.cardHead}>
        <span className={cx(styles.checkbox, isChecked && styles.checkboxOn)}>{isChecked && <CheckMark size={14} />}</span>
        <span className={styles.label}>{label}</span>
        {isExtra && <span className={styles.extraChip}>추가</span>}
      </span>
      {isChecked && <RoleDot roleId={roleId} className={styles.cornerDot} />}
    </button>
  )
}

/** 체크 목록 위의 작은 글자(챙긴 것 N/M, 그룹 라벨) */
export function Ut2ListCaption({ children, isStrong = false }: { children: ReactNode; isStrong?: boolean }) {
  return <p className={cx(styles.caption, isStrong && styles.captionStrong)}>{children}</p>
}

/** 추천 배지(고르기). 규칙으로 계산한 추천이며 AI 표시를 붙이지 않는다 */
export function Ut2Badge({ children }: { children: ReactNode }) {
  return <span className={styles.badge}>{children}</span>
}

/** 블록이 끝나면 남는 결과 한 줄. 역할 이름과 요약은 한 줄에서 말줄임 */
export function Ut2ResultLine({ roleId, roleName, summary }: { roleId: Ut2RoleId; roleName: string; summary: string }) {
  return (
    <div className={styles.result}>
      <RoleDot roleId={roleId} />
      <span className={styles.resultRole}>{roleName}</span>
      <span className={styles.resultSummary}>{summary}</span>
      <span className={styles.resultCheck}>
        <CheckMark size={20} />
      </span>
    </div>
  )
}
