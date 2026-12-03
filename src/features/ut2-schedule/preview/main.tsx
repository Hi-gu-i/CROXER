// 개발 중에만 여는 오늘의 일정·일정 조정 미리보기. 앱 화면(App.tsx)과 연결하지 않는다.
// npm run dev 후 /src/features/ut2-schedule/preview/index.html 을 연다.
// index.html의 data-ut2-storage="memory" 덕분에 예시 값을 앱 세션(croxer-ut2-session)에 저장하지 않고, 새로고침하면 처음부터 다시 시작한다.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../../index.css'
import { Ut2SchedulePreview } from './Ut2SchedulePreview'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Ut2SchedulePreview />
  </StrictMode>,
)
