// 갤러리에서 블록 하나를 그리는 틀 흉내. 블록이 알려 준 하단 버튼 값을 시트 메모 모양으로 보여 준다.
import { useState, type ComponentType } from 'react'
import type { Ut2BlockInput } from '../../../data/ut2Types'
import type { Ut2BlockFooter, Ut2BlockProps } from '../shared/blockContract'
import styles from './ut2-block-gallery.module.css'

/** 블록을 그리고, 블록이 알려 준 하단 버튼 값을 시트 메모 모양으로 보여 준다. 버튼을 누르면 블록이 다음 단계로 간다 */
export function LiveBlock({ block: Block, input }: { block: ComponentType<Ut2BlockProps>; input: Ut2BlockInput }) {
  const [footer, setFooter] = useState<Ut2BlockFooter | null>(null)
  return (
    <>
      <Block input={input} onFooterChange={setFooter} />
      {footer && (
        <p className={styles.memo}>
          틀 하단 버튼: {footer.label} · {footer.isEnabled ? '활성' : '비활성'}{' '}
          <button type="button" className={styles.press} disabled={!footer.isEnabled} onClick={footer.onPress}>
            눌러 보기
          </button>
        </p>
      )}
    </>
  )
}
