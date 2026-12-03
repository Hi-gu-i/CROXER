// 개발 중에만 여는 액션 블록 갤러리. 앱 화면(App.tsx)과 연결하지 않는다.
// npm run dev 후 /src/features/ut2-blocks/gallery/index.html 을 연다.
// index.html의 data-ut2-storage="memory" 덕분에 블록을 눌러도 앱 세션(croxer-ut2-session)에 저장하지 않는다.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../../index.css'
import { Ut2BlockGallery } from './Ut2BlockGallery'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Ut2BlockGallery />
  </StrictMode>,
)
