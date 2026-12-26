import type { InspectorTarget, NetworkMode, NocConfig, ServiceTelemetry } from '../types'
import { nodeAddress, serviceUrl } from '../lib/network'
import { CopyChip } from './CopyChip'
import { serviceCommands } from '../lib/commands'

interface InspectorProps {
  config: NocConfig
  networkMode: NetworkMode
  selected: InspectorTarget
  telemetry: Record<string, ServiceTelemetry>
  onOpenService: (id: string) => void
  framed?: boolean
}

export function Inspector({
  config,
  networkMode,
  selected,
  telemetry,
  onOpenService,
  framed = true,
}: InspectorProps) {
  const className = framed ? 'panel inspector desktop-inspector' : 'inspector'

  if (!selected) {
    return (
      <aside className={className}>
        {framed ? <h2>NODE INSPECTOR</h2> : null}
        <p>Select a hop, node, or service to inspect addressing, health, and commands.</p>
      </aside>
    )
  }

  if (selected.kind === 'node') {
    const node = config.nodes.find((item) => item.id === selected.id)
    if (!node) return null
    return (
      <aside className={className}>
        {framed ? <h2>NODE INSPECTOR</h2> : null}
        <p>{node.role}</p>
        <dl>
          <dt>NODE</dt>
          <dd>{node.name}</dd>
          <dt>LAN</dt>
          <dd>{node.lanIp ?? '—'}</dd>
          <dt>TAILSCALE</dt>
          <dd>{node.tailscaleIp ?? '—'}</dd>
          <dt>ACTIVE</dt>
          <dd>{nodeAddress(node.lanIp, node.tailscaleIp, networkMode)}</dd>
          <dt>HARDWARE</dt>
          <dd>{node.hardware ?? 'Overlay / client'}</dd>
        </dl>
      </aside>
    )
  }

  const service = config.services.find((item) => item.id === selected.id)
  if (!service) return null
  const url = serviceUrl(config, service, networkMode)
  const stats = telemetry[service.id]

  return (
    <aside className={className}>
      {framed ? <h2>NODE INSPECTOR</h2> : null}
      <p>{service.description}</p>
      <dl>
        <dt>SERVICE</dt>
        <dd>{service.name}</dd>
        <dt>STATUS</dt>
        <dd>{stats?.health?.toUpperCase() ?? 'CHECKING'}</dd>
        <dt>LATENCY</dt>
        <dd>{stats?.latencyMs != null ? `${stats.latencyMs} ms` : '—'}</dd>
        <dt>URL</dt>
        <dd>{url ?? 'No published port'}</dd>
      </dl>
      <div className="service-actions" style={{ marginTop: 14 }}>
        <button
          type="button"
          className="primary-btn"
          disabled={!url}
          onClick={() => onOpenService(service.id)}
        >
          Open
        </button>
        {serviceCommands(config, service, networkMode).map((chip) => (
          <CopyChip key={chip.id} label={chip.label} command={chip.command} />
        ))}
      </div>
    </aside>
  )
}
