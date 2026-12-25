import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  build: { license: { fileName: 'licenses.txt' } },
  test: { include: ['src/**/*.test.ts'] },
})
