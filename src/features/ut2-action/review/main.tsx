import { createRoot } from 'react-dom/client'
import '../../../index.css'
import { MinseonActionGallery } from './MinseonActionGallery'
import { confirmUt2Order } from '../../../data/ut2Store'
import { seedUt2Preview } from '../../ut2-schedule/preview/previewSeed'

seedUt2Preview('basic')
confirmUt2Order()
createRoot(document.getElementById('root')!).render(<MinseonActionGallery />)
