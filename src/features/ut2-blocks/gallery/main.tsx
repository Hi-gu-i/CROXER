// 개발 중에만 여는 액션 블록 갤러리. 앱 화면(App.tsx)과 연결하지 않는다.
// npm run dev 후 /src/features/ut2-blocks/gallery/index.html 을 연다.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../../index.css'
import { Ut2BlockGallery } from './Ut2BlockGallery'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Ut2BlockGallery />
  </StrictMode>,
)
