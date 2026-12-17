import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Keep the tracked lesson JSON canonical, but emit only one lesson per async chunk.
function lessonRecords(): Plugin {
  const index = 'virtual:dau-lesson-records'
  const prefix = 'virtual:dau-lesson/'
  const source = fileURLToPath(new URL('./src/data/lessons_content.json', import.meta.url))
  let records: Record<string, Record<string, unknown>> | undefined
  const loadRecords = () => records ??= JSON.parse(readFileSync(source, 'utf8'))
  return {
    name: 'dau-lesson-records',
    resolveId(id) {
      if (id === index || id.startsWith(prefix)) return `\0${id}`
    },
    load(id) {
      if (id !== `\0${index}` && !id.startsWith(`\0${prefix}`)) return
      this.addWatchFile(source)
      const data = loadRecords()
      if (id === `\0${index}`) {
        return `export default {${Object.keys(data).map(key => `${JSON.stringify(key)}:()=>import(${JSON.stringify(prefix + key)})`).join(',')}}`
      }
      const record = data[id.slice(prefix.length + 1)]
      if (!record) return
      return `export default ${JSON.stringify(record)}`
    },
    watchChange(id) { if (id === source) records = undefined },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), lessonRecords()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    allowedHosts: true,
  },
})
