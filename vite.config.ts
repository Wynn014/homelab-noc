import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const rootDir = path.dirname(fileURLToPath(import.meta.url))
const configDir = path.join(rootDir, 'config')

function homelabConfigPlugin(): Plugin {
  return {
    name: 'homelab-config-runtime',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split('?')[0] ?? ''
        if (!url.startsWith('/config/')) {
          next()
          return
        }

        const fileName = path.basename(url)
        const filePath = path.join(configDir, fileName)
        if (!filePath.startsWith(configDir) || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
          res.statusCode = 404
          res.end('Not found')
          return
        }

        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        fs.createReadStream(filePath).pipe(res)
      })
    },
    closeBundle() {
      const outDir = path.join(rootDir, 'dist', 'config')
      fs.mkdirSync(outDir, { recursive: true })
      fs.copyFileSync(path.join(configDir, 'demo.config.json'), path.join(outDir, 'demo.config.json'))
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), homelabConfigPlugin()],
  preview: {
    port: 4173,
  },
})
