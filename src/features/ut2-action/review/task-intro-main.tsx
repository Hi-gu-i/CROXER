import { createRoot } from 'react-dom/client'
import '../../../index.css'
import { confirmUt2Order } from '../../../data/ut2Store'
import { seedUt2Preview } from '../../ut2-schedule/preview/previewSeed'
import Ut2Experience from '../Ut2Experience'

seedUt2Preview('basic')
confirmUt2Order()
const reportGuide = new URLSearchParams(window.location.search).get('screen') === 'report-guide' || window.location.pathname.endsWith('/ut2-report-guide.html')
createRoot(document.getElementById('root')!).render(<Ut2Experience initialHome initialTaskIntro={!reportGuide} initialReportGuide={reportGuide} />)
