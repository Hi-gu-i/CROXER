import { createContext, useContext, useState, type ComponentProps, type ReactNode, type Ref } from 'react'
import { createPortal } from 'react-dom'
import { StatusBar } from '../../components'
import { Ut2ActivityHeader } from './Ut2ActivityHeader'
import frame from '../../app.module.css'
import styles from './ut2.module.css'
import shell from './ut2-screen-shell.module.css'

const FooterTarget = createContext<HTMLElement | null>(null)

/** Screen actions declare the CTA; the shell places it at the common footer anchor. */
export function Ut2FixedFooter({ children }: { children: ReactNode }) {
  const target = useContext(FooterTarget)
  return target ? createPortal(children, target) : null
}

interface Ut2ScreenShellProps {
  devicePreview: boolean
  mainRef: Ref<HTMLElement>
  mainClassName: string
  homeStyle?: string
  header?: ComponentProps<typeof Ut2ActivityHeader>
  fixedFooter: boolean
  overlay?: ReactNode
  tabBar?: ReactNode
  children: ReactNode
}

/** UT1 device frame, registered status/header, and research activity footer in one place. */
export function Ut2ScreenShell({ devicePreview, mainRef, mainClassName, homeStyle, header, fixedFooter,
  overlay, tabBar, children }: Ut2ScreenShellProps) {
  const [footerTarget, setFooterTarget] = useState<HTMLElement | null>(null)
  return <div className={`${frame.stage} ${devicePreview ? styles.previewStage : ''}`}>
    <div data-ut2-frame data-ut2-home={Boolean(homeStyle) || undefined} className={`${frame.frame} ${styles.shell} ${shell.frame} ${devicePreview ? styles.previewFrame : ''} ${homeStyle ?? ''}`}>
      <StatusBar time={devicePreview ? '09:41' : undefined} />
      {header && <Ut2ActivityHeader {...header} />}
      <FooterTarget.Provider value={fixedFooter ? footerTarget : null}>
        <main ref={mainRef} inert={Boolean(overlay) || undefined} tabIndex={-1} className={mainClassName}>
          {children}
        </main>
        {fixedFooter && <footer aria-label="화면 하단 버튼" data-ut2-fixed-footer className={shell.footer} ref={setFooterTarget} />}
      </FooterTarget.Provider>
      {overlay}
      {tabBar}
    </div>
  </div>
}

/** Keep the schedule's existing handlers and markup, only adapt its footer anchor. */
export function Ut2ScheduleShell({ children }: { children: ReactNode }) {
  return <div data-ut2-schedule-shell className={shell.schedulePane}>{children}</div>
}
