import { copyFile, mkdir } from 'node:fs/promises'
import { build } from 'vite'

const outDir = 'dist-pages/Miningly'
await build({ base: '/Miningly/', build: { outDir } })

// GitHub Pages serves static files, without a configurable SPA rewrite.
await mkdir(outDir + '/planner', { recursive: true })
await copyFile(outDir + '/index.html', outDir + '/planner/index.html')
await copyFile(outDir + '/index.html', outDir + '/404.html')
