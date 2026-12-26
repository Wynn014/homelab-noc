import type { NetworkMode, NocConfig, NocService, ServiceHealth } from '../types'

export function activeHost(config: NocConfig, mode: NetworkMode): string {
  return config.networkProfiles[mode].host
}

export function serviceUrl(config: NocConfig, service: NocService, mode: NetworkMode): string | null {
  if (!service.port || !service.protocol) return null
  return `${service.protocol}://${activeHost(config, mode)}:${service.port}`
}

export function nodeAddress(
  lanIp: string | undefined,
  tailscaleIp: string | undefined,
  mode: NetworkMode,
): string {
  if (mode === 'tailscale') return tailscaleIp ?? lanIp ?? '—'
  return lanIp ?? tailscaleIp ?? '—'
}

export function isTailscaleAddress(value: string): boolean {
  return value.startsWith('100.')
}

export function inferModeFromLocation(config: NocConfig): NetworkMode | null {
  const host = window.location.hostname
  if (!host || host === 'localhost' || host === '127.0.0.1') return null
  if (host === config.networkProfiles.tailscale.host || isTailscaleAddress(host)) return 'tailscale'
  if (host === config.networkProfiles.lan.host) return 'lan'
  if (host.startsWith('192.168.') || host.startsWith('10.') || host.startsWith('192.0.2.')) return 'lan'
  return null
}

async function probe(url: string, timeoutMs: number): Promise<boolean> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    await fetch(url, {
      method: 'GET',
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal,
    })
    return true
  } catch {
    return false
  } finally {
    window.clearTimeout(timer)
  }
}

export async function detectNetworkMode(config: NocConfig): Promise<NetworkMode> {
  const inferred = inferModeFromLocation(config)
  if (inferred) return inferred

  const lanUrl = `http://${config.networkProfiles.lan.host}/`
  if (await probe(lanUrl, 1200)) return 'lan'

  const tsUrl = `http://${config.networkProfiles.tailscale.host}/`
  if (await probe(tsUrl, 1200)) return 'tailscale'

  return 'lan'
}

export async function checkServiceHealth(
  url: string | null,
  timeoutMs = 2500,
): Promise<{ health: ServiceHealth; latencyMs: number | null }> {
  if (!url) return { health: 'up', latencyMs: null }
  const started = performance.now()
  const ok = await probe(url, timeoutMs)
  const latencyMs = Math.max(1, Math.round(performance.now() - started))
  return { health: ok ? 'up' : 'down', latencyMs: ok ? latencyMs : null }
}

export function demoLatency(serviceId: string, mode: NetworkMode, tick: number): number {
  const seed = serviceId.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)
  const base = mode === 'lan' ? 3 : 28
  return base + ((seed + tick) % 11)
}

export function formatClock(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Manila',
  }).format(date)
}

export function formatStamp(at: number): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Manila',
  }).format(new Date(at))
}
