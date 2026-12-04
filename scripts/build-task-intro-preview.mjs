import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Bundle the real React screen and its assets into an offline, memory-only preview.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const destination = process.argv[2]
if (!destination) throw new Error('Pass an output HTML path.')
const result = await build({
  root,
  configFile: false,
  plugins: [react()],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    write: false,
    cssCodeSplit: false,
    lib: {
      entry: resolve(root, 'src/features/ut2-action/review/task-intro-main.tsx'),
      name: 'CROXERTaskIntroPreview',
      formats: ['iife'],
    },
  },
})
const output = (Array.isArray(result) ? result : [result]).flatMap(item => item.output)
const scripts = output.filter(item => item.type === 'chunk').map(item => item.code).join('\n')
const css = output.filter(item => item.type === 'asset' && item.fileName.endsWith('.css')).map(item => String(item.source)).join('\n')
const html = `<!doctype html><html lang="ko" data-ut2-storage="memory"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CROXER 실제 컴포넌트 · 활동 안내</title><style>${css.replace(/<\/style/gi, '<\\/style')}</style></head><body><div id="root"></div><script>${scripts.replace(/<\/script/gi, '<\\/script')}</script></body></html>`
await mkdir(dirname(resolve(destination)), { recursive: true })
await writeFile(destination, html, 'utf8')
console.log(`Actual component preview: ${resolve(destination)}`)
