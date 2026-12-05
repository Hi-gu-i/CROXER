import { useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../../../index.css'
import { Button } from '../../../components'
import { Ut2Handoff } from '../Ut2Handoff'
import { Ut2ScreenShell } from '../Ut2ScreenShell'
import styles from '../ut2.module.css'

/** 실제 전환 컴포넌트로 긴 이름을 확인하며 참가자 저장값은 사용하지 않는다. */
export default function HandoffWrapPreview() {
  const main = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(true)
  const [revision, setRevision] = useState(0)
  const close = () => setOpen(false)
  const activity = new URLSearchParams(window.location.search).get('long') === '1'
    ? '가나다라마바사아자차카타파하가나'
    : '토요일 아침 한강러닝 모임준비'
  return <Ut2ScreenShell devicePreview={false} mainRef={main} mainClassName={styles.page}
    fixedFooter={false} header={{ roleLabel: '수영', roleTone: 'yellow' }}
    overlay={open ? <Ut2Handoff key={revision}
      from={{ roleId: 'role-a', roleName: '수영', activity }}
      to={{ roleId: 'role-b', roleName: '러닝', activity }}
      onContinue={close} onKeep={close} onHome={close} /> : undefined}>
    <h1>전환 패널 줄바꿈 확인</h1>
    <p>{activity}</p>
    <Button onClick={() => { setRevision(value => value + 1); setOpen(true) }}>전환 다시 보기</Button>
  </Ut2ScreenShell>
}

createRoot(document.getElementById('root')!).render(<HandoffWrapPreview />)

