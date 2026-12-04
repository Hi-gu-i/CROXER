import { useId, type ReactNode } from 'react'
import styles from './ut2-survey.module.css'

interface SurveyChoiceCardProps {
  /** 카드 이름표. 화면에 놓인 순서(A·B 또는 1·2) */
  mark: string
  selected: boolean
  onSelect: () => void
  title: string
  /** 제목 아래 짧은 설명 */
  body?: string
  /** 카드 아래쪽에 넣을 내용. 리포트 A/B 비교에서는 그래프 */
  children?: ReactNode
}

/**
 * 마무리 설문의 선택 블록. A·B 두 장을 같은 색으로 두고, 고른 카드만 테두리와 체크 표시가 생긴다.
 * 러닝 코스 선택 카드(CourseSelectCard)의 체크 아이콘·간격을 따르고, 배경색은 두 카드가 같다.
 * 한 묶음 안에서 하나만 고르므로 radio 역할을 쓴다. 묶음(radiogroup)은 화면이 감싼다.
 */
export function SurveyChoiceCard({ mark, selected, onSelect, title, body, children }: SurveyChoiceCardProps) {
  const titleId = useId()
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-labelledby={titleId}
      className={styles.choiceCard}
      data-selected={selected}
      onClick={onSelect}
    >
      <span className={styles.choiceHead}>
        <CheckMark selected={selected} />
        <span className={styles.choiceLetter}>{mark}</span>
      </span>
      <span id={titleId} className={styles.choiceTitle}>
        {title}
      </span>
      {body && <span className={styles.choiceBody}>{body}</span>}
      {children && <span className={styles.choiceExtra}>{children}</span>}
    </button>
  )
}

/** 코스 선택 카드와 같은 20px 체크 아이콘. 고르지 않았으면 빈 원 */
function CheckMark({ selected }: { selected: boolean }) {
  const gradId = useId()
  return (
    <span className={styles.checkMark} aria-hidden="true">
      {selected ? (
        <svg viewBox="0 0 18 18" width="20" height="20" focusable="false">
          <defs>
            <radialGradient id={gradId} cx="45%" cy="45%" r="70%">
              <stop offset="0%" stopColor="var(--color-blue-600)" stopOpacity="0.9" />
              <stop offset="71%" stopColor="var(--color-blue-500)" stopOpacity="0.9" />
              <stop offset="100%" stopColor="var(--color-blue-200)" stopOpacity="0.88" />
            </radialGradient>
          </defs>
          <path
            fill={`url(#${gradId})`}
            d="M9 0C13.9705 0 18 4.02954 18 9C18 13.9705 13.9705 18 9 18C4.0296 17.9999 0 13.9704 0 9C0 4.02958 4.0296 0 9 0ZM13.1025 6.48633C12.677 6.06436 11.9905 6.06682 11.5684 6.49219L8.3584 9.72656L6.59375 7.94727C6.17149 7.52187 5.48406 7.51918 5.05859 7.94141C4.6335 8.3637 4.63159 9.0512 5.05371 9.47656L7.58887 12.0322C7.79254 12.2373 8.07032 12.3534 8.35938 12.3535C8.64854 12.3535 8.92712 12.2374 9.13086 12.0322L13.1094 8.02051C13.5312 7.59498 13.5278 6.90842 13.1025 6.48633Z"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 20 20" width="20" height="20" focusable="false">
          <circle cx="10" cy="10" r="9" fill="var(--color-surface-default)" stroke="var(--color-gray-300)" strokeWidth="2" />
        </svg>
      )}
    </span>
  )
}
