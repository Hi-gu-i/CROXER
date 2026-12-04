import { IconHome, IconReport, IconSchedule, IconSet } from '../../icons'
import styles from '../../app.module.css'

const tabs = [
  { id: 'home', label: '홈', Icon: IconHome, enabled: true },
  { id: 'schedule', label: '스케줄', Icon: IconSchedule, enabled: false },
  { id: 'report', label: '리포트', Icon: IconReport, enabled: true },
  { id: 'settings', label: '설정', Icon: IconSet, enabled: false },
] as const

export function Ut2TabBar({ activeTab, onHome, onReport, inert = false }: {
  activeTab: 'home' | 'report'
  onHome: () => void
  onReport: () => void
  inert?: boolean
}) {
  return <nav className={styles.tabBar} aria-label="하단 탭" data-ut2-tabbar inert={inert || undefined}>
    {tabs.map(tab => {
      const active = tab.id === activeTab
      return <button
        key={tab.id}
        type="button"
        className={active ? `${styles.tab} ${styles.tabActive}` : styles.tab}
        aria-current={active ? 'page' : undefined}
        aria-label={tab.enabled ? undefined : `${tab.label}, 준비 중`}
        title={tab.enabled ? undefined : '준비 중'}
        disabled={!tab.enabled}
        onClick={tab.id === 'home' ? onHome : tab.id === 'report' ? onReport : undefined}
      >
        <tab.Icon className={styles.tabIcon} size={24} />
        <span className={active ? styles.tabLabel : styles.visuallyHidden}>{tab.label}</span>
      </button>
    })}
  </nav>
}
