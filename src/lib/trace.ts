import type { NetworkMode, NocService } from '../types'

export interface TraceHop {
  id: string
  label: string
  detail: string
}

export function buildTrace(
  mode: NetworkMode,
  service: NocService | null,
  client: 'arch' | 'phone' = mode === 'lan' ? 'arch' : 'phone',
): TraceHop[] {
  const hops: TraceHop[] = [
    {
      id: client === 'arch' ? 'arch-laptop' : 'phone',
      label: client === 'arch' ? 'Arch Workstation' : 'Mobile Client',
      detail: 'Client',
    },
  ]

  if (mode === 'lan') {
    hops.push({ id: 'router', label: 'OpenWrt Gateway', detail: 'LAN edge' })
  } else {
    hops.push({ id: 'tailscale-mesh', label: 'Tailscale Mesh', detail: 'Overlay VPN' })
  }

  hops.push({ id: 'truenas', label: 'TrueNAS SCALE', detail: 'Docker host' })

  if (service) {
    hops.push({
      id: service.id,
      label: service.name,
      detail: service.port ? `:${service.port}` : 'mesh bot',
    })
  }

  return hops
}
