import dns from 'node:dns/promises'
import http from 'node:http'
import https from 'node:https'
import { URL } from 'node:url'

const PROBE_TIMEOUT_MS = 8000

function ipv4ToInt(value) {
  const parts = value.split('.').map((part) => Number(part))
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return null
  }
  return ((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3]
}

function inCidr(ip, cidr, prefix) {
  const address = ipv4ToInt(ip)
  const network = ipv4ToInt(cidr)
  if (address === null || network === null) return false
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0
  return (address & mask) === (network & mask)
}

export function isPrivateProbeAddress(ip) {
  return (
    inCidr(ip, '10.0.0.0', 8) ||
    inCidr(ip, '172.16.0.0', 12) ||
    inCidr(ip, '192.168.0.0', 16) ||
    inCidr(ip, '100.64.0.0', 10) ||
    inCidr(ip, '127.0.0.0', 8) ||
    inCidr(ip, '192.0.2.0', 24)
  )
}

async function resolveProbeHost(hostname) {
  if (hostname === 'localhost') return ['127.0.0.1']
  if (ipv4ToInt(hostname) !== null) return [hostname]
  const records = await dns.lookup(hostname, { all: true, family: 4 })
  return records.map((record) => record.address)
}

export async function assertSafeProbeTarget(rawTarget) {
  let parsed
  try {
    parsed = new URL(rawTarget)
  } catch {
    throw new Error('Invalid probe target')
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https targets are allowed')
  }
  if (parsed.username || parsed.password) {
    throw new Error('Probe targets cannot include credentials')
  }

  const addresses = await resolveProbeHost(parsed.hostname)
  if (addresses.length === 0 || addresses.some((address) => !isPrivateProbeAddress(address))) {
    throw new Error('Probe target must resolve to a private LAN, Tailscale, or loopback address')
  }

  return parsed
}

function requestOnce(parsed, timeoutMs) {
  const transport = parsed.protocol === 'https:' ? https : http
  const started = Date.now()

  return new Promise((resolve) => {
    const req = transport.request(
      parsed,
      {
        method: 'GET',
        timeout: timeoutMs,
        rejectUnauthorized: false,
        headers: {
          Accept: '*/*',
          'User-Agent': 'homelab-noc-probe',
        },
      },
      (res) => {
        res.resume()
        const status = res.statusCode ?? 0
        resolve({
          // Redirects and 4xx (login walls) still come from a live service; 5xx means it is broken.
          ok: status > 0 && status < 500,
          status,
          latencyMs: Math.max(1, Date.now() - started),
        })
      },
    )

    req.on('timeout', () => {
      req.destroy()
      resolve({
        ok: false,
        error: 'timeout',
        latencyMs: Math.max(1, Date.now() - started),
      })
    })

    req.on('error', (error) => {
      resolve({
        ok: false,
        error: error.code || error.message || 'unreachable',
        latencyMs: Math.max(1, Date.now() - started),
      })
    })

    req.end()
  })
}

export async function probeTarget(rawTarget, timeoutMs = PROBE_TIMEOUT_MS) {
  const parsed = await assertSafeProbeTarget(rawTarget)
  return requestOnce(parsed, timeoutMs)
}

export async function handleProbeRequest(req, res) {
  const requestUrl = new URL(req.url ?? '/', 'http://homelab-noc.local')
  if (req.method !== 'GET' || (requestUrl.pathname !== '/health' && requestUrl.pathname !== '/api/health')) {
    res.statusCode = 404
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ ok: false, error: 'not_found' }))
    return
  }

  const target = requestUrl.searchParams.get('target')
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')

  if (!target) {
    res.statusCode = 400
    res.end(JSON.stringify({ ok: false, error: 'missing_target' }))
    return
  }

  try {
    const result = await probeTarget(target)
    res.statusCode = 200
    res.end(JSON.stringify(result))
  } catch (error) {
    res.statusCode = 400
    res.end(
      JSON.stringify({
        ok: false,
        error: error instanceof Error ? error.message : 'invalid_target',
      }),
    )
  }
}
