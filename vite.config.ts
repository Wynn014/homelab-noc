import fs from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { handleProbeRequest } from './server/probe.mjs'

const rootDir = path.dirname(fileURLToPath(import.meta.url))
const configDir = path.join(rootDir, 'config')

function attachRuntimeMiddleware(middlewares: {
  use: (
    fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void,
  ) => void
}) {
  middlewares.use((req, res, next) => {
    const url = req.url?.split('?')[0] ?? ''
    if (url === '/api/health' || url.endsWith('/api/health')) {
      void handleProbeRequest(req, res)
      return
    }

    if (!url.includes('/config/')) {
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
}

function homelabConfigPlugin(): Plugin {
  return {
    name: 'homelab-config-runtime',
    configureServer(server) {
      attachRuntimeMiddleware(server.middlewares)
    },
    configurePreviewServer(server) {
      attachRuntimeMiddleware(server.middlewares)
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
