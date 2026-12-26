export type RuntimeMode = 'demo' | 'live'
export type NetworkMode = 'lan' | 'tailscale'
export type ServiceHealth = 'up' | 'degraded' | 'down' | 'checking'
export type ServiceCategory =
  | 'Core'
  | 'Media'
  | 'Storage'
  | 'Automation'
  | 'Monitoring'
  | 'Networking'

export interface NetworkProfile {
  label: string
  host: string
}

export interface NocNode {
  id: string
  name: string
  role: string
  lanIp?: string
  tailscaleIp?: string
  hardware?: string
  linksTo: string[]
}

export interface NocService {
  id: string
  name: string
  category: ServiceCategory
  port: number | null
  protocol: 'http' | 'https' | null
  description: string
  probe?: boolean
  probePath?: string
}

export interface ReservedPort {
  port: number
  name: string
  protocol: string
  bind: string
  notes: string
}

export interface OperatorLink {
  id: string
  label: string
  href: string
}

export interface NocConfig {
  mode: RuntimeMode
  title: string
  subtitle: string
  operator: string
  networkProfiles: {
    lan: NetworkProfile
    tailscale: NetworkProfile
  }
  nodes: NocNode[]
  services: NocService[]
  reservedPorts: ReservedPort[]
  operatorLinks: OperatorLink[]
}

export interface LoadedConfig {
  config: NocConfig
  runtime: RuntimeMode
  source: string
}

export interface ServiceTelemetry {
  health: ServiceHealth
  latencyMs: number | null
  checkedAt: number | null
}

export interface TickerEvent {
  id: string
  at: number
  level: 'info' | 'ok' | 'warn' | 'trace'
  message: string
}

export interface CidrResult {
  input: string
  cidr: string
  address: string
  prefix: number
  netmask: string
  wildcard: string
  network: string
  broadcast: string
  firstHost: string
  lastHost: string
  totalAddresses: number
  usableHosts: number
  binaryMask: string
}

export type InspectorTarget =
  | { kind: 'node'; id: string }
  | { kind: 'service'; id: string }
  | null
