import { useState, type ReactNode } from 'react'
import { Tag } from '../../components'
import type { TagTone } from '../../components/Tag'
import { IconAi, IconDocument, IconMore, IconNoti, IconVerti } from '../../icons'
import styles from './home-screen.module.css'

export type HomeTab = 'waiting' | 'running'

export function HomeHeader({ message = '오늘의 스케줄을 확인해 보세요', brandClassName }: { message?: string; brandClassName?: string }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <header className={styles.header}>
        {brandClassName ? (
          <span className={brandClassName}>
            <IconAi size={24} />
            <span>CROXER</span>
          </span>
        ) : <button
          type="button"
          className={expanded ? `${styles.aiButton} ${styles.aiButtonExpanded}` : styles.aiButton}
          aria-expanded={expanded}
          aria-label={expanded ? message : 'AI 알림 펼치기'}
          onClick={() => setExpanded((open) => !open)}
        >
          <IconAi size={24} />
          {expanded ? <span className={styles.aiTitle}>{message}</span> : null}
        </button>}
        {/* 알림 버튼은 시안 모양만 둔다. 알림 목록은 첫 UT 범위 밖 */}
        <span className={styles.noti} aria-hidden="true">
          <IconNoti size={24} />
        </span>
      </header>
  )
}

export function HomeFeaturedCard({
  roleLabel, tone, time, name, summary, illustration, overview, onOpen, cta, className,
}: {
  roleLabel: string
  tone: TagTone
  time: string
  name: string
  summary: string
  illustration: ReactNode
  overview?: ReactNode
  onOpen?: () => void
  cta?: string
  className?: string
}) {
  const cardClassName = [styles.card, className].filter(Boolean).join(' ')
  const body = <>
    <span className={styles.caption}>
      <Tag tone={tone}>{roleLabel}</Tag>
      <IconVerti size={16} className={styles.divider} />
      <span className={styles.remain}>{time}</span>
    </span>
    {illustration}
    <span className={styles.activityName}>{name}</span>
    <span className={styles.summary}>{summary}</span>
    {overview}
    {cta && <span className={styles.resource + ' ' + styles.resourceCurrent}>{cta}</span>}
  </>
  return onOpen
    ? <button type="button" className={cardClassName} onClick={onOpen} aria-label={cta}>{body}</button>
    : <div className={cardClassName + ' ' + styles.cardLocked}>{body}</div>
}

export function HomeOverview({ rows, count }: { rows: readonly string[]; count?: string }) {
  if (!rows.length) return null
  return <span className={styles.overview}>
    <span className={styles.overviewIcon}>
      <span className={styles.docBadge}><IconDocument size={20} /></span>
      {count && <span className={styles.docCount}>{count}</span>}
    </span>
    <span className={styles.overviewList}>
      {rows.map((text, index) => <span
        key={index} title={text}
        className={index === 0 ? styles.resource + ' ' + styles.resourceCurrent : styles.resource}
      >{text}</span>)}
    </span>
  </span>
}

export function HomeActivityTabs({ waiting, running, selected, onSelect }: {
  waiting: number
  running: number
  selected: HomeTab
  onSelect: (tab: HomeTab) => void
}) {
  return <div className={styles.tabs} role="tablist" aria-label="활동 상태">
    {([
      { id: 'waiting', label: '대기 중', count: waiting },
      { id: 'running', label: '실행 중', count: running },
    ] as const).map(({ id, label, count }) => (
      <button key={id} type="button" role="tab" aria-selected={selected === id}
        className={selected === id ? styles.tab + ' ' + styles.tabActive : styles.tab}
        onClick={() => onSelect(id)}>
        {label}
        <span className={id === 'running' && selected !== id ? styles.countMuted : styles.count}>{count}</span>
      </button>
    ))}
  </div>
}

export function HomeListCard({ roleLabel, tone, time, title, summary }: {
  roleLabel: string
  tone: TagTone
  time: string
  title: string
  summary: string
}) {
  return <div className={styles.listCard}>
    <span className={styles.listCaption}>
      <Tag tone={tone}>{roleLabel}</Tag>
      <span className={styles.time}>{time}</span>
      <IconMore size={24} className={styles.more} />
    </span>
    <span className={styles.listTitle}>{title}</span>
    <span className={styles.listSummary}>{summary}</span>
  </div>
}
