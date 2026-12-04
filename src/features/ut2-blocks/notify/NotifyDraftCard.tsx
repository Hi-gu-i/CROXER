import { Card, ContextChip } from '../../../components'
import { IconLocation, IconPerson, IconTime } from '../../../icons'
import styles from './notify-block.module.css'

interface NotifyDraftCardProps {
  recipient: string
  time: string
  previousTime?: string
  place: string
  message: string
  hasChangedTime: boolean
  hasChosenPlace: boolean
}

/** 알리기 전용 조합: 등록된 카드·칩·아이콘으로 초안의 사실과 발송 상태를 보여준다. */
export function NotifyDraftCard({ recipient, time, previousTime, place, message, hasChangedTime, hasChosenPlace }: NotifyDraftCardProps) {
  return <Card as="section" size="md" aria-label="메시지 초안">
    <div className={styles.draftHead}><strong>메시지 초안</strong></div>
    <dl className={styles.details}>
      <div><dt><IconPerson size={20} />받는 사람</dt><dd><span className={styles.detailValue}>{recipient || '미지정'}</span></dd></div>
      <div><dt><IconTime size={20} />시간</dt><dd><span className={styles.detailValue}>{previousTime ? `${previousTime} → ${time}` : time}</span>{hasChangedTime && <ContextChip tone="brand">변경됨</ContextChip>}</dd></div>
      <div><dt><IconLocation size={20} />장소</dt><dd><span className={styles.detailValue}>{place || '미정'}</span>{hasChosenPlace && <ContextChip tone="brand">선택됨</ContextChip>}</dd></div>
    </dl>
    <p className={styles.message} aria-live="polite">{message}</p>
  </Card>
}
