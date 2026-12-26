import type { InspectorTarget, NetworkMode, NocConfig, NocService } from '../types'
import { nodeAddress } from '../lib/network'
import { buildTrace } from '../lib/trace'

interface TopologyMapProps {
  config: NocConfig
  networkMode: NetworkMode
  selected: InspectorTarget
  selectedService: NocService | null
  onSelectNode: (id: string) => void
  onSelectService: (id: string) => void
}

export function TopologyMap({
  config,
  networkMode,
  selected,
  selectedService,
  onSelectNode,
  onSelectService,
}: TopologyMapProps) {
  const hops = buildTrace(networkMode, selectedService)
  const hopIds = new Set(hops.map((hop) => hop.id))

  return (
    <section className="panel topology">
      <div className="section-head">
        <h2>HOP-BY-HOP ROUTE TRACE</h2>
        <span className="stat">{networkMode === 'lan' ? 'HOME LAN' : 'TAILSCALE'}</span>
      </div>
      <div className="trace-banner">
        {hops.map((hop) => hop.label).join('  →  ')}
      </div>
      <div className="hop-row" aria-label="Active route hops">
        {hops.map((hop, index) => (
          <div key={hop.id} style={{ display: 'contents' }}>
            <button
              type="button"
              className={`hop${hopIds.has(hop.id) ? ' active' : ''}`}
              onClick={() => {
                if (config.services.some((service) => service.id === hop.id)) onSelectService(hop.id)
                else onSelectNode(hop.id)
              }}
            >
              <span className="kicker">{hop.detail}</span>
              <strong>{hop.label}</strong>
            </button>
            {index < hops.length - 1 ? <span className="hop-arrow">➜</span> : null}
          </div>
        ))}
      </div>
      <div className="node-grid">
        {config.nodes.map((node) => {
          const active =
            (selected?.kind === 'node' && selected.id === node.id) || hopIds.has(node.id)
          return (
            <button
              key={node.id}
              type="button"
              className={`node-card${active ? ' active' : ''}`}
              onClick={() => onSelectNode(node.id)}
            >
              <span className="kicker">{node.role}</span>
              <strong>{node.name}</strong>
              <small>{nodeAddress(node.lanIp, node.tailscaleIp, networkMode)}</small>
            </button>
          )
        })}
      </div>
    </section>
  )
}
