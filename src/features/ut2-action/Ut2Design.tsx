import type { ReactNode } from 'react'
import { Button, Tag } from '../../components'
import { IconChange, IconCheck, IconLocation, IconNoti, type IconProps } from '../../icons'
import type { Ut2ActionKind, Ut2RoleId } from '../../data/ut2Types'
import styles from './ut2.module.css'

const icons = { reschedule: IconChange, choose: IconLocation, notify: IconNoti, checklist: IconCheck }
export function ActionIcon({ action, ...props }: { action: Ut2ActionKind } & IconProps) {
  const Icon = icons[action]
  return <Icon {...props} />
}

export function RoleBadge({ id, children }: { id: Ut2RoleId; children: ReactNode }) {
  return <Tag className={styles.roleTag} tone={id === 'role-a' ? 'yellow' : 'violet'}>{children}</Tag>
}

export function Steps({ value, total, label }: { value: number; total: number; label: string }) {
  return <div className={styles.stepBlock}>
    <div className={styles.row}><span>{label}</span><span>{value}/{total}</span></div>
    <div className={styles.steps} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={total}>
      {Array.from({length: total}, (_, i) => <span key={i} data-filled={i < value} />)}
    </div>
  </div>
}

export function Choice({ children, pressed, disabled, onClick }: { children: ReactNode; pressed: boolean; disabled?: boolean; onClick: () => void }) {
  return <Button variant={pressed ? 'primary' : 'secondary'} className={styles.choice} aria-pressed={pressed} disabled={disabled} onClick={onClick}>{children}</Button>
}
