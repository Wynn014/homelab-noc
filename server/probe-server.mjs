import http from 'node:http'
import { handleProbeRequest } from './probe.mjs'

const port = Number(process.env.PROBE_PORT || 9090)

const server = http.createServer((req, res) => {
  void handleProbeRequest(req, res)
})

server.listen(port, '127.0.0.1', () => {
  console.log(`homelab-noc probe listening on 127.0.0.1:${port}`)
})
