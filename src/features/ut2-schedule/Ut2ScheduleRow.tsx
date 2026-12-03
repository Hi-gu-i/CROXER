// 오늘의 일정·일정 조정이 같이 쓰는 한 줄: 왼쪽 순서 번호(세로선) + 일정 카드
// 1차 브리핑(features/briefing)의 배치를 따른다. 시각은 자리 대신 역할의 활동 시각을 카드 안에 보여 준다.
import type { ReactNode } from 'react'
import { Tag } from '../../components'
import type { TagTone } from '../../components/Tag'
import { getUt2RoleTime } from '../../data/ut2Store'
import type { Ut2RoleId, Ut2RoleProfile, Ut2ScheduleCard } from '../../data/ut2Types'
import { scheduleCopy as copy } from './scheduleCopy'
import styles from './ut2-schedule.module.css'

/** 역할 A 노랑, 역할 B 보라(협업 가이드 '정한 것') */
const ROLE_TONE: Record<Ut2RoleId, TagTone> = { 'role-a': 'yellow', 'role-b': 'violet' }

export function Ut2ScheduleRow({
  card,
  role,
  isFirst,
  isLast,
  cardShift = 0,
  children,
}: {
  card: Ut2ScheduleCard
  role: Ut2RoleProfile
  isFirst: boolean
  isLast: boolean
  /** 끄는 동안 카드만 위아래로 옮길 거리(px) */
  cardShift?: number
  /** 카드 오른쪽 끝(일정 조정의 손잡이) */
  children?: ReactNode
}) {
  const railClass = [styles.rail, isFirst && styles.railFirst, isLast && styles.railLast].filter(Boolean).join(' ')
  return (
    <>
      <div className={railClass} aria-hidden="true">
        <span className={styles.badge}>{card.position}</span>
      </div>
      <div className={styles.cardSlot} style={{ transform: `translateY(${cardShift}px)` }}>
        <div className={styles.card}>
          <div className={styles.cardBody}>
            <span className={styles.cardTop}>
              <Tag tone={ROLE_TONE[role.id]} className={styles.tag}>
                {role.name}
              </Tag>
              <span className={styles.time}>{getUt2RoleTime(role.id)}</span>
            </span>
            <span className={styles.activityName}>{role.activityName}</span>
            <span className={styles.actionLine}>{copy.actionLine(card.condition)}</span>
          </div>
          {children}
        </div>
      </div>
    </>
  )
}
