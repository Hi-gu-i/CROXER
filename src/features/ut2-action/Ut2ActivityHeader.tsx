import { IconHome, IconLeft } from '../../icons'
import base from '../../components/ActivityHeader.module.css'
import capsule from '../../components/ToggleCategory.module.css'
import styles from './ut2-screen-shell.module.css'

/** Uses the registered header and capsule styles without changing the shared components. */
export function Ut2ActivityHeader({ roleLabel, roleTone, onBackClick, onHomeClick, backLabel = '뒤로' }: {
  roleLabel: string
  roleTone: 'yellow' | 'violet' | 'neutral'
  onBackClick?: () => void
  onHomeClick?: () => void
  backLabel?: string
}) {
  return <header className={base.root}>
    <div className={base.side}>
      {onBackClick && <button type="button" className={base.home} aria-label={backLabel} onClick={onBackClick}>
        <IconLeft className={base.homeIcon} size={24} />
      </button>}
    </div>
    {roleTone === 'neutral'
      ? <div className={`${base.role} ${styles.staticRole}`}>{roleLabel}</div>
      : <span className={`${base.role} ${capsule.toggle} ${capsule[roleTone]} ${styles.staticRole} ${styles.staticCapsule}`}>
        <span className={capsule.label}>{roleLabel}</span>
      </span>}
    <div className={base.side}>
      {onHomeClick && <button type="button" className={base.home} aria-label="홈" onClick={onHomeClick}>
        <IconHome className={base.homeIcon} size={24} />
      </button>}
    </div>
  </header>
}
