import type { NetworkMode, NocConfig, NocService, ServiceHealth } from '../types'

export function activeHost(config: NocConfig, mode: NetworkMode): string {
  return config.networkProfiles[mode].host
}

export function serviceUrl(config: NocConfig, service: NocService, mode: NetworkMode): string | null {
  if (!service.port || !service.protocol) return null
  return `${service.protocol}://${activeHost(config, mode)}:${service.port}`
}

export function serviceProbeUrl(
  config: NocConfig,
  service: NocService,
  mode: NetworkMode,
): string | null {
  const base = serviceUrl(config, service, mode)
  if (!base) return null
  const path = service.probePath?.trim() || '/'
  return new URL(path, `${base}/`).toString()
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

function appDirectory(): string {
  const { pathname } = window.location
  if (pathname.endsWith('/')) return pathname
  if (pathname.endsWith('.html')) return pathname.replace(/\/[^/]*$/, '/')
  return pathname.replace(/\/[^/]*$/, '/')
}

interface RuntimeProbeResult {
  ok: boolean
  status?: number
  latencyMs?: number
  error?: string
}

async function runtimeProbe(target: string, timeoutMs: number): Promise<RuntimeProbeResult | null> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(
      `${appDirectory()}api/health?target=${encodeURIComponent(target)}`,
      {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      },
    )
    if (!response.ok) return null
    return (await response.json()) as RuntimeProbeResult
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

// Any HTTP answer, even a 5xx, proves the network path works.
function hostAnswered(result: RuntimeProbeResult | null): boolean {
  return Boolean(result?.ok || result?.status)
}

export async function detectNetworkMode(config: NocConfig): Promise<NetworkMode> {
  const inferred = inferModeFromLocation(config)
  if (inferred) return inferred

  const lan = await runtimeProbe(`http://${config.networkProfiles.lan.host}/`, 2000)
  if (hostAnswered(lan)) return 'lan'

  const tailscale = await runtimeProbe(`http://${config.networkProfiles.tailscale.host}/`, 2000)
  if (hostAnswered(tailscale)) return 'tailscale'

  return 'lan'
}

export async function checkServiceHealth(
  service: NocService,
  url: string | null,
  timeoutMs = 9000,
): Promise<{ health: ServiceHealth; latencyMs: number | null }> {
  if (service.probe === false || !url) return { health: 'up', latencyMs: null }

  const started = performance.now()
  const result = await runtimeProbe(url, timeoutMs)
  const latencyMs = Math.max(1, Math.round(performance.now() - started))

  if (!result) {
    // The same-origin probe is unavailable. Keep the badge out of a false DOWN state.
    return { health: 'checking', latencyMs: null }
  }

  if (result.ok) {
    return { health: 'up', latencyMs: result.latencyMs ?? latencyMs }
  }

  return { health: 'down', latencyMs: null }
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
