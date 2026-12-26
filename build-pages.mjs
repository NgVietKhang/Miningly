import { copyFile, mkdir } from 'node:fs/promises'
import { build } from 'vite'

const outDir = 'dist-pages/Miningly'
await build({ base: '/Miningly/', build: { outDir } })

// GitHub Pages serves static files, without a configurable SPA rewrite.
for (const route of ['planner', 'case-study', 'access-study', 'sequencing-lab']) {
  await mkdir(outDir + '/' + route, { recursive: true })
  await copyFile(outDir + '/index.html', outDir + '/' + route + '/index.html')
}
await copyFile(outDir + '/index.html', outDir + '/404.html')
