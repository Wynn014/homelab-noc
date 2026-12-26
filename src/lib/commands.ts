import type { NetworkMode, NocConfig, NocService } from '../types'
import { activeHost, serviceUrl } from './network'

export interface CommandChip {
  id: string
  label: string
  command: string
}

export function serviceCommands(
  config: NocConfig,
  service: NocService,
  mode: NetworkMode,
): CommandChip[] {
  const host = activeHost(config, mode)
  const url = serviceUrl(config, service, mode)
  const chips: CommandChip[] = [
    { id: `${service.id}-ping`, label: 'ping', command: `ping -c 3 ${host}` },
  ]

  if (url) {
    chips.push({ id: `${service.id}-curl`, label: 'curl', command: `curl -I ${url}` })
  }

  if (service.id === 'truenas-ui') {
    chips.unshift({ id: `${service.id}-ssh`, label: 'ssh', command: `ssh root@${host}` })
    chips.push({ id: `${service.id}-smb`, label: 'smb', command: `smb://${host}` })
  }

  if (mode === 'tailscale') {
    chips.push({ id: `${service.id}-ts`, label: 'tailscale', command: 'tailscale status' })
  }

  return chips
}

export function globalCommands(config: NocConfig, mode: NetworkMode): CommandChip[] {
  const host = activeHost(config, mode)
  return [
    { id: 'global-ssh', label: 'ssh', command: `ssh root@${host}` },
    { id: 'global-ping', label: 'ping', command: `ping -c 3 ${host}` },
    { id: 'global-curl', label: 'curl', command: `curl -I http://${host}` },
    { id: 'global-ts', label: 'tailscale', command: 'tailscale status' },
  ]
}
