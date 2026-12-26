import { DEFAULT_OPERATOR_LINKS, DEFAULT_RESERVED_PORTS, FALLBACK_CONFIG, OPERATOR_NAME } from './defaults'
import type { LoadedConfig, NocConfig, NocNode, NocService, RuntimeMode } from '../types'

const CONFIG_CANDIDATES = [
  'runtime.config.json',
  'private.config.json',
  'demo.config.json',
] as const

function configDirectory(): string {
  const { pathname } = window.location
  if (pathname.endsWith('/')) return `${pathname}config/`
  if (pathname.endsWith('.html')) return `${pathname.replace(/\/[^/]*$/, '/')}config/`
  return `${pathname.replace(/\/[^/]*$/, '/')}config/`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

async function fetchJson(fileName: string): Promise<unknown | null> {
  try {
    const response = await fetch(`${configDirectory()}${fileName}`, { cache: 'no-store' })
    if (!response.ok) return null
    const text = await response.text()
    if (!text.trim() || text.trim().startsWith('<')) return null
    return JSON.parse(text) as unknown
  } catch {
    return null
  }
}

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value : fallback
}

function asNodes(value: unknown, fallback: NocNode[]): NocNode[] {
  return Array.isArray(value) && value.length > 0 ? (value as NocNode[]) : fallback
}

function asServices(value: unknown, fallback: NocService[]): NocService[] {
  return Array.isArray(value) && value.length > 0 ? (value as NocService[]) : fallback
}

function normalizeConfig(raw: unknown, fallback: NocConfig, runtime: RuntimeMode): NocConfig {
  const data = isRecord(raw) ? raw : {}
  const profiles = isRecord(data.networkProfiles) ? data.networkProfiles : {}
  const lan = isRecord(profiles.lan) ? profiles.lan : {}
  const tailscale = isRecord(profiles.tailscale) ? profiles.tailscale : {}

  return {
    mode: runtime,
    title: asString(data.title, fallback.title),
    subtitle: asString(data.subtitle, fallback.subtitle),
    operator: OPERATOR_NAME,
    networkProfiles: {
      lan: {
        label: asString(lan.label, fallback.networkProfiles.lan.label),
        host: asString(lan.host, fallback.networkProfiles.lan.host),
      },
      tailscale: {
        label: asString(tailscale.label, fallback.networkProfiles.tailscale.label),
        host: asString(tailscale.host, fallback.networkProfiles.tailscale.host),
      },
    },
    nodes: asNodes(data.nodes, fallback.nodes),
    services: asServices(data.services, fallback.services),
    reservedPorts:
      Array.isArray(data.reservedPorts) && data.reservedPorts.length > 0
        ? (data.reservedPorts as NocConfig['reservedPorts'])
        : fallback.reservedPorts.length > 0
          ? fallback.reservedPorts
          : DEFAULT_RESERVED_PORTS,
    operatorLinks:
      Array.isArray(data.operatorLinks) && data.operatorLinks.length > 0
        ? (data.operatorLinks as NocConfig['operatorLinks'])
        : DEFAULT_OPERATOR_LINKS,
  }
}

function isPublicDemoHost(): boolean {
  const host = window.location.hostname
  return host.endsWith('github.io') || host.endsWith('github.dev')
}

export async function loadRuntimeConfig(): Promise<LoadedConfig> {
  const demoRaw = await fetchJson('demo.config.json')
  const demoConfig = normalizeConfig(demoRaw ?? FALLBACK_CONFIG, FALLBACK_CONFIG, 'demo')

  if (!isPublicDemoHost()) {
    for (const fileName of CONFIG_CANDIDATES) {
      if (fileName === 'demo.config.json') break
      const raw = await fetchJson(fileName)
      if (!raw) continue
      return {
        config: normalizeConfig(raw, demoConfig, 'live'),
        runtime: 'live',
        source: fileName,
      }
    }
  }

  return {
    config: demoConfig,
    runtime: 'demo',
    source: 'demo.config.json',
  }
}
